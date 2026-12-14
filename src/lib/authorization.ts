import type { OfficerRole } from "@/types/database";

export const officerRoles = ["RECEIVING_OFFICER", "FIELD_OFFICER", "REVIEWING_OFFICER"] as const;
export const roleLabels = {
  RECEIVING_OFFICER: { ml: "പരാതി സ്വീകരിക്കുന്ന ഉദ്യോഗസ്ഥൻ", en: "Receiving officer" },
  FIELD_OFFICER: { ml: "സ്ഥലപരിശോധന ഉദ്യോഗസ്ഥൻ", en: "Field officer" },
  REVIEWING_OFFICER: { ml: "പരിശോധനാ ഉദ്യോഗസ്ഥൻ", en: "Reviewing officer" },
} satisfies Record<OfficerRole, { ml: string; en: string }>;
