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


test("RV-03 manifest cue timeline maps one-to-one to the exact render scenes and durations", () => {
  const { manifest, scenes } = createAcceptanceManifest();
  const timeline = [...manifest.videoProduction.timeline].sort((left, right) => left.sequenceIndex - right.sequenceIndex);
  assert.equal(timeline.length, scenes.length);
  assert.equal(new Set(timeline.map(cue => cue.cueId)).size, timeline.length);
  assert.equal(new Set(timeline.map(cue => cue.sequenceIndex)).size, timeline.length);
  for (let index = 0; index < timeline.length; index += 1) {
    const cue = timeline[index];
    const rendered = scenes[index];
    const canonicalScene = manifest.videoProduction.scenes.find(scene => scene.id === cue.sceneId);
    assert.ok(canonicalScene, `cue ${cue.cueId} must reference a canonical scene`);
    assert.equal(cue.sequenceIndex, index);
    assert.equal(rendered.cueId, cue.cueId);
    assert.equal(rendered.sceneId, cue.sceneId);
    assert.equal(rendered.startMs, cue.startMs);
    assert.equal(rendered.durationMs, cue.durationMs);
    assert.deepEqual(rendered.elements, canonicalScene.elements);
  }
  assert.equal(timeline[0].startMs, 0);
  assert.equal(timeline.at(-1).startMs + timeline.at(-1).durationMs, 75_000);
});
