import test from "node:test";
import assert from "node:assert/strict";
import { resetSharedGeminiKeyPool } from "./gemini-key-pool.ts";
import {
  authorized,
  createSessionToken,
  header,
  getGeminiApiKeys,
  fetchGemini,
  isSafeModelName,
  isSameOrigin,
  readBody,
  secureEqual,
  sessionAuthorized,
  SESSION_TTL_SECONDS
} from "./http.ts";

const TOKEN = "edu3d-test-token-with-at-least-32-characters";

test("header lookup is case-insensitive and handles array values", () => {
  assert.equal(header({ headers: { Authorization: ["Bearer one", "Bearer two"] } }, "authorization"), "Bearer one");
  assert.equal(header({ headers: {} }, "authorization"), "");
});

test("secureEqual rejects empty, unequal-length, and mismatched values", () => {
  assert.equal(secureEqual("", ""), false);
  assert.equal(secureEqual("abc", "abcd"), false);
  assert.equal(secureEqual("abc", "abd"), false);
  assert.equal(secureEqual("same-token", "same-token"), true);
});

test("machine authorization requires a sufficiently long server token", async () => {
  const original = process.env.EDU3D_API_TOKEN;
  const originalSession = process.env.EDU3D_SESSION_SECRET;
  try {
    delete process.env.EDU3D_SESSION_SECRET;
    delete process.env.EDU3D_API_TOKEN;
    assert.equal(await authorized({ headers: { authorization: `Bearer ${TOKEN}` } }), false);
    process.env.EDU3D_API_TOKEN = "short";
    assert.equal(await authorized({ headers: { authorization: "Bearer short" } }), false);
    process.env.EDU3D_API_TOKEN = TOKEN;
    assert.equal(await authorized({ headers: { authorization: `Bearer ${TOKEN}` } }), true);
    assert.equal(await authorized({ headers: { "X-Edu3D-Api-Token": TOKEN } }), true);
    assert.equal(await authorized({ headers: { authorization: "Bearer wrong" } }), false);
  } finally {
    if (original === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = original;
    if (originalSession === undefined) delete process.env.EDU3D_SESSION_SECRET;
    else process.env.EDU3D_SESSION_SECRET = originalSession;
  }
});

test("signed admin sessions validate expiry and reject tampering", async () => {
  const original = process.env.EDU3D_SESSION_SECRET;
  const now = 1_800_000_000_000;
  process.env.EDU3D_SESSION_SECRET = "test-session-secret-with-more-than-32-characters";
  try {
    const token = await createSessionToken(now);
    const req = { headers: { cookie: `edu3d_session=${token}` } };
    assert.equal(await sessionAuthorized(req, now + 1000), true);
    assert.equal(await sessionAuthorized(req, now + SESSION_TTL_SECONDS * 1000 + 1), false);
    assert.equal(await sessionAuthorized({ headers: { cookie: `edu3d_session=${token}x` } }, now), false);
  } finally {
    if (original === undefined) delete process.env.EDU3D_SESSION_SECRET;
    else process.env.EDU3D_SESSION_SECRET = original;
  }
});

test("session mutations require same-origin browser requests", () => {
  assert.equal(isSameOrigin({ headers: { origin: "https://edu3d.example", host: "edu3d.example" } }), true);
  assert.equal(isSameOrigin({ headers: { origin: "https://attacker.example", host: "edu3d.example" } }), false);
  assert.equal(isSameOrigin({ headers: { host: "edu3d.example" } }), false);
});

test("model names accept safe Google resource IDs and reject traversal", () => {
  assert.equal(isSafeModelName("gemini-2.5-flash"), true);
  assert.equal(isSafeModelName("models/gemini-2.5-flash"), true);
  assert.equal(isSafeModelName("../secret"), false);
  assert.equal(isSafeModelName("models/../secret"), false);
  assert.equal(isSafeModelName("models/a/b"), false);
  assert.equal(isSafeModelName(""), false);
});

test("readBody accepts plain objects only", () => {
  assert.deepEqual(readBody({ headers: {}, body: { prompt: "lesson" } }), { prompt: "lesson" });
  assert.equal(readBody({ headers: {}, body: null }), null);
  assert.equal(readBody({ headers: {}, body: ["not", "an", "object"] }), null);
  assert.equal(readBody({ headers: {}, body: "text" }), null);
});


test("Gemini fetch rotates to the next key after a quota response", async () => {
  const saved = Object.fromEntries(Object.keys(process.env).filter((key) => /^GOOGLE_API_KEY(?:_\d+)?$/.test(key)).map((key) => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  const calls = [];
  try {
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?$/.test(key)) delete process.env[key];
    resetSharedGeminiKeyPool();
    process.env.GOOGLE_API_KEY_1 = "first-key";
    process.env.GOOGLE_API_KEY_2 = "second-key";
    globalThis.fetch = async (_input, init) => {
      calls.push(new Headers(init?.headers).get("x-goog-api-key"));
      return calls.length === 1 ? new Response("quota", { status: 429 }) : new Response("ok", { status: 200 });
    };
    const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
    assert.equal(response.status, 200);
    assert.deepEqual(calls, ["first-key", "second-key"]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?$/.test(key)) delete process.env[key];
    for (const [key, value] of Object.entries(saved)) process.env[key] = value;
    resetSharedGeminiKeyPool();
  }
});

test("Gemini fetch treats 403 quota responses as project quota and retries another project", async () => {
  const saved = Object.fromEntries(Object.keys(process.env).filter((key) => /^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)).map((key) => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  const calls = [];
  try {
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)) delete process.env[key];
    resetSharedGeminiKeyPool();
    process.env.GOOGLE_API_KEY_1 = "alpha-key";
    process.env.GOOGLE_API_KEY_1_PROJECT = "alpha";
    process.env.GOOGLE_API_KEY_2 = "alpha-sibling";
    process.env.GOOGLE_API_KEY_2_PROJECT = "alpha";
    process.env.GOOGLE_API_KEY_3 = "beta-key";
    process.env.GOOGLE_API_KEY_3_PROJECT = "beta";
    globalThis.fetch = async (_input, init) => {
      const key = new Headers(init?.headers).get("x-goog-api-key");
      calls.push(key);
      return key === "alpha-key"
        ? new Response(JSON.stringify({ error: { status: "RESOURCE_EXHAUSTED", message: "Quota exceeded" } }), { status: 403 })
        : new Response("ok", { status: 200 });
    };
    const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
    assert.equal(response.status, 200);
    assert.deepEqual(calls, ["alpha-key", "beta-key"]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)) delete process.env[key];
    for (const [key, value] of Object.entries(saved)) process.env[key] = value;
    resetSharedGeminiKeyPool();
  }
});

