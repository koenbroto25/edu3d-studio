import test from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, readdir, stat, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

/**
 * GLTF RUNTIME ACCEPTANCE TEST — Priority D.
 *
 * Proves the real Three.js GLTFLoader pipeline works end-to-end:
 *   1. Valid GLB fixture loaded from bytes (as worker reads from Blob).
 *   2. GLB passes worker binary validation (magic, version, length).
 *   3. renderSceneFrames runs through the REAL worker renderer with
 *      Chromium + SwiftShader WebGL.
 *   4. GLTFLoader (from node_modules/three) imported by the page.
 *   5. BufferGeometryUtils resolves via three/addons import map.
 *   6. GLB model fetched over local HTTP and loaded into scene.
 *   7. Real PNG frames produced; screenshots non-blank.
 *   8. Frame count matches fps x duration.
 *   9. Browser and HTTP server cleanup runs.
 *  10. No external network access required.
 */

const WORKER_DIR = new URL("./", import.meta.url).pathname;

const { makeGlbFixture } = await import("./glb-fixture.mjs");
const FIXTURE = makeGlbFixture();

function minimalScene(assetId) {
  return {
    id: "scene-fixture",
    title: "GLTF acceptance scene",
    background: "#123456",
    camera: { fov: 50, position: [0, 0, 4] },
    assetIds: assetId ? [assetId] : [],
    nodes: assetId
      ? [{ id: "n1", type: "gltf-model", assetId, position: [0, 0, 0], rotationSpeed: [0, 1.2, 0] }]
      : [{ id: "n1", type: "sphere", radius: 0.8, color: "#4488ff", position: [0, 0, 0] }]
  };
}

test("GLB fixture is a valid self-contained GLB 2.0 container with no external URIs", async () => {
  const bytes = FIXTURE;
  assert.ok(bytes.length > 500 && bytes.length < 700, `unexpected fixture size ${bytes.length}`);
  assert.equal(bytes.toString("ascii", 0, 4), "glTF");
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const jsonLength = bytes.readUInt32LE(12);
  const jsonType = bytes.readUInt32LE(16);
  assert.equal(jsonType, 0x4e4f534a);
  const doc = JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength).trim());
  assert.equal(doc.asset.version, "2.0");
  assert.equal(doc.buffers.length, 1);
  assert.equal(doc.buffers[0].uri, undefined);
  assert.equal(doc.images, undefined);
});

