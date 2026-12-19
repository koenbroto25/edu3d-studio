/**
 * Convert manifest millisecond timestamps to Remotion frame coordinates.
 * Start positions are rounded to the nearest frame; durations are rounded up
 * so a cue is never shortened by frame quantization.
 */
/** @param {number} milliseconds @param {number} fps */
export function millisecondsToStartFrame(milliseconds, fps) {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) {
    throw new RangeError("startMs must be a finite non-negative number");
  }
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new RangeError("fps must be a positive finite number");
  }
  return Math.round((milliseconds * fps) / 1000);
}

/** @param {number} milliseconds @param {number} fps */
export function millisecondsToDurationFrames(milliseconds, fps) {
  if (!Number.isFinite(milliseconds) || milliseconds < 1) {
    throw new RangeError("durationMs must be a positive finite number");
  }
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new RangeError("fps must be a positive finite number");
  }
  return Math.max(1, Math.ceil((milliseconds * fps) / 1000));
}

/**
 * @param {Array<{startMs: number, durationMs: number}>} scenes
 * @param {number} fps
 */
export function getCompositionDurationFrames(scenes, fps) {
  if (!Array.isArray(scenes) || scenes.length === 0) {
    throw new Error("At least one scene is required to render a composition");
  }
  return Math.max(...scenes.map((scene) =>
    millisecondsToStartFrame(scene.startMs, fps) +
    millisecondsToDurationFrames(scene.durationMs, fps)
  ));
}
