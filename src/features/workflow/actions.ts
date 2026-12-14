"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireOfficer } from "@/lib/auth";
import { actionPayloadSchemas, actionSchema, complaintDueAtToUtc, createComplaintSchema } from "@/features/workflow/schemas";

export type ActionState = { ok?: boolean; error?: string; complaintId?: string; fieldErrors?: Record<string, string> };
const fieldLabels: Record<string, string> = { category: "വിഭാഗം", title: "ശീർഷകം", description: "വിവരണം", location: "സ്ഥലം", wardNumber: "വാർഡ് നമ്പർ", householdsAffected: "ബാധിക്കപ്പെട്ട വീടുകൾ", severity: "തീവ്രത", dueAt: "പരിഹാര തീയതി" };

function rpcError(error: { message?: string; code?: string }) {
  const message = error.message ?? "Workflow action failed.";
  if (message.startsWith("CONFLICT:")) return "CONFLICT";
  if (message.startsWith("FORBIDDEN:") || message.startsWith("UNAUTHORIZED:")) return "FORBIDDEN";
  if (message.startsWith("NOT_FOUND:")) return "NOT_FOUND";
  if (message.startsWith("VALIDATION:")) return "VALIDATION";
  if (message.startsWith("INVALID_STATE:")) return "INVALID_STATE";
  return "WORKFLOW_ERROR";
}

export async function createComplaintAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireOfficer();
  const parsed = createComplaintSchema.safeParse({ category: formData.get("category"), title: formData.get("title"), description: formData.get("description"), location: formData.get("location"), wardNumber: formData.get("wardNumber"), householdsAffected: formData.get("householdsAffected"), householdsKnown: formData.get("householdsKnown") === "on", severity: formData.get("severity"), dueAt: formData.get("dueAt") });
  if (!parsed.success) { const fieldErrors: Record<string, string> = {}; for (const issue of parsed.error.issues) { const field = String(issue.path[0] ?? "form"); fieldErrors[field] ??= `${fieldLabels[field] ?? "ഫോം"}: ${issue.message}`; } return { error: "VALIDATION", fieldErrors }; }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("create_complaint", { p_payload: { category: parsed.data.category, title: parsed.data.title, description: parsed.data.description, location: parsed.data.location, ward_number: parsed.data.wardNumber || null, households_affected: parsed.data.householdsAffected, households_known: parsed.data.householdsKnown, severity: parsed.data.severity, due_at: complaintDueAtToUtc(parsed.data.dueAt || "") } });
    if (error) return { error: rpcError(error) };
    revalidatePath("/complaints");
    return { ok: true, complaintId: data?.id };
  } catch { return { error: "CONFIGURATION" }; }
}

export async function workflowAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireOfficer();
  const payloadText = String(formData.get("payload") ?? "{}");
  let payload: Record<string, unknown>;
  try { payload = JSON.parse(payloadText); } catch { return { error: "VALIDATION" }; }
  const parsed = actionSchema.safeParse({ complaintId: formData.get("complaintId"), expectedVersion: formData.get("expectedVersion"), action: formData.get("action"), payload });
  if (!parsed.success) return { error: "VALIDATION" };
  if (!actionPayloadSchemas[parsed.data.action].safeParse(parsed.data.payload).success) return { error: "VALIDATION" };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("workflow_transition", { p_complaint_id: parsed.data.complaintId, p_expected_version: parsed.data.expectedVersion, p_action: parsed.data.action, p_payload: parsed.data.payload });
    if (error) return { error: rpcError(error) };
    revalidatePath("/complaints");
    revalidatePath(`/complaints/${parsed.data.complaintId}`);
    revalidatePath("/dashboard");
    return { ok: true, complaintId: data?.id ?? parsed.data.complaintId };
  } catch { return { error: "CONFIGURATION" }; }
}
