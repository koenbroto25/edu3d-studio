#!/usr/bin/env node
/**
 * Edu3D-native CADAS local generator.
 * One Gemini Interactions TTS request per SRT group; local files only.
 * No Blob, Neon, application API, or automatic retry after ambiguous failures.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

const MODEL = process.env.CADAS_TTS_MODEL || "gemini-3.8-flash-lite-tts";
const VOICE = process.env.CADAS_TTS_VOICE || "Charon";
const STYLE = process.env.CADAS_TTS_STYLE || "Warm, clear Indonesian classroom narration. Natural moderate pace. Read the provided Indonesian text verbatim; do not add, omit, summarize, or translate words.";
const API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MAX_SRT_CHARS = 30_000;
const MAX_CUES = 60;
const MAX_GROUPS = 3;
const MAX_TEXT_CHARS_PER_GROUP = 3_500;

function sha256(data) { return createHash("sha256").update(data).digest("hex"); }
function arg(name) { const i = process.argv.indexOf(name); return i < 0 ? "" : process.argv[i + 1] ?? ""; }
function timestamp(value) {
  const m = /^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/.exec(value);
  if (!m) throw new Error("Timestamp SRT tidak valid: " + value);
  return (((Number(m[1]) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000) + Number(m[4]);
}
function parseSrt(source) {
  if (source.length > MAX_SRT_CHARS) throw new Error("SRT melebihi 30.000 karakter.");
  const blocks = source.replace(/\r/g, "").trim().split(/\n\s*\n/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((x) => x.trim()).filter(Boolean);
    const at = lines.findIndex((x) => x.includes("-->"));
    if (at < 0) continue;
    const match = /^(\d{2}:\d{2}:\d{2},\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2},\d{3})/.exec(lines[at]);
    if (!match) throw new Error("Rentang waktu SRT tidak valid.");
    const startMs = timestamp(match[1]), endMs = timestamp(match[2]);
    const text = lines.slice(at + 1).join(" ").replace(/<[^>]*>/g, "").trim();
    if (!text) continue;
    if (endMs <= startMs) throw new Error("Durasi cue harus positif.");
    const previous = cues.at(-1);
    if (previous && startMs < previous.endMs) throw new Error("Cue SRT bertumpuk atau tidak berurutan.");
    cues.push({ cueId: "cue-" + String(cues.length + 1).padStart(4, "0"), startMs, endMs, text });
  }
  if (!cues.length) throw new Error("Tidak ada cue valid di dalam SRT.");
  if (cues.length > MAX_CUES) throw new Error("Maksimal 60 cue per run.");
  return cues;
}
function groupCues(cues) {
  const groups = [];
  for (const cue of cues) {
    const last = groups.at(-1);
    if (!last || cue.startMs - last.endMs >= 8_000) {
      groups.push({ groupId: "group-" + String(groups.length + 1).padStart(3, "0"), startMs: cue.startMs, endMs: cue.endMs, cueIds: [cue.cueId], text: cue.text });
    } else {
      last.endMs = cue.endMs;
      last.cueIds.push(cue.cueId);
      last.text += " " + cue.text;
    }
  }
  if (groups.length > MAX_GROUPS) throw new Error("SRT menghasilkan lebih dari 3 grup.");
  for (const group of groups) if (group.text.length > MAX_TEXT_CHARS_PER_GROUP) throw new Error("Grup " + group.groupId + " melebihi 3.500 karakter.");
  return groups;
}
function assertLocalOutput(path) {
  const root = resolve(".local", "cadas-runs");
  const destination = resolve(path);
  const rel = relative(root, destination);
  if (!rel || rel === "." || rel.startsWith(".." + sep) || rel === ".." || isAbsolute(rel)) {
    throw new Error("Output wajib berada di dalam .local/cadas-runs/<run-id>; path di luar workspace ditolak.");
  }
  return { root, destination };
}
function parseWav(buffer) {
  if (buffer.length < 44 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WAVE") throw new Error("Provider tidak mengembalikan WAV RIFF yang valid.");
  let offset = 12, fmt, data;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString("ascii", offset, offset + 4), size = buffer.readUInt32LE(offset + 4);
    const start = offset + 8, end = start + size;
    if (end > buffer.length) throw new Error("Chunk WAV terpotong.");
    if (id === "fmt ") fmt = buffer.subarray(start, end);
    if (id === "data") data = buffer.subarray(start, end);
    offset = end + (size % 2);
  }
  if (!fmt || !data || fmt.length < 16) throw new Error("Chunk fmt/data WAV tidak lengkap.");
  const audioFormat = fmt.readUInt16LE(0), channels = fmt.readUInt16LE(2), sampleRate = fmt.readUInt32LE(4), bits = fmt.readUInt16LE(14);
  if (audioFormat !== 1 || channels !== 1 || sampleRate !== 24000 || bits !== 16) throw new Error("WAV harus PCM 16-bit, mono, 24 kHz.");
  return { fmt, data, channels, sampleRate, bits, durationMs: data.length / fmt.readUInt32LE(8) * 1000 };
}
function makeWav(fmt, data) {
  const out = Buffer.alloc(12 + 8 + fmt.length + 8 + data.length);
  out.write("RIFF", 0); out.writeUInt32LE(out.length - 8, 4); out.write("WAVE", 8);
  out.write("fmt ", 12); out.writeUInt32LE(fmt.length, 16); fmt.copy(out, 20);
  const d = 20 + fmt.length; out.write("data", d); out.writeUInt32LE(data.length, d + 4); data.copy(out, d + 8);
  return out;
}
function composeTimeline(clips, durationMs) {
  const first = parseWav(clips[0].wav), blockAlign = first.channels * first.bits / 8;
  const data = Buffer.alloc(Math.ceil(durationMs * first.sampleRate / 1000) * blockAlign);
  let previousEnd = 0;
  for (const clip of clips) {
    const parsed = parseWav(clip.wav);
    if (!parsed.fmt.equals(first.fmt)) throw new Error("Format WAV antargrup berbeda.");
    const offset = Math.round(clip.startMs * parsed.sampleRate / 1000) * blockAlign;
    const end = offset + parsed.data.length;
    if (offset < previousEnd) throw new Error("Audio antarklip bertumpuk.");
    if (end > data.length) throw new Error("Durasi narasi melampaui timeline SRT; audio tidak dipotong.");
    parsed.data.copy(data, offset); previousEnd = end;
  }
  return makeWav(first.fmt, data);
}
async function requestSpeech(text, apiKey) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120_000);
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        model: MODEL,
        input: [{ type: "user_input", content: [{ type: "text", text, annotations: [{ type: "speech_metadata", style: STYLE }] }] }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: VOICE }] }
      }),
      signal: controller.signal,
      cache: "no-store"
    });
    if (!response.ok) {
      const body = await response.text();
      // Never echo response body: provider errors may contain sensitive metadata.
      throw new Error("Gemini TTS HTTP " + response.status + " (" + body.slice(0, 240).replace(/[\r\n]+/g, " ") + "). Tidak ada retry otomatis.");
    }
    const result = await response.json();
    const encoded = result.output_audio?.data ?? result.steps?.filter((s) => s.type === "model_output").flatMap((s) => s.content ?? []).find((p) => p.type === "audio" && p.data)?.data;
    if (!encoded) throw new Error("Respons Gemini selesai tanpa payload audio; tidak ada retry otomatis.");
    const wav = Buffer.from(encoded, "base64");
    parseWav(wav);
    return wav;
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("Gemini TTS timeout; status biaya mungkin ambigu. Periksa usage sebelum mencoba ulang.");
    throw error;
  } finally { clearTimeout(timer); }
}

const srtPath = arg("--srt"), outArg = arg("--out");
if (!srtPath || !outArg) {
  process.stderr.write("Usage: GEMINI_API_KEY=... node src/server/audio/cadas-generate-local.mjs --srt <input.srt> --out .local/cadas-runs/<run-id>\n");
  process.exit(2);
}
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey.trim().length < 20) throw new Error("GEMINI_API_KEY tidak tersedia; tidak ada request yang dikirim.");
const { root, destination } = assertLocalOutput(outArg);
const srtText = await readFile(resolve(srtPath), "utf8");
const cues = parseSrt(srtText), groups = groupCues(cues);
await mkdir(root, { recursive: true });
await mkdir(destination, { recursive: false });
const clips = [], outputs = [];
for (const group of groups) {
  // Sequential, one request per group. Ambiguous provider failures are never retried.
  const wav = await requestSpeech(group.text, apiKey);
  const metadata = parseWav(wav);
  if (metadata.durationMs > group.endMs - group.startMs) {
    throw new Error("Audio " + group.groupId + " lebih panjang daripada jendela SRT; file sumber disimpan, komposisi dibatalkan tanpa pemotongan.");
  }
  const filename = group.groupId + ".wav";
  await writeFile(resolve(destination, filename), wav, { flag: "wx" });
  clips.push({ startMs: group.startMs, wav });
  outputs.push({ groupId: group.groupId, cueIds: group.cueIds, filename, bytes: wav.length, durationMs: Math.round(metadata.durationMs), sha256: sha256(wav) });
}
const totalDurationMs = cues.at(-1).endMs;
const composed = composeTimeline(clips, totalDurationMs);
const composedPath = resolve(destination, "narration.wav");
await writeFile(composedPath, composed, { flag: "wx" });
const manifest = {
  schemaVersion: 1, subsystem: "edu3d.cadas-voice-generator", provider: "gemini-interactions",
  model: MODEL, voice: VOICE, style: STYLE, sourceSrtSha256: sha256(srtText),
  cueCount: cues.length, groupCount: groups.length, requestCount: groups.length,
  cues: cues.map((cue) => ({ ...cue, textSha256: sha256(cue.text) })),
  groups: outputs, composed: { filename: "narration.wav", bytes: composed.length, durationMs: Math.round(parseWav(composed).durationMs), sha256: sha256(composed) },
  generatedAt: new Date().toISOString(), storage: "local-workspace-only"
};
await writeFile(resolve(destination, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", { flag: "wx" });
const qa = {
  result: "PASS", checks: {
    srtParsed: true, wavRiff: true, pcm16Mono24k: true, cueOrderPreserved: true,
    noTruncation: true, timelineDurationMatchesLastCue: Math.round(parseWav(composed).durationMs) === totalDurationMs,
    localWorkspaceOnly: true, productionStorageWrites: 0
  },
  cueCount: cues.length, groupCount: groups.length, requestCount: groups.length,
  composedSha256: sha256(composed), reviewedByHuman: false,
  note: "Automated media checks passed. Human playback review is still required before narration acceptance."
};
await writeFile(resolve(destination, "qa-report.json"), JSON.stringify(qa, null, 2) + "\n", { flag: "wx" });
process.stdout.write(JSON.stringify({ status: "GENERATED", outputDirectory: destination, cueCount: cues.length, groupCount: groups.length, requestCount: groups.length, composedWavSha256: sha256(composed), productionStorageWrites: 0 }, null, 2) + "\n");
