import type { LearningArtifact, LearningQuestion, ProjectPage } from "./project-manifest.js"

type GeneratedSection = {
  type: "hero" | "heading" | "paragraph" | "list" | "callout"
  title?: string
  body?: string
  items?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
function text(value: unknown, max: number): string | null {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max ? value.trim() : null
}
function slug(value: string, fallback: string): string {
  const result = value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  return result || fallback
}

/** Normalize and constrain model-authored page data before it enters a Project Manifest. */
export function normalizeGeneratedPages(value: unknown): ProjectPage[] {
  if (!isRecord(value) || !Array.isArray(value.pages) || value.pages.length < 1 || value.pages.length > 6) {
    throw new Error("AI harus menghasilkan 1 sampai 6 halaman.")
  }
  const paths = new Set<string>()
  return value.pages.map((page, pageIndex) => {
    if (!isRecord(page)) throw new Error(`Halaman AI ${pageIndex + 1} tidak valid.`)
    const title = text(page.title, 160)
    if (!title || !Array.isArray(page.sections) || page.sections.length < 1 || page.sections.length > 12) {
      throw new Error(`Judul atau jumlah section halaman ${pageIndex + 1} tidak valid.`)
    }
    const proposedPath = typeof page.path === "string" ? page.path.trim() : ""
    const path = proposedPath || (pageIndex === 0 ? "/" : "/" + slug(title, `page-${pageIndex + 1}`))
    if (!path.startsWith("/") || path.includes("..") || /[?#\\]/.test(path) || path.length > 120) {
      throw new Error(`path halaman ${pageIndex + 1} harus berupa path internal yang aman.`)
    }
    if (paths.has(path)) throw new Error(`Path halaman duplikat: ${path}.`)
    paths.add(path)

    const sections: ProjectPage["sections"] = page.sections.map((section, sectionIndex) => {
      if (!isRecord(section) || !["hero", "heading", "paragraph", "list", "callout"].includes(String(section.type))) {
        throw new Error(`Section ${sectionIndex + 1} pada halaman ${pageIndex + 1} tidak didukung.`)
      }
      const sectionTitle = section.title === undefined ? undefined : text(section.title, 160)
      const body = section.body === undefined ? undefined : text(section.body, 5000)
      if (section.title !== undefined && !sectionTitle) throw new Error("Judul section AI tidak valid.")
      if (section.body !== undefined && !body) throw new Error("Isi section AI tidak valid.")
      let items: string[] | undefined
      if (section.type === "list") {
        if (!Array.isArray(section.items) || section.items.length < 1 || section.items.length > 20) {
          throw new Error("Section list harus berisi 1 sampai 20 item.")
        }
        items = section.items.map(item => text(item, 500)).filter((item): item is string => item !== null)
        if (items.length !== section.items.length) throw new Error("Item list AI tidak valid.")
      } else if (section.items !== undefined) {
        throw new Error("Hanya section list yang boleh memiliki items.")
      }
      if (!sectionTitle && !body && !items?.length) throw new Error("Section AI tidak boleh kosong.")
      return {
        id: `section-${sectionIndex + 1}`,
        type: section.type as GeneratedSection["type"],
        ...(sectionTitle ? { title: sectionTitle } : {}),
        ...(body ? { body } : {}),
        ...(items ? { items } : {})
      }
    })
    return { id: `page-${pageIndex + 1}`, title, path, sections }
  })
}

function normalizeLearningQuestion(value: unknown, fallbackId: string): LearningQuestion {
  if (!isRecord(value)) throw new Error("Soal pembelajaran AI tidak valid.")
  const type = value.type
  if (!["multiple-choice", "short-answer", "true-false"].includes(String(type))) throw new Error("Tipe soal AI tidak didukung.")
  const prompt = text(value.prompt, 1200)
  const correctAnswer = text(value.correctAnswer, 500)
  const explanation = value.explanation === undefined ? undefined : text(value.explanation, 1200)
  if (!prompt || !correctAnswer || (value.explanation !== undefined && !explanation)) throw new Error("Prompt, jawaban, atau pembahasan soal AI tidak valid.")
  let options: string[] | undefined
  if (type === "multiple-choice") {
    if (!Array.isArray(value.options) || value.options.length < 2 || value.options.length > 6) throw new Error("Pilihan ganda harus memiliki 2 sampai 6 opsi.")
    options = value.options.map(item => text(item, 300)).filter((item): item is string => item !== null)
    if (options.length !== value.options.length || !options.includes(correctAnswer)) throw new Error("Opsi atau jawaban benar pilihan ganda tidak valid.")
  } else if (type === "true-false") {
    if (correctAnswer !== "Benar" && correctAnswer !== "Salah") throw new Error("Jawaban benar/salah harus Benar atau Salah.")
  } else if (value.options !== undefined) {
    throw new Error("Soal jawaban singkat tidak boleh memiliki opsi.")
  }
  return {
    id: fallbackId,
    type: type as LearningQuestion["type"],
    prompt,
    correctAnswer,
    ...(options ? { options } : {}),
    ...(explanation ? { explanation } : {})
  }
}

/** Normalize model-authored lesson plans and assessment items into a bounded learning artifact. */
export function normalizeGeneratedLearning(value: unknown): LearningArtifact {
  if (!isRecord(value)) throw new Error("Output pembelajaran AI tidak valid.")
  const subject = text(value.subject, 120)
  const grade = text(value.grade, 120)
  const curriculum = typeof value.curriculum === "string" ? value.curriculum.trim().slice(0, 120) : ""
  const language = typeof value.language === "string" ? value.language.trim().slice(0, 20) : "id"
  if (!subject || !grade || !Array.isArray(value.objectives) || value.objectives.length < 1 || value.objectives.length > 30
    || !Array.isArray(value.lessons) || value.lessons.length < 1 || value.lessons.length > 20
    || !Array.isArray(value.assessment) || value.assessment.length > 100) {
    throw new Error("Subject, grade, objectives, lessons, atau assessment tidak memenuhi batas.")
  }
  const objectives = value.objectives.map(item => text(item, 500)).filter((item): item is string => item !== null)
  if (objectives.length !== value.objectives.length) throw new Error("Tujuan pembelajaran AI tidak valid.")
  const lessons = value.lessons.map((lesson, index) => {
    if (!isRecord(lesson)) throw new Error(`Lesson AI ${index + 1} tidak valid.`)
    const title = text(lesson.title, 160)
    const content = text(lesson.content, 5000)
    if (!title || !content || !Array.isArray(lesson.objectives) || lesson.objectives.length > 15
      || !Array.isArray(lesson.activities) || lesson.activities.length > 30) throw new Error(`Struktur lesson AI ${index + 1} tidak valid.`)
    const lessonObjectives = lesson.objectives.map(item => text(item, 500)).filter((item): item is string => item !== null)
    if (lessonObjectives.length !== lesson.objectives.length) throw new Error("Tujuan lesson AI tidak valid.")
    const activities = lesson.activities.map((activity, activityIndex) => {
      if (!isRecord(activity) || !["explanation", "example", "practice", "reflection", "quiz", "worksheet", "question-bank", "simulation", "game"].includes(String(activity.type))) {
        throw new Error("Tipe aktivitas pembelajaran AI tidak didukung.")
      }
      const activityTitle = text(activity.title, 160)
      const activityContent = text(activity.content, 4000)
      if (!activityTitle || !activityContent) throw new Error("Judul atau isi aktivitas AI tidak valid.")
      if (activity.questions !== undefined && (!Array.isArray(activity.questions) || activity.questions.length > 30)) {
        throw new Error("Jumlah soal aktivitas AI tidak valid.")
      }
      return {
        id: `lesson-${index + 1}-activity-${activityIndex + 1}`,
        type: activity.type as LearningArtifact["lessons"][number]["activities"][number]["type"],
        title: activityTitle,
        content: activityContent,
        ...(Array.isArray(activity.questions) ? { questions: activity.questions.map((question, questionIndex) => normalizeLearningQuestion(question, `lesson-${index + 1}-question-${questionIndex + 1}`)) } : {})
      }
    })
    return { id: `lesson-${index + 1}`, title, content, objectives: lessonObjectives, activities }
  })
  const assessment = value.assessment.map((question, index) => normalizeLearningQuestion(question, `assessment-${index + 1}`))
  return { subject, grade, curriculum, language, objectives, lessons, assessment }
}
