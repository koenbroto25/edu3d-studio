import test from "node:test";
import assert from "node:assert/strict";
import {
  getCompositionDurationFrames,
  millisecondsToDurationFrames,
  millisecondsToStartFrame,
} from "../src/timeline.js";

test("converts exact 30fps cue boundaries deterministically", () => {
  assert.equal(millisecondsToStartFrame(5000, 30), 150);
  assert.equal(millisecondsToDurationFrames(5000, 30), 150);
});

test("rounds starts to nearest frame and rounds duration upward", () => {
  assert.equal(millisecondsToStartFrame(17, 30), 1);
  assert.equal(millisecondsToDurationFrames(17, 30), 1);
  assert.equal(millisecondsToDurationFrames(34, 30), 2);
});

test("composition duration includes the last cue end frame", () => {
  assert.equal(getCompositionDurationFrames([
    { startMs: 0, durationMs: 5000 },
    { startMs: 5000, durationMs: 5000 },
    { startMs: 10000, durationMs: 5000 },
  ], 30), 450);
});

test("rejects negative start, zero duration and invalid fps", () => {
  assert.throws(() => millisecondsToStartFrame(-1, 30), /startMs/);
  assert.throws(() => millisecondsToDurationFrames(0, 30), /durationMs/);
  assert.throws(() => millisecondsToStartFrame(0, 0), /fps/);
});
