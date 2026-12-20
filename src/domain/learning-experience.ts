import { normalizeGeneratedLearning } from "./ai-project-output.js"
import type { LearningArtifact } from "./project-manifest.js"

export interface LearningExperience {
  learning: LearningArtifact
  sourceDossier: {
    scope: string
    sourceBasis: string[]
    sourceRefs?: Array<{ sourceId: string; locator: string; claim: string }>
    assumptions: string[]
    verificationNeeded: string[]
  }
  thematicConcept: {
    title: string
    premise: string
    learnerRole: string
    guideCharacter: string
    visualDirection: string
    mechanics: Array<{ objective: string; interaction: string; feedback: string }>
  }
  videoPlan: Array<{ id: string; title: string; objective: string; narrationOutline: string; durationMinutes: number }>
  deliveryPlan: Array<{
    id: string
    mode: "online" | "teacher-clinic"
    objective: string
    videoId?: string
    guidedActivity: string
    independentPractice: string
    transferTask: string
    hints: [string, string, string]
    feedback: string
    evidence: string
  }>
  releaseGates: {
    sourceReview: "pending"
    academicReview: "pending"
    mediaQA: "pending"
    teacherApproval: "pending"
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
function text(value: unknown, max = 2000): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error("Field pengalaman belajar tidak valid.")
  return value.trim()
}
function strings(value: unknown, min = 0, max = 30): string[] {
  if (!Array.isArray(value) || value.length < min || value.length > max) throw new Error("Daftar pengalaman belajar tidak valid.")
  return value.map(item => text(item, 1000))
}

export function normalizeLearningExperience(value: unknown): LearningExperience {
  if (!record(value) || !record(value.learning) || !record(value.sourceDossier) || !record(value.thematicConcept)
    || !Array.isArray(value.videoPlan) || !Array.isArray(value.deliveryPlan)) throw new Error("Struktur pengalaman belajar AI tidak lengkap.")
  const learning = normalizeGeneratedLearning(value.learning)
  const dossier = value.sourceDossier
  const theme = value.thematicConcept
  if (!Array.isArray(theme.mechanics) || theme.mechanics.length > 20) throw new Error("Mekanik tema tidak valid.")
  if (dossier.sourceRefs !== undefined && (!Array.isArray(dossier.sourceRefs) || dossier.sourceRefs.length > 30)) throw new Error("Daftar referensi sumber tidak valid.")
  const mechanics = theme.mechanics.map(item => {
    if (!record(item)) throw new Error("Mekanik tema tidak valid.")
    return { objective: text(item.objective, 500), interaction: text(item.interaction, 1000), feedback: text(item.feedback, 1000) }
  })
  const videoPlan = value.videoPlan.map(item => {
    if (!record(item) || typeof item.durationMinutes !== "number" || !Number.isFinite(item.durationMinutes) || item.durationMinutes < 1 || item.durationMinutes > 30) throw new Error("Rencana video tidak valid.")
    return { id: text(item.id, 100), title: text(item.title, 160), objective: text(item.objective, 500), narrationOutline: text(item.narrationOutline, 2000), durationMinutes: item.durationMinutes }
  })
  const deliveryPlan = value.deliveryPlan.map(item => {
    if (!record(item) || !["online", "teacher-clinic"].includes(String(item.mode))) throw new Error("Rencana sesi tidak valid.")
    if (!Array.isArray(item.hints) || item.hints.length !== 3) throw new Error("Setiap sesi harus memiliki tiga hint bertahap.")
    return {
      id: text(item.id, 100), mode: item.mode as "online" | "teacher-clinic",
      objective: text(item.objective, 500),
      ...(typeof item.videoId === "string" && item.videoId.trim() ? { videoId: text(item.videoId, 100) } : {}),
      guidedActivity: text(item.guidedActivity, 1500),
      independentPractice: text(item.independentPractice, 1500),
      transferTask: text(item.transferTask, 1500),
      hints: item.hints.map(hint => text(hint, 500)) as [string, string, string],
      feedback: text(item.feedback, 1000),
      evidence: text(item.evidence, 1000)
    }
  })
  if (videoPlan.length > 30 || deliveryPlan.length < 1 || deliveryPlan.length > 40) throw new Error("Jumlah video atau sesi di luar batas.")
  const ids = new Set<string>()
  for (const item of [...videoPlan, ...deliveryPlan]) {
    if (ids.has(item.id)) throw new Error("ID video/sesi duplikat.")
    ids.add(item.id)
  }
  const referencedVideos = new Set(videoPlan.map(item => item.id))
  if (deliveryPlan.some(item => item.videoId && !referencedVideos.has(item.videoId))) throw new Error("Sesi merujuk video yang tidak tersedia.")
  return {
    learning,
    sourceDossier: {
      scope: text(dossier.scope),
      sourceBasis: strings(dossier.sourceBasis, 0, 30),
      ...(Array.isArray(dossier.sourceRefs) ? {
        sourceRefs: dossier.sourceRefs.map(item => {
          if (!record(item)) throw new Error("Referensi sumber tidak valid.")
          return { sourceId: text(item.sourceId, 100), locator: text(item.locator, 300), claim: text(item.claim, 1000) }
        })
      } : {}),
      assumptions: strings(dossier.assumptions, 0, 30),
      verificationNeeded: strings(dossier.verificationNeeded, 0, 30)
    },
    thematicConcept: {
      title: text(theme.title, 160), premise: text(theme.premise), learnerRole: text(theme.learnerRole, 160),
      guideCharacter: text(theme.guideCharacter, 160), visualDirection: text(theme.visualDirection, 1000), mechanics
    },
    videoPlan, deliveryPlan,
    releaseGates: { sourceReview: "pending", academicReview: "pending", mediaQA: "pending", teacherApproval: "pending" }
  }
}
