import { composeTimedWavFiles, wavDurationMs } from "../../api/_lib/wav.ts";
import { millisecondsToStartFrame } from "./timeline.js";

export function planAudioCues(scenes, assetDurationsMs, fps = 30) {
  if (!Array.isArray(scenes) || scenes.length === 0) throw new Error("Timeline audio tidak memiliki cue.");
  if (!Number.isFinite(fps) || fps <= 0) throw new Error("FPS audio timeline tidak valid.");
  const planned = [];
  for (const cue of scenes) {
    if (cue.audioAssetId === undefined || cue.audioAssetId === null) continue;
    if (typeof cue.audioAssetId !== "string" || !cue.audioAssetId.trim()) {
      throw new Error(`Audio asset ID tidak valid untuk cue ${cue.cueId}.`);
    }
    const durationMs = assetDurationsMs[cue.audioAssetId];
    if (!Number.isFinite(durationMs) || durationMs <= 0) {
      throw new Error(`Audio asset ${cue.audioAssetId} tidak tersedia atau durasinya tidak valid.`);
    }
    if (!Number.isFinite(cue.startMs) || cue.startMs < 0 || !Number.isFinite(cue.durationMs) || cue.durationMs <= 0) {
      throw new Error(`Rentang cue ${cue.cueId} tidak valid.`);
    }
    if (durationMs > cue.durationMs) {
      throw new Error(`Audio asset ${cue.audioAssetId} melewati durasi cue ${cue.cueId}.`);
    }
    const startFrame = millisecondsToStartFrame(cue.startMs, fps);
    const endFrame = millisecondsToStartFrame(cue.startMs + durationMs, fps);
    if (endFrame <= startFrame) throw new Error(`Audio cue ${cue.cueId} lebih pendek dari satu frame video.`);
    planned.push({
      cueId: cue.cueId,
      audioAssetId: cue.audioAssetId,
      startMs: cue.startMs,
      durationMs,
      startFrame,
      endFrame,
      durationInFrames: endFrame - startFrame,
    });
  }
  planned.sort((a, b) => a.startMs - b.startMs);
  for (let index = 1; index < planned.length; index += 1) {
    const previous = planned[index - 1];
    if (planned[index].startMs < previous.startMs + previous.durationMs) {
      throw new Error(`Audio cue ${planned[index].cueId} bertumpuk dengan ${previous.cueId}.`);
    }
  }
  return planned;
}

export function composeManifestAudioTrack(scenes, audioAssets, totalDurationMs, fps = 30) {
  if (!audioAssets || typeof audioAssets !== "object") throw new Error("Daftar audio asset wajib diberikan.");
  const durations = {};
  for (const cue of scenes) {
    if (cue.audioAssetId === undefined || cue.audioAssetId === null) continue;
    if (typeof cue.audioAssetId !== "string" || !cue.audioAssetId.trim()) throw new Error(`Audio asset ID tidak valid untuk cue ${cue.cueId}.`);
    const wav = audioAssets[cue.audioAssetId];
    if (!(wav instanceof Uint8Array)) throw new Error(`Audio asset ${cue.audioAssetId} tidak tersedia sebagai WAV.`);
    durations[cue.audioAssetId] = wavDurationMs(wav);
  }
  const plan = planAudioCues(scenes, durations, fps);
  const clips = plan.map((item) => ({ startMs: item.startMs, wav: audioAssets[item.audioAssetId] }));
  const wav = composeTimedWavFiles(clips, totalDurationMs);
  return { wav, plan, durationMs: wavDurationMs(wav) };
}
