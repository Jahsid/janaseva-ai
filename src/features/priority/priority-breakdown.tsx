import type { PriorityBreakdown } from "@/features/priority/types";

export function PriorityBreakdown({ breakdown }: { breakdown: PriorityBreakdown }) {
  const level = { URGENT: "അടിയന്തര", HIGH: "ഉയർന്ന", MEDIUM: "ഇടത്തരം", LOW: "കുറഞ്ഞ" }[breakdown.level];
  return <details className="mt-2 text-xs"><summary className="cursor-pointer font-semibold text-[var(--brand)]">മുൻഗണനയുടെ കാരണം</summary><div className="mt-2 space-y-1 text-[var(--muted)]"><p>ആകെ: {breakdown.score}/100 · {level}</p><p>തീവ്രത: {breakdown.severityPoints}/35 · സമയപരിധി: {breakdown.deadlinePoints}/30</p><p>കാത്തിരിപ്പ്: {breakdown.waitingPoints}/20 · കുടുംബങ്ങൾ: {breakdown.householdPoints}/15</p>{breakdown.warnings.map((warning) => <p className="text-[#8a4b00]" key={warning}>⚠ {warning}</p>)}</div></details>;
}
