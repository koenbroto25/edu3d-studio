import test from "node:test"
import assert from "node:assert/strict"
import { normalizeLearningExperience } from "./learning-experience.ts"
import { validateLearningStoryQuality, assertLearningStoryQuality } from "./learning-story-quality.ts"
import { createProjectManifest, validateProjectManifest } from "./project-manifest.ts"
import { normalizeLearningExperience as normalizeExperience } from "./learning-experience.ts"

function fixture() {
  return normalizeLearningExperience({
    learning: {
      subject: "Matematika", grade: "Kelas 4", curriculum: "Kurikulum Merdeka", language: "id",
      objectives: ["Menjelaskan nilai tempat pada bilangan cacah"],
      lessons: [{
        title: "Mengenal nilai tempat", content: "Nilai tempat menunjukkan nilai digit.",
        objectives: ["Menjelaskan nilai tempat digit"],
        activities: [
          { type: "explanation", title: "Penjelasan", content: "Amati posisi digit." },
          { type: "example", title: "Contoh", content: "Uraikan 234." },
          { type: "practice", title: "Latihan", content: "Uraikan bilangan lain." }
        ]
      }],
      assessment: [{ type: "short-answer", prompt: "Jelaskan nilai tempat digit 3.", correctAnswer: "Puluhan", explanation: "Digit 3 berada pada posisi puluhan." }]
    },
    sourceDossier: { scope: "Nilai tempat", sourceBasis: ["Bahan ajar yang disediakan"], sourceRefs: [{ sourceId: "source-material-1", locator: "bagian nilai tempat", claim: "Penjelasan nilai tempat" }], assumptions: [], verificationNeeded: [] },
    thematicConcept: {
      title: "Misi Angka", premise: "Siswa membantu kota membaca kode angka.",
      learnerRole: "Pemecah kode", guideCharacter: "Nara", visualDirection: "Peta kota",
      mechanics: [{ objective: "Menjelaskan nilai tempat pada bilangan cacah", interaction: "Susun kartu digit", feedback: "Tampilkan nilai digit" }]
    },
    videoPlan: [{ id: "video-1", title: "Nilai tempat", objective: "Menjelaskan nilai tempat pada bilangan cacah", narrationOutline: "Amati digit", durationMinutes: 4 }],
    deliveryPlan: [{
      id: "session-1", mode: "online", objective: "Menjelaskan nilai tempat pada bilangan cacah", videoId: "video-1",
      guidedActivity: "Susun kartu bersama", independentPractice: "Uraikan bilangan", transferTask: "Baca nomor rumah",
      hints: ["Perhatikan posisi", "Lihat kolom", "Uraikan digit"], feedback: "Jelaskan strategi", evidence: "Uraian siswa"
    }],
    releaseGates: { sourceReview: "approved", academicReview: "approved", mediaQA: "approved", teacherApproval: "approved" }
  })
}

test("accepts a complete representative blueprint while keeping all release gates pending", () => {
  const value = fixture()
  assert.deepEqual(validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["source-material-1"] }), [])
  assertLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["source-material-1"] })
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("blocks a lesson with no objective-linked practice", () => {
  const value = fixture()
  value.learning.lessons[0].activities = value.learning.lessons[0].activities.filter(item => item.type !== "practice")
  assert.ok(validateLearningStoryQuality(value).some(issue => issue.code === "STORY_PRACTICE_REQUIRED"))
})

test("blocks an uncovered global objective", () => {
  const value = fixture()
  value.learning.objectives.push("Membandingkan pecahan sederhana")
  assert.ok(validateLearningStoryQuality(value).some(issue => issue.code === "STORY_OBJECTIVE_UNMAPPED"))
})

test("flags missing source material for teacher verification without rejecting a draft", () => {
  const value = fixture()
  value.sourceDossier.assumptions = ["Contoh bilangan disusun sebagai ilustrasi."]
  value.sourceDossier.verificationNeeded = ["Cocokkan dengan dokumen kurikulum sekolah."]
  const issues = validateLearningStoryQuality(value, { hasSourceMaterial: false })
  assert.ok(issues.some(issue => issue.code === "STORY_SOURCE_REVIEW_REQUIRED" && issue.severity === "review"))
})

test("blocks a model-attempted approval", () => {
  const value = fixture()
  // The normalizer is the trust boundary and always resets these values to pending.
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("rejects source references that do not resolve to a supplied manifest source", () => {
  const value = fixture()
  const issues = validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["different-source"] })
  assert.ok(issues.some(issue => issue.code === "STORY_SOURCE_REFERENCE_UNKNOWN"))
})

test("rejects malformed source reference collections during normalization", () => {
  const value = fixture()
  assert.throws(() => normalizeExperience({
    ...value,
    sourceDossier: { ...value.sourceDossier, sourceRefs: "not-an-array" }
  }), /Daftar referensi sumber tidak valid/)
})

test("manifest rejects divergent learning and learning-experience snapshots", () => {
  const experience = fixture()
  const manifest = createProjectManifest({ title: "Misi Angka", brief: "Pembelajaran nilai tempat", kind: "learning" })
  manifest.sources = [{ id: "source-material-1", kind: "text", name: "Bahan ajar", text: "Nilai tempat." }]
  manifest.learning = experience.learning
  manifest.learningExperience = structuredClone(experience)
  manifest.learningExperience.learning.lessons[0].title = "Snapshot yang berbeda"
  assert.ok(validateProjectManifest(manifest).some(message => message.includes("snapshot pembelajaran yang konsisten")))
})
