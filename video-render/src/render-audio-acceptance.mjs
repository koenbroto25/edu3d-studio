import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createAcceptanceManifest } from "./acceptance-manifest.mjs";
import { makeToneWav } from "./audio-fixture.mjs";
import { composeManifestAudioTrack } from "./audio-timeline.mjs";
import { RemotionRenderAdapter } from "./remotion-render-adapter.mjs";
import { manifestToRenderScenes } from "../../src/domain/manifest-to-render-scenes.ts";

const { manifest } = createAcceptanceManifest();
manifest.videoProduction.timeline = manifest.videoProduction.timeline.map((cue, index) => ({
  ...cue,
  audioAssetId: `rv04-audio-${index + 1}`,
}));
const scenes = manifestToRenderScenes(manifest);
const totalDurationMs = Math.max(...scenes.map((cue) => cue.startMs + cue.durationMs));
const audioAssets = Object.fromEntries(manifest.videoProduction.timeline.map((cue, index) => [
  cue.audioAssetId,
  makeToneWav(900, 440 + index * 25),
]));
const composed = composeManifestAudioTrack(scenes, audioAssets, totalDurationMs, 30);
const outputDirectory = path.resolve("artifacts");
await mkdir(outputDirectory, { recursive: true });
const audioTrackPath = path.join(outputDirectory, "rv04-audio-track.wav");
await writeFile(audioTrackPath, composed.wav);
const output = path.join(outputDirectory, "rv-04-audio-acceptance.mp4");
const adapter = new RemotionRenderAdapter();
const result = await adapter.render({
  projectId: manifest.project.id,
  manifestRevision: manifest.revision,
  scenes,
  audioTrackPath,
}, { outputLocation: output });
const audioSha256 = createHash("sha256").update(composed.wav).digest("hex");
process.stdout.write(`${JSON.stringify({
  ...result,
  audioTrackPath: path.basename(audioTrackPath),
  audioTrackSha256: audioSha256,
  audioTrackDurationMs: composed.durationMs,
  audioCueCount: composed.plan.length,
  audioPlan: composed.plan,
}, null, 2)}\n`);
