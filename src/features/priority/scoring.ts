import type { PriorityLevel } from "@/types/database";
import type { PriorityBreakdown, PriorityInput } from "@/features/priority/types";

const round = (value: number) => Math.round(value * 100) / 100;
const hoursBetween = (from: Date, to: Date) => Math.max(0, (to.getTime() - from.getTime()) / 3_600_000);
export function priorityLevelForScore(score: number): PriorityLevel { if (score >= 75) return "URGENT"; if (score >= 50) return "HIGH"; if (score >= 25) return "MEDIUM"; return "LOW"; }
export function priorityScore(input: PriorityInput): PriorityBreakdown {
  const evaluated = new Date(input.evaluationAt); const created = new Date(input.createdAt); const due = input.dueAt ? new Date(input.dueAt) : null; const warnings: string[] = [];
  if (Number.isNaN(evaluated.getTime()) || Number.isNaN(created.getTime())) throw new Error("Invalid priority timestamp");
  if (!Number.isInteger(input.severity) || input.severity < 1 || input.severity > 5) throw new Error("Severity must be between 1 and 5");
  const severityPoints = round(((input.severity - 1) / 4) * 35);
  let deadlinePoints = 0;
  if (!due || Number.isNaN(due.getTime())) { warnings.push("Due date is missing"); } else { const hours = (due.getTime() - evaluated.getTime()) / 3_600_000; deadlinePoints = hours < 0 ? 30 : hours <= 24 ? 25 : hours <= 48 ? 20 : hours <= 72 ? 15 : hours <= 168 ? 5 : 0; }
  const waitingHours = hoursBetween(created, evaluated); const waitingPoints = waitingHours >= 168 ? 20 : waitingHours >= 72 ? 15 : waitingHours >= 24 ? 10 : 5;
  let householdPoints = 0;
  if (!input.householdsKnown || input.householdsAffected === null || input.householdsAffected === undefined) { warnings.push("Household impact is unknown"); } else if (input.householdsAffected >= 100) householdPoints = 15; else if (input.householdsAffected >= 50) householdPoints = 12; else if (input.householdsAffected >= 20) householdPoints = 9; else if (input.householdsAffected >= 5) householdPoints = 6; else if (input.householdsAffected >= 1) householdPoints = 3;
  const score = Math.min(100, Math.max(0, round(severityPoints + deadlinePoints + waitingPoints + householdPoints)));
  const level = priorityLevelForScore(score);
  return { score, level, severityPoints, deadlinePoints, waitingPoints, householdPoints, warnings, evaluatedAt: evaluated.toISOString(), explanation: `Severity ${severityPoints}/35; deadline ${deadlinePoints}/30; waiting ${waitingPoints}/20; households ${householdPoints}/15.` };
}

export function effectivePriority(input: PriorityInput, override?: { level: PriorityLevel | null; score: number | null }) {
  const calculated = priorityScore(input); if (override?.level && override.score !== null) return { ...calculated, score: override.score, level: override.level, explanation: `${calculated.explanation} Manual officer override is active.` }; return calculated;
}
