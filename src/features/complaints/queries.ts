import { createClient } from "@/lib/supabase/server";
import type { Complaint, ComplaintState, Inspection, WorkflowEvent } from "@/types/database";
import { effectivePriority } from "@/features/priority/scoring";
import type { PriorityLevel } from "@/types/database";
import { sortPrioritizedComplaints } from "@/features/priority/ordering";
import type { SupabaseClient } from "@supabase/supabase-js";
export type ComplaintListItem = Complaint;

export type ComplaintFilters = { search?: string; category?: string; state?: string; priority?: PriorityLevel; overdue?: boolean; assignedToMe?: string; now?: string };
export type PrioritizedComplaint = Complaint & { effectivePriority: ReturnType<typeof effectivePriority>; isOverdue: boolean; waitingDays: number };

export async function listComplaints(filters: ComplaintFilters = {}) {
  const supabase = await createClient();
  const result = await supabase.from("complaints").select("*, assigned:profiles!complaints_assigned_officer_id_fkey(full_name, role)").order("created_at", { ascending: false }).limit(500);
  if (result.error) throw result.error;
  const now = filters.now ? new Date(filters.now) : new Date();
  const records = (result.data ?? []) as ComplaintListItem[];
  const filtered = records.filter((complaint) => {
    const search = filters.search?.trim().toLocaleLowerCase();
    if (search && !`${complaint.reference_number} ${complaint.title}`.toLocaleLowerCase().includes(search)) return false;
    if (filters.category && complaint.category !== filters.category) return false;
    if (filters.state && complaint.current_state !== filters.state) return false;
    if (filters.assignedToMe && complaint.assigned_officer_id !== filters.assignedToMe) return false;
    return true;
  }).map((complaint) => {
    const score = effectivePriority({ severity: complaint.severity, dueAt: complaint.due_at, createdAt: complaint.created_at, householdsAffected: complaint.households_affected, householdsKnown: complaint.households_affected_known, evaluationAt: now }, { level: complaint.priority_override_level, score: complaint.priority_override_score });
    return { ...complaint, effectivePriority: score, isOverdue: complaint.current_state !== "RESOLVED" && complaint.current_state !== "REJECTED" && !!complaint.due_at && new Date(complaint.due_at) < now, waitingDays: Math.max(0, Math.floor((now.getTime() - new Date(complaint.created_at).getTime()) / 86_400_000)) };
  }).filter((complaint) => !filters.priority || complaint.effectivePriority.level === filters.priority).filter((complaint) => filters.overdue === undefined || complaint.isOverdue === filters.overdue);
  return sortPrioritizedComplaints(filtered);
}

export async function getComplaint(id: string, client?: SupabaseClient) {
  const supabase = client ?? await createClient();
  const [complaint, inspections, events] = await Promise.all([
    supabase.from("complaints").select("*, assigned:profiles!complaints_assigned_officer_id_fkey(full_name, role), creator:profiles!complaints_created_by_fkey(full_name)").eq("id", id).single(),
    supabase.from("field_inspections").select("*, officer:profiles!field_inspections_officer_id_fkey(full_name)").eq("complaint_id", id).order("created_at", { ascending: false }),
    supabase.from("workflow_events").select("*, actor:profiles!workflow_events_actor_id_fkey(full_name, role)").eq("complaint_id", id).order("created_at", { ascending: false }),
  ]);
  if (complaint.error) throw complaint.error;
  return { complaint: complaint.data as Complaint, inspections: (inspections.data ?? []) as Inspection[], events: (events.data ?? []) as WorkflowEvent[] };
}

export function stageLabel(state: ComplaintState) {
  return { RECEIVED: "പുതിയ പരാതി", SCRUTINY: "പ്രാഥമിക പരിശോധന", FIELD_VERIFICATION: "സ്ഥലപരിശോധന", FINAL_REVIEW: "അന്തിമ പരിശോധന", RESOLVED: "പരിഹരിച്ചു", REJECTED: "നിരസിച്ചു" }[state];
}
