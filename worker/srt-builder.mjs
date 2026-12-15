/**
 * SRT subtitle sidecar builder for the MP4 render worker.
 *
 * Builds a standards-compliant SRT track from validated storyboard shots:
 * cumulative timecodes derived from each shot's durationMs, cue text from
 * narration (fallback: title). The .srt file is uploaded next to the .mp4
 * as a private asset with the same workspace-scoped authorization.
 *
 * Burn-in note: burning subtitles into the video requires an FFmpeg build
 * with libass (the "subtitles" filter). The pipeline delivers subtitles
 * as a sidecar by default so playback works everywhere; burn-in remains
 * an environment-dependent option.
 */

export function formatSrtTimestamp(totalMs) {
  const ms = Math.max(0, Math.floor(totalMs));
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  const pad = (value, width) => String(value).padStart(width, "0");
  return `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(seconds, 2)},${pad(milliseconds, 3)}`;
}

export function buildSrtFromShots(shots) {
  if (!Array.isArray(shots) || shots.length === 0) throw new Error("INVALID_SRT_SHOTS");
  let cursorMs = 0;
  const blocks = [];
  for (const shot of shots) {
    const durationMs = Number(shot.durationMs);
    if (!Number.isFinite(durationMs) || durationMs < 1000) throw new Error("INVALID_SRT_SHOT_DURATION");
    const startMs = cursorMs;
    const endMs = cursorMs + durationMs;
    const narration = typeof shot.narration === "string" ? shot.narration.trim() : "";
    const title = typeof shot.title === "string" ? shot.title.trim() : "";
    const text = (narration || title).replace(/\s+/g, " ").trim();
    // Keep timeline alignment: shots without any text still advance the clock
    // but emit no cue (keeps sidecar sync with the video timeline).
    if (text) {
      const safeText = text.replace(/[\u0000-\u0008\u000b-\u001f]/g, " ").replace(/\s+/g, " ").trim();
      blocks.push(`${blocks.length + 1}\n${formatSrtTimestamp(startMs)} --> ${formatSrtTimestamp(endMs)}\n${safeText}\n`);
    }
    cursorMs = endMs;
  }
  if (blocks.length === 0) throw new Error("EMPTY_SRT_TRACK");
  return blocks.join("\n");
}
