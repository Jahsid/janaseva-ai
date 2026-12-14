import type { PriorityLevel } from "@/types/database";

export type PriorityInput = { severity: number; dueAt: string | Date | null; createdAt: string | Date; householdsAffected: number | null; householdsKnown: boolean; evaluationAt: string | Date };
export type PriorityBreakdown = { score: number; level: PriorityLevel; severityPoints: number; deadlinePoints: number; waitingPoints: number; householdPoints: number; warnings: string[]; evaluatedAt: string; explanation: string };