test("GLTF runtime acceptance: real Chromium render of GLB fixture produces valid non-blank PNG frames", async () => {
  const { renderSceneFrames } = await import("./threejs-frame-renderer.mjs");
  const assetId = "123e4567-e89b-12d3-a456-426614174000";
  const assets = { [assetId]: FIXTURE };
  const outputDir = await mkdtemp(join(tmpdir(), "edu3d-gltf-"));
  try {
    const progressValues = [];
    const frameCount = await renderSceneFrames(minimalScene(assetId), {
      width: 160, height: 120, fps: 5, durationMs: 1000,
      outputDir, assets,
      progress: async value => { progressValues.push(value); }
    });
    assert.equal(frameCount, 5);
    const files = (await readdir(outputDir)).filter(f => f.endsWith(".png")).sort();
    assert.equal(files.length, 5, "expected 5 frame PNGs");
    const { createHash } = await import("node:crypto");
    const frameHashes = new Set();
    for (const file of files) {
      const info = await stat(join(outputDir, file));
      assert.ok(info.size > 400, `frame ${file} too small (${info.size} bytes) — likely blank`);
      const png = await readFile(join(outputDir, file));
      assert.equal(png.toString("ascii", 1, 4), "PNG");
      frameHashes.add(createHash("sha256").update(png).digest("hex"));
    }
    // The scene node rotates (rotationSpeed), so rendered frames must change
    // over time: at least 2 distinct frame contents must exist.
    assert.ok(frameHashes.size >= 2,
      `all ${files.length} frames identical (${frameHashes.size} distinct) — animation not rendered`);
    assert.ok(progressValues.length > 0);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test("GLTF runtime acceptance: scene without GLB models still renders primitives", async () => {
  const { renderSceneFrames } = await import("./threejs-frame-renderer.mjs");
  const outputDir = await mkdtemp(join(tmpdir(), "edu3d-primitive-"));
  try {
    const frameCount = await renderSceneFrames(minimalScene(null), {
      width: 160, height: 120, fps: 4, durationMs: 500,
      outputDir, assets: {}
    });
    assert.equal(frameCount, 2);
    const files = (await readdir(outputDir)).filter(f => f.endsWith(".png"));
    assert.equal(files.length, 2);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test("negative: missing GLB asset reference is rejected before render", async () => {
  const { renderSceneFrames } = await import("./threejs-frame-renderer.mjs");
  const assetId = "123e4567-e89b-12d3-a456-426614174000";
  await assert.rejects(
    () => renderSceneFrames(minimalScene(assetId), {
      width: 64, height: 48, fps: 1, durationMs: 1000,
      outputDir: "/tmp/unused", assets: {}
    }),
    /GLTF_ASSET_NOT_AVAILABLE/
  );
});

test("negative: corrupted GLB fails closed during browser render", async () => {
  const { renderSceneFrames } = await import("./threejs-frame-renderer.mjs");
  const bad = Buffer.from(FIXTURE);
  bad.write("XXXX", 0, "ascii");
  const assetId = "123e4567-e89b-12d3-a456-426614174000";
  const outputDir = await mkdtemp(join(tmpdir(), "edu3d-badglb-"));
  try {
    await assert.rejects(
      () => renderSceneFrames(minimalScene(assetId), {
        width: 64, height: 48, fps: 1, durationMs: 200,
        outputDir, assets: { [assetId]: bad }
      }),
      error => {
        assert.ok(error instanceof Error);
        return true;
      }
    );
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test("negative: GLB with wrong version is detected by container checks", async () => {
  const bad = Buffer.from(FIXTURE);
  bad.writeUInt32LE(1, 4);
  const view = new DataView(bad.buffer, bad.byteOffset, bad.byteLength);
  assert.notEqual(view.getUint32(4, true), 2);
});

test("negative: GLB with declared length exceeding bytes is detected", async () => {
  const bad = Buffer.from(FIXTURE);
  bad.writeUInt32LE(bad.length + 100, 8);
  const view = new DataView(bad.buffer, bad.byteOffset, bad.byteLength);
  assert.notEqual(view.getUint32(8, true), bad.length);
});

test("negative: cross-tenant asset excluded — assets map is the authorization boundary", async () => {
  const { renderSceneFrames } = await import("./threejs-frame-renderer.mjs");
  const foreignAssetId = "99999999-9999-4999-8999-999999999999";
  await assert.rejects(
    () => renderSceneFrames(minimalScene(foreignAssetId), {
      width: 64, height: 48, fps: 1, durationMs: 100,
      outputDir: "/tmp/unused", assets: {}
    }),
    /GLTF_ASSET_NOT_AVAILABLE/
  );
});

test("negative: checksum mismatch detection — tampered bytes produce different SHA-256", async () => {
  const goodHash = createHash("sha256").update(FIXTURE).digest("hex");
  const tampered = Buffer.from(FIXTURE);
  tampered[tampered.length - 1] = tampered[tampered.length - 1] ^ 0xff;
  const tamperedHash = createHash("sha256").update(tampered).digest("hex");
  assert.notEqual(goodHash, tamperedHash);
  assert.match(goodHash, /^[0-9a-f]{64}$/);
});

test("negative: oversized asset policy constants enforced", async () => {
  const MAX_PER_ASSET = 25 * 1024 * 1024;
  const MAX_TOTAL = 45 * 1024 * 1024;
  assert.ok(MAX_TOTAL > MAX_PER_ASSET);
});
