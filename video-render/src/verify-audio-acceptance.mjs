import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

function run(command, args, binary = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    const stdout = [];
    let stderr = "";
    if (binary) child.stdout.on("data", (chunk) => stdout.push(chunk));
    else { child.stdout.setEncoding("utf8"); child.stdout.on("data", (chunk) => stdout.push(chunk)); }
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => code === 0
      ? resolve(binary ? Buffer.concat(stdout) : stdout.join(""))
      : reject(new Error(`${command} gagal (exit ${code}): ${stderr.slice(-3000)}`)));
  });
}

function rmsAt(pcm, startMs, durationMs, sampleRate = 24000) {
  const start = Math.floor(startMs * sampleRate / 1000);
  const count = Math.floor(durationMs * sampleRate / 1000);
  let energy = 0;
  for (let index = start; index < start + count; index += 1) {
    const sample = pcm.readInt16LE(index * 2);
    energy += sample * sample;
  }
  return Math.sqrt(energy / count);
}

const input = path.resolve(process.argv[2] ?? "artifacts/rv-04-audio-acceptance.mp4");
const reportPath = path.resolve(process.argv[3] ?? "artifacts/rv04-ffprobe.json");
const raw = await run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", input]);
const report = JSON.parse(raw);
const video = report.streams.find((stream) => stream.codec_type === "video");
const audio = report.streams.find((stream) => stream.codec_type === "audio");
assert.ok(video, "MP4 harus memiliki video stream.");
assert.ok(audio, "RV-04 MP4 harus memiliki audio stream.");
assert.equal(video.codec_name, "h264");
assert.equal(audio.codec_name, "aac");
assert.equal(Number(audio.sample_rate), 24000);
assert.equal(audio.channels, 1);
const expectedDurationSeconds = 75;
const toleranceSeconds = (1 / 30) + (1 / 24000);
const audioDuration = Number(audio.duration ?? report.format.duration);
const videoDuration = Number(video.duration ?? report.format.duration);
assert.ok(Math.abs(audioDuration - expectedDurationSeconds) <= toleranceSeconds, `Durasi audio ${audioDuration}s di luar toleransi.`);
assert.ok(Math.abs(videoDuration - expectedDurationSeconds) <= toleranceSeconds, `Durasi video ${videoDuration}s di luar toleransi.`);
assert.ok(Math.abs(audioDuration - videoDuration) <= toleranceSeconds, "Durasi audio dan video harus sinkron dalam satu frame + satu sampel.");
assert.ok(Math.abs(Number(audio.start_time ?? 0)) <= toleranceSeconds, "Audio harus dimulai pada awal timeline.");
const decodedPcm = await run("ffmpeg", ["-v", "error", "-i", input, "-map", "0:a:0", "-ac", "1", "-ar", "24000", "-f", "s16le", "pipe:1"], true);
assert.ok(decodedPcm.length >= 75 * 24000 * 2, "PCM hasil decode lebih pendek dari timeline.");
const firstCueRms = rmsAt(decodedPcm, 100, 500);
const middleCueRms = rmsAt(decodedPcm, 35100, 500);
const finalCueRms = rmsAt(decodedPcm, 70100, 500);
const silentGapRms = rmsAt(decodedPcm, 2000, 500);
assert.ok(firstCueRms > 300, `Audio cue pertama tidak terdeteksi pada offset 0ms (RMS ${firstCueRms}).`);
assert.ok(middleCueRms > 300, `Audio cue tengah tidak terdeteksi pada offset 35000ms (RMS ${middleCueRms}).`);
assert.ok(finalCueRms > 300, `Audio cue terakhir tidak terdeteksi pada offset 70000ms (RMS ${finalCueRms}).`);
assert.ok(silentGapRms < 100, `Jeda tanpa cue seharusnya hening (RMS ${silentGapRms}).`);
await mkdir(path.dirname(reportPath), { recursive: true });
await writeFile(reportPath, JSON.stringify({
  file: path.basename(input),
  video: { codec: video.codec_name, width: video.width, height: video.height, fps: video.r_frame_rate, durationSeconds: videoDuration },
  audio: { codec: audio.codec_name, sampleRate: Number(audio.sample_rate), channels: audio.channels, startSeconds: Number(audio.start_time ?? 0), durationSeconds: audioDuration },
  toleranceSeconds,
  cueOffsetRms: { first: firstCueRms, middle: middleCueRms, final: finalCueRms, silentGap: silentGapRms },
  result: "PASS",
}, null, 2) + "\n");
process.stdout.write(JSON.stringify({ result: "PASS", reportPath, videoDurationSeconds: videoDuration, audioDurationSeconds: audioDuration, toleranceSeconds }, null, 2) + "\n");
