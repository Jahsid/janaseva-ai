# Supabase setup

## 1. Create a dedicated demonstration project

Create a Supabase project specifically for Janaseva AI. Do not use a production or unrelated project. Copy the project URL and publishable key into `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

The browser and server SSR clients use only these values. The service-role key is server-only and is needed only for account provisioning:

```env
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DEMO_OFFICER_PASSWORD=use-a-long-local-secret
```

## 2. Apply the schema

Run the files in filename order in the Supabase SQL Editor or through the Supabase CLI: the four Phase 1–5 migrations plus corrective `202612140005_ai_logging_boundary_hardening.sql`. Review the SQL before applying. Do not rerun a partially applied migration blindly; inspect the project migration history first. The corrective migration removes authenticated RPC access to AI log persistence and grants it only to `service_role`.

If the CLI is not linked, open the dedicated project’s Supabase Dashboard → SQL Editor and run each migration file as a separate query in this order. The Supabase publishable/service-role API keys cannot execute arbitrary DDL. Automated CLI execution requires `supabase login` plus `supabase link --project-ref <project-ref>`, or `supabase db push --db-url <postgres-connection-string>` with the database password. Neither an access token nor a database connection string/password is configured in this workspace. After each successful query, continue to the next file; do not run the seed until the fifth migration succeeds.

## 3. Provision synthetic officers

After the migration is applied:

```powershell
npm run provision:demo
```

This command uses Node.js 22's native `--env-file=.env.local` support. It validates `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `DEMO_OFFICER_PASSWORD` without printing their values. It is idempotent: it creates or updates exactly the three documented synthetic accounts and upserts their profiles in the explicitly configured dedicated demonstration project. Keep `.env.local`, `SUPABASE_SERVICE_ROLE_KEY` and `DEMO_OFFICER_PASSWORD` out of Git and CI logs. After provisioning, verify the three accounts and profiles in Supabase before loading the seed.

## 4. Load synthetic complaints

Run `supabase/seed.sql` in the same dedicated demonstration project. It inserts 12 labelled synthetic complaints after the profiles exist. It does not reset or delete existing data.
