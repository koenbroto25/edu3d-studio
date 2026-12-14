import test from "node:test";
import assert from "node:assert/strict";
import { hasMatchingAssetSignature } from "./assets.ts";

// Edge-case and negative-path coverage for binary asset signature validation.
// These tests complement the existing matching/mismatching tests in assets.test.mjs
// by covering truncated inputs, wrong version numbers, cross-format mismatches,
// case-insensitive matching, and unknown content types.

test("empty and very short byte arrays are rejected for all content types", () => {
  for (const contentType of ["image/png", "image/jpeg", "image/webp", "audio/wav", "audio/mpeg", "video/mp4", "model/gltf-binary"]) {
    assert.equal(hasMatchingAssetSignature(new Uint8Array(0), contentType), false,
      `empty bytes must be rejected for ${contentType}`);
    assert.equal(hasMatchingAssetSignature(new Uint8Array([1]), contentType), false,
      `single byte must be rejected for ${contentType}`);
    assert.equal(hasMatchingAssetSignature(new Uint8Array([1, 2]), contentType), false,
      `two bytes must be rejected for ${contentType}`);
    assert.equal(hasMatchingAssetSignature(new Uint8Array([1, 2, 3]), contentType), false,
      `three bytes must be rejected for ${contentType}`);
  }
});

test("truncated PNG magic (correct prefix but fewer than 8 bytes) is rejected", () => {
  assert.equal(hasMatchingAssetSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), "image/png"), false,
    "PNG with only 4 magic bytes must be rejected");
  assert.equal(hasMatchingAssetSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a]), "image/png"), false,
    "PNG with only 7 magic bytes must be rejected");
});

test("GLB with wrong version (version 1 instead of 2) is rejected", () => {
  const glbV1 = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 1, 0, 0, 0, 12, 0, 0, 0]);
  assert.equal(hasMatchingAssetSignature(glbV1, "model/gltf-binary"), false,
    "GLB version 1 must be rejected; only version 2 is supported");
});

test("GLB with correct magic but truncated (fewer than 12 bytes) is rejected", () => {
  assert.equal(hasMatchingAssetSignature(new Uint8Array([0x67, 0x6c, 0x54, 0x46]), "model/gltf-binary"), false,
    "truncated GLB (4 bytes) must be rejected");
  assert.equal(hasMatchingAssetSignature(new Uint8Array([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0]), "model/gltf-binary"), false,
    "truncated GLB (8 bytes) must be rejected");
});

test("MP3 with ID3 tag is accepted as audio/mpeg", () => {
  const mp3ID3 = new Uint8Array([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x10]);
  assert.equal(hasMatchingAssetSignature(mp3ID3, "audio/mpeg"), true,
    "MP3 with ID3v2 header must be accepted");
});

test("MP3 with frame sync (MPEG1 Layer3) is accepted as audio/mpeg", () => {
  const mp3Frame = new Uint8Array([0xff, 0xfb, 0x90, 0x00, 0x00, 0x00]);
  assert.equal(hasMatchingAssetSignature(mp3Frame, "audio/mpeg"), true,
    "MP3 with frame sync 0xFF 0xFB must be accepted");
});

test("MP3 bytes cannot be declared as WAV", () => {
  const mp3ID3 = new Uint8Array([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x10]);
  assert.equal(hasMatchingAssetSignature(mp3ID3, "audio/wav"), false,
    "MP3 bytes with ID3 header must not be accepted as WAV");
});

test("unknown and unsupported content types are rejected", () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(hasMatchingAssetSignature(png, "text/html"), false,
    "HTML content type must be rejected even with valid PNG bytes");
  assert.equal(hasMatchingAssetSignature(png, "application/octet-stream"), false,
    "generic content type must be rejected");
  assert.equal(hasMatchingAssetSignature(png, "application/javascript"), false,
    "JavaScript content type must be rejected");
  assert.equal(hasMatchingAssetSignature(png, ""), false,
    "empty content type must be rejected");
});

test("content type matching is case-insensitive", () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(hasMatchingAssetSignature(png, "IMAGE/PNG"), true);
  assert.equal(hasMatchingAssetSignature(png, "Image/Png"), true);
  assert.equal(hasMatchingAssetSignature(png, "image/PNG"), true);
});

test("HTML disguised with PNG magic bytes cannot pass as PNG", () => {
  const htmlPayload = new Uint8Array([60, 104, 116, 109, 108, 62, 60, 115, 99, 114, 105, 112, 116, 62]);
  assert.equal(hasMatchingAssetSignature(htmlPayload, "image/png"), false,
    "HTML payload must not be accepted as PNG");
  assert.equal(hasMatchingAssetSignature(htmlPayload, "image/jpeg"), false,
    "HTML payload must not be accepted as JPEG");
  assert.equal(hasMatchingAssetSignature(htmlPayload, "video/mp4"), false,
    "HTML payload must not be accepted as MP4");
});
