"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { priorityOverrideRemovalSchema, priorityOverrideSchema } from "@/features/priority/schemas";

export type PriorityActionState = { ok?: boolean; error?: string };
const scoreForLevel = { LOW: 12, MEDIUM: 37, HIGH: 62, URGENT: 87 } as const;
function errorCode(message: string) { return message.startsWith("CONFLICT:") ? "CONFLICT" : message.startsWith("FORBIDDEN:") ? "FORBIDDEN" : message.startsWith("INVALID_STATE:") ? "INVALID_STATE" : message.startsWith("VALIDATION:") ? "VALIDATION" : "PRIORITY_ERROR"; }

export async function setPriorityOverrideAction(_previous: PriorityActionState, formData: FormData): Promise<PriorityActionState> {
  await requireRole(["RECEIVING_OFFICER"]);
  const parsed = priorityOverrideSchema.safeParse({ complaintId: formData.get("complaintId"), expectedVersion: formData.get("expectedVersion"), priorityLevel: formData.get("priorityLevel"), priorityScore: scoreForLevel[String(formData.get("priorityLevel")) as keyof typeof scoreForLevel], reason: formData.get("reason") });
  if (!parsed.success) return { error: "VALIDATION" };
  try { const supabase = await createClient(); const { error } = await supabase.rpc("set_priority_override", { p_complaint_id: parsed.data.complaintId, p_expected_version: parsed.data.expectedVersion, p_priority_level: parsed.data.priorityLevel, p_priority_score: parsed.data.priorityScore, p_reason: parsed.data.reason }); if (error) return { error: errorCode(error.message) }; revalidatePath(`/complaints/${parsed.data.complaintId}`); revalidatePath("/complaints"); revalidatePath("/dashboard"); return { ok: true }; } catch { return { error: "CONFIGURATION" }; }
}

export async function clearPriorityOverrideAction(_previous: PriorityActionState, formData: FormData): Promise<PriorityActionState> {
  await requireRole(["RECEIVING_OFFICER"]);
  const parsed = priorityOverrideRemovalSchema.safeParse({ complaintId: formData.get("complaintId"), expectedVersion: formData.get("expectedVersion"), reason: formData.get("reason") });
  if (!parsed.success) return { error: "VALIDATION" };
  try { const supabase = await createClient(); const { error } = await supabase.rpc("clear_priority_override", { p_complaint_id: parsed.data.complaintId, p_expected_version: parsed.data.expectedVersion, p_reason: parsed.data.reason }); if (error) return { error: errorCode(error.message) }; revalidatePath(`/complaints/${parsed.data.complaintId}`); revalidatePath("/complaints"); revalidatePath("/dashboard"); return { ok: true }; } catch { return { error: "CONFIGURATION" }; }
}
