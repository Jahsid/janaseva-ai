# Phase 7 release checklist

- [x] Dedicated Supabase project configured; REST/Auth endpoint reachable.
- [x] Five migrations applied; table/API checks verified. Detailed SQL privilege inspection is limited by CLI dump requiring Docker.
- [x] Three synthetic officer accounts provisioned and tested with real password login.
- [ ] `supabase/seed.sql` loaded and reviewed — BLOCKED; current data contains 3 clearly labeled live test complaints instead.
- [ ] Gemini model/key configured and all three assistance stages tested — BLOCKED.
- [x] Service-role key restricted to the AI logging boundary in code/migrations.
- [ ] Complete workflow, return, rejection, concurrency and priority scenarios tested live — BLOCKED.
- [ ] Browser/mobile smoke checks completed — NOT RUN.
- [x] Local typecheck, lint, tests, build and production audit recorded.
- [x] Global readability/theme correction builds and lint-checks successfully.
- [ ] Application-level Gemini assistance/logging verified; provider-only structured check passed, local authenticated route returned 401.
- [ ] Full audit findings reviewed — FAIL/known development-tool findings remain.
- [ ] GitHub repository published — BLOCKED; no remote.
- [ ] Vercel deployment and deployed workflow verified — BLOCKED.
- [x] No `.env.local`, secrets, build artifacts or unrelated files are present in workspace status.

Full submission readiness remains BLOCKED until the unchecked external items are completed.
