import test from "node:test";
import assert from "node:assert/strict";
import { groupSrtCues, parseSrt } from "./srt.ts";
import { splitTranscript } from "./text.ts";

const SAMPLE = [
  "1", "00:00:00,000 --> 00:00:05,000", "Halo siswa.", "",
  "2", "00:00:05,000 --> 00:00:10,000", "Kita mulai belajar.", "",
  "3", "00:00:20,000 --> 00:00:25,000", "Sekarang jawab."
].join("\n");

test("SRT parser preserves cue times and strips formatting tags", () => {
  const cues = parseSrt(SAMPLE.replace("Halo siswa.", "<b>Halo siswa.</b>"));
  assert.equal(cues.length, 3);
  assert.deepEqual(cues[0], { startMs: 0, endMs: 5000, text: "Halo siswa." });
});

test("SRT grouping combines close cues and preserves long pauses", () => {
  const groups = groupSrtCues(parseSrt(SAMPLE), 8000);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].text, "Halo siswa. Kita mulai belajar.");
  assert.equal(groups[0].cueCount, 2);
  assert.equal(groups[1].startMs, 20000);
});

test("SRT parser rejects empty, malformed, and zero-duration cues", () => {
  assert.throws(() => parseSrt(""));
  assert.throws(() => parseSrt("1\n00:00:00 --> bad\nTeks"));
  assert.throws(() => parseSrt("1\n00:00:01,000 --> 00:00:01,000\nTeks"));
});

test("transcript splitter preserves source order and enforces chunk length", () => {
  const source = Array.from({ length: 60 }, (_, i) => `Kalimat nomor ${i + 1} untuk uji.`).join(" ");
  const chunks = splitTranscript(source, 100);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.length <= 100));
  assert.equal(chunks.join(" ").replace(/\s+/g, " "), source);
});

test("transcript splitter handles blank input and invalid limits", () => {
  assert.deepEqual(splitTranscript("  \n "), []);
  assert.throws(() => splitTranscript("text", 0));
});
