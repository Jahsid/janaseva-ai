"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { workflowAction, type ActionState } from "@/features/workflow/actions";
import { AiAssistancePanel } from "@/features/ai-assistance/components/ai-assistance-panel";

const messages: Record<string, string> = { CONFIGURATION: "സേവന ക്രമീകരണം പൂർത്തിയായിട്ടില്ല", VALIDATION: "ആവശ്യമായ വിവരങ്ങൾ പരിശോധിക്കുക", FORBIDDEN: "ഈ പ്രവർത്തനത്തിന് നിങ്ങൾക്ക് അനുമതിയില്ല", CONFLICT: "പരാതി മാറിയിട്ടുണ്ട്. പുതുക്കി വീണ്ടും ശ്രമിക്കുക", INVALID_STATE: "ഈ ഘട്ടത്തിൽ പ്രവർത്തനം സാധ്യമല്ല", NOT_FOUND: "പരാതി കണ്ടെത്തിയില്ല", WORKFLOW_ERROR: "പ്രവർത്തനം പൂർത്തിയാക്കാനായില്ല" };

export function WorkflowForm({ complaintId, expectedVersion, action, children, label, payloadFields = [] }: { complaintId: string; expectedVersion: number; action: string; children?: React.ReactNode; label: string; payloadFields?: string[] }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(workflowAction, {}); const router = useRouter(); const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) router.refresh(); }, [router, state.ok]);
  const aiOperation = action === "START_SCRUTINY" ? "SCRUTINY" : action === "SUBMIT_INSPECTION" ? "INSPECTION_REPORT" : action === "APPROVE" ? "FINAL_REVIEW" : null;
  const applyDraft = (draft: string) => { const fieldName = action === "SUBMIT_INSPECTION" ? "submission_remarks" : payloadFields[0]; const field = fieldName ? formRef.current?.elements.namedItem(fieldName) as HTMLInputElement | HTMLTextAreaElement | null : null; if (!field) return; field.value = draft; field.dispatchEvent(new Event("input", { bubbles: true })); field.focus(); };
  return <>{aiOperation && <AiAssistancePanel complaintId={complaintId} version={expectedVersion} operation={aiOperation} onApplyDraft={applyDraft} />}<form ref={formRef} action={formAction} onSubmit={(event) => { if ((action === "APPROVE" || action === "REJECT") && !window.confirm(action === "APPROVE" ? "ഈ പരിഹാരം അംഗീകരിക്കണോ?" : "ഈ പരാതി നിരസിക്കണോ?")) { event.preventDefault(); return; } const form = new FormData(event.currentTarget); const values: Record<string, string> = {}; payloadFields.forEach((field) => { values[field] = String(form.get(field) ?? ""); }); (event.currentTarget.elements.namedItem("payload") as HTMLInputElement).value = JSON.stringify(values); }} className="space-y-3"><input name="complaintId" type="hidden" defaultValue={complaintId} /><input name="expectedVersion" type="hidden" defaultValue={expectedVersion} /><input name="action" type="hidden" defaultValue={action} /><input name="payload" type="hidden" defaultValue="{}" />{children}<button className="focus-ring min-h-11 rounded-lg bg-[var(--brand-dark)] px-4 text-sm font-semibold text-white disabled:opacity-50" disabled={pending} type="submit">{pending ? "സമർപ്പിക്കുന്നു…" : label}</button>{state.error && <p className="text-sm text-[#a43b25]" role="alert">{messages[state.error] ?? messages.WORKFLOW_ERROR}</p>}</form></>;
}
