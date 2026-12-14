import test from "node:test";
import assert from "node:assert/strict";
import { classifyProviderError, throwProviderError, isProviderError } from "./provider-error.ts";

// Regression tests for provider error sanitization.
//
// These tests import the ACTUAL helper used by generate.ts, tts.ts, and
// voiceover.ts — not a copy of the message strings. They verify the real
// implementation behavior: correct HTTP status classification, sanitized
// messages that never contain provider-internal patterns, and the
// ProviderError type guard used by the voiceover handler.
//
// NOTE: This is a .mjs file — pure JavaScript. Do not use TypeScript syntax
// like `as any` or `as const` here; --experimental-strip-types only applies
// to .ts files.

const SERVICES = ["ai", "audio"];
const RATE_LIMIT_STATUSES = [429];
const SERVER_ERROR_STATUSES = [500, 502, 503, 504];
const CLIENT_ERROR_STATUSES = [400, 401, 403, 404];
const ALL_TEST_STATUSES = [429, 500, 502, 503, 400, 401, 403];

test("429 provider status classifies as HTTP 429 with rate-limit message", () => {
  for (const service of SERVICES) {
    const result = classifyProviderError(429, service);
    assert.equal(result.status, 429, service + " 429 must classify as HTTP 429");
    assert.match(result.message, /batas penggunaan/i,
      service + " 429 message must contain rate-limit language");
  }
});

test("500-level provider status classifies as HTTP 502 with generic message", () => {
  for (const status of SERVER_ERROR_STATUSES) {
    for (const service of SERVICES) {
      const result = classifyProviderError(status, service);
      assert.equal(result.status, 502, service + " " + status + " must classify as HTTP 502");
      assert.match(result.message, /tidak dapat memproses/i,
        service + " " + status + " message must contain generic error language");
      assert.doesNotMatch(result.message, /batas penggunaan/i,
        service + " " + status + " message must NOT contain rate-limit language");
    }
  }
});

test("400-level provider status classifies as HTTP 400 with generic message", () => {
  for (const status of CLIENT_ERROR_STATUSES) {
    for (const service of SERVICES) {
      const result = classifyProviderError(status, service);
      assert.equal(result.status, 400, service + " " + status + " must classify as HTTP 400");
      assert.match(result.message, /tidak dapat memproses/i);
    }
  }
});

test("AI service uses 'Layanan AI' label in messages", () => {
  assert.match(classifyProviderError(429, "ai").message, /Layanan AI/i);
  assert.match(classifyProviderError(500, "ai").message, /Layanan AI/i);
  assert.match(classifyProviderError(400, "ai").message, /Layanan AI/i);
});

test("audio service uses 'Layanan audio' label in messages", () => {
  assert.match(classifyProviderError(429, "audio").message, /Layanan audio/i);
  assert.match(classifyProviderError(500, "audio").message, /Layanan audio/i);
  assert.match(classifyProviderError(400, "audio").message, /Layanan audio/i);
});

test("sanitized messages never contain provider-internal patterns", () => {
  const forbidden = /api_key|AIzaSy|stacktrace|internal_endpoint|provider.*detail|response\.text|goog|generativelanguage/i;
  for (const service of SERVICES) {
    for (const status of ALL_TEST_STATUSES) {
      const result = classifyProviderError(status, service);
      assert.doesNotMatch(result.message, forbidden,
        "message for " + service + " " + status + " must not contain provider-internal patterns");
    }
  }
});

test("sanitized messages do not include raw HTTP status codes", () => {
  for (const service of SERVICES) {
    for (const status of ALL_TEST_STATUSES) {
      const result = classifyProviderError(status, service);
      assert.doesNotMatch(result.message, /\b[45]\d{2}\b/,
        "message for " + service + " " + status + " must not contain HTTP status codes");
    }
  }
});

test("throwProviderError creates a ProviderError with 429 classification", () => {
  assert.throws(
    () => throwProviderError(429, "audio"),
    (error) => {
      assert.equal(isProviderError(error), true);
      assert.equal(error.httpStatus, 429);
      assert.equal(error.providerStatus, 429);
      assert.match(error.message, /batas penggunaan/i);
      return true;
    }
  );
});

test("throwProviderError for 500 creates a ProviderError with 502 classification", () => {
  assert.throws(
    () => throwProviderError(500, "ai"),
    (error) => {
      assert.equal(isProviderError(error), true);
      assert.equal(error.httpStatus, 502);
      assert.equal(error.providerStatus, 500);
      assert.match(error.message, /tidak dapat memproses/i);
      return true;
    }
  );
});

test("throwProviderError for 400 creates a ProviderError with 400 classification", () => {
  assert.throws(
    () => throwProviderError(400, "audio"),
    (error) => {
      assert.equal(isProviderError(error), true);
      assert.equal(error.httpStatus, 400);
      assert.equal(error.providerStatus, 400);
      return true;
    }
  );
});

test("isProviderError returns false for regular errors and non-errors", () => {
  assert.equal(isProviderError(new Error("regular error")), false);
  assert.equal(isProviderError("string"), false);
  assert.equal(isProviderError(null), false);
  assert.equal(isProviderError(undefined), false);
  assert.equal(isProviderError({}), false);
});

test("voiceover handler uses isProviderError to read httpStatus directly (no regex)", () => {
  // This test verifies the contract that voiceover.ts relies on:
  // throwProviderError sets httpStatus, and isProviderError guards the access.
  // The voiceover handler catch block calls isProviderError(error) and, if true,
  // returns jsonError(res, error.httpStatus, error.message) — no regex needed.
  try {
    throwProviderError(429, "audio");
  } catch (error) {
    assert.equal(isProviderError(error), true);
    assert.equal(error.httpStatus, 429);
    assert.equal(error.message, classifyProviderError(429, "audio").message);
  }
});
