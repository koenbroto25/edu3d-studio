import test from "node:test";
import assert from "node:assert/strict";
import {
  authorized,
  header,
  isSafeModelName,
  readBody,
  secureEqual,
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

test("authorization requires a sufficiently long server token", () => {
  const original = process.env.EDU3D_API_TOKEN;
  try {
    delete process.env.EDU3D_API_TOKEN;
    assert.equal(authorized({ headers: { authorization: `Bearer ${TOKEN}` } }), false);
    process.env.EDU3D_API_TOKEN = "short";
    assert.equal(authorized({ headers: { authorization: "Bearer short" } }), false);
    process.env.EDU3D_API_TOKEN = TOKEN;
    assert.equal(authorized({ headers: { authorization: `Bearer ${TOKEN}` } }), true);
    assert.equal(authorized({ headers: { "X-Edu3D-Api-Token": TOKEN } }), true);
    assert.equal(authorized({ headers: { authorization: "Bearer wrong" } }), false);
  } finally {
    if (original === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = original;
  }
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
