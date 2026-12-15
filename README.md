# Janaseva AI – ജനസേവ AI

Malayalam-first, AI-assisted drinking-water grievance workflow prototype for the Kenpath Full Stack AI Engineer assignment. Janaseva AI is an independent demonstration and is not an official Kerala Government or Kerala Water Authority application.

## Live application and repository

- Application: <https://janaseva-ai-orcin.vercel.app/login>
- Repository: <https://github.com/Jahsid/janaseva-ai>

The deployed demonstration uses synthetic complaints and synthetic officer accounts only.

## Problem and service research

Drinking-water shortage and leakage complaints require intake review, field verification, evidence review and an accountable decision history. The prototype supports receiving officers, field officers and reviewing officers with a bounded, server-validated workflow.

The service domain is informed by official public sources:

- [KWA consumer grievances](https://kwa.kerala.gov.in/ml/consumer-grievances/)
- [KWA Aqualoom portal](https://aqualoomnew.kwa.kerala.gov.in/)
- [KWA Administrative Report 2024–25](https://kwa.kerala.gov.in/wp-content/uploads/2026/01/Administrative-report-2024-25-Approved.pdf)

These sources establish the public service context, not the exact internal workflow implemented here. Officer roles, routing rules, priority weights and SLA assumptions are demonstration proposals; see [government-process-research.md](docs/government-process-research.md).

## Target users and workflow

- Receiving officer: registers complaints, performs initial scrutiny, reviews priority signals and assigns field work.
- Field officer: inspects assigned complaints and records observations, corrective action and textual evidence.
- Reviewing officer: assesses documentation and independently approves, rejects or returns complaints.

```mermaid
flowchart LR
  A[Complaint received] --> B[Initial scrutiny]
  B --> C[Field verification]
  C --> D[Final review]
  D --> E[Approve / resolved]
  D --> F[Reject]
  D --> G[Return for correction]
  G --> C
```

## Core features

- Supabase Auth with active officer profiles and role authorization.
- PostgreSQL RLS and transactional workflow functions.
- Prioritized complaint dashboard with deterministic, explainable scoring and officer overrides.
- Scrutiny, field verification and final review stages.
- Preserved inspection history and append-only activity timeline.
- Malayalam-first responsive interface with partial English switching.
- Idempotent demo-account provisioning and synthetic seed data.

## Contextual AI assistance

The server-only Gemini service uses `gemini-2.5-flash` and versioned prompts for:

- Initial scrutiny: summary, missing information, priority suggestion and draft remarks.
- Field verification: inspection checklist and inspection-report drafting from entered observations.
- Final review: evidence assessment, missing evidence and draft review remarks.

Responses are structured, Zod-validated, bounded and tied to the complaint version. Officers can edit, copy or apply drafts to an existing form, but must independently submit every workflow action. AI cannot approve, reject, return, assign, change authoritative priority or submit inspection findings.

## Architecture

```mermaid
flowchart LR
  Browser[Officer browser] --> Next[Next.js App Router]
  Next --> Auth[Supabase Auth]
  Next --> DB[(PostgreSQL + RLS)]
  Next --> WF[Transactional workflow functions]
  Next --> AI[Server-only AI service]
  AI --> Gemini[Google Gemini]
  AI --> Log[Restricted AI log and audit RPC]
```

The application is a modular monolith. PostgreSQL transactions and row locks protect workflow/audit consistency. AI has no tools or workflow mutation capability. A server-only service-role boundary is used only for validated AI log/timeline persistence; this trade-off is documented in [security.md](docs/security.md).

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

Five migrations are included in `supabase/migrations/`, including AI logging-boundary hardening. See [database-design.md](docs/database-design.md) and [supabase-setup.md](docs/supabase-setup.md).

## Security and privacy

Officer identity and role are derived server-side. RLS governs reads, PostgreSQL functions validate workflow actors and expected versions, and audit history is append-only to ordinary clients. Gemini and service-role credentials remain server-side. Complaint text is treated as untrusted prompt content; prompt injection cannot be completely eliminated through prompting alone. The public demonstration uses synthetic data and is not approved for real citizen records.

## Evaluation and impact

At the last verified run:

- 19 automated tests passed.
- Four live AI requests were persisted successfully.
- Recorded average AI latency was approximately 4.292 seconds.
- Live scrutiny and final-review AI assistance were verified.
- Field-stage AI verification remained pending.
- No workload-reduction claim is made. A future manual-versus-AI study is defined in [impact-evaluation.md](docs/impact-evaluation.md).

The evaluation uses expected properties rather than exact generated sentences. A small synthetic evaluation cannot establish real-world government effectiveness.

## Local setup (Windows PowerShell)

Prerequisites: Node.js 22+, npm, a dedicated Supabase demonstration project and a Gemini API key for AI features.

```powershell
npm install
Copy-Item .env.example .env.local
# Edit .env.local; never commit it
# Apply migrations 202612140001 through 202612140005 in order
npm.cmd run provision:demo
# Execute supabase/seed.sql in the same dedicated project
npm.cmd run dev
```

Required variables are listed in [.env.example](.env.example). `DEMO_OFFICER_PASSWORD` is provisioning-only and must not be configured in Vercel. Run the final checks before handoff:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

## Demonstration guide

Use the privately provisioned accounts:

- `receiving@janaseva.example` — receiving officer
- `field@janaseva.example` — field officer
- `review@janaseva.example` — reviewing officer

Do not publish the shared password. Follow [demo-guide.md](docs/demo-guide.md) to create a synthetic complaint, generate stage-specific assistance, edit drafts and independently complete workflow actions.

## Documentation

- [Architecture](docs/architecture.md)
- [Workflow](docs/workflow.md)
- [AI design](docs/ai-design.md)
- [Security](docs/security.md)
- [Supabase setup](docs/supabase-setup.md)
- [Gemini setup](docs/gemini-setup.md)
- [Deployment](docs/deployment.md)
- [Test results](docs/test-results.md)
- [Assignment traceability](docs/assignment-traceability.md)

## Known limitations

- The workflow is a simplified proposal, not verified KWA internal procedure.
- Demonstration data is synthetic.
- English localization is partial; Malayalam is the default.
- Field-stage AI verification was pending at the last confirmed evaluation.
- No officer interviews or private operational records were used.
- AI suggestions require human review and may be incomplete or incorrect.
- The dashboard uses bounded queries.
- Development-tool audit findings remain documented; production dependencies had no findings in the last check.
- No formal accessibility audit or broad mobile study is claimed.

## Disclaimer

Janaseva AI is an independent demonstration prototype. It is not an official Kerala Government or Kerala Water Authority application.
