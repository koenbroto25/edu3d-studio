export interface NarratedStoryboardShot {
  id: string
  title: string
  durationMs: number
  narration?: string
}

function formatSrtTime(milliseconds: number): string {
  const value = Math.max(0, Math.round(milliseconds))
  const hours = Math.floor(value / 3_600_000)
  const minutes = Math.floor((value % 3_600_000) / 60_000)
  const seconds = Math.floor((value % 60_000) / 1_000)
  const millis = value % 1_000
  return [hours, minutes, seconds].map(part => String(part).padStart(2, "0")).join(":") + "," + String(millis).padStart(3, "0")
}

export function storyboardShotsToSrt(shots: NarratedStoryboardShot[]): string {
  const narrated = shots.filter(shot => typeof shot.narration === "string" && shot.narration.trim())
  if (!narrated.length) throw new Error("Tambahkan narasi pada minimal satu shot.")
  if (narrated.length > 60) throw new Error("Maksimal 60 shot bernarasi per job voiceover.")
  const cues: string[] = []
  let cursor = 0
  for (const [index, shot] of narrated.entries()) {
    const duration = Number.isFinite(shot.durationMs) ? Math.max(1_000, Math.round(shot.durationMs)) : 1_000
    const start = cursor
    cursor += duration
    cues.push(String(index + 1) + "\n" + formatSrtTime(start) + " --> " + formatSrtTime(cursor) + "\n" + shot.narration!.trim())
  }
  const result = cues.join("\n\n")
  if (result.length > 30_000) throw new Error("Naskah SRT melewati batas 30.000 karakter.")
  return result
}
