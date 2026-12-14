import { z } from "zod";

const configSchema = z.object({ model: z.string().trim().min(1).max(120), apiKey: z.string().trim().min(1) });

export function getGeminiConfig() {
  const parsed = configSchema.safeParse({ model: process.env.GEMINI_MODEL || "gemini-2.5-flash", apiKey: process.env.GEMINI_API_KEY });
  return parsed.success ? parsed.data : null;
}

export const AI_LIMITS = { timeoutMs: 20_000, maxInputChars: 18_000, maxOutputChars: 14_000, maxRequestsPerMinute: 8 } as const;
