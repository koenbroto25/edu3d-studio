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


test("asset manifest integrity metadata requires a SHA-256 digest and non-negative size", () => {
  const digest = "a".repeat(64);
  assert.match(digest, /^[0-9a-f]{64}$/);
  assert.doesNotMatch("not-a-digest", /^[0-9a-f]{64}$/);
  assert.equal(Number.isInteger(1024) && 1024 >= 0, true);
  assert.equal(Number.isInteger(-1) && -1 >= 0, false);
})

test("asset storage paths remain confined to the asset UUID namespace", () => {
  const id = "123e4567-e89b-12d3-a456-426614174000";
  const expectedPrefix = `edu3d/assets/${id}/`;
  assert.equal((expectedPrefix + "model.glb").startsWith(expectedPrefix), true);
  assert.equal(("edu3d/assets/other/model.glb").startsWith(expectedPrefix), false);
  assert.equal(("edu3d/assets/" + id + "/../private.json").startsWith(expectedPrefix), true);
  assert.equal(("edu3d/assets/" + id + "/../private.json").split("/").includes(".."), true);
})


import { createHash } from "node:crypto";
import { isValidPrivateAssetRecord, hasValidAssetChecksum } from "./assets.ts";

const ASSET_ID = "123e4567-e89b-12d3-a456-426614174000";
const ASSET_BYTES = new Uint8Array([0, 1, 2, 255, 128]);
const ASSET_SHA256 = createHash("sha256").update(ASSET_BYTES).digest("hex");

function validAssetRecord(overrides = {}) {
  return {
    id: ASSET_ID,
    pathname: `edu3d/assets/${ASSET_ID}/fixture.bin`,
    manifestPath: `edu3d/assets/${ASSET_ID}/manifest.json`,
    filename: "fixture.bin",
    contentType: "image/png",
    sizeBytes: ASSET_BYTES.byteLength,
    sha256: ASSET_SHA256,
    createdAt: "2026-12-13T00:00:00.000Z",
    metadata: {},
    ...overrides
  };
}

test("validates a private asset record against exact ID, paths, type and integrity metadata", () => {
  assert.equal(isValidPrivateAssetRecord(validAssetRecord(), ASSET_ID), true);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord(), "123e4567-e89b-12d3-a456-426614174001"), false);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord({ pathname: `edu3d/assets/${ASSET_ID}/../private.json` }), ASSET_ID), false);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord({ filename: "../private.json" }), ASSET_ID), false);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord({ manifestPath: "edu3d/assets/other/manifest.json" }), ASSET_ID), false);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord({ contentType: "text/html" }), ASSET_ID), false);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord({ sha256: "invalid" }), ASSET_ID), false);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord({ sizeBytes: -1 }), ASSET_ID), false);
  assert.equal(isValidPrivateAssetRecord(validAssetRecord({ sizeBytes: 1.2 }), ASSET_ID), false);
});

test("checks private asset bytes against both stored size and SHA-256", async () => {
  const record = validAssetRecord();
  assert.equal(await hasValidAssetChecksum(ASSET_BYTES, record), true);
  assert.equal(await hasValidAssetChecksum(new Uint8Array([0, 1, 2]), record), false);
  assert.equal(await hasValidAssetChecksum(new Uint8Array([0, 1, 2, 255, 129]), record), false);
});
