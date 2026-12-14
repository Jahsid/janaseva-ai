import Link from "next/link";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth";
import { CreateComplaintForm } from "@/features/complaints/create-form";
import { AppShell } from "@/components/layout/app-shell";

export default async function NewComplaintPage() {
  await connection();
  const { profile } = await requireRole(["RECEIVING_OFFICER"]);
  return <AppShell profile={profile}><div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8"><Link className="focus-ring text-sm font-semibold text-[var(--brand)]" href="/complaints">← പരാതികളിലേക്ക് മടങ്ങുക</Link><section className="mt-5 rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8"><p className="text-sm font-semibold text-[var(--brand)]">പുതിയ പരാതി</p><h1 className="mt-1 text-3xl font-bold">പരാതി രജിസ്റ്റർ ചെയ്യുക</h1><p className="mt-2 text-sm leading-6 text-[var(--muted)]">സിന്തറ്റിക് ഡെമോൺസ്ട്രേഷൻ ഡാറ്റ മാത്രം ഉപയോഗിക്കുക. ആവശ്യമായ ഫീൽഡുകൾ * അടയാളപ്പെടുത്തിയിരിക്കുന്നു.</p><div className="mt-8"><CreateComplaintForm /></div></section></div></AppShell>;
}
