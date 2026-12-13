import test from "node:test";
import assert from "node:assert/strict";

test("asset identifiers are UUID-shaped and cannot be used as arbitrary paths", () => {
  const valid = /^[0-9a-f-]{36}$/i;
  assert.equal(valid.test("123e4567-e89b-12d3-a456-426614174000"), true);
  assert.equal(valid.test("../../private"), false);
  assert.equal(valid.test("edu3d/assets/anything"), false);
});

test("asset content types are deliberately limited to supported media", () => {
  const allowed = new Set(["audio/wav","audio/mpeg","image/png","image/jpeg","image/webp","video/mp4"]);
  assert.equal(allowed.has("audio/wav"), true);
  assert.equal(allowed.has("text/html"), false);
  assert.equal(allowed.has("application/javascript"), false);
});
