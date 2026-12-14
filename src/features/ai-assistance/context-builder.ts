import type { Complaint, Inspection, WorkflowEvent } from "@/types/database";
import { AI_LIMITS } from "@/lib/ai/config";
export function buildAiContext(complaint: Complaint, inspections: Inspection[], events: WorkflowEvent[], operation: string) {
  const context = { reference: complaint.reference_number, category: complaint.category, title: complaint.title, description: complaint.description, location: complaint.location, wardNumber: complaint.ward_number, severity: complaint.severity, householdsAffected: complaint.households_affected_known ? complaint.households_affected : "UNKNOWN", state: complaint.current_state, scrutinyRemarks: complaint.scrutiny_remarks, returnReason: complaint.return_reason, operation, inspections: inspections.slice(0, 5).map(i => ({ date: i.inspection_date, observations: i.observations, correctiveAction: i.corrective_action, resolutionEvidence: i.resolution_evidence, submissionRemarks: i.submission_remarks })), recentWorkflow: events.slice(0, 8).map(e => ({ event: e.event_type, reason: e.reason, from: e.previous_state, to: e.new_state })) };
  const serialized = JSON.stringify(context);
  return serialized.length <= AI_LIMITS.maxInputChars ? context : { ...context, description: complaint.description.slice(0, 5000), inspections: context.inspections.slice(0, 2), recentWorkflow: context.recentWorkflow.slice(0, 4) };
}
