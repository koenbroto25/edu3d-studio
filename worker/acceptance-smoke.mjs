import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderSceneFrames } from "./threejs-frame-renderer.mjs";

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
} finally {
  await rm(outputDir, { recursive: true, force: true });
}
