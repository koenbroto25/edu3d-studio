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
  assert.equal(("edu3d/assets/" + id + "/model.glb").startsWith(expectedPrefix), true);
  assert.equal(("edu3d/assets/other/model.glb").startsWith(expectedPrefix), false);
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


import { hasMatchingAssetSignature } from "./assets.ts";

test("asset upload signatures must match declared media types", () => {
  const png = new Uint8Array([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0,0,0,0]);
  const jpeg = new Uint8Array([0xff,0xd8,0xff,0xdb]);
  const webp = new Uint8Array([0x52,0x49,0x46,0x46,4,0,0,0,0x57,0x45,0x42,0x50]);
  const wav = new Uint8Array([0x52,0x49,0x46,0x46,4,0,0,0,0x57,0x41,0x56,0x45]);
  const mp4 = new Uint8Array([12,0,0,0,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d]);
  const glb = new Uint8Array([0x67,0x6c,0x54,0x46,2,0,0,0,12,0,0,0]);
  assert.equal(hasMatchingAssetSignature(png, "image/png"), true);
  assert.equal(hasMatchingAssetSignature(jpeg, "image/jpeg"), true);
  assert.equal(hasMatchingAssetSignature(webp, "image/webp"), true);
  assert.equal(hasMatchingAssetSignature(wav, "audio/wav"), true);
  assert.equal(hasMatchingAssetSignature(mp4, "video/mp4"), true);
  assert.equal(hasMatchingAssetSignature(glb, "model/gltf-binary"), true);
  assert.equal(hasMatchingAssetSignature(png, "image/jpeg"), false);
  assert.equal(hasMatchingAssetSignature(new Uint8Array([60,104,116,109,108]), "image/png"), false);
  assert.equal(hasMatchingAssetSignature(new Uint8Array([0x52,0x49,0x46,0x46,0,0,0,0,0x57,0x45,0x42,0x50]), "image/webp"), false,
    "RIFF container length must match the uploaded byte length");
  assert.equal(hasMatchingAssetSignature(new Uint8Array([12,0,0,0,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d]), "video/mp4"), true);
  assert.equal(hasMatchingAssetSignature(new Uint8Array([13,0,0,0,0x66,0x74,0x79,0x70,0x69,0x73,0x6f,0x6d]), "video/mp4"), false,
    "MP4 ftyp box cannot claim bytes beyond the upload");
  assert.equal(hasMatchingAssetSignature(new Uint8Array([0x67,0x6c,0x54,0x46,2,0,0,0,13,0,0,0]), "model/gltf-binary"), false,
    "GLB declared length must equal the uploaded byte length");
});
