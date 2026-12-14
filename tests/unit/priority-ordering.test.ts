import { describe, expect, it } from "vitest";
import { sortPrioritizedComplaints } from "@/features/priority/ordering";

const item = (id: string, level: "LOW" | "MEDIUM" | "HIGH" | "URGENT", score: number, due_at: string | null, created_at: string) => ({ id, effectivePriority: { level, score }, due_at, created_at });
describe("priority ordering", () => {
  it("uses level, score, due date, creation time and id tie-breakers", () => {
    const result = sortPrioritizedComplaints([item("b", "HIGH", 60, null, "2026-12-10T00:00:00Z"), item("a", "URGENT", 80, "2026-12-15T00:00:00Z", "2026-12-12T00:00:00Z"), item("c", "URGENT", 80, "2026-12-14T00:00:00Z", "2026-12-12T00:00:00Z"), item("d", "LOW", 10, null, "2026-12-09T00:00:00Z")]);
    expect(result.map((entry) => entry.id)).toEqual(["c", "a", "b", "d"]);
  });
});
