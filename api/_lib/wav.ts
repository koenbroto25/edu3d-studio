export type TimedWavClip = { startMs: number; wav: Uint8Array };

type WavParts = { fmt: Uint8Array; data: Uint8Array; sampleRate: number; byteRate: number; blockAlign: number };

function ascii(bytes: Uint8Array, start: number, end: number): string {
  return String.fromCharCode(...bytes.subarray(start, end));
}
function readU32(view: DataView, offset: number): number { return view.getUint32(offset, true); }
function readU16(view: DataView, offset: number): number { return view.getUint16(offset, true); }
function writeAscii(bytes: Uint8Array, offset: number, value: string): void {
  for (let i = 0; i < value.length; i += 1) bytes[offset + i] = value.charCodeAt(i);
}
function concatBytes(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length; }
  return out;
}
function buildWav(fmt: Uint8Array, data: Uint8Array): Uint8Array {
  const paddedFmt = fmt.length + (fmt.length % 2);
  const paddedData = data.length + (data.length % 2);
  const out = new Uint8Array(12 + 8 + paddedFmt + 8 + paddedData);
  const view = new DataView(out.buffer);
  writeAscii(out, 0, "RIFF"); view.setUint32(4, out.length - 8, true); writeAscii(out, 8, "WAVE");
  writeAscii(out, 12, "fmt "); view.setUint32(16, fmt.length, true); out.set(fmt, 20);
  const dataHeader = 20 + paddedFmt;
  writeAscii(out, dataHeader, "data"); view.setUint32(dataHeader + 4, data.length, true);
  out.set(data, dataHeader + 8);
  return out;
}
function getParts(wav: Uint8Array): WavParts {
  if (wav.length < 44 || ascii(wav, 0, 4) !== "RIFF" || ascii(wav, 8, 12) !== "WAVE") {
    throw new Error("Output audio bukan file WAV RIFF yang valid.");
  }
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  let offset = 12, fmt: Uint8Array | undefined, data: Uint8Array | undefined;
  while (offset + 8 <= wav.length) {
    const id = ascii(wav, offset, offset + 4), size = readU32(view, offset + 4);
    const start = offset + 8, end = start + size;
    if (end > wav.length) throw new Error("Chunk WAV terpotong.");
    if (id === "fmt ") fmt = wav.slice(start, end);
    if (id === "data") data = wav.slice(start, end);
    offset = end + (size % 2);
  }
  if (!fmt || !data || fmt.length < 16) throw new Error("Chunk fmt/data tidak ditemukan pada WAV.");
  const fv = new DataView(fmt.buffer, fmt.byteOffset, fmt.byteLength);
  const format = readU16(fv, 0), channels = readU16(fv, 2), sampleRate = readU32(fv, 4);
  const byteRate = readU32(fv, 8), blockAlign = readU16(fv, 12), bits = readU16(fv, 14);
  if (format !== 1 || !channels || !sampleRate || !byteRate || !blockAlign || bits !== 16) {
    throw new Error("Hanya PCM WAV 16-bit yang didukung untuk komposisi timeline.");
  }
  return { fmt, data, sampleRate, byteRate, blockAlign };
}

export function pcmBase64ToWav(base64: string, sampleRate = 24000, channels = 1, bitsPerSample = 16): Uint8Array {
  if (typeof atob !== "function") throw new Error("Runtime tidak mendukung decoder base64.");
  const raw = atob(base64);
  const pcm = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) pcm[i] = raw.charCodeAt(i);
  const blockAlign = channels * bitsPerSample / 8;
  if (bitsPerSample !== 16 || pcm.length % blockAlign !== 0) throw new Error("PCM audio memiliki ukuran sampel yang tidak utuh.");
  const fmt = new Uint8Array(16), view = new DataView(fmt.buffer);
  view.setUint16(0, 1, true); view.setUint16(2, channels, true);
  view.setUint32(4, sampleRate, true); view.setUint32(8, sampleRate * blockAlign, true);
  view.setUint16(12, blockAlign, true); view.setUint16(14, bitsPerSample, true);
  return buildWav(fmt, pcm);
}
export function base64ToBytes(base64: string): Uint8Array {
  const raw = atob(base64), bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}
export function wavDurationMs(wav: Uint8Array): number {
  const parts = getParts(wav);
  return parts.data.length / parts.byteRate * 1000;
}
export function composeTimedWavFiles(clips: TimedWavClip[], durationMs: number): Uint8Array {
  if (!clips.length) throw new Error("Tidak ada segmen audio untuk timeline.");
  if (!Number.isFinite(durationMs) || durationMs <= 0) throw new Error("Durasi timeline tidak valid.");
  const sorted = [...clips].sort((a, b) => a.startMs - b.startMs);
  const parsed = sorted.map((clip) => {
    if (!Number.isFinite(clip.startMs) || clip.startMs < 0) throw new Error("Waktu mulai segmen tidak valid.");
    return { startMs: clip.startMs, ...getParts(clip.wav) };
  });
  const first = parsed[0];
  for (const part of parsed.slice(1)) if (!part.fmt.every((v, i) => v === first.fmt[i]) || part.fmt.length !== first.fmt.length) {
    throw new Error("Format audio antarblok berbeda; timeline tidak dapat digabung.");
  }
  const frameCount = Math.ceil(durationMs * first.sampleRate / 1000);
  const data = new Uint8Array(frameCount * first.blockAlign);
  let previousEnd = 0;
  for (const clip of parsed) {
    const offset = Math.round(clip.startMs * first.sampleRate / 1000) * first.blockAlign;
    const end = offset + clip.data.length;
    if (offset < previousEnd) throw new Error("Narasi saling bertumpuk sekitar " + Math.ceil((previousEnd - offset) / first.byteRate * 1000) + " ms.");
    if (end > data.length) throw new Error("Narasi melewati akhir video sekitar " + Math.ceil((end - data.length) / first.byteRate * 1000) + " ms.");
    data.set(clip.data, offset);
    previousEnd = end;
  }
  return buildWav(first.fmt, data);
}
