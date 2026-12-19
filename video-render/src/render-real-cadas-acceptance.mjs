import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createAcceptanceManifest } from "./acceptance-manifest.mjs";
import { composeManifestAudioTrack } from "./audio-timeline.mjs";
import { RemotionRenderAdapter } from "./remotion-render-adapter.mjs";
import { manifestToRenderScenes } from "../../src/domain/manifest-to-render-scenes.ts";
import { validateProjectManifest } from "../../src/domain/project-manifest.ts";

const inputAudio = path.resolve(process.argv[2] ?? "input/cadas/narration.wav");
const outputDirectory = path.resolve("artifacts");
await mkdir(outputDirectory, { recursive: true });
const audioBytes = new Uint8Array(await readFile(inputAudio));
if (audioBytes.byteLength < 44) throw new Error("Real CADAS WAV input is missing or empty.");

const { manifest } = createAcceptanceManifest();
// One real narration cue paired with one deterministic pedagogical visual scene.
// This is a focused RV-04/RV-03 integration slice, not the full 15-scene lesson.
manifest.title = "Edu3D — real CADAS narration + Remotion visual acceptance";
manifest.videoProduction.scenes = manifest.videoProduction.scenes.slice(0, 1);
manifest.videoProduction.timeline = [{
  ...manifest.videoProduction.timeline[0],
  startMs: 0,
  durationMs: 6000,
  audioAssetId: "cadas-live-gemini-narration",
}];
const errors = validateProjectManifest(manifest);
if (errors.length) throw new Error("Manifest invalid: " + errors.join("; "));
const scenes = manifestToRenderScenes(manifest);
const totalDurationMs = 6000;
const composed = composeManifestAudioTrack(scenes, {
  "cadas-live-gemini-narration": audioBytes,
}, totalDurationMs, 30);
const audioPath = path.join(outputDirectory, "cadas-live-gemini-narration.wav");
await writeFile(audioPath, composed.wav);
const output = path.join(outputDirectory, "cadas-real-voice-remotion.mp4");
const adapter = new RemotionRenderAdapter();
const result = await adapter.render({
  projectId: manifest.project.id,
  manifestRevision: manifest.revision,
  scenes,
  audioTrackPath: audioPath,
}, { outputLocation: output });
const sha = (value) => createHash("sha256").update(value).digest("hex");
const evidence = {
  result: "RENDERED",
  projectId: manifest.project.id,
  manifestRevision: manifest.revision,
  sceneCount: scenes.length,
  cueCount: composed.plan.length,
  cuePlan: composed.plan,
  sourceAudioSha256: sha(audioBytes),
  timelineAudioSha256: sha(composed.wav),
  mp4Sha256: result.checksum,
  mp4Bytes: result.sizeBytes,
  durationMs: result.durationMs,
  audioMuxed: result.audioMuxed,
  source: "owner-reviewed Gemini TTS artifact from workflow 50498965582",
  providerRequestsDuringRender: 0,
  productionStorageWrites: 0,
  humanReviewRequired: true,
};
await writeFile(path.join(outputDirectory, "cadas-real-voice-remotion.json"), JSON.stringify(evidence, null, 2) + "\n");
process.stdout.write(JSON.stringify(evidence, null, 2) + "\n");
