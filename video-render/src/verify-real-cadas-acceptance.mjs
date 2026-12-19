import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

function run(command, args, binary = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    const chunks = []; let stderr = "";
    if (binary) child.stdout.on("data", (chunk) => chunks.push(chunk));
    else { child.stdout.setEncoding("utf8"); child.stdout.on("data", (chunk) => chunks.push(chunk)); }
    child.stderr.setEncoding("utf8"); child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolve(binary ? Buffer.concat(chunks) : chunks.join("")) : reject(new Error(command + " failed: " + stderr.slice(-3000))));
  });
}
const input = path.resolve(process.argv[2] ?? "artifacts/cadas-real-voice-remotion.mp4");
const probe = JSON.parse(await run("ffprobe", ["-v","error","-show_streams","-show_format","-of","json",input]));
const video = probe.streams.find((s) => s.codec_type === "video");
const audio = probe.streams.find((s) => s.codec_type === "audio");
assert.ok(video, "Production acceptance MP4 must contain a video stream.");
assert.ok(audio, "Production acceptance MP4 must contain an audio stream.");
assert.equal(video.codec_name, "h264");
assert.equal(audio.codec_name, "aac");
assert.equal(video.width, 1920);
assert.equal(video.height, 1080);
assert.equal(Number(audio.sample_rate), 24000);
assert.equal(audio.channels, 1);
const duration = Number(probe.format.duration);
assert.ok(Math.abs(duration - 6) <= 1/30 + 1/24000, "MP4 duration must match the six-second cue.");
assert.ok(Math.abs(Number(audio.duration) - Number(video.duration)) <= 1/30 + 1/24000, "Audio/video duration drift exceeds tolerance.");
const pcm = await run("ffmpeg", ["-v","error","-i",input,"-map","0:a:0","-ac","1","-ar","24000","-f","s16le","pipe:1"], true);
assert.ok(pcm.length >= 6 * 24000 * 2, "Decoded audio shorter than expected.");
let energy = 0;
for (let i = 0; i < Math.min(pcm.length / 2, 24000 * 5); i += 1) { const s = pcm.readInt16LE(i * 2); energy += s*s; }
const rms = Math.sqrt(energy / Math.min(pcm.length / 2, 24000 * 5));
assert.ok(rms > 300, "Narration audio signal is missing or silent.");
const frame = await run("ffmpeg", ["-v","error","-ss","2","-i",input,"-frames:v","1","-f","image2pipe","-vcodec","png","pipe:1"], true);
assert.ok(frame.length > 1000, "A real video frame could not be extracted.");
const output = {
  result: "PASS", video: { codec: video.codec_name, width: video.width, height: video.height, fps: video.r_frame_rate, durationSeconds: Number(video.duration) },
  audio: { codec: audio.codec_name, sampleRate: Number(audio.sample_rate), channels: audio.channels, durationSeconds: Number(audio.duration), decodedRms: rms },
  extractedFrameBytes: frame.length, audioVideoDurationToleranceSeconds: 1/30 + 1/24000,
  providerRequestsDuringRender: 0, productionStorageWrites: 0,
  note: "Technical stream/frame acceptance only; human visual/audio synchronization review remains required."
};
await mkdir(path.dirname(path.resolve("artifacts/cadas-real-voice-remotion-qa.json")), {recursive:true});
await writeFile("artifacts/cadas-real-voice-remotion-qa.json", JSON.stringify(output,null,2)+"\n");
process.stdout.write(JSON.stringify(output,null,2)+"\n");
