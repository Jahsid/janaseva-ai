# Architecture

Phase 5 keeps AI behind the authenticated `/api/ai/assistance` boundary. It uses fixed stage strategies, bounded server context, validated Gemini JSON and no agent/tool loop.

Janaseva AI uses a modular monolith: Next.js App Router serves the Malayalam UI, route handlers and server actions; Supabase provides Auth and PostgreSQL with RLS; Gemini is called only by a server-side AI service. No Express, microservices, Docker, vector database, LangChain or multi-agent layer is planned.

```mermaid
flowchart LR
  Browser[Officer browser] --> Next[Next.js App Router]
  Next --> Auth[Supabase Auth]
  Next --> DB[(Supabase PostgreSQL + RLS)]
  Next --> AI[Server-side Gemini service]
  AI --> Gemini[Gemini API]
```

All business mutations pass through server-side authorization and Zod validation. AI output is a suggestion stored with model metadata; only an authorized officer can submit a workflow transition.

Phase 1 implements separate browser, SSR server and provisioning-only admin Supabase clients. Phase 2 adds transactional workflow functions; Phase 3 adds bounded server-side priority retrieval; Phase 4 adds a reusable responsive `AppShell` and shared loading/empty/error/status components. Authenticated users receive only role-aware RLS reads outside the restricted database functions.
