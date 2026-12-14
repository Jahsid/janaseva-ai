import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { ml } from "@/i18n/ml";

describe("translation foundation", () => {
  it("contains Malayalam-first labels and matching English keys", () => {
    expect(ml.brand).toBe("ജനസേവ AI");
    expect(Object.keys(ml).sort()).toEqual(Object.keys(en).sort());
    expect(en.dashboard).toBe("Dashboard");
    expect(ml.priorityScore).toBe("മുൻഗണനാ സ്കോർ");
    expect(en.priorityScore).toBe("Priority score");
    expect(ml.noComplaints).toBeTruthy();
  });
});
