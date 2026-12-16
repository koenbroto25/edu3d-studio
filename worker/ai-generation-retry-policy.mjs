const RETRYABLE_PROVIDER_CODES = new Set([
  "transient",
  "provider-error",
  "quota"
]);

const RETRYABLE_TRANSPORT_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EPIPE",
  "EAI_AGAIN",
  "ENETUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_SOCKET"
]);

const RETRYABLE_DATABASE_CODES = new Set([
  "40001", // serialization_failure
  "40P01", // deadlock_detected
  "53300", // too_many_connections
  "57P01", // admin_shutdown
  "57P02", // crash_shutdown
  "57P03"  // cannot_connect_now
]);

/**
 * Retry only failures with an explicit transient signal.
 * Unknown, validation, authorization, configuration and review failures fail closed.
 */
export function isRetryableAiFailure(value) {
  const code = typeof value === "string"
    ? value
    : value && typeof value === "object"
      ? String(value.code ?? value.message ?? "")
      : "";

  if (RETRYABLE_PROVIDER_CODES.has(code) || RETRYABLE_TRANSPORT_CODES.has(code)
    || RETRYABLE_DATABASE_CODES.has(code)) return true;

  // PostgreSQL connection exception class (08xxx).
  if (/^08[0-9A-Z]{3}$/.test(code)) return true;

  return false;
}
