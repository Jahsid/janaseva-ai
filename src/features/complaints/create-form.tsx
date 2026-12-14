"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createComplaintAction, type ActionState } from "@/features/workflow/actions";

export function CreateComplaintForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(createComplaintAction, {});
  const router = useRouter();
  useEffect(() => { if (state.ok && state.complaintId) router.push(`/complaints/${state.complaintId}`); }, [router, state]);
  const error = (field: string) => state.fieldErrors?.[field] ? <p className="mt-1 text-sm font-normal text-[#a43b25]" role="alert">{state.fieldErrors[field]}</p> : null;
  return <form action={formAction} className="grid gap-5 sm:grid-cols-2">
    <label className="text-sm font-semibold">വിഭാഗം<select className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3" name="category" required><option value="WATER_SHORTAGE">കുടിവെള്ള ക്ഷാമം</option><option value="WATER_LEAKAGE">വെള്ള ചോർച്ച</option></select>{error("category")}</label>
    <label className="text-sm font-semibold">തീവ്രത<select className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3" name="severity"><option value="1">1 — കുറഞ്ഞത്</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5 — ഉയർന്നത്</option></select>{error("severity")}</label>
    <label className="text-sm font-semibold sm:col-span-2">ശീർഷകം<input className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-4 text-base outline-none" name="title" required />{error("title")}</label>
    <label className="text-sm font-semibold sm:col-span-2">വിവരണം<textarea className="focus-ring mt-2 min-h-28 w-full rounded-lg border border-[var(--border)] bg-white p-3" name="description" required />{error("description")}</label>
    <label className="text-sm font-semibold">സ്ഥലം<input className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3" name="location" required />{error("location")}</label>
    <label className="text-sm font-semibold">വാർഡ് നമ്പർ<input className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3" min="1" name="wardNumber" type="number" />{error("wardNumber")}</label>
    <label className="text-sm font-semibold">ബാധിക്കപ്പെട്ട വീടുകൾ<input className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3" min="0" name="householdsAffected" type="number" defaultValue="0" />{error("householdsAffected")}</label>
    <label className="flex items-center gap-2 text-sm"><input name="householdsKnown" type="checkbox" /> എണ്ണം സ്ഥിരീകരിച്ചു</label>
    <label className="text-sm font-semibold">പരിഹാര തീയതി<input className="focus-ring mt-2 min-h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3" name="dueAt" type="datetime-local" />{error("dueAt")}</label>
    <div className="sm:col-span-2"><button className="focus-ring min-h-11 rounded-lg bg-[var(--brand-dark)] px-5 font-semibold text-white disabled:opacity-50" disabled={pending} type="submit">{pending ? "രജിസ്റ്റർ ചെയ്യുന്നു…" : "പരാതി രജിസ്റ്റർ ചെയ്യുക"}</button>{state.error && !state.fieldErrors && <p className="mt-3 text-sm text-[#a43b25]" role="alert">പരാതി രജിസ്റ്റർ ചെയ്യാൻ കഴിഞ്ഞില്ല. വീണ്ടും ശ്രമിക്കുക.</p>}</div>
  </form>;
}
