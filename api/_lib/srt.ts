export type SrtCue = { startMs: number; endMs: number; text: string };
export type SrtGroup = { startMs: number; endMs: number; text: string; cueCount: number };

function parseTimestamp(value: string): number {
  const match = /^(\d{1,2}):(\d{2}):(\d{2}),(\d{3})$/.exec(value.trim());
  if (!match) throw new Error("Format timestamp SRT tidak valid: " + value);
  const [, hours, minutes, seconds, milliseconds] = match;
  return (((Number(hours) * 60 + Number(minutes)) * 60 + Number(seconds)) * 1000) + Number(milliseconds);
}

export function parseSrt(source: string): SrtCue[] {
  const normalized = source.replace(/\r/g, "").trim();
  if (!normalized) throw new Error("Isi file SRT masih kosong.");
  const cues: SrtCue[] = [];

  for (const block of normalized.split(/\n\s*\n/)) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const timeIndex = lines.findIndex((line) => line.includes("-->"));
    if (timeIndex < 0) continue;
    const match = /^(\d{1,2}:\d{2}:\d{2},\d{3})\s+-->\s+(\d{1,2}:\d{2}:\d{2},\d{3})/.exec(lines[timeIndex]);
    if (!match) throw new Error("Baris waktu SRT tidak valid: " + lines[timeIndex]);
    const startMs = parseTimestamp(match[1]);
    const endMs = parseTimestamp(match[2]);
    const text = lines.slice(timeIndex + 1).join(" ").replace(/<[^>]+>/g, "").trim();
    if (!text) continue;
    if (endMs <= startMs) throw new Error("Durasi cue SRT harus lebih besar dari nol.");
    cues.push({ startMs, endMs, text });
  }

  if (!cues.length) throw new Error("Tidak ditemukan cue narasi dalam file SRT.");
  cues.sort((left, right) => left.startMs - right.startMs);
  return cues;
}

export function groupSrtCues(cues: SrtCue[], pauseThresholdMs = 8000): SrtGroup[] {
  if (!Number.isFinite(pauseThresholdMs) || pauseThresholdMs < 0) {
    throw new Error("Batas jeda pengelompokan SRT tidak valid.");
  }
  const groups: SrtGroup[] = [];
  for (const cue of cues) {
    const current = groups[groups.length - 1];
    if (!current || cue.startMs - current.endMs >= pauseThresholdMs) {
      groups.push({ startMs: cue.startMs, endMs: cue.endMs, text: cue.text, cueCount: 1 });
    } else {
      current.endMs = Math.max(current.endMs, cue.endMs);
      current.text += " " + cue.text;
      current.cueCount += 1;
    }
  }
  return groups;
}
