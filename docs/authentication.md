# Authentication architecture

Supabase Auth is the only identity provider. The browser client uses the publishable key. The server client uses `@supabase/ssr`, reads/writes the Supabase auth cookie through Next.js cookies, and verifies users with `auth.getUser()` rather than trusting a decoded client token.

`src/proxy.ts` refreshes the session and redirects unauthenticated requests to `/login` for `/dashboard`. The dashboard page independently calls `requireOfficer()`, which verifies the authenticated user and loads an active row from `profiles`. Login also checks active status and signs out an inactive officer immediately.

There is no public registration, social login, OTP flow or application-managed password storage. Logout is a server action. The account provisioning script uses the service-role key only in a server-side Node process.
