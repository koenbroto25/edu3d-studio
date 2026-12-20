import type { LearningArtifact } from "./project-manifest.js"
import type { LearningExperience } from "./learning-experience.js"

export interface LearningStoryIssue {
  code: string
  message: string
  severity: "blocking" | "review"
}

function words(value: string): Set<string> {
  return new Set(value.toLocaleLowerCase("id-ID").normalize("NFKD")
    .replace(/[\\u0300-\\u036f]/g, "").match(/[a-z0-9]{3,}/g) ?? [])
}

function overlaps(left: string, right: string): boolean {
  const a = words(left)
  const b = words(right)
  if (!a.size || !b.size) return false
  let shared = 0
  for (const token of a) if (b.has(token)) shared += 1
  return shared / Math.min(a.size, b.size) >= 0.5
}

/** Deterministic structural and objective-coverage checks; semantic quality remains a teacher decision. */
export function validateLearningStoryQuality(
  experience: LearningExperience,
  options: { hasSourceMaterial?: boolean; validSourceIds?: string[] } = {}
): LearningStoryIssue[] {
  const issues: LearningStoryIssue[] = []
  const learning: LearningArtifact = experience.learning
  const add = (code: string, message: string, severity: LearningStoryIssue["severity"] = "blocking") =>
    issues.push({ code, message, severity })

  if (!learning.objectives.length) add("STORY_OBJECTIVES_REQUIRED", "Blueprint harus memiliki minimal satu tujuan pembelajaran.")
  if (!learning.lessons.length) add("STORY_LESSONS_REQUIRED", "Blueprint harus memiliki minimal satu pelajaran.")
  if (!learning.assessment.length) add("STORY_ASSESSMENT_REQUIRED", "Blueprint harus memiliki asesmen untuk memeriksa capaian tujuan.")

  for (const objective of learning.objectives) {
    const mapped = learning.lessons.some(lesson => lesson.objectives.some(item => overlaps(objective, item)))
    if (!mapped) add("STORY_OBJECTIVE_UNMAPPED", `Tujuan belum dipetakan ke tujuan pelajaran: "${objective}".`)
  }

  for (const lesson of learning.lessons) {
    if (!lesson.objectives.length) add("STORY_LESSON_OBJECTIVE_REQUIRED", `Pelajaran "${lesson.title}" belum memiliki tujuan.`)
    if (!lesson.activities.length) add("STORY_ACTIVITY_REQUIRED", `Pelajaran "${lesson.title}" belum memiliki aktivitas belajar.`)
    const hasExplanation = lesson.activities.some(activity => activity.type === "explanation" || activity.type === "example")
    const hasPractice = lesson.activities.some(activity => ["practice", "worksheet", "quiz", "question-bank", "simulation"].includes(activity.type))
    if (!hasExplanation) add("STORY_EXPLANATION_REQUIRED", `Pelajaran "${lesson.title}" perlu penjelasan atau contoh terarah.`)
    if (!hasPractice) add("STORY_PRACTICE_REQUIRED", `Pelajaran "${lesson.title}" perlu latihan yang dapat diperiksa.`)
    for (const objective of lesson.objectives) {
      if (!learning.objectives.some(item => overlaps(item, objective))) {
        add("STORY_LESSON_OBJECTIVE_ORPHAN", `Tujuan pada pelajaran "${lesson.title}" tidak terhubung ke tujuan utama.`)
      }
    }
  }

  const allLessonObjectives = learning.lessons.flatMap(lesson => lesson.objectives)
  for (const question of learning.assessment) {
    if (!allLessonObjectives.some(objective => overlaps(objective, question.prompt))) {
      add("STORY_ASSESSMENT_ALIGNMENT_REVIEW", `Kesesuaian asesmen perlu ditinjau guru: "${question.prompt}".`, "review")
    }
  }

  const story = experience.thematicConcept
  if (!story.premise.trim() || !story.learnerRole.trim() || !story.guideCharacter.trim()) {
    add("STORY_NARRATIVE_FRAME_REQUIRED", "Premis, peran siswa, dan karakter pemandu harus terdefinisi.")
  }
  if (!story.mechanics.length) add("STORY_MECHANIC_REQUIRED", "Cerita harus memiliki minimal satu mekanik interaksi yang terkait tujuan.")
  for (const mechanic of story.mechanics) {
    if (!learning.objectives.some(objective => overlaps(objective, mechanic.objective))) {
      add("STORY_MECHANIC_OBJECTIVE_UNMAPPED", `Mekanik "${mechanic.objective}" tidak terhubung ke tujuan utama.`)
    }
  }
  if (!experience.videoPlan.length) add("STORY_VIDEO_PLAN_REQUIRED", "Blueprint harus memiliki rencana segmen video.")
  for (const video of experience.videoPlan) {
    if (!learning.objectives.some(objective => overlaps(objective, video.objective))) {
      add("STORY_VIDEO_OBJECTIVE_UNMAPPED", `Segmen video "${video.title}" tidak terhubung ke tujuan utama.`)
    }
  }
  if (!experience.deliveryPlan.length) add("STORY_DELIVERY_PLAN_REQUIRED", "Blueprint harus memiliki rencana pelaksanaan pembelajaran.")
  for (const session of experience.deliveryPlan) {
    if (!learning.objectives.some(objective => overlaps(objective, session.objective))) {
      add("STORY_SESSION_OBJECTIVE_UNMAPPED", `Sesi "${session.id}" tidak terhubung ke tujuan utama.`)
    }
    if (!session.guidedActivity.trim() || !session.independentPractice.trim() || !session.transferTask.trim()) {
      add("STORY_SESSION_SEQUENCE_REQUIRED", `Sesi "${session.id}" harus memiliki guided activity, independent practice, dan transfer task.`)
    }
  }

  if (options.hasSourceMaterial && experience.sourceDossier.sourceBasis.length === 0) {
    add("STORY_SOURCE_BASIS_REQUIRED", "Bahan sumber diberikan, tetapi dasar sumber belum dijelaskan.")
  }
  if (options.hasSourceMaterial) {
    const refs = experience.sourceDossier.sourceRefs ?? []
    if (!refs.length) add("STORY_SOURCE_REFERENCE_REQUIRED", "Bahan sumber harus memiliki referensi terstruktur dengan ID sumber dan locator.")
    for (const ref of refs) {
      if (!(options.validSourceIds ?? []).includes(ref.sourceId)) {
        add("STORY_SOURCE_REFERENCE_UNKNOWN", `Referensi sumber "${ref.sourceId}" tidak cocok dengan sumber pada Project Manifest.`)
      }
    }
  }
  if (!options.hasSourceMaterial) {
    add("STORY_SOURCE_REVIEW_REQUIRED", "Tidak ada bahan sumber terpisah; verifikasi fakta dan kurikulum wajib dilakukan guru.", "review")
    if (!experience.sourceDossier.assumptions.length) add("STORY_ASSUMPTIONS_REQUIRED", "Tanpa bahan sumber, asumsi harus dicatat.", "review")
    if (!experience.sourceDossier.verificationNeeded.length) add("STORY_VERIFICATION_REQUIRED", "Tanpa bahan sumber, hal yang perlu diverifikasi harus dicatat.", "review")
  }

  if (Object.values(experience.releaseGates).some(gate => gate !== "pending")) {
    add("STORY_RELEASE_GATE_FAIL_CLOSED", "Semua release gate harus tetap pending sampai persetujuan manusia.")
  }
  return issues
}

export function assertLearningStoryQuality(experience: LearningExperience, options: { hasSourceMaterial?: boolean; validSourceIds?: string[] } = {}): void {
  const blocking = validateLearningStoryQuality(experience, options).filter(issue => issue.severity === "blocking")
  if (blocking.length) throw new Error(blocking.map(issue => issue.message).join(" "))
}
