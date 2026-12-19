import test from "node:test";
import assert from "node:assert/strict";
import { composeManifestAudioTrack, planAudioCues } from "../src/audio-timeline.mjs";
import { makeToneWav } from "../src/audio-fixture.mjs";
import { wavDurationMs } from "../../api/_lib/wav.ts";

test("maps manifest audio asset IDs to exact cue offsets and deterministic frame boundaries", () => {
  const scenes = [
    { cueId: "cue-a", audioAssetId: "asset-a", startMs: 0, durationMs: 5000 },
    { cueId: "cue-b", audioAssetId: "asset-b", startMs: 5000, durationMs: 5000 },
  ];
  const plan = planAudioCues(scenes, { "asset-a": 800, "asset-b": 1200 }, 30);
  assert.deepEqual(plan.map(({ cueId, startFrame, endFrame }) => ({ cueId, startFrame, endFrame })), [
    { cueId: "cue-a", startFrame: 0, endFrame: 24 },
    { cueId: "cue-b", startFrame: 150, endFrame: 186 },
  ]);
});

test("composes pre-generated WAV assets at manifest timestamps with full video duration", () => {
  const scenes = [
    { cueId: "cue-a", audioAssetId: "asset-a", startMs: 0, durationMs: 3000 },
    { cueId: "cue-b", audioAssetId: "asset-b", startMs: 3000, durationMs: 3000 },
  ];
  const result = composeManifestAudioTrack(scenes, {
    "asset-a": makeToneWav(800, 440),
    "asset-b": makeToneWav(1000, 660),
  }, 6000, 30);
  assert.equal(wavDurationMs(result.wav), 6000);
  assert.equal(result.plan[1].startMs, 3000);
  assert.equal(result.plan[1].startFrame, 90);
});

test("fails closed for missing, too-long, overlapping, or out-of-range audio", () => {
  assert.throws(() => planAudioCues([{ cueId: "a", audioAssetId: "missing", startMs: 0, durationMs: 1000 }], {}), /tidak tersedia/);
  assert.throws(() => planAudioCues([{ cueId: "a", audioAssetId: "a", startMs: 0, durationMs: 500 }], { a: 501 }), /melewati durasi/);
  assert.throws(() => planAudioCues([
    { cueId: "a", audioAssetId: "a", startMs: 0, durationMs: 1000 },
    { cueId: "b", audioAssetId: "b", startMs: 500, durationMs: 1000 },
  ], { a: 800, b: 800 }), /bertumpuk/);
  assert.throws(() => composeManifestAudioTrack([
    { cueId: "a", audioAssetId: "a", startMs: 4500, durationMs: 1000 },
  ], { a: makeToneWav(800) }, 5000), /melewati akhir/);
});

test("rejects blank asset IDs and clips shorter than one video frame", () => {
  assert.throws(() => planAudioCues([{ cueId: "blank", audioAssetId: "", startMs: 0, durationMs: 1000 }], {}), /ID tidak valid/);
  assert.throws(() => planAudioCues([{ cueId: "short", audioAssetId: "short", startMs: 0, durationMs: 1000 }], { short: 17 }), /lebih pendek dari satu frame/);
});

test("rejects non-WAV assets and invalid sample format", () => {
  assert.throws(() => composeManifestAudioTrack([
    { cueId: "a", audioAssetId: "a", startMs: 0, durationMs: 1000 },
  ], { a: new Uint8Array([1, 2, 3]) }, 1000), /WAV|RIFF/);
});
