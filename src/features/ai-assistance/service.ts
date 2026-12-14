import { getComplaint } from "@/features/complaints/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateGeminiJson } from "@/lib/ai/gemini";
import { AiServiceError } from "@/lib/ai/errors";
import { assertAssistanceAccess } from "./authorization";
import { buildAiContext } from "./context-builder";
import { buildPrompt, promptVersions } from "./prompts";
import { inspectionSchema, operationSchema, reviewSchema, scrutinySchema } from "./schemas";
import type { OfficerRole } from "@/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";

const jsonSchemas: Record<string, Record<string, unknown>> = {
  SCRUTINY: { type: "object", properties: { summary: { type: "string" }, reportedFacts: { type: "array", items: { type: "string" } }, missingInformation: { type: "array", items: { type: "string" } }, suggestedCategory: { type: "string", enum: ["WATER_SHORTAGE", "WATER_LEAKAGE", "UNKNOWN"] }, suggestedPriority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT", "UNKNOWN"] }, priorityReason: { type: "string" }, attentionFlags: { type: "array", items: { type: "string" } }, draftScrutinyRemarks: { type: "string" }, limitations: { type: "array", items: { type: "string" } } }, required: ["summary", "reportedFacts", "missingInformation", "suggestedCategory", "suggestedPriority", "priorityReason", "attentionFlags", "draftScrutinyRemarks", "limitations"] },
  INSPECTION_CHECKLIST: { type: "object", properties: { inspectionChecklist: { type: "array", items: { type: "object", properties: { task: { type: "string" }, reason: { type: "string" }, importance: { type: "string", enum: ["REQUIRED", "RECOMMENDED"] } }, required: ["task", "reason", "importance"] } }, observationSummary: { type: "string" }, missingEvidence: { type: "array", items: { type: "string" } }, suggestedFollowUpActions: { type: "array", items: { type: "string" } }, draftInspectionReport: { type: "string" }, limitations: { type: "array", items: { type: "string" } } }, required: ["inspectionChecklist", "observationSummary", "missingEvidence", "suggestedFollowUpActions", "draftInspectionReport", "limitations"] },
  INSPECTION_REPORT: { type: "object", properties: { inspectionChecklist: { type: "array", items: { type: "object", properties: { task: { type: "string" }, reason: { type: "string" }, importance: { type: "string", enum: ["REQUIRED", "RECOMMENDED"] } }, required: ["task", "reason", "importance"] } }, observationSummary: { type: "string" }, missingEvidence: { type: "array", items: { type: "string" } }, suggestedFollowUpActions: { type: "array", items: { type: "string" } }, draftInspectionReport: { type: "string" }, limitations: { type: "array", items: { type: "string" } } }, required: ["inspectionChecklist", "observationSummary", "missingEvidence", "suggestedFollowUpActions", "draftInspectionReport", "limitations"] },
  FINAL_REVIEW: { type: "object", properties: { caseSummary: { type: "string" }, documentedCorrectiveActions: { type: "array", items: { type: "string" } }, evidenceAssessment: { type: "string", enum: ["SUFFICIENT", "PARTIAL", "INSUFFICIENT", "UNABLE_TO_ASSESS"] }, missingEvidence: { type: "array", items: { type: "string" } }, inconsistencies: { type: "array", items: { type: "string" } }, reviewChecklist: { type: "array", items: { type: "string" } }, draftReviewRemarks: { type: "string" }, limitations: { type: "array", items: { type: "string" } } }, required: ["caseSummary", "documentedCorrectiveActions", "evidenceAssessment", "missingEvidence", "inconsistencies", "reviewChecklist", "draftReviewRemarks", "limitations"] },
};
const limiters = new Map<string, { count: number; reset: number }>();
function reserve(officerId: string) { const now = Date.now(); const old = limiters.get(officerId); if (!old || old.reset < now) { limiters.set(officerId, { count: 1, reset: now + 60_000 }); return; } if (old.count >= 8) throw new AiServiceError("RATE_LIMITED"); old.count += 1; }

export async function requestAssistance(officer: { id: string; role: OfficerRole }, complaintId: string, operationInput: string, client?: SupabaseClient) {
  const operation = operationSchema.parse(operationInput); reserve(officer.id);
  const data = await getComplaint(complaintId, client);
  assertAssistanceAccess(officer.role, officer.id, data.complaint, operation);
  const context = buildAiContext(data.complaint, data.inspections, data.events, operation);
  const result = await generateGeminiJson(buildPrompt(operation, context), jsonSchemas[operation]);
  const schema = operation === "SCRUTINY" ? scrutinySchema : operation === "FINAL_REVIEW" ? reviewSchema : inspectionSchema;
  const recommendation = schema.parse(result.parsed);
  const supabase = createAdminClient();
  const { error } = await supabase.rpc("record_ai_assistance", { p_complaint_id: complaintId, p_requested_by: officer.id, p_complaint_version: data.complaint.version, p_workflow_stage: data.complaint.current_state === "RECEIVED" ? "SCRUTINY" : data.complaint.current_state, p_operation: operation, p_model: result.model, p_prompt_version: promptVersions[operation], p_recommendation: recommendation, p_latency_ms: result.latencyMs, p_status: "SUCCEEDED", p_usage: result.usage });
  if (error) throw new AiServiceError("PROVIDER", "Unable to persist assistance");
  return { recommendation, complaintVersion: data.complaint.version, model: result.model, promptVersion: promptVersions[operation], latencyMs: result.latencyMs };
}
