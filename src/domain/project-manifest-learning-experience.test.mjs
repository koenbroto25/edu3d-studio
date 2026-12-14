import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest, validateProjectManifest } from "./project-manifest.ts"
import { normalizeLearningExperience } from "./learning-experience.ts"

function makeExperience() {
  return normalizeLearningExperience({
    learning: {
      subject: "Matematika", grade: "Kelas 4", curriculum: "Kurikulum Merdeka", language: "id",
      objectives: ["Memahami nilai tempat"],
      lessons: [{
        id: "lesson-1", title: "Nilai tempat", content: "Materi nilai tempat.",
        objectives: ["Mengenali posisi digit"], activities: [{
          id: "activity-1", type: "quiz", title: "Latihan", content: "Pilih jawaban.",
          questions: [{
            id: "question-1", type: "multiple-choice", prompt: "Nilai digit 4 pada 4.321?",
            options: ["4", "40", "4000"], correctAnswer: "4000", explanation: "Posisi ribuan."
          }]
        }]
      }],
      assessment: []
    },
    sourceDossier: {
      scope: "Bahan yang diberikan guru", sourceBasis: ["Catatan guru"],
      assumptions: ["Perlu verifikasi CP"], verificationNeeded: ["Cocokkan dengan kurikulum"]
    },
    thematicConcept: {
      title: "Misi Numeria", premise: "Memecahkan kode angka.", learnerRole: "Penjelajah",
      guideCharacter: "Nara", visualDirection: "Peta kota", mechanics: [{
        objective: "Nilai tempat", interaction: "Susun kartu", feedback: "Jelaskan posisi digit"
      }]
    },
    videoPlan: [{
      id: "video-1", title: "Mengenal nilai tempat", objective: "Mengenali digit",
      narrationOutline: "Perkenalkan tabel nilai tempat.", durationMinutes: 4
    }],
    deliveryPlan: [{
      id: "session-1", mode: "online", objective: "Memahami nilai tempat", videoId: "video-1",
      guidedActivity: "Susun kartu bersama", independentPractice: "Kerjakan latihan",
      transferTask: "Baca angka di sekitar", hints: ["Perhatikan posisi", "Lihat kolom", "Uraikan angka"],
      feedback: "Jelaskan strategi", evidence: "Hasil latihan"
    }]
  })
}

test("persists and restores the complete learning blueprint through manifest JSON", () => {
  const manifest = createProjectManifest({ title: "Misi Numeria", brief: "Materi nilai tempat", kind: "learning" })
  manifest.learningExperience = makeExperience()
  const before = validateProjectManifest(manifest)
  assert.deepEqual(before, [])

  const stored = JSON.stringify(manifest)
  const restored = JSON.parse(stored)
  assert.deepEqual(validateProjectManifest(restored), [])
  assert.deepEqual(restored.learningExperience, manifest.learningExperience)
  assert.equal(restored.learningExperience.thematicConcept.title, "Misi Numeria")
  assert.equal(restored.learningExperience.releaseGates.teacherApproval, "pending")
})

test("keeps backward compatibility for legacy manifests without learningExperience", () => {
  const manifest = createProjectManifest({ title: "Proyek lama", brief: "Tanpa blueprint" })
  assert.equal(Object.hasOwn(manifest, "learningExperience"), false)
  assert.deepEqual(validateProjectManifest(JSON.parse(JSON.stringify(manifest))), [])
})
