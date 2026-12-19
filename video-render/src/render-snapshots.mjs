import assert from "node:assert/strict";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { createAcceptanceManifest } from "./acceptance-manifest.mjs";
import {
  millisecondsToDurationFrames,
  millisecondsToStartFrame,
} from "./timeline.js";

const { manifest, scenes } = createAcceptanceManifest();
const fps = 30;
const inputProps = { scenes };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const composition = await selectComposition({ serveUrl, id: "Edu3DVideo", inputProps });
const outputDirectory = path.resolve("artifacts/frames");
await mkdir(outputDirectory, { recursive: true });
const frameEvidence = [];

function visibleSourceValues(element) {
  switch (element.kind) {
    case "place-value-table":
      return [...element.columns, ...element.rows.flatMap((row) => [row.label, ...row.values])];
    case "make-ten":
      return [element.firstAddend, element.secondAddend, element.bridge, element.remainder, element.target, element.sum].map(String);
    case "array-grid":
      return [String(element.rows), String(element.columns), String(element.rows * element.columns), ...(element.label ? [element.label] : [])];
    case "number-line":
      return [String(element.start), String(element.end), String(element.step), ...(element.markers ?? []).flatMap((marker) => [String(marker.value), marker.label ?? String(marker.value)])];
    case "bar-chart":
      return element.bars.flatMap((bar) => [bar.label, String(bar.value), `${bar.value}${element.unit ?? ""}`]);
    case "text-block":
      return [element.text];
  }
}

const counts = new Map();
for (const cue of scenes) {
  const sourceScene = manifest.videoProduction.scenes.find((scene) => scene.id === cue.sceneId);
  assert.ok(sourceScene, `Source scene missing for ${cue.cueId}`);
  assert.deepEqual(cue.elements, sourceScene.elements, `Mapped element props differ for ${cue.cueId}`);
  const kind = sourceScene.elements[0].kind;
  counts.set(kind, (counts.get(kind) ?? 0) + 1);
  const sourceValues = sourceScene.elements.flatMap(visibleSourceValues);
  const renderValues = cue.elements.flatMap(visibleSourceValues);
  assert.deepEqual(renderValues, sourceValues, `Rendered text/number props differ for ${cue.cueId}`);

  const start = millisecondsToStartFrame(cue.startMs, fps);
  const duration = millisecondsToDurationFrames(cue.durationMs, fps);
  const frames = [
    { position: "first", frame: start },
    { position: "middle", frame: start + Math.floor((duration - 1) / 2) },
    { position: "last", frame: start + duration - 1 },
  ];
  for (const sample of frames) {
    const filename = `${cue.cueId}-${sample.position}.png`;
    const output = path.join(outputDirectory, filename);
    await renderStill({
      composition,
      serveUrl,
      output,
      frame: sample.frame,
      inputProps,
      imageFormat: "png",
      logLevel: "error",
    });
    const file = await stat(output);
    assert.ok(file.size > 0, `Rendered frame is empty: ${filename}`);
    frameEvidence.push({ cueId: cue.cueId, sceneId: cue.sceneId, kind, position: sample.position, frame: sample.frame, filename, sizeBytes: file.size });
  }
}

const requiredKinds = ["place-value-table", "make-ten", "array-grid", "number-line", "bar-chart"];
for (const kind of requiredKinds) assert.equal(counts.get(kind), 3, `Expected 3 representative prop sets for ${kind}`);

const report = {
  compositionId: composition.id,
  fps: composition.fps,
  durationInFrames: composition.durationInFrames,
  durationMs: Math.round((composition.durationInFrames / composition.fps) * 1000),
  patternCoverage: Object.fromEntries(requiredKinds.map((kind) => [kind, counts.get(kind)])),
  frameCount: frameEvidence.length,
  sceneCount: scenes.length,
  scenes: scenes.map((cue) => ({
    cueId: cue.cueId,
    sceneId: cue.sceneId,
    kind: cue.elements[0].kind,
    sourceValues: cue.elements.flatMap(visibleSourceValues),
  })),
  frames: frameEvidence,
};
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
