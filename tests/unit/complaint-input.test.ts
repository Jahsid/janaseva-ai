import { describe, expect, it } from "vitest";
import { complaintDueAtToUtc, createComplaintSchema } from "@/features/workflow/schemas";
import { languageFromStorage } from "@/i18n/preference";
import { draftFieldForOperation, isDraftStale } from "@/features/ai-assistance/components/ai-assistance-panel";

describe("complaint input parsing", () => {
  it("accepts valid Malayalam complaint form data and converts numeric fields", () => {
    const result = createComplaintSchema.safeParse({
      category: "WATER_SHORTAGE",
      severity: "5",
      title: "മൂന്ന് ദിവസമായി കുടിവെള്ള വിതരണം തടസ്സപ്പെട്ടു",
      description: "കഴിഞ്ഞ മൂന്ന് ദിവസമായി വാർഡ് 12-ലെ 45 വീടുകളിൽ കുടിവെള്ള വിതരണം തടസ്സപ്പെട്ടിരിക്കുകയാണ്.",
      location: "കാക്കനാട്, എറണാകുളം",
      wardNumber: "12",
      householdsAffected: "45",
      householdsKnown: true,
      dueAt: "2026-12-16T18:30",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.severity).toBe(5);
      expect(result.data.wardNumber).toBe(12);
      expect(result.data.householdsAffected).toBe(45);
      expect(complaintDueAtToUtc(result.data.dueAt ?? "")).toBe("2026-12-16T13:00:00.000Z");
    }
  });

  it("rejects a malformed datetime-local value", () => {
    expect(createComplaintSchema.safeParse({ category: "WATER_SHORTAGE", title: "x", description: "x", location: "x", dueAt: "not-a-date" }).success).toBe(false);
  });
});

describe("language preference", () => {
  it("defaults to Malayalam and only restores English when explicitly persisted", () => {
    expect(languageFromStorage(null)).toBe("ml");
    expect(languageFromStorage("ml")).toBe("ml");
    expect(languageFromStorage("en")).toBe("en");
  });
});

describe("AI draft workflow integration", () => {
  it("maps generated drafts to the correct editable workflow field", () => {
    expect(draftFieldForOperation("SCRUTINY")).toBe("draftScrutinyRemarks");
    expect(draftFieldForOperation("INSPECTION_REPORT")).toBe("draftInspectionReport");
    expect(draftFieldForOperation("FINAL_REVIEW")).toBe("draftReviewRemarks");
  });

  it("keeps changed complaint versions stale", () => {
    expect(isDraftStale(4, 4)).toBe(false);
    expect(isDraftStale(4, 5)).toBe(true);
    expect(isDraftStale(null, 5)).toBe(false);
  });
});
