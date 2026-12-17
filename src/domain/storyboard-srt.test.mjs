import test from "node:test"
import assert from "node:assert/strict"
import { storyboardShotsToSrt } from "./storyboard-srt.ts"

test("storyboard narration becomes sequential valid SRT cues", () => {
  const srt = storyboardShotsToSrt([
    { id: "a", title: "Intro", durationMs: 2500, narration: "Halo, selamat belajar." },
    { id: "b", title: "Scene", durationMs: 3000, narration: "Mari kita amati." }
  ])
  assert.equal(srt, "1\n00:00:00,000 --> 00:00:02,500\nHalo, selamat belajar.\n\n2\n00:00:02,500 --> 00:00:05,500\nMari kita amati.")
})

test("empty and oversized storyboard voiceover are rejected", () => {
  assert.throws(() => storyboardShotsToSrt([{ id: "a", title: "A", durationMs: 1000 }]), /minimal satu shot/)
  assert.throws(() => storyboardShotsToSrt(Array.from({ length: 61 }, (_, i) => ({ id: String(i), title: "Shot", durationMs: 1000, narration: "Narasi" }))), /Maksimal 60/)
})
