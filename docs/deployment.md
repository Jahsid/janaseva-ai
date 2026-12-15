# Deployment

The verified demonstration is deployed at <https://janaseva-ai-orcin.vercel.app/login>. The source repository is <https://github.com/Jahsid/janaseva-ai>.

## Vercel variables

| Variable | Purpose | Sensitivity | Required |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase SSR/browser endpoint | Browser-safe | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | Browser-safe | Yes |
| `GEMINI_API_KEY` | Server-side Gemini requests | Secret | For AI |
| `GEMINI_MODEL` | Gemini model, currently `gemini-2.5-flash` | Non-secret | Recommended |
| `SUPABASE_SERVICE_ROLE_KEY` | Restricted server-side AI log/audit RPC | Secret | For persisted AI logs |

Do not configure `DEMO_OFFICER_PASSWORD` in Vercel; it is local provisioning-only. Never use `NEXT_PUBLIC_` for Gemini or service-role credentials. Supabase migrations and demo accounts must exist before smoke testing.

## Local production check

```powershell
npm.cmd run build
npm.cmd run start
```

The application uses request-time rendering for authenticated routes and has no local filesystem persistence assumption.
