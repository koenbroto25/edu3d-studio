import test from "node:test";
import assert from "node:assert/strict";
import { createAcceptanceManifest } from "../src/acceptance-manifest.mjs";

test("RV-03 acceptance fixture covers five reusable patterns with three prop sets each", () => {
  const { manifest, scenes } = createAcceptanceManifest();
  const counts = new Map();
  for (const scene of manifest.videoProduction.scenes) {
    for (const element of scene.elements) counts.set(element.kind, (counts.get(element.kind) ?? 0) + 1);
  }
  assert.equal(scenes.length, 15);
  assert.deepEqual(Object.fromEntries(counts), {
    "place-value-table": 3,
    "make-ten": 3,
    "array-grid": 3,
    "number-line": 3,
    "bar-chart": 3,
  });
});

test("RV-03 make-ten fixtures satisfy the arithmetic bridge identities", () => {
  const { manifest } = createAcceptanceManifest();
  const examples = manifest.videoProduction.scenes
    .flatMap((scene) => scene.elements)
    .filter((element) => element.kind === "make-ten");
  for (const item of examples) {
    assert.equal(item.firstAddend + item.bridge, item.target);
    assert.equal(item.bridge + item.remainder, item.secondAddend);
    assert.equal(item.target + item.remainder, item.sum);
  }
});
