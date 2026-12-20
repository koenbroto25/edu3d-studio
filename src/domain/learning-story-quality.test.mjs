import test from "node:test"
import assert from "node:assert/strict"
import { normalizeLearningExperience } from "./learning-experience.ts"
import { validateLearningStoryQuality, assertLearningStoryQuality } from "./learning-story-quality.ts"
import { createProjectManifest, validateProjectManifest } from "./project-manifest.ts"
import { normalizeLearningExperience as normalizeExperience } from "./learning-experience.ts"

test("uses at least two ordered lessons in the representative synthetic blueprint", () => {
  const value = normalizeLearningExperience({
    learning: {
      subject: "Matematika", grade: "Kelas 4 SD", curriculum: "Belum diverifikasi (fixture sintetis)", language: "id",
      objectives: ["Menjelaskan nilai tempat digit"],
      lessons: [
        { title: "Mengenal nilai tempat", content: "Nilai tempat menunjukkan nilai digit berdasarkan posisinya.", objectives: ["Menjelaskan nilai tempat digit"], activities: [{ type: "explanation", title: "Penjelasan", content: "Amati posisi digit." }, { type: "example", title: "Contoh", content: "Uraikan 234." }, { type: "practice", title: "Latihan", content: "Uraikan bilangan lain." }] },
        { title: "Menerapkan nilai tempat", content: "Gunakan posisi digit untuk menjelaskan nilai pada bilangan berbeda.", objectives: ["Menjelaskan nilai tempat digit pada bilangan berbeda"], activities: [{ type: "explanation", title: "Penguatan", content: "Bandingkan posisi digit." }, { type: "example", title: "Contoh penerapan", content: "Jelaskan digit 5 pada 352 dan 518." }, { type: "practice", title: "Latihan mandiri", content: "Tentukan nilai digit pada bilangan baru." }] }
      ],
      assessment: [{ type: "short-answer", prompt: "Jelaskan nilai tempat digit 3.", correctAnswer: "Puluhan", explanation: "Digit 3 berada di puluhan." }]
    },
    sourceDossier: { scope: "Nilai tempat", sourceBasis: ["Teks sintetis untuk pengujian, bukan dokumen kurikulum resmi"], sourceRefs: [{ sourceId: "source-material-1", locator: "bagian nilai tempat", claim: "Ilustrasi konsep sintetis" }], assumptions: [], verificationNeeded: [] },
    thematicConcept: { title: "Misi Angka", premise: "Siswa membantu kota membaca kode angka.", learnerRole: "Pemecah kode", guideCharacter: "Nara", visualDirection: "Peta kota", mechanics: [{ objective: "Menjelaskan nilai tempat digit", interaction: "Susun kartu digit", feedback: "Tampilkan nilai digit" }] },
    videoPlan: [{ id: "video-1", title: "Nilai tempat", objective: "Menjelaskan nilai tempat digit", narrationOutline: "Amati digit", durationMinutes: 4 }],
    deliveryPlan: [{ id: "session-1", mode: "online", objective: "Menjelaskan nilai tempat digit", videoId: "video-1", guidedActivity: "Susun kartu bersama", independentPractice: "Uraikan bilangan", transferTask: "Baca nomor rumah", hints: ["Perhatikan posisi", "Lihat kolom", "Uraikan digit"], feedback: "Jelaskan strategi", evidence: "Uraian siswa" }],
    releaseGates: { sourceReview: "approved", academicReview: "approved", mediaQA: "approved", teacherApproval: "approved" }
  })
  assert.equal(value.learning.lessons.length >= 2, true)
  assert.equal(value.learning.lessons[0].title, "Mengenal nilai tempat")
  assert.equal(value.learning.lessons[1].title, "Menerapkan nilai tempat")
})

test("accepts a complete representative blueprint while keeping all release gates pending", () => {
  const value = normalizeLearningExperience({
    learning: {
      subject: "Matematika", grade: "Kelas 4", curriculum: "Belum diverifikasi (fixture sintetis)", language: "id",
      objectives: ["Menjelaskan nilai tempat pada bilangan cacah"],
      lessons: [{ title: "Mengenal nilai tempat", content: "Nilai tempat menunjukkan nilai digit.", objectives: ["Menjelaskan nilai tempat digit"], activities: [{ type: "explanation", title: "Penjelasan", content: "Amati posisi digit." }, { type: "example", title: "Contoh", content: "Uraikan 234." }, { type: "practice", title: "Latihan", content: "Uraikan bilangan lain." }] }],
      assessment: [{ type: "short-answer", prompt: "Jelaskan nilai tempat digit 3.", correctAnswer: "Puluhan", explanation: "Digit 3 berada pada posisi puluhan." }]
    },
    sourceDossier: { scope: "Nilai tempat", sourceBasis: ["Teks ilustrasi sintetis untuk pengujian kontrak; bukan dokumen kurikulum resmi"], sourceRefs: [{ sourceId: "source-material-1", locator: "bagian nilai tempat", claim: "Ilustrasi konsep nilai tempat dalam fixture sintetis" }], assumptions: [], verificationNeeded: [] },
    thematicConcept: { title: "Misi Angka", premise: "Siswa membantu kota membaca kode angka.", learnerRole: "Pemecah kode", guideCharacter: "Nara", visualDirection: "Peta kota", mechanics: [{ objective: "Menjelaskan nilai tempat pada bilangan cacah", interaction: "Susun kartu digit", feedback: "Tampilkan nilai digit" }] },
    videoPlan: [{ id: "video-1", title: "Nilai tempat", objective: "Menjelaskan nilai tempat pada bilangan cacah", narrationOutline: "Amati digit", durationMinutes: 4 }],
    deliveryPlan: [{ id: "session-1", mode: "online", objective: "Menjelaskan nilai tempat pada bilangan cacah", videoId: "video-1", guidedActivity: "Susun kartu bersama", independentPractice: "Uraikan bilangan", transferTask: "Baca nomor rumah", hints: ["Perhatikan posisi", "Lihat kolom", "Uraikan digit"], feedback: "Jelaskan strategi", evidence: "Uraian siswa" }],
    releaseGates: { sourceReview: "approved", academicReview: "approved", mediaQA: "approved", teacherApproval: "approved" }
  })
  assert.deepEqual(validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["source-material-1"] }), [])
  assertLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["source-material-1"] })
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("blocks a lesson with no objective-linked practice", () => {
  const value = g04M01Fixture()
  value.learning.lessons[0].activities = value.learning.lessons[0].activities.filter(item => item.type !== "practice")
  assert.ok(validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: value.sourceDossier.sourceRefs.map(item => item.sourceId) }).some(issue => issue.code === "STORY_PRACTICE_REQUIRED"))
})

