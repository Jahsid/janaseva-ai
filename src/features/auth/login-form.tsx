"use client";

import { useActionState, useState } from "react";
import { signInAction, type LoginState } from "@/features/auth/actions";
import { ml } from "@/i18n/ml";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const error = state.error === "INACTIVE_OFFICER" ? ml.inactiveOfficer : state.error === "CONFIGURATION" ? ml.configurationError : state.error ? ml.invalidCredentials : null;
  return <form action={formAction} className="mt-8 space-y-5" noValidate>
    <div><label className="block text-sm font-semibold" htmlFor="email">{ml.email}</label><input aria-describedby={error ? "login-error" : undefined} autoComplete="username" className="focus-ring mt-2 min-h-12 w-full rounded-xl border border-[var(--border)] bg-white px-4 text-base outline-none" id="email" name="email" required type="email" /></div>
    <div><label className="block text-sm font-semibold" htmlFor="password">{ml.password}</label><div className="relative mt-2"><input aria-describedby={error ? "login-error" : undefined} autoComplete="current-password" className="focus-ring min-h-12 w-full rounded-xl border border-[var(--border)] bg-white px-4 pr-24 text-base outline-none" id="password" minLength={1} name="password" required type={showPassword ? "text" : "password"} /><button aria-label={showPassword ? ml.hidePassword : ml.showPassword} className="focus-ring absolute right-2 top-2 rounded-lg px-2 py-2 text-xs font-semibold text-[var(--brand)]" onClick={() => setShowPassword(!showPassword)} type="button">{showPassword ? "🙈" : "👁"}</button></div></div>
    {error && <p className="rounded-lg bg-[#fff3e0] px-3 py-2 text-sm text-[#8a4b00]" id="login-error" role="alert">{error}</p>}
    <button className="focus-ring min-h-12 w-full rounded-xl bg-[var(--brand-dark)] px-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">{pending ? ml.signingIn : ml.loginButton}</button>
  </form>;
}
