# Test results

## Latest recorded checks

| Check | Result |
|---|---|
| `npm.cmd run typecheck` | PASS |
| `npm.cmd run lint` | PASS |
| `npm.cmd test` | PASS — 19 tests |
| `npm.cmd run build` | PASS |
| `git diff --check` | PASS |
| `npm.cmd audit --omit=dev` | PASS — 0 production findings |

## Live verification

- Vercel deployment: verified at the URL in the README.
- Supabase migrations: all five applied.
- Officer accounts: three active synthetic accounts verified.
- Complaint registration: browser-verified.
- Workflow: approval, rejection and return verified.
- Gemini: scrutiny and final-review assistance verified; four persisted AI requests recorded with approximately 4.292 seconds average latency.
- Field-stage AI: pending last confirmation.

Full development-tool audit findings remain documented in `docs/security.md`; no force upgrade was applied.
