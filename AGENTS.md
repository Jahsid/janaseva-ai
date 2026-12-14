# Janaseva AI engineering notes

Janaseva AI is an independent Malayalam-first demonstration prototype for KWA-related grievance workflow. Use synthetic data only. Do not present it as an official Kerala government application.

## Development rules

- Keep the modular monolith simple: Next.js App Router, TypeScript, Tailwind, Supabase, Gemini.
- Validate input and workflow transitions on the server. AI suggestions never make decisions.
- Preserve append-only audit history and use atomic database transactions for workflow changes.
- Never commit secrets or real citizen data. Use `.env.local`, based on `.env.example`.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before handoff.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
