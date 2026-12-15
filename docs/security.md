# Phase 1 security model

Phase 5 adds fixed prompts, minimized untrusted input, Zod output validation and server-side actor/stage/version rechecks. Gemini credentials never reach the browser and AI has no workflow mutation capability. The server-only service-role client is used only for the final AI log/timeline transaction because ordinary authenticated clients have no execute permission on `record_ai_assistance`.

## Implemented controls

- Environment variables are parsed with Zod; the service-role key is required only for provisioning and the server-only AI log/audit boundary, never for ordinary officer workflow operations.
- Privileged credentials are never imported by browser modules and are not included in `.env.example` with values.
- Active officer status is checked server-side through `profiles`; frontend role labels are presentation-only.
- Database RLS is enabled on `profiles`, `complaints`, `field_inspections`, `workflow_events` and `ai_assistance_logs`.
- Anonymous access is denied. Phase 2 mutation operations have no client policies and therefore default to denied.
- Field officers can select only assigned complaints and related inspection/audit/AI records. Reviewers and receiving officers have broader read access needed for their role.
- No policy permits update/delete of audit events or client-side role changes.
- Role lookup uses a `SECURITY DEFINER` function with a fixed `search_path`; execution is revoked from `public` and granted to `authenticated`.
- Provisioning is idempotent and restricted to the explicitly configured Supabase project.

## Known limitations and follow-up

- Live deployment and authenticated workflow checks were completed against the dedicated demonstration project. RLS and privileged-function boundaries remain subject to the documented synthetic-data test scope and should be rechecked before any real deployment.
- Complaint mutations now use restricted security-definer PostgreSQL functions; no service-role client is used for officer operations.
- PostgreSQL functions derive actors from `auth.uid()`, use a fixed search path, lock complaint rows and reject stale versions.
- Workflow functions revoke public execution and grant only to `authenticated`; normal officer mutations do not use the service-role key.
- Priority override functions derive the actor from `auth.uid()`, require an active receiving officer, validate intake/scrutiny state and expected version, and write the override plus audit event atomically.
- Service-role key rotation, MFA, rate limiting and centralized monitoring remain deployment responsibilities.
- `SUPABASE_SERVICE_ROLE_KEY` is required for live AI log persistence in this implementation; it must remain a server-only Vercel variable and is never used for ordinary complaint reads or workflow decisions.
- `npm audit --json` reports 3 Vitest-toolchain findings: 1 moderate path-traversal issue in `@vitest/mocker`, plus 2 critical `tinypool`/Vitest issues. The available automated fix upgrades Vitest to 5.1.2 (major). No force upgrade was applied; the test runner is local-only and not exposed as a service. Reassess the major upgrade before production CI.
