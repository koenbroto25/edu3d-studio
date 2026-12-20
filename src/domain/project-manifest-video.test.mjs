import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest, migrateProjectManifest, projectLearningForStudent, PROJECT_MANIFEST_VERSION, validateProjectManifest } from "./project-manifest.ts"

function makeVideoManifest() {
  const manifest = createProjectManifest({ title: "Nilai tempat", brief: "Video pembelajaran", kind: "learning", outputs: ["html", "learning", "video"] })
  manifest.learning = {
    subject: "Matematika", grade: "Kelas 4", curriculum: "Kurikulum Merdeka", language: "id", objectives: ["Memahami nilai tempat"],
    lessons: [{ id: "lesson-1", title: "Nilai tempat", objectives: ["Mengenali posisi digit"], content: "Materi.",
      activities: [{ id: "activity-1", checkpointId: "checkpoint-activity-1", type: "practice", title: "Latihan", content: "Amati angka.",
        questions: [{ id: "question-1", checkpointId: "checkpoint-question-1", type: "multiple-choice", prompt: "Nilai digit 3 pada 3.286?",
          options: ["3", "30", "300", "3000"], correctAnswer: "3000", explanation: "Posisi ribuan." }] }] }],
    assessment: [{ id: "assessment-1", checkpointId: "checkpoint-assessment-1", type: "short-answer", prompt: "Nilai digit 2 pada 3.286?",
      correctAnswer: "200", explanation: "Posisi ratusan." }]
  }
  manifest.storyboard.shots.push({ id: "shot-1", title: "Pembuka", durationMs: 5000, narration: "Mari kita pelajari nilai tempat." })
  manifest.videoProduction = {
    scenes: [{ id: "scene-1", title: "Tabel nilai tempat", background: "#ffffff",
      elements: [{ id: "table-1", kind: "place-value-table", columns: ["Ribuan", "Ratusan", "Puluhan", "Satuan"],
        rows: [{ label: "3286", values: ["3", "2", "8", "6"] }] }] }],
    timeline: [{ sequenceIndex: 0, startMs: 0, durationMs: 5000, cueId: "cue-intro", sceneId: "scene-1",
      audioAssetId: "audio-intro", checkpointId: "checkpoint-question-1", shotId: "shot-1" }]
  }
  return manifest
}

test("validates typed 2D scenes and explicit video cue timeline", () => {
  const manifest = makeVideoManifest()
  assert.deepEqual(validateProjectManifest(manifest), [])
  assert.equal(manifest.schemaVersion, PROJECT_MANIFEST_VERSION)
})

test("rejects missing sequenceIndex with a precise field path", () => {
  const manifest = makeVideoManifest()
  delete manifest.videoProduction.timeline[0].sequenceIndex
  assert.ok(validateProjectManifest(manifest).some(error => error.includes("videoProduction.timeline[0].sequenceIndex")))
})

test("rejects duplicate cueId within one video", () => {
  const manifest = makeVideoManifest()
  manifest.videoProduction.timeline.push({ sequenceIndex: 1, startMs: 5000, durationMs: 1000, cueId: "cue-intro", sceneId: "scene-1" })
  assert.ok(validateProjectManifest(manifest).some(error => error.includes("videoProduction.timeline[1].cueId duplikat")))
})

test("rejects negative duration with a precise field path", () => {
  const manifest = makeVideoManifest()
  manifest.videoProduction.timeline[0].durationMs = -1
  assert.ok(validateProjectManifest(manifest).some(error => error.includes("videoProduction.timeline[0].durationMs")))
})

test("rejects unsupported teacher-only fields inside deterministic scene props", () => {
  const manifest = makeVideoManifest()
  manifest.videoProduction.scenes[0].elements[0].correctAnswer = "3000"
  assert.ok(validateProjectManifest(manifest).some(error => error.includes("videoProduction.scenes[0].elements[0].correctAnswer")))
})

test("learner projection preserves checkpoint IDs but strips answer keys and explanations", () => {
  const learner = projectLearningForStudent(makeVideoManifest().learning)
  const serialized = JSON.stringify(learner)
  assert.equal(serialized.includes("correctAnswer"), false)
  assert.equal(serialized.includes("explanation"), false)
  assert.equal(learner.lessons[0].activities[0].checkpointId, "checkpoint-activity-1")
  assert.equal(learner.lessons[0].activities[0].questions[0].checkpointId, "checkpoint-question-1")
  assert.equal(learner.assessment[0].checkpointId, "checkpoint-assessment-1")
})

test("legacy 1.0.0 manifest without new fields remains valid and migrates forward", () => {
  const legacy = createProjectManifest({ title: "Proyek lama", brief: "Manifest lama" })
  legacy.schemaVersion = "1.0.0"
  assert.equal(Object.hasOwn(legacy, "videoProduction"), false)
  assert.deepEqual(validateProjectManifest(legacy), [])
  const migrated = migrateProjectManifest(legacy)
  assert.equal(migrated.schemaVersion, PROJECT_MANIFEST_VERSION)
  assert.equal(Object.hasOwn(migrated, "videoProduction"), false)
  assert.deepEqual(validateProjectManifest(migrated), [])
})

test("rejects a cue linked to a missing storyboard shot", () => {
  const manifest = makeVideoManifest()
  manifest.videoProduction.timeline[0].shotId = "missing-shot"
  assert.ok(validateProjectManifest(manifest).some(error => error.includes("videoProduction.timeline[0].shotId")))
})


test("rejects duplicate and malformed checkpoint IDs across activities and questions", () => {
  const manifest = makeVideoManifest()
  manifest.learning.assessment[0].checkpointId = "checkpoint-question-1"
  assert.ok(validateProjectManifest(manifest).some(error => error.includes("learning checkpoint ID duplikat: checkpoint-question-1")))

  const malformed = makeVideoManifest()
  malformed.learning.lessons[0].activities[0].checkpointId = "   "
  assert.ok(validateProjectManifest(malformed).some(error => error.includes("activities[0].checkpointId tidak valid")))
})
