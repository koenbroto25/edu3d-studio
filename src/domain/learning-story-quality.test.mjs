import test from "node:test"
import assert from "node:assert/strict"
import { normalizeLearningExperience } from "./learning-experience.ts"
import { validateLearningStoryQuality, assertLearningStoryQuality } from "./learning-story-quality.ts"
import { createProjectManifest, validateProjectManifest } from "./project-manifest.ts"
import { G04_M01_LEARNING_EXPERIENCE, G04_M01_SOURCE_RECORDS } from "../data/g04-m01-learning.ts"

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
    sourceDossier: { scope: "Nilai tempat", sourceBasis: ["Bahan ajar sintetis untuk uji struktur"], sourceRefs: [{ sourceId: "source-material-1", locator: "bagian nilai tempat", claim: "Contoh konsep nilai tempat" }], assumptions: [], verificationNeeded: [] },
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

test("accepts a complete representative blueprint while keeping release gates pending", () => {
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
  assert.deepEqual(value.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("rejects source references that do not resolve to a supplied manifest source", () => {
  const value = fixture()
  const issues = validateLearningStoryQuality(value, { hasSourceMaterial: true, validSourceIds: ["different-source"] })
  assert.ok(issues.some(issue => issue.code === "STORY_SOURCE_REFERENCE_UNKNOWN"))
})

test("rejects malformed source reference collections during normalization", () => {
  const value = fixture()
  assert.throws(() => normalizeLearningExperience({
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

test("G04-M01 imported learning seed follows CADAS grade, scope and three online sessions", () => {
  const experience = G04_M01_LEARNING_EXPERIENCE
  const validSourceIds = G04_M01_SOURCE_RECORDS.map(source => source.id)
  assert.equal(experience.learning.subject, "Matematika")
  assert.equal(experience.learning.grade, "Kelas 4 SD")
  assert.equal(experience.learning.lessons.length, 3)
  assert.deepEqual(experience.deliveryPlan.filter(session => session.mode === "online").map(session => session.id), ["M01-C1-O1", "M01-C1-O2", "M01-C1-O3"])
  assert.equal(experience.videoPlan.length, 3)
  assert.equal(experience.sourceDossier.sourceRefs?.length, 7)
  const qualityIssues = validateLearningStoryQuality(experience, { hasSourceMaterial: true, validSourceIds })
  assert.deepEqual(qualityIssues.filter(issue => issue.severity === "blocking"), [])
  assert.ok(qualityIssues.some(issue => issue.code === "STORY_ASSESSMENT_ALIGNMENT_REVIEW" && issue.severity === "review"))
  assert.deepEqual(experience.releaseGates, { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" })
})

test("G04-M01 manifest source IDs resolve to the original CADAS source links", () => {
  const manifest = createProjectManifest({ title: "Operasi Arsip Rahasia: Buka Kode Kota Numeria", brief: "G04-M01 — Bilangan cacah sampai 10.000", kind: "learning" })
  manifest.sources = G04_M01_SOURCE_RECORDS
  manifest.learning = G04_M01_LEARNING_EXPERIENCE.learning
  manifest.learningExperience = G04_M01_LEARNING_EXPERIENCE
  assert.deepEqual(validateProjectManifest(manifest), [])
})

import { G04_CHAPTERS } from "../data/g04-course.ts"
import { renderProjectHtml } from "../services/html-renderer.ts"

test("G04 catalog contains nine ordered chapters and consistent session allocations", () => {
  assert.equal(G04_CHAPTERS.length, 9)
  assert.deepEqual(G04_CHAPTERS.map(chapter => chapter.code), [
    "G04-M01", "G04-M02", "G04-M03", "G04-M04", "G04-M05",
    "G04-M06", "G04-M07", "G04-M08", "G04-M09"
  ])
  assert.equal(G04_CHAPTERS.reduce((total, chapter) => total + chapter.onlineSessions + chapter.manualSessions, 0), 36 + 12)
  for (const chapter of G04_CHAPTERS) {
    assert.ok(chapter.experience.learning.lessons.length >= 3, chapter.code)
    assert.equal(chapter.experience.deliveryPlan.filter(session => session.mode === "online").length, chapter.onlineSessions, chapter.code)
    assert.equal(chapter.experience.deliveryPlan.filter(session => session.mode === "teacher-clinic").length, chapter.manualSessions, chapter.code)
    assert.equal(chapter.sources.length >= 3, true, chapter.code)
  }
})

test("G04-M03 stays at the 100 boundary and G04-M07 excludes formal solids content", () => {
  const m03 = G04_CHAPTERS.find(chapter => chapter.code === "G04-M03")
  const m07 = G04_CHAPTERS.find(chapter => chapter.code === "G04-M07")
  assert.match(m03?.boundary ?? "", /sampai 100/)
  assert.match(m07?.boundary ?? "", /retrieval Fase A/)
  assert.match(m07?.boundary ?? "", /Q07/)
})

test("G04-M09 integrates prior skills without claiming a new competency", () => {
  const m09 = G04_CHAPTERS.find(chapter => chapter.code === "G04-M09")
  assert.match(m09?.boundary ?? "", /bukan kompetensi baru/)
  assert.match(m09?.experience.sourceDossier.scope ?? "", /minimal dua domain/i)
})

test("G04 chapters expose every canonical O1/O2/O3 cycle and 12 manual clinics", () => {
  const expectedCycles = { "G04-M01": 1, "G04-M02": 2, "G04-M03": 2, "G04-M04": 1, "G04-M05": 2, "G04-M06": 1, "G04-M07": 1, "G04-M08": 1, "G04-M09": 1 }
  for (const chapter of G04_CHAPTERS) {
    const sessions = chapter.experience.deliveryPlan
    const online = sessions.filter(session => session.mode === "online")
    const manual = sessions.filter(session => session.mode === "teacher-clinic")
    const cycles = expectedCycles[chapter.code]
    assert.equal(online.length, cycles * 3, chapter.code)
    assert.equal(manual.length, cycles, chapter.code)
    for (let cycle = 1; cycle <= cycles; cycle += 1) {
      for (const role of ["O1", "O2", "O3"]) {
        assert.ok(online.some(session => session.id === `${chapter.code.slice(-3)}-C${cycle}-${role}`), chapter.code)
      }
      assert.ok(manual.some(session => session.id === `${chapter.code.slice(-3)}-C${cycle}-MANUAL`), chapter.code)
    }
  }
})

test("G04 chapter HTML exports exclude manual clinics and teacher answer data", () => {
  for (const chapter of G04_CHAPTERS) {
    const manifest = createProjectManifest({ title: chapter.studentTitle, brief: chapter.scope, kind: "learning" })
    manifest.sources = chapter.sources
    manifest.learning = chapter.experience.learning
    manifest.learningExperience = chapter.experience
    const html = renderProjectHtml(manifest)
    for (const session of chapter.experience.deliveryPlan.filter(item => item.mode === "online")) {
      assert.ok(html.includes(`data-session-id="${session.id}"`), `${chapter.code} ${session.id}`)
    }
    for (const session of chapter.experience.deliveryPlan.filter(item => item.mode === "teacher-clinic")) {
      assert.ok(!html.includes(`data-session-id="${session.id}"`), `${chapter.code} leaked ${session.id}`)
    }
    assert.ok(!html.includes("teacher-clinic"))
    assert.ok(!html.includes("correctAnswer"))
  }
})
