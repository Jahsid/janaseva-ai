import type { DashboardData } from "@/features/dashboard/queries";

export function MetricCards({ metrics }: { metrics: DashboardData["metrics"] }) {
  const cards = [["ആകെ പരാതികൾ", metrics.total], ["തീർപ്പാക്കാനുള്ളവ", metrics.pending], ["അടിയന്തര പരാതികൾ", metrics.urgent], ["ഉയർന്ന മുൻഗണന", metrics.high], ["സമയപരിധി കഴിഞ്ഞവ", metrics.overdue], ["പരിഹരിച്ചവ", metrics.resolved], ["നിരസിച്ചവ", metrics.rejected]];
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value]) => <div className="rounded-xl border border-[var(--border)] bg-white p-4" key={String(label)}><p className="text-xs text-[var(--muted)]">{label}</p><p className="mt-2 text-2xl font-bold text-[var(--brand-dark)]">{value}</p></div>)}</div>;
}
