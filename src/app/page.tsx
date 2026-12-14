import { en } from "@/i18n/en";
import { ml } from "@/i18n/ml";

const navigation = [
  { ml: ml.dashboard, en: en.dashboard, href: "#dashboard" },
  { ml: ml.complaints, en: en.complaints, href: "#complaints" },
  { ml: ml.history, en: en.history, href: "#history" },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 lg:px-8"><div><p className="text-xl font-bold tracking-tight text-[var(--brand-dark)]">{ml.brand}</p><p className="mt-0.5 text-xs text-[var(--muted)]">{ml.subtitle}</p></div><div className="flex items-center gap-3 text-sm"><span className="hidden text-[var(--muted)] sm:inline">{ml.language} / {en.language}</span><a className="focus-ring rounded-lg border border-[var(--brand)] px-3 py-2 font-semibold text-[var(--brand)]" href="#sign-in">{ml.signIn}</a></div></div></header>
      <div className="mx-auto max-w-6xl px-5 py-6 lg:px-8">
        <nav aria-label={ml.dashboard} className="mb-8 flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3">{navigation.map((item, index) => <a className={`focus-ring whitespace-nowrap rounded-lg px-4 py-2 text-sm ${index === 0 ? "bg-[#e0f2ef] font-semibold text-[var(--brand-dark)]" : "text-[var(--muted)] hover:bg-white"}`} href={item.href} key={item.href}><span>{item.ml}</span><span className="ml-2 text-xs opacity-70">{item.en}</span></a>)}</nav>
        <section aria-labelledby="foundation-title" className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]"><div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-sm sm:p-10"><div className="mb-8 inline-flex rounded-full bg-[#e0f2ef] px-3 py-1 text-sm font-semibold text-[var(--brand-dark)]">{ml.prototypeLabel}</div><h1 id="foundation-title" className="max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{ml.foundationTitle}</h1><p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-lg">{ml.foundationBody}</p><div className="mt-8 flex flex-wrap gap-3 text-sm text-[var(--muted)]"><span className="rounded-lg bg-[#f0f5f4] px-3 py-2">{ml.referenceLabel}</span><span className="rounded-lg bg-[#f0f5f4] px-3 py-2">{ml.health}</span></div></div><aside className="rounded-2xl border border-[var(--border)] bg-[var(--brand-dark)] p-7 text-white shadow-sm"><p className="text-sm font-semibold text-[#b8ded8]">{ml.nextStep}</p><p className="mt-3 text-xl font-semibold leading-8">{ml.nextStepBody}</p><p className="mt-8 text-sm leading-6 text-[#d7eeeb]">{en.nextStepBody}</p></aside></section>
      </div>
    </main>
  );
}
