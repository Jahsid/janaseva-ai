import type { Complaint, OfficerRole } from "@/types/database";
import { AiServiceError } from "@/lib/ai/errors";
export function assertAssistanceAccess(role: OfficerRole, officerId: string, complaint: Complaint, operation: string) {
  if (["RESOLVED", "REJECTED"].includes(complaint.current_state)) throw new AiServiceError("PROVIDER", "Terminal complaint");
  const allowed = operation === "SCRUTINY" && ["RECEIVED", "SCRUTINY"].includes(complaint.current_state) && role === "RECEIVING_OFFICER";
  const field = ["INSPECTION_CHECKLIST", "INSPECTION_REPORT"].includes(operation) && complaint.current_state === "FIELD_VERIFICATION" && role === "FIELD_OFFICER" && complaint.assigned_officer_id === officerId;
  const review = operation === "FINAL_REVIEW" && complaint.current_state === "FINAL_REVIEW" && role === "REVIEWING_OFFICER";
  if (!(allowed || field || review)) throw new AiServiceError("PROVIDER", "Not authorized");
}
