# Gemini setup

Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` (default `gemini-2.5-flash`). The key is server-only and must not use a `NEXT_PUBLIC_` prefix. Live AI logging also requires the server-only `SUPABASE_SERVICE_ROLE_KEY`, used only for the restricted log/audit RPC. Missing configuration disables AI assistance without disabling complaint workflow.

Apply Supabase migrations in order, including `202612140004_ai_assistance_phase5.sql`. Live connectivity and Malayalam response checks require configured Gemini and Supabase credentials.