test("Gemini fetch quarantines explicit invalid-key 403 responses and retries a sibling", async () => {
  const saved = Object.fromEntries(Object.keys(process.env).filter((key) => /^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)).map((key) => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  const calls = [];
  try {
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)) delete process.env[key];
    resetSharedGeminiKeyPool();
    process.env.GOOGLE_API_KEY_1 = "invalid-key";
    process.env.GOOGLE_API_KEY_2 = "valid-sibling";
    globalThis.fetch = async (_input, init) => {
      const key = new Headers(init?.headers).get("x-goog-api-key");
      calls.push(key);
      return key === "invalid-key"
        ? new Response(JSON.stringify({ error: { status: "PERMISSION_DENIED", message: "API_KEY_INVALID" } }), { status: 403 })
        : new Response("ok", { status: 200 });
    };
    const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
    assert.equal(response.status, 200);
    assert.deepEqual(calls, ["invalid-key", "valid-sibling"]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)) delete process.env[key];
    for (const [key, value] of Object.entries(saved)) process.env[key] = value;
    resetSharedGeminiKeyPool();
  }
});

test("Gemini fetch does not retry model permission 403 or quarantine the key", async () => {
  const saved = Object.fromEntries(Object.keys(process.env).filter((key) => /^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)).map((key) => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  let calls = 0;
  try {
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)) delete process.env[key];
    resetSharedGeminiKeyPool();
    process.env.GOOGLE_API_KEY_1 = "healthy-key";
    process.env.GOOGLE_API_KEY_2 = "other-key";
    globalThis.fetch = async () => {
      calls += 1;
      return new Response(JSON.stringify({ error: { status: "PERMISSION_DENIED", message: "Model is not enabled for this project" } }), { status: 403 });
    };
    const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
    assert.equal(response.status, 403);
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?(?:_PROJECT)?$/.test(key)) delete process.env[key];
    for (const [key, value] of Object.entries(saved)) process.env[key] = value;
    resetSharedGeminiKeyPool();
  }
});

test("Gemini fetch does not retry non-retryable request errors", async () => {
  const saved = Object.fromEntries(Object.keys(process.env).filter((key) => /^GOOGLE_API_KEY(?:_\d+)?$/.test(key)).map((key) => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  let calls = 0;
  try {
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?$/.test(key)) delete process.env[key];
    resetSharedGeminiKeyPool();
    process.env.GOOGLE_API_KEY_1 = "first-key";
    process.env.GOOGLE_API_KEY_2 = "second-key";
    globalThis.fetch = async () => { calls += 1; return new Response("bad request", { status: 400 }); };
    const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
    assert.equal(response.status, 400);
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?$/.test(key)) delete process.env[key];
    for (const [key, value] of Object.entries(saved)) process.env[key] = value;
    resetSharedGeminiKeyPool();
  }
});

test("Google Gemini key pool discovers and orders every configured numbered key", () => {
  const keyNames = Object.keys(process.env).filter((key) => /^GOOGLE_API_KEY(?:_\d+)?$/.test(key));
  const originals = Object.fromEntries([...keyNames, "GEMINI_API_KEY"].map((key) => [key, process.env[key]]));
  try {
    for (const key of Object.keys(process.env)) if (/^GOOGLE_API_KEY(?:_\d+)?$/.test(key)) delete process.env[key];
    process.env.GOOGLE_API_KEY_1 = " key-one ";
    process.env.GOOGLE_API_KEY_2 = "key-two";
    process.env.GOOGLE_API_KEY_10 = "key-ten";
    process.env.GOOGLE_API_KEY_35 = "key-thirty-five";
    process.env.GOOGLE_API_KEY_152 = "key-one-fifty-two";
    process.env.GOOGLE_API_KEY_BAD = "ignore-me";
    process.env.GEMINI_API_KEY = "ignore-legacy";
    assert.deepEqual(getGeminiApiKeys(), ["key-one","key-two","key-ten","key-thirty-five","key-one-fifty-two"]);
  } finally {
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
