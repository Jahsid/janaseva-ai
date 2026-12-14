import { requireOfficer } from "@/lib/auth";
import { AppShell } from "@/components/layout/app-shell";

export default async function ComplaintLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireOfficer();
  return <AppShell profile={profile}>{children}</AppShell>;
}
