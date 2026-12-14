# Janaseva AI – ജനസേവ AI

Malayalam-first, AI-assisted drinking-water grievance workflow prototype for an independent Kenpath demonstration. It is not an official Kerala Government or Kerala Water Authority application.

## Live application

No public deployment URL is available. Supabase, Gemini, GitHub and Vercel access were unavailable in the execution environment, so deployment and live acceptance remain blocked.

## Problem statement

Water-shortage and leakage complaints require intake review, field verification, evidence review and clear history. Janaseva AI supports receiving officers, field officers and reviewing officers with a server-validated workflow and contextual AI suggestions that reduce drafting effort while keeping every decision with an officer.

## Government service research

The prototype is informed by official KWA material: [KWA consumer grievances](https://kwa.kerala.gov.in/ml/consumer-grievances/), [Aqualoom](https://aqualoomnew.kwa.kerala.gov.in/) and the [KWA Administrative Report](https://kwa.kerala.gov.in/wp-content/uploads/2026/01/Administrative-report-2024-25-Approved.pdf). Public sources support the service domain and organizational context, but do not establish this prototype’s officer roles, routing rules, SLAs or priority weights. Those are explicitly demonstration assumptions; see [docs/government-process-research.md](docs/government-process-research.md).

## Target users

- Receiving officer: registers complaints, performs initial scrutiny, reviews priority signals and assigns field work.
- Field officer: inspects assigned complaints and records observations, corrective action and evidence.
- Reviewing officer: assesses submitted documentation and independently approves, rejects or returns complaints.

## Application workflow

```mermaid
flowchart LR
  A[Complaint received] --> B[Initial scrutiny]
  B --> C[Field verification]
  C --> D[Final review]
  D --> E[Approve / resolved]
  D --> F[Reject]
  D --> G[Return for evidence]
  G --> C
```

## Core features

The local implementation includes Supabase Auth and RLS, role-aware dashboard and prioritized complaint queue, deterministic priority scoring and overrides, transactional workflow transitions, inspection history, append-only audit timeline, Malayalam-first responsive screens, synthetic seed data and idempotent demo-account provisioning.

## AI assistance

The server-only Gemini service provides structured, editable suggestions for initial scrutiny, field inspection/checklist and final review. Prompts are versioned, case text is untrusted input, output is Zod-validated, context is minimized and recommendations are tied to complaint versions. AI cannot approve, reject, return, assign, change priority or submit inspection findings. Missing configuration leaves the manual workflow available.

## Malayalam-first experience

Malayalam is the default language for login, navigation, workflow labels, AI status and officer guidance. The shell is responsive for field-worker screens. English support is partial and should not be treated as complete bilingual localization.

## Architecture

```mermaid
flowchart LR
  Browser[Officer browser] --> Next[Next.js App Router]
  Next --> Auth[Supabase Auth]
  Next --> DB[(PostgreSQL + RLS)]
  Next --> WF[Transactional workflow functions]
  Next --> AI[Server-only Gemini service]
  AI --> Log[Restricted AI log/audit RPC]
  AI --> Gemini[Google Gemini]
```

## Database design

```mermaid
erDiagram
  profiles ||--o{ complaints : creates_or_assigns
  complaints ||--o{ field_inspections : has
  complaints ||--o{ workflow_events : records
  complaints ||--o{ ai_assistance_logs : receives
  profiles ||--o{ field_inspections : performs
  profiles ||--o{ ai_assistance_logs : requests
```

Five migrations are included: four base/Phase 5 migrations plus corrective AI logging-boundary hardening. See [docs/database-design.md](docs/database-design.md) and [docs/supabase-setup.md](docs/supabase-setup.md).

## Technical decisions

Next.js App Router keeps the prototype simple and deployable. Supabase provides Auth, PostgreSQL and RLS. The modular monolith avoids unnecessary service orchestration. PostgreSQL transactions and row locks protect workflow/audit consistency; the state machine prevents invalid transitions. Deterministic priority scoring stays explainable and cannot be replaced by AI suggestions. Structured Gemini output is validated before display. AI has no workflow tools, and append-only audit events separate human decisions from assistance. A server-only service-role boundary is used only for validated AI log/timeline persistence; this is a deliberate privileged-credential trade-off documented in [docs/security.md](docs/security.md).

## Impact and evaluation

No live Gemini evaluation or human timing experiment was possible. The evaluation rubric, 12 synthetic cases and manual-versus-AI experiment design are documented in [docs/ai-evaluation.md](docs/ai-evaluation.md) and [docs/impact-evaluation.md](docs/impact-evaluation.md). No efficiency improvement is claimed.

## Security and privacy

Authentication, officer roles, complaint access, workflow transitions and priority overrides are checked server-side and in PostgreSQL functions. RLS protects reads; ordinary clients cannot execute the privileged AI logging RPC. Gemini and service-role keys are server-only. Synthetic data is required. Complaint text is treated as untrusted prompt content; prompt injection cannot be completely eliminated through prompting alone.

## Local setup (Windows PowerShell)

Prerequisites: Node.js 20+ and a dedicated Supabase demonstration project.

```powershell
npm install
Copy-Item .env.example .env.local
# Edit .env.local with the required values for the dedicated Supabase demonstration project
# Apply migrations 202612140001 through 202612140005 in order
npm run provision:demo
# Run supabase/seed.sql in the same project
npm run dev
```

`provision:demo` uses Node.js 22's native `--env-file=.env.local` support. It validates the three provisioning variables without printing their values, then creates or updates only the three synthetic officer accounts. Keep `.env.local` untracked.

Required runtime variables are documented in [.env.example](.env.example) and [docs/deployment.md](docs/deployment.md). Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` before handoff.

## Demonstration guide

Use the synthetic accounts `receiving@janaseva.example`, `field@janaseva.example` and `review@janaseva.example` after private provisioning. Follow [docs/demo-guide.md](docs/demo-guide.md). Passwords are intentionally not committed.

## Known limitations

This is a simplified workflow, not an official KWA process. It uses synthetic data, bounded dashboard queries and limited public research. English localization is partial. Live Supabase/Gemini, browser/mobile, accessibility, GitHub and Vercel verification are pending. AI can be unreliable and must be reviewed. Three development-tool audit findings remain in Vitest; production dependencies have no audit findings. The small evaluation set cannot establish operational effectiveness.

## Future improvements

Complete live integration and browser testing, conduct stakeholder validation, run a larger controlled evaluation, improve accessibility and complete English localization.

## Disclaimer

Janaseva AI is an independent demonstration prototype. It is not an official Kerala Government or Kerala Water Authority application.
