import test from "node:test"
import assert from "node:assert/strict"
import { normalizeLearningExperience } from "./learning-experience.ts"

function validBlueprint() {
  return {
    learning: {
      subject: "Matematika", grade: "Kelas 4", curriculum: "KM", language: "id",
      objectives: ["Memahami nilai tempat"],
      lessons: [{ title: "Nilai tempat", content: "Materi nilai tempat.", objectives: ["Mengenali posisi angka"], activities: [] }],
      assessment: []
    },
    sourceDossier: { scope: "Bahan dari guru", sourceBasis: ["Catatan guru"], assumptions: ["Contoh perlu ditinjau"], verificationNeeded: ["Cocokkan dengan CP"] },
    thematicConcept: {
      title: "Misi Numeria", premise: "Siswa memecahkan kode angka.", learnerRole: "Penjelajah", guideCharacter: "Nara",
      visualDirection: "Antarmuka peta kota", mechanics: [{ objective: "Nilai tempat", interaction: "Susun kartu angka", feedback: "Tampilkan nilai digit" }]
    },
    videoPlan: [{ id: "video-1", title: "Mengenal nilai tempat", objective: "Mengenali digit", narrationOutline: "Perkenalkan tabel nilai tempat.", durationMinutes: 4 }],
    deliveryPlan: [{
      id: "session-1", mode: "online", objective: "Memahami nilai tempat", videoId: "video-1",
      guidedActivity: "Susun kartu bersama", independentPractice: "Kerjakan tiga soal", transferTask: "Baca angka dari konteks nyata",
      hints: ["Perhatikan posisi", "Lihat nilai kolom", "Uraikan angkanya"], feedback: "Jelaskan strategi", evidence: "Jawaban latihan"
    }],
    releaseGates: { sourceReview: "approved", academicReview: "approved", mediaQA: "approved", teacherApproval: "approved" }
  }
}

test("normalizes a complete learning blueprint and keeps release gates pending", () => {
  const result = normalizeLearningExperience(validBlueprint())
  assert.equal(result.thematicConcept.title, "Misi Numeria")
  assert.equal(result.deliveryPlan[0].hints.length, 3)
  assert.deepEqual(result.releaseGates, {
    sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending"
  })
})

test("rejects sessions without exactly three staged hints", () => {
  const value = validBlueprint()
  value.deliveryPlan[0].hints = ["Satu", "Dua"] as [string, string, string]
  assert.throws(() => normalizeLearningExperience(value), /tiga hint bertahap/)
})

test("rejects a session that references a missing video", () => {
  const value = validBlueprint()
  value.deliveryPlan[0].videoId = "video-missing"
  assert.throws(() => normalizeLearningExperience(value), /video yang tidak tersedia/)
})

test("rejects duplicate video and session identifiers", () => {
  const value = validBlueprint()
  value.deliveryPlan[0].id = "video-1"
  assert.throws(() => normalizeLearningExperience(value), /ID video\/sesi duplikat/)
})

test("rejects video durations outside the supported range", () => {
  const value = validBlueprint()
  value.videoPlan[0].durationMinutes = 0
  assert.throws(() => normalizeLearningExperience(value), /Rencana video tidak valid/)
})
