export type AiErrorCode = "UNAVAILABLE" | "TIMEOUT" | "RATE_LIMITED" | "PROVIDER" | "INVALID_OUTPUT";
export class AiServiceError extends Error {
  constructor(public readonly code: AiErrorCode, message: string = code) { super(message); this.name = "AiServiceError"; }
}
