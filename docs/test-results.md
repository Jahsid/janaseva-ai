# Phase 6 test results

## Local

| Check | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS — 14 tests |
| `npm run build` | PASS |
| `git diff --check` | PASS; existing line-ending warnings |
| `npm audit --omit=dev` | PASS — 0 vulnerabilities |
| `npm audit` | FAIL — 3 existing Vitest dev-tool findings (1 moderate, 2 critical); fix requires breaking Vitest 5 upgrade |

Local public route smoke (`/`, `/login`, `/api/health`, `/dashboard`, `/complaints`) returned HTTP 200; authenticated behavior was not claimed. Live Supabase, Gemini, browser, RLS, migration, provisioning and deployment checks are BLOCKED because no credentials or deployment authorization are configured. No live result is inferred from local tests.

`npm run provision:demo` was attempted and correctly stopped with the documented missing-environment error. No account, database or external state was changed.

Current provisioning attempt: environment loading and validation PASS; Supabase request FAIL/BLOCKED with `not_admin`, indicating the configured service key is not an admin service-role key. Database REST schema check FAIL with `PGRST205` because `public.profiles` does not exist. Migration execution and account/profile verification are BLOCKED pending SQL Editor access, Supabase CLI authentication/linking, or a database connection string/password.

Database initialization update: corrected Migration 5, dry-run showed only `202612140005` pending, and `supabase db push` applied it successfully. Final `supabase migration list` shows all five migrations remote. REST checks returned HTTP 200 for all five application tables. Provisioning and real password/session tests passed for all three officer roles. Seed and workflow integration remain pending.

Live application integration update: created three synthetic test complaints through authenticated workflow RPCs. One completed RESOLVED after return/resubmission with two preserved inspections; one completed REJECTED; one remains RECEIVED. Priority override/removal, stale-version conflict and field-officer unauthorized approval checks passed. Local public routes returned `/` 200, `/login` 200, `/api/health` 200 and anonymous `/dashboard` 307. Browser automation and application-level AI route verification were not completed; the attempted SSR-cookie route request returned 401 and created no AI log.

Final UI correction verification: global theme contrast tokens were corrected; typecheck PASS, lint PASS, build PASS, tests PASS (14), production audit PASS (0 vulnerabilities), and diff check PASS with existing line-ending warnings. No browser automation executable is installed in the workspace, so screenshot-based WCAG/mobile verification remains NOT RUN.
