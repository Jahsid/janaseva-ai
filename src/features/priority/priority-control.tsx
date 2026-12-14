"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearPriorityOverrideAction, setPriorityOverrideAction, type PriorityActionState } from "@/features/priority/actions";
import type { Complaint } from "@/types/database";
const messages: Record<string, string> = { VALIDATION: "കാരണം നൽകുക", CONFLICT: "പരാതി മാറിയിട്ടുണ്ട്. പുതുക്കി വീണ്ടും ശ്രമിക്കുക", FORBIDDEN: "ഈ പ്രവർത്തനത്തിന് അനുമതിയില്ല", INVALID_STATE: "ഈ ഘട്ടത്തിൽ മാറ്റം അനുവദനീയമല്ല", CONFIGURATION: "സേവന ക്രമീകരണം പൂർത്തിയായിട്ടില്ല", PRIORITY_ERROR: "മുൻഗണന മാറ്റാൻ കഴിഞ്ഞില്ല" };

export function PriorityControl({ complaint }: { complaint: Complaint }) {
  const [setState, setAction, setPending] = useActionState<PriorityActionState, FormData>(setPriorityOverrideAction, {});
  const [clearState, clearAction, clearPending] = useActionState<PriorityActionState, FormData>(clearPriorityOverrideAction, {});
  const router = useRouter();
  useEffect(() => { if (setState.ok || clearState.ok) router.refresh(); }, [router, setState.ok, clearState.ok]);
  const state = setState.error ? setState : clearState;
  return <div className="mt-4 rounded-xl border border-dashed border-[var(--border)] p-4"><p className="text-sm font-semibold">മുൻഗണന മാറ്റുക</p>{complaint.priority_override_level ? <form action={clearAction} className="mt-3 space-y-3"><input name="complaintId" type="hidden" defaultValue={complaint.id} /><input name="expectedVersion" type="hidden" defaultValue={complaint.version} /><textarea className="focus-ring min-h-16 w-full rounded-lg border border-[var(--border)] p-3 text-sm" name="reason" placeholder="മാറ്റം നീക്കം ചെയ്യാനുള്ള കാരണം" required /><button className="focus-ring rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold" disabled={clearPending} type="submit">{clearPending ? "നീക്കം ചെയ്യുന്നു…" : "മാറ്റം നീക്കം ചെയ്യുക"}</button></form> : <form action={setAction} className="mt-3 space-y-3"><input name="complaintId" type="hidden" defaultValue={complaint.id} /><input name="expectedVersion" type="hidden" defaultValue={complaint.version} /><div className="flex gap-2"><select className="focus-ring min-h-10 rounded-lg border border-[var(--border)] px-3 text-sm" defaultValue="HIGH" name="priorityLevel"><option value="URGENT">അടിയന്തര</option><option value="HIGH">ഉയർന്ന</option><option value="MEDIUM">ഇടത്തരം</option><option value="LOW">കുറഞ്ഞ</option></select><textarea className="focus-ring min-h-16 flex-1 rounded-lg border border-[var(--border)] p-3 text-sm" name="reason" placeholder="മാറ്റത്തിനുള്ള കാരണം" required /></div><button className="focus-ring rounded-lg bg-[var(--brand-dark)] px-3 py-2 text-sm font-semibold text-white" disabled={setPending} type="submit">{setPending ? "മാറ്റുന്നു…" : "മുൻഗണന മാറ്റുക"}</button></form>}{state.error && <p className="mt-2 text-sm text-[#a43b25]" role="alert">{messages[state.error] ?? messages.PRIORITY_ERROR}</p>}</div>;
}
