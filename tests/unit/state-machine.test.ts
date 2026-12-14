import { describe, expect, it } from "vitest";
import { isAllowedTransition, transitionMatrix } from "@/features/workflow/state-machine";

describe("government complaint state machine", () => {
  it("allows every defined transition only for its role", () => {
    expect(Object.keys(transitionMatrix)).toHaveLength(7);
    expect(isAllowedTransition("RECEIVED", "START_SCRUTINY", "RECEIVING_OFFICER")).toBe(true);
    expect(isAllowedTransition("SCRUTINY", "FORWARD_TO_FIELD", "RECEIVING_OFFICER")).toBe(true);
    expect(isAllowedTransition("FIELD_VERIFICATION", "SUBMIT_INSPECTION", "FIELD_OFFICER")).toBe(true);
    expect(isAllowedTransition("FINAL_REVIEW", "APPROVE", "REVIEWING_OFFICER")).toBe(true);
    expect(isAllowedTransition("FINAL_REVIEW", "REJECT", "REVIEWING_OFFICER")).toBe(true);
  });

  it("rejects skipping, terminal and role-invalid transitions", () => {
    expect(isAllowedTransition("RECEIVED", "APPROVE", "REVIEWING_OFFICER")).toBe(false);
    expect(isAllowedTransition("FINAL_REVIEW", "APPROVE", "FIELD_OFFICER")).toBe(false);
    expect(isAllowedTransition("RESOLVED", "APPROVE", "REVIEWING_OFFICER")).toBe(false);
    expect(isAllowedTransition("FIELD_VERIFICATION", "RETURN_TO_SCRUTINY", "RECEIVING_OFFICER")).toBe(false);
  });
});
