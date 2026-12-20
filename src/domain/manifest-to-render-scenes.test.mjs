import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest } from "./project-manifest.ts"
import { manifestToRenderScenes } from "./manifest-to-render-scenes.ts"
import { validateProjectManifest } from "./project-manifest.ts"

function fixture() {
  const manifest = createProjectManifest({ title: "Nilai tempat", brief: "Video pembelajaran", kind: "learning", outputs: ["html", "learning", "video"] })
  manifest.learning = {
    subject: "Matematika", grade: "Kelas 4", curriculum: "Kurikulum Merdeka", language: "id",
    objectives: ["Memahami nilai tempat"],
    lessons: [{ id: "lesson-1", title: "Nilai tempat", objectives: ["Mengenali posisi digit"], content: "Materi.",
      activities: [{ id: "activity-1", checkpointId: "checkpoint-activity-1", type: "practice", title: "Latihan", content: "Amati angka.",
        questions: [{ id: "question-1", checkpointId: "checkpoint-question-1", type: "multiple-choice", prompt: "Nilai digit 3 pada 3.286?",
          options: ["3", "30", "300", "3000"], correctAnswer: "3000", explanation: "Teacher-only." }] }] }],
    assessment: []
  }
  manifest.storyboard.shots.push({ id: "shot-1", title: "Pembuka", durationMs: 5000, narration: "Mari kita pelajari nilai tempat." })
  manifest.videoProduction = {
    scenes: [{ id: "scene-1", title: "Tabel nilai tempat", background: "#ffffff",
      elements: [{ id: "table-1", kind: "place-value-table", columns: ["Ribuan", "Ratusan", "Puluhan", "Satuan"],
        rows: [{ label: "3286", values: ["3", "2", "8", "6"] }] }] }],
    timeline: [{ sequenceIndex: 0, startMs: 0, durationMs: 5000, cueId: "cue-1", sceneId: "scene-1",
      shotId: "shot-1", checkpointId: "checkpoint-question-1" }]
  }
  return manifest
}

test("maps literal visual strings, storyboard narration and learner-safe checkpoint text", () => {
  const manifest = fixture()
  const props = manifestToRenderScenes(manifest)
  assert.equal(props.length, 1)
  assert.deepEqual(props[0].elements[0], {
    id: "table-1", kind: "place-value-table",
    columns: ["Ribuan", "Ratusan", "Puluhan", "Satuan"],
    rows: [{ label: "3286", values: ["3", "2", "8", "6"] }]
  })
  assert.equal(props[0].narration, "Mari kita pelajari nilai tempat.")
  assert.equal(props[0].checkpoint?.text, "Nilai digit 3 pada 3.286?")
  assert.equal(JSON.stringify(props).includes("Teacher-only."), false)
  assert.equal(JSON.stringify(props).includes("3000"), false)
})

test("sorts render props by explicit sequenceIndex without mutating manifest", () => {
  const manifest = fixture()
  manifest.videoProduction.timeline.push({ sequenceIndex: 1, startMs: 5000, durationMs: 1000, cueId: "cue-2", sceneId: "scene-1" })
  manifest.videoProduction.timeline.reverse()
  const before = JSON.stringify(manifest)
  const props = manifestToRenderScenes(manifest)
  assert.deepEqual(props.map(item => item.sequenceIndex), [0, 1])
  assert.equal(JSON.stringify(manifest), before)
})

test("rejects invalid manifest before producing render props", () => {
  const manifest = fixture()
  manifest.videoProduction.timeline[0].durationMs = -1
  assert.throws(() => manifestToRenderScenes(manifest), /tidak valid untuk video/)
})


test("maps make-ten split-and-bridge props literally without mutation", () => {
  const manifest = fixture()
  manifest.videoProduction.scenes[0].elements = [{
    id: "make-ten-1", kind: "make-ten",
    firstAddend: 8, secondAddend: 5, bridge: 2, remainder: 3, target: 10, sum: 13
  }]
  const props = manifestToRenderScenes(manifest)
  assert.deepEqual(props[0].elements[0], {
    id: "make-ten-1", kind: "make-ten",
    firstAddend: 8, secondAddend: 5, bridge: 2, remainder: 3, target: 10, sum: 13
  })
  assert.deepEqual(validateProjectManifest(manifest), [])
})

test("rejects inconsistent make-ten decompositions", () => {
  const manifest = fixture()
  manifest.videoProduction.scenes[0].elements = [{
    id: "make-ten-invalid", kind: "make-ten",
    firstAddend: 8, secondAddend: 5, bridge: 3, remainder: 3, target: 10, sum: 13
  }]
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes("target harus sama")))
  assert.ok(errors.some(error => error.includes("secondAddend harus sama")))
})

test("rejects negative and fractional make-ten values", () => {
  const manifest = fixture()
  manifest.videoProduction.scenes[0].elements = [{
    id: "make-ten-invalid", kind: "make-ten",
    firstAddend: -1, secondAddend: 5.5, bridge: 2, remainder: 3, target: 1, sum: 4
  }]
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes("firstAddend harus integer non-negatif")))
  assert.ok(errors.some(error => error.includes("secondAddend harus integer non-negatif")))
})


test("binds every rendered cue to the same canonical project revision and learner-safe checkpoint IDs", () => {
  const manifest = fixture()
  manifest.revision = 7
  manifest.learning.assessment = [{
    id: "assessment-1", checkpointId: "checkpoint-assessment-1", type: "short-answer",
    prompt: "Nilai digit 2 pada 3.286?", correctAnswer: "200", explanation: "Teacher-only assessment explanation."
  }]
  manifest.storyboard.shots.push({ id: "shot-2", title: "Latihan", durationMs: 3000, narration: "Sekarang kerjakan latihan." })
  manifest.videoProduction.timeline.push({
    sequenceIndex: 1, startMs: 5000, durationMs: 3000, cueId: "cue-2", sceneId: "scene-1",
    shotId: "shot-2", checkpointId: "checkpoint-assessment-1"
  })
  const props = manifestToRenderScenes(manifest)
  assert.deepEqual(props.map(item => [item.projectId, item.manifestRevision]), [
    [manifest.project.id, 7], [manifest.project.id, 7]
  ])
  assert.deepEqual(props.map(item => item.checkpoint), [
    { id: "checkpoint-question-1", text: "Nilai digit 3 pada 3.286?" },
    { id: "checkpoint-assessment-1", text: "Nilai digit 2 pada 3.286?" }
  ])
  const serialized = JSON.stringify(props)
  assert.doesNotMatch(serialized, /"3000"|Teacher-only\.|correctAnswer|explanation/)
})
