/**
 * Provider error classification and sanitization helper.
 *
 * AI handlers (generate, tts, voiceover) call external Gemini APIs. When the
 * provider returns a non-ok response, the raw response body may contain API
 * keys, internal endpoints, or stack traces. This helper produces stable,
 * sanitized client-facing error messages and correct HTTP status codes
 * without echoing any provider-internal detail.
 *
 * The same helper is used by all three AI handlers and by the regression
 * tests in provider-errors.test.mjs, so the test verifies the actual
 * implementation behavior rather than a copy of the message strings.
 */

export type ProviderService = "ai" | "audio";

export interface ProviderErrorResponse {
  /** HTTP status code to return to the client. */
  status: number;
  /** Sanitized user-facing error message (Indonesian). */
  message: string;
}

/**
 * Classify a provider HTTP status into a client-safe status and message.
 *
 * - 429 → 429 with rate-limit message
 * - 5xx → 502 with generic provider-failure message
 * - other non-ok → 400 with generic provider-failure message
 *
 * The message never contains the raw provider status code, response body,
 * API keys, or internal endpoint details.
 */
export function classifyProviderError(providerStatus: number, service: ProviderService): ProviderErrorResponse {
  const isRateLimit = providerStatus === 429;
  const status = isRateLimit ? 429 : providerStatus >= 500 ? 502 : 400;
  const label = service === "ai" ? "AI" : "audio";
  const message = isRateLimit
    ? `Layanan ${label} sedang mencapai batas penggunaan. Coba kembali nanti.`
    : `Layanan ${label} tidak dapat memproses permintaan. Periksa konfigurasi server atau coba kembali.`;
  return { status, message };
}

/**
 * Error thrown by voiceover's synthesize() when the provider rejects a request.
 * Carries the classified HTTP status so the handler does not need to regex-match
 * the sanitized message to determine the response code.
 */
export interface ProviderError extends Error {
  providerStatus: number;
  httpStatus: number;
}

/**
 * Throw a ProviderError with the classified status and sanitized message.
 * Used by voiceover's synthesize() so the handler catch block can read
 * httpStatus directly instead of regex-matching the message text.
 */
export function throwProviderError(providerStatus: number, service: ProviderService): never {
  const { status, message } = classifyProviderError(providerStatus, service);
  const error = new Error(message) as ProviderError;
  error.providerStatus = providerStatus;
  error.httpStatus = status;
  error.name = "ProviderError";
  throw error;
}

/**
 * Type guard: returns true if the error was created by throwProviderError.
 */
export function isProviderError(error: unknown): error is ProviderError {
  return error instanceof Error && typeof (error as ProviderError).httpStatus === "number";
}
