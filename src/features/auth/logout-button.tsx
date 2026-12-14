import { signOutAction } from "@/features/auth/actions";
import { ml } from "@/i18n/ml";

export function LogoutButton() {
  return <form action={signOutAction}><button className="focus-ring rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold text-[var(--brand-dark)]" type="submit">{ml.logout}</button></form>;
}
