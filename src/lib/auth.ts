import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { OfficerRole, Profile } from "@/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function getCurrentOfficer(client?: SupabaseClient): Promise<{ user: { id: string; email?: string }; profile: Profile } | null> {
  try {
    const supabase = client ?? await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).eq("is_active", true).single();
    if (!profile) return null;
    return { user: { id: user.id, email: user.email }, profile: profile as Profile };
  } catch {
    return null;
  }
}

export async function requireOfficer() {
  const officer = await getCurrentOfficer();
  if (!officer) redirect("/login");
  return officer;
}

export async function requireRole(roles: OfficerRole[]) {
  const officer = await requireOfficer();
  if (!roles.includes(officer.profile.role)) redirect("/dashboard?error=forbidden");
  return officer;
}
