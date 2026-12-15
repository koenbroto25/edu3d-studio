import test from "node:test";
import assert from "node:assert/strict";
import { buildSrtFromShots, formatSrtTimestamp } from "./srt-builder.mjs";

test("SRT timestamps are zero-padded and support timelines beyond one hour", () => {
  assert.equal(formatSrtTimestamp(0), "00:00:00,000");
  assert.equal(formatSrtTimestamp(61503), "00:01:01,503");
  assert.equal(formatSrtTimestamp(3661007), "01:01:01,007");
});

test("SRT cues use cumulative shot timing and deterministic sequential numbering", () => {
  const result = buildSrtFromShots([
    { title: "Opening", narration: "Hello learners", durationMs: 2500 },
    { title: "Second", narration: "Next topic", durationMs: 3000 }
  ]);
  assert.equal(result,
    "1\n00:00:00,000 --> 00:00:02,500\nHello learners\n\n" +
    "2\n00:00:02,500 --> 00:00:05,500\nNext topic\n");
});

test("SRT uses title when narration is absent and skips blank cues without losing timeline", () => {
  const result = buildSrtFromShots([
    { title: "Opening", durationMs: 1000 },
    { title: "  ", narration: "  ", durationMs: 2000 },
    { title: "Closing", durationMs: 1500 }
  ]);
  assert.equal(result,
    "1\n00:00:00,000 --> 00:00:01,000\nOpening\n\n" +
    "2\n00:00:03,000 --> 00:00:04,500\nClosing\n");
});

test("SRT normalizes whitespace and strips unsafe control characters", () => {
  const result = buildSrtFromShots([
    { title: "ignored", narration: "Line one\nLine two\u0001\u0002", durationMs: 1000 }
  ]);
  assert.equal(result, "1\n00:00:00,000 --> 00:00:01,000\nLine one Line two\n");
});

test("SRT builder rejects empty input, invalid durations and all-empty tracks", () => {
  assert.throws(() => buildSrtFromShots([]), /INVALID_SRT_SHOTS/);
  assert.throws(() => buildSrtFromShots([{ title: "bad", durationMs: 0 }]), /INVALID_SRT_SHOT_DURATION/);
  assert.throws(() => buildSrtFromShots([{ title: " ", durationMs: 1000 }]), /EMPTY_SRT_TRACK/);
});
