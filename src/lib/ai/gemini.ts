import { GoogleGenAI } from "@google/genai";
import { getGeminiConfig, AI_LIMITS } from "@/lib/ai/config";
import { AiServiceError } from "@/lib/ai/errors";

export async function generateGeminiJson(prompt: string, responseSchema: Record<string, unknown>) {
  const config = getGeminiConfig();
  if (!config) throw new AiServiceError("UNAVAILABLE");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_LIMITS.timeoutMs);
  const started = Date.now();
  try {
    const client = new GoogleGenAI({ apiKey: config.apiKey });
    const result = await client.models.generateContent({
      model: config.model,
      contents: prompt,
      config: { responseMimeType: "application/json", responseSchema, maxOutputTokens: 1800, temperature: 0.2, abortSignal: controller.signal },
    });
    const text = result.text?.trim();
    if (!text) throw new AiServiceError("PROVIDER", "Empty model response");
    if (text.length > AI_LIMITS.maxOutputChars) throw new AiServiceError("INVALID_OUTPUT", "Response exceeded the safety limit");
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { throw new AiServiceError("INVALID_OUTPUT", "Model returned invalid JSON"); }
    return { parsed, model: config.model, latencyMs: Date.now() - started, usage: result.usageMetadata ?? null };
  } catch (error) {
    if (error instanceof AiServiceError) throw error;
    if (controller.signal.aborted) throw new AiServiceError("TIMEOUT");
    const message = error instanceof Error ? error.message.toLowerCase() : "provider error";
    if (message.includes("429") || message.includes("quota") || message.includes("rate")) throw new AiServiceError("RATE_LIMITED");
    throw new AiServiceError("PROVIDER");
  } finally { clearTimeout(timer); }
}
