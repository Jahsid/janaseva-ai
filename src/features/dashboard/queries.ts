import { listComplaints, type PrioritizedComplaint } from "@/features/complaints/queries";
import type { ComplaintState, OfficerRole } from "@/types/database";

export async function getDashboardData(role: OfficerRole, officerId: string) {
  const all = await listComplaints(role === "FIELD_OFFICER" ? { assignedToMe: officerId } : {});
  const pending = all.filter((item) => !["RESOLVED", "REJECTED"].includes(item.current_state));
  const stageCounts = Object.fromEntries(((["RECEIVED", "SCRUTINY", "FIELD_VERIFICATION", "FINAL_REVIEW", "RESOLVED", "REJECTED"] as ComplaintState[]).map((state) => [state, all.filter((item) => item.current_state === state).length]))) as Record<ComplaintState, number>;
  const roleQueue = pending.filter((item) => role === "RECEIVING_OFFICER" ? ["RECEIVED", "SCRUTINY"].includes(item.current_state) : role === "FIELD_OFFICER" ? item.current_state === "FIELD_VERIFICATION" : item.current_state === "FINAL_REVIEW");
  return { all, pending, queue: roleQueue, stageCounts, metrics: { total: all.length, pending: pending.length, urgent: pending.filter((item) => item.effectivePriority.level === "URGENT").length, high: pending.filter((item) => item.effectivePriority.level === "HIGH").length, overdue: pending.filter((item) => item.isOverdue).length, resolved: all.filter((item) => item.current_state === "RESOLVED").length, rejected: all.filter((item) => item.current_state === "REJECTED").length } };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
export type DashboardComplaint = PrioritizedComplaint;