test("blocks an uncovered global objective", () => {
  const value = g04M01Fixture()
  value.learning.objectives.push("Membandingkan pecahan sederhana")
  assert.ok(validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: value.sourceDossier.sourceRefs.map(item => item.sourceId) }).some(issue => issue.code === "STORY_OBJECTIVE_UNMAPPED"))
})

test("flags missing source material for teacher verification without rejecting a draft", () => {
  const value = g04M01Fixture()
  value.sourceDossier.assumptions = ["Contoh bilangan disusun sebagai ilustrasi."]
  value.sourceDossier.verificationNeeded = ["Cocokkan dengan dokumen kurikulum sekolah."]
  const issues = validateLearningStoryQuality(value, { hasSourceMaterial: false })
  assert.ok(issues.some(issue => issue.code === "STORY_SOURCE_REVIEW_REQUIRED" && issue.severity === "review"))
})

test("blocks a model-attempted approval", () => {
  const value = g04M01Fixture()
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("rejects source references that do not resolve to a supplied manifest source", () => {
  const value = g04M01Fixture()
  const issues = validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["different-source"] })
  assert.ok(issues.some(issue => issue.code === "STORY_SOURCE_REFERENCE_UNKNOWN"))
})

test("rejects malformed source reference collections during normalization", () => {
  const value = g04M01Fixture()
  assert.throws(() => normalizeExperience({ ...value, sourceDossier: { ...value.sourceDossier, sourceRefs: "not-an-array" } }), /Daftar referensi sumber tidak valid/)
})

test("manifest rejects divergent learning and learning-experience snapshots", () => {
  const experience = g04M01Fixture()
  const manifest = createProjectManifest({ title: "Operasi Arsip Rahasia: Buka Kode Kota Numeria", brief: "G04-M01 Bilangan cacah sampai 10.000", kind: "learning" })
  manifest.sources = [
    { id: "cadas-g04-m01-raw", kind: "text", name: "G04-M01 raw materials", text: "Cakupan dan materi inti G04-M01." },
    { id: "cadas-g04-m01-references", kind: "text", name: "G04-M01 references", text: "Crosswalk Fase B dan buku Matematika Kelas IV." },
    { id: "cadas-g04-m01-theme", kind: "text", name: "G04-M01 thematic concept", text: "Tema Kota Numeria." },
    { id: "cadas-g04-shared-delivery", kind: "text", name: "G04 shared session delivery map", text: "Tiga sesi M01-C1-O1/O2/O3." },
    { id: "cadas-g04-o1-script", kind: "text", name: "G04 M01 O1 narration", text: "Naskah sesi membaca dan menulis." },
    { id: "cadas-g04-o2-script", kind: "text", name: "G04 M01 O2 narration", text: "Naskah nilai tempat." },
    { id: "cadas-g04-o3-script", kind: "text", name: "G04 M01 O3 narration", text: "Naskah perbandingan dan estimasi." }
  ]
  manifest.learning = experience.learning
  manifest.learningExperience = structuredClone(experience)
  manifest.learningExperience.learning.lessons[0].title = "Snapshot yang berbeda"
  assert.ok(validateProjectManifest(manifest).some(message => message.includes("snapshot pembelajaran yang konsisten")))
})

test("G04-M01 CADAS source fixture covers the canonical three-session learning path", () => {
  const value = g04M01Fixture()
  assert.equal(value.learning.subject, "Matematika")
  assert.equal(value.learning.grade, "Kelas 4 SD")
  assert.equal(value.learning.lessons.length, 3)
  assert.deepEqual(value.learning.lessons.map(item => item.title), [
    "Membaca dan menulis bilangan sampai 10.000",
    "Nilai tempat dan komposisi bilangan",
    "Membandingkan, mengurutkan, dan mengestimasi"
  ])
  assert.deepEqual(value.deliveryPlan.map(item => item.id), ["M01-C1-O1", "M01-C1-O2", "M01-C1-O3"])
  assert.equal(value.videoPlan.length, 3)
  assert.equal(value.sourceDossier.sourceRefs.length, 7)
  assert.deepEqual(validateLearningStoryQuality(value, {
    hasSourceMaterial: true,
    validSourceIds: [
      "cadas-g04-m01-raw", "cadas-g04-m01-references", "cadas-g04-m01-theme",
      "cadas-g04-shared-delivery", "cadas-g04-o1-script", "cadas-g04-o2-script", "cadas-g04-o3-script"
    ]
  }), [])
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})


