import { describe, expect, it } from "vitest";
import { officerRoles, roleLabels } from "@/lib/authorization";
import { loginInputSchema } from "@/lib/validators/auth";

describe("Phase 1 authorization foundation", () => {
  it("supports only the three explicit officer roles", () => {
    expect(officerRoles).toEqual(["RECEIVING_OFFICER", "FIELD_OFFICER", "REVIEWING_OFFICER"]);
    expect(Object.keys(roleLabels)).toHaveLength(3);
  });

  it("rejects malformed login input", () => {
    expect(loginInputSchema.safeParse({ email: "not-an-email", password: "" }).success).toBe(false);
    expect(loginInputSchema.safeParse({ email: "field@janaseva.example", password: "synthetic" }).success).toBe(true);
  });
});
