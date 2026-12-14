import { z } from "zod";

const text = z.string().trim().min(1).max(3000);
const list = z.array(text).max(12);
export const stageSchema = z.enum(["SCRUTINY", "FIELD_VERIFICATION", "FINAL_REVIEW"]);
export const operationSchema = z.enum(["SCRUTINY", "INSPECTION_CHECKLIST", "INSPECTION_REPORT", "FINAL_REVIEW"]);
export const scrutinySchema = z.object({ summary: text, reportedFacts: list, missingInformation: list, suggestedCategory: z.enum(["WATER_SHORTAGE", "WATER_LEAKAGE", "UNKNOWN"]), suggestedPriority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT", "UNKNOWN"]), priorityReason: text, attentionFlags: list, draftScrutinyRemarks: text, limitations: list });
export const inspectionSchema = z.object({ inspectionChecklist: z.array(z.object({ task: text, reason: text, importance: z.enum(["REQUIRED", "RECOMMENDED"]) })).max(12), observationSummary: z.string().max(3000), missingEvidence: list, suggestedFollowUpActions: list, draftInspectionReport: z.string().max(5000), limitations: list });
export const reviewSchema = z.object({ caseSummary: text, documentedCorrectiveActions: list, evidenceAssessment: z.enum(["SUFFICIENT", "PARTIAL", "INSUFFICIENT", "UNABLE_TO_ASSESS"]), missingEvidence: list, inconsistencies: list, reviewChecklist: list, draftReviewRemarks: text, limitations: list });
export type AssistanceResult = z.infer<typeof scrutinySchema> | z.infer<typeof inspectionSchema> | z.infer<typeof reviewSchema>;
