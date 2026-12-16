import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderSceneFrames } from "./threejs-frame-renderer.mjs";\nimport { renderBlenderSceneFrames } from "./blender-frame-renderer.mjs";

const outputDir = await mkdtemp(join(tmpdir(), "edu3d-worker-scene-"));
try {
  const frames = await renderSceneFrames({
    background: "#101827",
    camera: { position: [0, 1.5, 5] },
    nodes: [
      { id: "ambient", type: "ambient-light", intensity: 1.4 },
      { id: "key", type: "directional-light", position: [2, 3, 4], intensity: 2 },
      { id: "subject", type: "sphere", radius: 0.8, color: "#38bdf8", rotationSpeed: [0, 0.8, 0] }
    ]
  }, {
    width: 320,
    height: 180,
    fps: 2,
    durationMs: 1000,
    outputDir
  });
  assert.equal(frames, 2);
  const names = (await readdir(outputDir)).filter(name => name.endsWith(".png")).sort();
  assert.equal(names.length, 2);
  for (const name of names) {
    const bytes = await readFile(join(outputDir, name));
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  }
  console.log("Three.js browser scene capture PASS: 2 valid PNG frames");
  const blenderDir = join(outputDir, "blender");
  const blenderFrames = await renderBlenderSceneFrames({
    renderer: "blender",
    background: "#101827",
    camera: { position: [4, -6, 3], fov: 45 },
    nodes: [
      { id: "subject", name: "AcceptanceSubject", type: "box", color: "#38bdf8", rotationSpeed: [0.1, 0.6, 0.2] }
    ]
  }, { width: 320, height: 180, fps: 2, durationMs: 1000, outputDir: blenderDir });
  assert.equal(blenderFrames, 2);
  const blenderNames = (await readdir(blenderDir)).filter(name => /^frame-\\d{4}\\.png$/.test(name));
  assert.equal(blenderNames.length, 2);
  for (const name of blenderNames) {
    const bytes = await readFile(join(blenderDir, name));
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  }
  console.log("Blender scene capture PASS: 2 valid PNG frames");
} finally {
  await rm(outputDir, { recursive: true, force: true });
}
