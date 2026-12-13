import test from "node:test";
import assert from "node:assert/strict";
import {
  authorized,
  createSessionToken,
  header,
  getGeminiApiKey,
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

test("Google Gemini key uses the deployed GOOGLE_API_KEY_1 environment name", () => {
  const googleOriginal = process.env.GOOGLE_API_KEY_1;
  const geminiOriginal = process.env.GEMINI_API_KEY;
  try {
    process.env.GOOGLE_API_KEY_1 = "  google-key-value  ";
    process.env.GEMINI_API_KEY = "different-key";
    assert.equal(getGeminiApiKey(), "google-key-value");
    delete process.env.GOOGLE_API_KEY_1;
    assert.equal(getGeminiApiKey(), "");
  } finally {
    if (googleOriginal === undefined) delete process.env.GOOGLE_API_KEY_1;
    else process.env.GOOGLE_API_KEY_1 = googleOriginal;
    if (geminiOriginal === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = geminiOriginal;
  }
});
