# Deployment

## Vercel

Use the repository root as the Vercel project root and the existing Next.js build. Configure these variables in the Vercel project settings:

| Variable | Purpose | Sensitivity | Required |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL for SSR/browser clients | Browser-safe | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | Browser-safe | Yes |
| `GEMINI_API_KEY` | Server-side Gemini requests | Secret | For AI |
| `GEMINI_MODEL` | Configured Gemini model | Non-secret | Optional |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only AI log/audit RPC | Secret | For persisted AI logs |

`DEMO_OFFICER_PASSWORD` is local provisioning-only and should not be configured in Vercel. Never expose service-role or Gemini keys with `NEXT_PUBLIC_` names. Apply migrations and provision demo users before smoke testing. No public deployment was performed in this environment because credentials and deployment authorization were unavailable.
