import type { ComplaintState, OfficerRole } from "@/types/database";

export const workflowActions = ["START_SCRUTINY", "FORWARD_TO_FIELD", "SUBMIT_INSPECTION", "RETURN_TO_SCRUTINY", "APPROVE", "REJECT", "RETURN_TO_FIELD"] as const;
export type WorkflowAction = (typeof workflowActions)[number];
export const transitionMatrix: Record<WorkflowAction, { from: ComplaintState; to: ComplaintState; roles: OfficerRole[] }> = {
  START_SCRUTINY: { from: "RECEIVED", to: "SCRUTINY", roles: ["RECEIVING_OFFICER"] },
  FORWARD_TO_FIELD: { from: "SCRUTINY", to: "FIELD_VERIFICATION", roles: ["RECEIVING_OFFICER"] },
  SUBMIT_INSPECTION: { from: "FIELD_VERIFICATION", to: "FINAL_REVIEW", roles: ["FIELD_OFFICER"] },
  RETURN_TO_SCRUTINY: { from: "FIELD_VERIFICATION", to: "SCRUTINY", roles: ["FIELD_OFFICER"] },
  APPROVE: { from: "FINAL_REVIEW", to: "RESOLVED", roles: ["REVIEWING_OFFICER"] },
  REJECT: { from: "FINAL_REVIEW", to: "REJECTED", roles: ["REVIEWING_OFFICER"] },
  RETURN_TO_FIELD: { from: "FINAL_REVIEW", to: "FIELD_VERIFICATION", roles: ["REVIEWING_OFFICER"] },
};

export function isAllowedTransition(state: ComplaintState, action: WorkflowAction, role: OfficerRole) {
  const transition = transitionMatrix[action];
  return transition.from === state && transition.roles.includes(role);
}
