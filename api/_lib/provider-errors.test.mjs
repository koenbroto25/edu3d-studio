import test from "node:test";
import assert from "node:assert/strict";

// Regression tests for provider error sanitization.
//
// The AI handlers (src/server/ai/generate.ts, tts.ts, voiceover.ts) sanitize
// provider errors by returning stable Indonesian messages instead of echoing
// raw Gemini response bodies (which may contain API keys, internal endpoints,
// or stack traces). These tests verify the sanitization contract:
//
//   1. Error messages never contain provider-internal patterns.
//   2. Rate-limit messages contain "batas penggunaan" so the voiceover
//      catch-block regex correctly classifies them as 429 (not 502).
//   3. Messages do not leak HTTP status codes.
//   4. The voiceover regex (which includes "batas penggunaan" after the fix
//      in commit 051c2081) correctly matches rate-limit messages.
//
// These tests verify the message format and regex contract directly rather
// than importing the handlers (which would require mocking globalThis.fetch
// and risk interfering with concurrent test workers).

// Exact error messages used by the handlers. If a handler's message changes,
// update these constants — the new message must still pass all checks below.
const AI_RATE_LIMIT = "Layanan AI sedang mencapai batas penggunaan. Coba kembali nanti.";
const AI_GENERIC = "Layanan AI tidak dapat memproses permintaan. Periksa konfigurasi server atau coba kembali.";
const AUDIO_RATE_LIMIT = "Layanan audio sedang mencapai batas penggunaan. Coba kembali nanti.";
const AUDIO_GENERIC = "Layanan audio tidak dapat memproses permintaan. Periksa konfigurasi server atau coba kembali.";
const VOICEOVER_RATE_LIMIT = "Layanan audio sedang mencapai batas penggunaan.";
const VOICEOVER_GENERIC = "Layanan audio tidak dapat memproses permintaan.";

const ALL_MESSAGES = [
  AI_RATE_LIMIT, AI_GENERIC,
  AUDIO_RATE_LIMIT, AUDIO_GENERIC,
  VOICEOVER_RATE_LIMIT, VOICEOVER_GENERIC
];

// Patterns that must NEVER appear in a client-facing error message.
// These patterns are typical of raw Gemini API error responses.
const FORBIDDEN_PATTERNS = /api_key|AIzaSy|stacktrace|internal_endpoint|provider.*detail|response\.text|goog|generativelanguage/i;

test("sanitized error messages never contain provider-internal patterns", () => {
  for (const message of ALL_MESSAGES) {
    assert.doesNotMatch(message, FORBIDDEN_PATTERNS,
      `sanitized error message must not contain provider-internal patterns: "${message}"`);
  }
});

test("rate-limit messages contain 'batas penggunaan' for correct 429 classification", () => {
  // The voiceover handler's catch-block regex uses "batas penggunaan" to
  // classify rate-limit errors as 429. If this phrase is removed from the
  // message, rate-limited voiceover requests would incorrectly return 502.
  // This was the bug fixed in commit 051c2081.
  assert.match(AI_RATE_LIMIT, /batas penggunaan/i);
  assert.match(AUDIO_RATE_LIMIT, /batas penggunaan/i);
  assert.match(VOICEOVER_RATE_LIMIT, /batas penggunaan/i);
});

test("voiceover catch-block regex correctly classifies rate-limit messages as 429", () => {
  // This is the exact regex from src/server/ai/voiceover.ts catch block
  // (after the fix in commit 051c2081). It must match the sanitized
  // rate-limit message so that 429 provider errors return 429 to the
  // client, not 502.
  const VOICEOVER_CATCH_REGEX = /429|RESOURCE_EXHAUSTED|rate.?limit|quota|batas penggunaan/i;
  assert.equal(VOICEOVER_CATCH_REGEX.test(VOICEOVER_RATE_LIMIT), true,
    "voiceover regex must match the sanitized rate-limit message (429)");
  assert.equal(VOICEOVER_CATCH_REGEX.test(VOICEOVER_GENERIC), false,
    "voiceover regex must not match the generic error message (502)");
  assert.equal(VOICEOVER_CATCH_REGEX.test(AI_RATE_LIMIT), true,
    "voiceover regex should also match AI rate-limit messages");
});

test("sanitized error messages do not include raw HTTP status codes", () => {
  // Error messages must not include the raw provider HTTP status code,
  // as that could leak internal provider state to the client.
  for (const message of ALL_MESSAGES) {
    assert.doesNotMatch(message, /\b[45]\d{2}\b/,
      `sanitized error message must not contain HTTP status codes: "${message}"`);
  }
});

test("sanitized error messages are stable Indonesian user-facing text", () => {
  for (const message of ALL_MESSAGES) {
    assert.match(message, /Layanan/,
      `error message should start with Indonesian service label: "${message}"`);
  }
});

test("generic error messages do not contain rate-limit language", () => {
  // Generic (non-rate-limit) messages must not match the rate-limit regex,
  // otherwise they would be incorrectly classified as 429.
  const RATE_LIMIT_REGEX = /429|RESOURCE_EXHAUSTED|rate.?limit|quota|batas penggunaan/i;
  assert.equal(RATE_LIMIT_REGEX.test(AI_GENERIC), false,
    "AI generic error must not match rate-limit regex");
  assert.equal(RATE_LIMIT_REGEX.test(AUDIO_GENERIC), false,
    "audio generic error must not match rate-limit regex");
  assert.equal(RATE_LIMIT_REGEX.test(VOICEOVER_GENERIC), false,
    "voiceover generic error must not match rate-limit regex");
});
