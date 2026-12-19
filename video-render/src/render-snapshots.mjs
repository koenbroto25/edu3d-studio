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

for (const cue of scenes) {
  const sourceScene = manifest.videoProduction.scenes.find((scene) => scene.id === cue.sceneId);
  assert.ok(sourceScene, `Source scene missing for ${cue.cueId}`);
  // This exact-value assertion is deliberately against the props supplied to
  // Remotion, not OCR or guessed text extracted from raster pixels.
  assert.deepEqual(cue.elements, sourceScene.elements, `Mapped element props differ for ${cue.cueId}`);
  const sourceValues = sourceScene.elements.flatMap((element) =>
    element.kind === "place-value-table"
      ? element.rows.flatMap((row) => [row.label, ...row.values])
      : [],
  );
  const renderValues = cue.elements.flatMap((element) =>
    element.kind === "place-value-table"
      ? element.rows.flatMap((row) => [row.label, ...row.values])
      : [],
  );
  assert.deepEqual(renderValues, sourceValues, `Rendered text props differ for ${cue.cueId}`);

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
    frameEvidence.push({ cueId: cue.cueId, position: sample.position, frame: sample.frame, filename, sizeBytes: file.size });
  }
}

const report = {
  compositionId: composition.id,
  fps: composition.fps,
  durationInFrames: composition.durationInFrames,
  durationMs: Math.round((composition.durationInFrames / composition.fps) * 1000),
  frameCount: frameEvidence.length,
  scenes: scenes.map((cue) => ({ cueId: cue.cueId, sceneId: cue.sceneId, sourceText: cue.elements.flatMap((element) => element.kind === "place-value-table" ? element.rows.flatMap((row) => [row.label, ...row.values]) : []) })),
  frames: frameEvidence,
};
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
