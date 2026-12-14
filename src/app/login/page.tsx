import { LoginForm } from "@/features/auth/login-form";
import { ml } from "@/i18n/ml";

export default function LoginPage() {
  return <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-8 sm:px-6"><section className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-6 shadow-sm sm:p-10"><div className="text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#e0f2ef] text-xl font-bold text-[var(--brand-dark)]" aria-hidden="true">ജ</div><p className="mt-4 text-2xl font-bold tracking-tight text-[var(--brand-dark)]">{ml.brand}</p><h1 className="mt-8 text-2xl font-bold">{ml.loginTitle}</h1><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{ml.loginSubtitle}</p><p className="mx-auto mt-4 max-w-sm text-xs leading-5 text-[var(--muted)]">അധികൃത ഉദ്യോഗസ്ഥർക്കുള്ള സ്വതന്ത്ര ഡെമോൺസ്ട്രേഷൻ പ്രോട്ടോടൈപ്പ്.</p></div><LoginForm /><p className="mt-6 text-center text-xs leading-5 text-[var(--muted)]">{ml.prototypeLabel}</p></section></main>;
}
