"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/common/error-state";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { /* Keep the error visible to assistive technology without exposing server details. */ }, []);
  return <main className="mx-auto max-w-xl px-5 py-12"><ErrorState title="സേവനത്തിൽ ഒരു പ്രശ്നമുണ്ട്" description="വിവരങ്ങൾ ലഭ്യമാക്കിയില്ല. വീണ്ടും ശ്രമിക്കുക." /><button className="focus-ring mt-4 w-full rounded-lg bg-[var(--brand-dark)] px-4 py-3 text-sm font-semibold text-white" onClick={reset} type="button">വീണ്ടും ശ്രമിക്കുക</button></main>;
}
