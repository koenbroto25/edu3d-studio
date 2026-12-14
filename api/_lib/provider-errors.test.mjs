import test from "node:test";
import assert from "node:assert/strict";

// Regression tests for provider error sanitization.
// Verifies that when Gemini returns a non-ok response, the API handlers
// return a stable sanitized message to the client and never echo the raw
// provider response body, which may contain API keys, internal endpoints,
// or stack traces.
// Related: commits 522ca80 (generate), 667ee83 (tts), c4623f1 (voiceover).

const TOKEN = "edu3d-test-token-with-at-least-32-characters";
const RAW_PROVIDER_BODY = "RAW_GEMINI_ERROR_DETAIL_api_key=AIzaSyXXX_internal_endpoint_stacktrace";

function mockResponse() {
  const state = { statusCode: 200, body: undefined, headers: {} };
  return {
    state,
    status(code) { state.statusCode = code; return this; },
    setHeader(name, value) { state.headers[name] = value; },
    json(value) { state.body = value; },
    end() {}
  };
}

function mockFetch(providerStatus) {
  return async () => ({
    ok: false,
    status: providerStatus,
    headers: new Headers(),
    text: async () => RAW_PROVIDER_BODY,
    json: async () => ({})
  });
}

function makeRequest(body) {
  return {
    method: "POST",
    headers: { authorization: "Bearer " + TOKEN },
    body
  };
}

test("AI generate handler returns sanitized 429 and never echoes the provider body", async () => {
  const previousToken = process.env.EDU3D_API_TOKEN;
  const previousKey = process.env.GOOGLE_API_KEY;
  const originalFetch = globalThis.fetch;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    process.env.GOOGLE_API_KEY = "test-gemini-key";
    globalThis.fetch = mockFetch(429);
    const { default: generateHandler } = await import("../../src/server/ai/generate.ts");
    const res = mockResponse();
    await generateHandler(makeRequest({ prompt: "Generate a lesson about photosynthesis." }), res);
    assert.equal(res.state.statusCode, 429);
    assert.match(res.state.body.error, /batas penggunaan/i);
    assert.doesNotMatch(res.state.body.error, /RAW_GEMINI|api_key|AIzaSy|stacktrace/i,
      "raw provider body must not appear in the client error message");
    assert.doesNotMatch(JSON.stringify(res.state.body), /RAW_GEMINI|AIzaSy|stacktrace/i,
      "raw provider body must not appear anywhere in the response JSON");
  } finally {
    if (previousToken === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previousToken;
    if (previousKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = previousKey;
    globalThis.fetch = originalFetch;
  }
});

test("AI generate handler returns sanitized 502 for 500-level provider errors", async () => {
  const previousToken = process.env.EDU3D_API_TOKEN;
  const previousKey = process.env.GOOGLE_API_KEY;
  const originalFetch = globalThis.fetch;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    process.env.GOOGLE_API_KEY = "test-gemini-key";
    globalThis.fetch = mockFetch(500);
    const { default: generateHandler } = await import("../../src/server/ai/generate.ts");
    const res = mockResponse();
    await generateHandler(makeRequest({ prompt: "Generate a lesson about the water cycle." }), res);
    assert.equal(res.state.statusCode, 502);
    assert.match(res.state.body.error, /tidak dapat memproses/i);
    assert.doesNotMatch(JSON.stringify(res.state.body), /RAW_GEMINI|AIzaSy|stacktrace/i);
  } finally {
    if (previousToken === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previousToken;
    if (previousKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = previousKey;
    globalThis.fetch = originalFetch;
  }
});

test("AI generate handler returns sanitized 400 for client-error provider responses", async () => {
  const previousToken = process.env.EDU3D_API_TOKEN;
  const previousKey = process.env.GOOGLE_API_KEY;
  const originalFetch = globalThis.fetch;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    process.env.GOOGLE_API_KEY = "test-gemini-key";
    globalThis.fetch = mockFetch(400);
    const { default: generateHandler } = await import("../../src/server/ai/generate.ts");
    const res = mockResponse();
    await generateHandler(makeRequest({ prompt: "Generate a lesson about fractions." }), res);
    assert.equal(res.state.statusCode, 400);
    assert.doesNotMatch(JSON.stringify(res.state.body), /RAW_GEMINI|AIzaSy|stacktrace/i);
  } finally {
    if (previousToken === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previousToken;
    if (previousKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = previousKey;
    globalThis.fetch = originalFetch;
  }
});

test("TTS handler returns sanitized audio service errors and never echoes the provider body", async () => {
  const previousToken = process.env.EDU3D_API_TOKEN;
  const previousKey = process.env.GOOGLE_API_KEY;
  const originalFetch = globalThis.fetch;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    process.env.GOOGLE_API_KEY = "test-gemini-key";
    globalThis.fetch = mockFetch(429);
    const { default: ttsHandler } = await import("../../src/server/ai/tts.ts");
    const res = mockResponse();
    await ttsHandler(makeRequest({ text: "Halo dunia.", voice: "Charon" }), res);
    assert.equal(res.state.statusCode, 429);
    assert.match(res.state.body.error, /batas penggunaan/i);
    assert.doesNotMatch(JSON.stringify(res.state.body), /RAW_GEMINI|AIzaSy|stacktrace/i);
  } finally {
    if (previousToken === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previousToken;
    if (previousKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = previousKey;
    globalThis.fetch = originalFetch;
  }
});

test("voiceover handler returns 429 for rate-limited provider errors (not 502)", async () => {
  // Regression: the voiceover catch block previously used a regex that did not
  // match the sanitized Indonesian rate-limit message ("batas penggunaan"),
  // causing it to return 502 instead of 429 for rate-limited provider errors.
  const previousToken = process.env.EDU3D_API_TOKEN;
  const previousKey = process.env.GOOGLE_API_KEY;
  const originalFetch = globalThis.fetch;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    process.env.GOOGLE_API_KEY = "test-gemini-key";
    globalThis.fetch = mockFetch(429);
    const { default: voiceoverHandler } = await import("../../src/server/ai/voiceover.ts");
    const res = mockResponse();
    const srtText = "1\n00:00:00,000 --> 00:00:05,000\nHalo dunia.\n";
    await voiceoverHandler(makeRequest({ srtText, voice: "Charon" }), res);
    assert.equal(res.state.statusCode, 429,
      "voiceover handler must return 429 for rate-limited provider, not 502");
    assert.match(res.state.body.error, /batas penggunaan/i);
    assert.doesNotMatch(JSON.stringify(res.state.body), /RAW_GEMINI|AIzaSy|stacktrace/i);
  } finally {
    if (previousToken === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previousToken;
    if (previousKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = previousKey;
    globalThis.fetch = originalFetch;
  }
});
