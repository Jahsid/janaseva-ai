import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.DEMO_OFFICER_PASSWORD;
const requiredVariables = {
  NEXT_PUBLIC_SUPABASE_URL: url,
  SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey,
  DEMO_OFFICER_PASSWORD: password,
};
const missingVariables = Object.entries(requiredVariables)
  .filter(([, value]) => !value?.trim())
  .map(([name]) => name);
if (missingVariables.length > 0) {
  throw new Error(`Missing required provisioning environment variable(s): ${missingVariables.join(", ")}. Configure them in the untracked .env.local for the dedicated Supabase demonstration project.`);
}
try {
  new URL(url);
} catch {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL must be a valid Supabase project URL.");
}

const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
const officers = [
  { email: "receiving@janaseva.example", full_name: "അനൂപ് കുമാർ", role: "RECEIVING_OFFICER", office_name: "തിരുവനന്തപുരം സെക്ഷൻ ഓഫീസ്" },
  { email: "field@janaseva.example", full_name: "മീനാക്ഷി നായർ", role: "FIELD_OFFICER", office_name: "തിരുവനന്തപുരം സെക്ഷൻ ഓഫീസ്" },
  { email: "review@janaseva.example", full_name: "രാഹുൽ മേനോൻ", role: "REVIEWING_OFFICER", office_name: "തിരുവനന്തപുരം ഡിവിഷൻ ഓഫീസ്" },
];

async function findUser(email) {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) {
      if (error.code === "not_admin" || error.status === 403) {
        throw new Error("Supabase rejected the admin request. SUPABASE_SERVICE_ROLE_KEY must be the service-role key for the dedicated demonstration project.");
      }
      throw new Error(`Supabase account lookup failed: ${error.code ?? "request_error"}. Check the dedicated project URL and network access.`);
    }
    const user = data.users.find((candidate) => candidate.email?.toLowerCase() === email);
    if (user) return user;
    if (data.users.length < 100) return null;
  }
  return null;
}

for (const officer of officers) {
  let user = await findUser(officer.email);
  if (!user) {
    const result = await admin.auth.admin.createUser({ email: officer.email, password, email_confirm: true });
    if (result.error) throw result.error;
    user = result.data.user;
  } else {
    const result = await admin.auth.admin.updateUserById(user.id, { password, email_confirm: true });
    if (result.error) throw result.error;
  }
  const { error } = await admin.from("profiles").upsert({ id: user.id, full_name: officer.full_name, role: officer.role, office_name: officer.office_name, is_active: true }, { onConflict: "id" });
  if (error) throw error;
  console.log(`Provisioned ${officer.email} (${officer.role})`);
}

console.log("Demo account provisioning complete. Run supabase/seed.sql separately for synthetic complaints.");
