import type { PriorityLevel } from "@/types/database";

const styles: Record<string, string> = { URGENT: "border-[#f1b5ad] bg-[#fff0ee] text-[#9f2d1f]", HIGH: "border-[#f2c98a] bg-[#fff8e8] text-[#854d0e]", MEDIUM: "border-[#b8d9f5] bg-[#eff7ff] text-[#1d4f91]", LOW: "border-[var(--border)] bg-[#f5f7f7] text-[var(--muted)]", RESOLVED: "border-[#b7dfc1] bg-[#effaf1] text-[#166534]", REJECTED: "border-[#e4b9b9] bg-[#fff4f4] text-[#991b1b]" };

export function StatusBadge({ value, label }: { value: PriorityLevel | "RESOLVED" | "REJECTED"; label?: string }) {
  const localized = { URGENT: "അടിയന്തര", HIGH: "ഉയർന്ന", MEDIUM: "ഇടത്തരം", LOW: "കുറഞ്ഞ", RESOLVED: "പരിഹരിച്ചു", REJECTED: "നിരസിച്ചു" }[value];
  const displayLabel = label ? label.replace(value, localized) : localized;
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${styles[value] ?? styles.LOW}`}><span aria-hidden="true" className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />{displayLabel}</span>;
}
