import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentOfficer } from "@/lib/auth";
import { requestAssistance } from "@/features/ai-assistance/service";
import { AiServiceError } from "@/lib/ai/errors";
import { getPublicEnv } from "@/lib/env";
import { z } from "zod";
const bodySchema = z.object({ complaintId: z.string().uuid(), operation: z.string().max(40) });
export async function POST(request: NextRequest) {
  const env = getPublicEnv();
  const refreshedCookies: Array<{ name: string; value: string; options?: Record<string, unknown> }> = [];
  const supabase = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => refreshedCookies.push({ name, value, options }));
      },
    },
  });
  const officer = await getCurrentOfficer(supabase); if (!officer) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  const body = bodySchema.safeParse(await request.json().catch(() => null)); if (!body.success) return NextResponse.json({ error: "VALIDATION" }, { status: 400 });
  try {
    const result = NextResponse.json(await requestAssistance({ id: officer.profile.id, role: officer.profile.role }, body.data.complaintId, body.data.operation, supabase));
    refreshedCookies.forEach(({ name, value, options }) => result.cookies.set(name, value, options));
    return result;
  } catch (error) { const code = error instanceof AiServiceError ? error.code : "PROVIDER"; const status = code === "RATE_LIMITED" ? 429 : code === "UNAVAILABLE" ? 503 : code === "TIMEOUT" ? 504 : code === "INVALID_OUTPUT" ? 502 : 400; return NextResponse.json({ error: code }, { status }); }
}
