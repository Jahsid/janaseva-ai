import { describe, expect, it } from "vitest";
import { priorityLevelForScore, priorityScore } from "@/features/priority/scoring";

const base = { severity: 5, dueAt: "2026-12-14T12:00:00.000Z", createdAt: "2026-12-10T12:00:00.000Z", householdsAffected: 50, householdsKnown: true, evaluationAt: "2026-12-14T11:00:00.000Z" };
describe("deterministic priority engine", () => {
  it("normalizes all factors and is deterministic at a fixed evaluation time", () => { const first = priorityScore(base); expect(first.score).toBe(87); expect(first.level).toBe("URGENT"); expect(priorityScore(base)).toEqual(first); });
  it("handles threshold boundaries", () => { expect(priorityLevelForScore(24)).toBe("LOW"); expect(priorityLevelForScore(25)).toBe("MEDIUM"); expect(priorityLevelForScore(49)).toBe("MEDIUM"); expect(priorityLevelForScore(50)).toBe("HIGH"); expect(priorityLevelForScore(74)).toBe("HIGH"); expect(priorityLevelForScore(75)).toBe("URGENT"); });
  it("handles overdue, missing due date and unknown households explicitly", () => { const result = priorityScore({ ...base, dueAt: "2026-12-13T12:00:00.000Z", householdsAffected: null, householdsKnown: false }); expect(result.deadlinePoints).toBe(30); expect(result.householdPoints).toBe(0); expect(result.warnings).toEqual(["Household impact is unknown"]); });
  it("rejects invalid severity and clamps future waiting time to the minimum band", () => { expect(() => priorityScore({ ...base, severity: 6 })).toThrow(); expect(priorityScore({ ...base, createdAt: "2026-12-15T12:00:00.000Z" }).waitingPoints).toBe(5); });
});
