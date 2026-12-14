import type { PriorityLevel } from "@/types/database";

type SortablePriority = { effectivePriority: { level: PriorityLevel; score: number }; due_at: string | null; created_at: string; id: string };
export function sortPrioritizedComplaints<T extends SortablePriority>(items: T[]) {
  const levelRank = { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
  return [...items].sort((a, b) => levelRank[b.effectivePriority.level] - levelRank[a.effectivePriority.level] || b.effectivePriority.score - a.effectivePriority.score || (a.due_at ? new Date(a.due_at).getTime() : Number.MAX_SAFE_INTEGER) - (b.due_at ? new Date(b.due_at).getTime() : Number.MAX_SAFE_INTEGER) || new Date(a.created_at).getTime() - new Date(b.created_at).getTime() || a.id.localeCompare(b.id));
}
