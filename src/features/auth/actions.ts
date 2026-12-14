"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginInputSchema } from "@/lib/validators/auth";

export type LoginState = { error?: "INVALID_CREDENTIALS" | "INACTIVE_OFFICER" | "CONFIGURATION" };

export async function signInAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const values = loginInputSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!values.success) return { error: "INVALID_CREDENTIALS" };
  let supabase;
  try { supabase = await createClient(); } catch { return { error: "CONFIGURATION" }; }
  const { data, error } = await supabase.auth.signInWithPassword(values.data);
  if (error || !data.user) return { error: "INVALID_CREDENTIALS" };
  const { data: profile } = await supabase.from("profiles").select("is_active").eq("id", data.user.id).single();
  if (!profile?.is_active) {
    await supabase.auth.signOut();
    return { error: "INACTIVE_OFFICER" };
  }
  redirect("/dashboard");
}

export async function signOutAction() {
  try { const supabase = await createClient(); await supabase.auth.signOut(); } catch { /* An absent session is already signed out. */ }
  redirect("/login");
}
