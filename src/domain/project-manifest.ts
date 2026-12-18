import type { LearningExperience } from "./learning-experience.js"
export const PROJECT_MANIFEST_VERSION = "1.0.0" as const

export type OutputTarget = "html" | "learning" | "threejs" | "video" | "youtube"
export type ProjectKind = "website" | "landing-page" | "portfolio" | "catalog" | "dashboard" | "report" | "learning" | "interactive" | "presentation" | "custom"

export interface ProjectSource {
  id: string
  kind: "file" | "url" | "text"
  name: string
  uri?: string
  text?: string
  rights?: string
  attribution?: string
}

export interface ProjectPage {
  id: string
  title: string
  path: string
  sections: Array<{
    id: string
    type: "hero" | "heading" | "paragraph" | "list" | "callout"
    title?: string
    body?: string
    items?: string[]
  }>
}

export type SceneNodeType = "group" | "sphere" | "box" | "torus" | "plane" | "ambient-light" | "point-light" | "directional-light" | "gltf-model"
export type Vector3Tuple = [number, number, number]

export interface ProjectSceneNode {
  id: string
  name: string
  type: SceneNodeType
  parentId?: string
  assetId?: string
  position?: Vector3Tuple
  rotation?: Vector3Tuple
  scale?: Vector3Tuple
  rotationSpeed?: Vector3Tuple
  color?: string
  emissive?: string
  emissiveIntensity?: number
  roughness?: number
  metalness?: number
  intensity?: number
  radius?: number
  width?: number
  height?: number
  depth?: number
  majorRadius?: number
  minorRadius?: number
}

export interface ProjectScene {
  id: string
  title: string
  sceneType: string
  assetIds: string[]
  background: string
  camera: { position: Vector3Tuple; fov: number }
  nodes: ProjectSceneNode[]
}

export function applySceneNodeTransform(
  scene: ProjectScene,
  nodeId: string,
  transform: { position: Vector3Tuple; rotation: Vector3Tuple; scale: Vector3Tuple }
): ProjectScene {
  if (!scene.nodes.some(node => node.id === nodeId)) return scene
  return {
    ...scene,
    nodes: scene.nodes.map(node => node.id === nodeId
      ? { ...node, position: [...transform.position] as Vector3Tuple, rotation: [...transform.rotation] as Vector3Tuple, scale: [...transform.scale] as Vector3Tuple }
      : node)
  }
}


export type LearningQuestionType = "multiple-choice" | "short-answer" | "true-false"
export interface LearningQuestion {
  id: string
  type: LearningQuestionType
  prompt: string
  options?: string[]
  correctAnswer: string
  explanation?: string
}
export interface LearningActivity {
  id: string
  type: "explanation" | "example" | "practice" | "reflection" | "quiz" | "worksheet" | "question-bank" | "simulation" | "game"
  title: string
  content: string
  questions?: LearningQuestion[]
}
export interface LearningLesson {
  id: string
  title: string
  objectives: string[]
  content: string
  activities: LearningActivity[]
}
export interface LearningArtifact {
  subject: string
  grade: string
  curriculum: string
  language: string
  objectives: string[]
  lessons: LearningLesson[]
  assessment: LearningQuestion[]
}


/**
 * Build a learner-facing projection of a teacher-authored learning artifact.
 * Answer keys and teacher-only explanations are removed recursively before
 * content is sent to a learner browser or exported as a student package.
 */
export type StudentLearningQuestion = Omit<LearningQuestion, "correctAnswer" | "explanation">

export interface StudentLearningActivity {
  id: string
  type: LearningActivity["type"]
  title: string
  content: string
  questions?: StudentLearningQuestion[]
}

export interface StudentLearningLesson {
  id: string
  title: string
  objectives: string[]
  content: string
  activities: StudentLearningActivity[]
}

export interface StudentLearningArtifact {
  subject: string
  grade: string
  curriculum: string
  language: string
  objectives: string[]
  lessons: StudentLearningLesson[]
  assessment: StudentLearningQuestion[]
}

function toStudentQuestion(question: LearningQuestion): StudentLearningQuestion {
  return {
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    ...(question.options ? { options: [...question.options] } : {})
  }
}

/** Strip answer keys and explanations from assessment and nested activity questions. */
export function projectLearningForStudent(learning: LearningArtifact): StudentLearningArtifact {
  return {
    subject: learning.subject,
    grade: learning.grade,
    curriculum: learning.curriculum,
    language: learning.language,
    objectives: [...learning.objectives],
    lessons: learning.lessons.map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      objectives: [...lesson.objectives],
      content: lesson.content,
      activities: lesson.activities.map(activity => ({
        id: activity.id,
        type: activity.type,
        title: activity.title,
        content: activity.content,
        ...(activity.questions
          ? { questions: activity.questions.map(toStudentQuestion) }
          : {})
      }))
    })),
    assessment: learning.assessment.map(toStudentQuestion)
  }
}

export interface ProjectManifest {
  schemaVersion: typeof PROJECT_MANIFEST_VERSION
  project: {
    id: string
    title: string
    brief: string
    kind: ProjectKind
    language: string
    createdAt: string
    updatedAt: string
    /** Server-owned scope metadata; never accept client values at API boundaries. */
    ownerId?: string
    workspaceId?: string
  }
  audience: {
    description: string
    level?: string
    curriculum?: string
    objectives: string[]
  }
  sources: ProjectSource[]
  outputs: OutputTarget[]
  content: {
    pages: ProjectPage[]
    tags: string[]
  }
  learning?: LearningArtifact
  /** Complete source-to-learning blueprint; retained independently of rendered media. */
  learningExperience?: LearningExperience
  html: {
    theme: "light" | "dark" | "system"
    accent: string
  }
  threejs: {
    enabled: boolean
    scenes: ProjectScene[]
  }
  storyboard: {
    shots: Array<{ id: string; title: string; durationMs: number; sceneId?: string; narration?: string }>
  }
  artifacts: Array<{ id: string; kind: string; uri: string; manifestRevision: number; checksum?: string }>
  revision: number
}

const projectKinds = new Set<ProjectKind>(["website", "landing-page", "portfolio", "catalog", "dashboard", "report", "learning", "interactive", "presentation", "custom"])
const outputTargets = new Set<OutputTarget>(["html", "learning", "threejs", "video", "youtube"])
const sectionTypes = new Set(["hero", "heading", "paragraph", "list", "callout"])
const sceneNodeTypes = new Set<SceneNodeType>(["group", "sphere", "box", "torus", "plane", "ambient-light", "point-light", "directional-light", "gltf-model"])

function vector3(value: unknown): value is Vector3Tuple {
  return Array.isArray(value) && value.length === 3 && value.every(item => typeof item === "number" && Number.isFinite(item))
}
function hexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}
function stringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(nonEmpty)
}
function validDate(value: unknown): boolean {
  return nonEmpty(value) && Number.isFinite(Date.parse(value))
}


function validLearningQuestion(value: unknown): value is LearningQuestion {
  if (!record(value) || !nonEmpty(value.id) || !nonEmpty(value.prompt) || !["multiple-choice", "short-answer", "true-false"].includes(String(value.type)) || !nonEmpty(value.correctAnswer)) return false
  if (value.type === "multiple-choice") {
    return stringArray(value.options) && value.options.length >= 2 && value.options.length <= 6 && value.options.includes(value.correctAnswer)
  }
  if (value.type === "true-false") return value.correctAnswer === "Benar" || value.correctAnswer === "Salah"
  return value.options === undefined || stringArray(value.options)
}


/** Validate a scene at the renderer boundary before allocating GPU resources. */
export function validateProjectScene(value: unknown): string[] {
  if (!record(value)) return ["Scene harus berupa object."]
  const errors: string[] = []
  if (!nonEmpty(value.id) || !nonEmpty(value.title) || !nonEmpty(value.sceneType)) errors.push("Identitas scene tidak valid.")
  if (!Array.isArray(value.assetIds) || !value.assetIds.every(nonEmpty)) errors.push("scene.assetIds harus berupa array ID aset.")
  const assetIds = Array.isArray(value.assetIds) ? value.assetIds : []
  if (new Set(assetIds).size !== assetIds.length) errors.push("scene.assetIds tidak boleh duplikat.")
  if (!hexColor(value.background)) errors.push("Warna latar scene tidak valid.")
  if (!record(value.camera) || !vector3(value.camera.position) || typeof value.camera.fov !== "number"
    || !Number.isFinite(value.camera.fov) || value.camera.fov < 10 || value.camera.fov > 120) {
    errors.push("Kamera scene tidak valid.")
  }
  if (!Array.isArray(value.nodes)) {
    errors.push("scene.nodes harus berupa array.")
    return errors
  }
  const nodeIds = new Set<string>()
  const parentById = new Map<string, string>()
  for (const [index, node] of value.nodes.entries()) {
    if (!record(node) || !nonEmpty(node.id) || !nonEmpty(node.name) || !sceneNodeTypes.has(node.type as SceneNodeType)) {
      errors.push(`scene.nodes[${index}] tidak valid.`)
      continue
    }
    if (nodeIds.has(node.id)) errors.push(`ID node duplikat: ${node.id}.`)
    nodeIds.add(node.id)
    if (node.parentId !== undefined) {
      if (!nonEmpty(node.parentId) || node.parentId === node.id) errors.push(`Parent node tidak valid: ${node.id}.`)
      else parentById.set(node.id, node.parentId)
    }
    for (const field of ["position", "rotation", "scale", "rotationSpeed"]) {
      if (node[field] !== undefined && !vector3(node[field])) errors.push(`Node ${node.id}: ${field} harus berupa Vector3.`)
    }
    for (const field of ["color", "emissive"]) {
      if (node[field] !== undefined && !hexColor(node[field])) errors.push(`Node ${node.id}: ${field} tidak valid.`)
    }
    if (node.type === "gltf-model" && (!nonEmpty(node.assetId) || !assetIds.includes(node.assetId))) errors.push(`Node GLB ${node.id}: assetId tidak terdaftar.`)
    if (node.type !== "gltf-model" && node.assetId !== undefined) errors.push(`Node ${node.id}: assetId hanya berlaku untuk GLB.`)
    for (const field of ["intensity", "emissiveIntensity", "roughness", "metalness", "radius", "width", "height", "depth", "majorRadius", "minorRadius"]) {
      if (node[field] !== undefined && (typeof node[field] !== "number" || !Number.isFinite(node[field]))) errors.push(`Node ${node.id}: ${field} harus berupa angka finite.`)
    }
    for (const field of ["roughness", "metalness"]) if (typeof node[field] === "number" && (node[field] < 0 || node[field] > 1)) errors.push(`Node ${node.id}: ${field} di luar rentang.`)
    if (typeof node.intensity === "number" && node.intensity < 0) errors.push(`Node ${node.id}: intensity tidak boleh negatif.`)
    if (typeof node.emissiveIntensity === "number" && (node.emissiveIntensity < 0 || node.emissiveIntensity > 100)) errors.push(`Node ${node.id}: emissiveIntensity di luar rentang.`)
    for (const field of ["radius", "width", "height", "depth", "majorRadius", "minorRadius"]) if (typeof node[field] === "number" && node[field] <= 0) errors.push(`Node ${node.id}: ${field} harus positif.`)
  }
  for (const [nodeId, parentId] of parentById) {
    if (!nodeIds.has(parentId)) errors.push(`Parent ${parentId} untuk node ${nodeId} tidak ditemukan.`)
    const seen = new Set([nodeId])
    let cursor: string | undefined = parentId
    while (cursor) {
      if (seen.has(cursor)) { errors.push(`Parent cycle pada node ${nodeId}.`); break }
      seen.add(cursor)
      cursor = parentById.get(cursor)
    }
  }
  return errors
}

export function validateProjectManifest(value: unknown): string[] {
  if (!record(value)) return ["Project Manifest harus berupa object."]
  const errors: string[] = []
  if (value.schemaVersion !== PROJECT_MANIFEST_VERSION) errors.push("schemaVersion tidak didukung.")

  if (!record(value.project)) errors.push("project wajib berupa object.")
  else {
    for (const field of ["id", "title", "brief", "language"]) {
      if (!nonEmpty(value.project[field])) errors.push(`project.${field} wajib diisi.`)
    }
    if (!projectKinds.has(value.project.kind as ProjectKind)) errors.push("project.kind tidak didukung.")
    if (!validDate(value.project.createdAt) || !validDate(value.project.updatedAt)) errors.push("Tanggal project tidak valid.")
    if (value.project.ownerId !== undefined && !nonEmpty(value.project.ownerId)) errors.push("project.ownerId tidak valid.")
    if (value.project.workspaceId !== undefined && !nonEmpty(value.project.workspaceId)) errors.push("project.workspaceId tidak valid.")
  }

  if (!record(value.audience)) errors.push("audience wajib berupa object.")
  else {
    if (typeof value.audience.description !== "string") errors.push("audience.description harus berupa teks.")
    if (!stringArray(value.audience.objectives)) errors.push("audience.objectives harus berupa array teks.")
    if (value.audience.level !== undefined && typeof value.audience.level !== "string") errors.push("audience.level harus berupa teks.")
    if (value.audience.curriculum !== undefined && typeof value.audience.curriculum !== "string") errors.push("audience.curriculum harus berupa teks.")
  }

  if (!Array.isArray(value.sources)) errors.push("sources harus berupa array.")
  else {
    const sourceIds = new Set<string>()
    value.sources.forEach((source, index) => {
    if (!record(source) || !nonEmpty(source.id) || !nonEmpty(source.name) || !["file", "url", "text"].includes(String(source.kind))) {
      errors.push(`sources[${index}] tidak valid.`)
      return
    }
    if (sourceIds.has(source.id)) errors.push(`sources[${index}].id duplikat.`)
    sourceIds.add(source.id)
    if (source.kind === "url") {
      try {
        if (typeof source.uri !== "string" || new URL(source.uri).protocol !== "https:") errors.push(`sources[${index}].uri harus URL HTTPS.`)
      } catch { errors.push(`sources[${index}].uri harus URL HTTPS.`) }
    }
    if (source.kind === "text" && !nonEmpty(source.text)) errors.push(`sources[${index}].text wajib diisi untuk sumber teks.`)
    })
  }

  if (!Array.isArray(value.outputs) || value.outputs.length === 0 || !value.outputs.every(item => outputTargets.has(item as OutputTarget))) {
    errors.push("outputs harus berisi minimal satu target yang didukung.")
  } else if (new Set(value.outputs).size !== value.outputs.length) {
    errors.push("outputs tidak boleh berisi target duplikat.")
  }

  if (!record(value.content) || !Array.isArray(value.content.pages) || !Array.isArray(value.content.tags)) {
    errors.push("content.pages dan content.tags wajib berupa array.")
  } else {
    const pageIds = new Set<string>()
    const pagePaths = new Set<string>()
    value.content.pages.forEach((page, index) => {
      if (!record(page) || !nonEmpty(page.id) || !nonEmpty(page.title) || !nonEmpty(page.path) || !Array.isArray(page.sections)) {
        errors.push(`content.pages[${index}] tidak valid.`)
        return
      }
      if (!/^\/(?:[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*)?\/?$/.test(page.path) || page.path.includes("..")) errors.push(`content.pages[${index}].path harus berupa path internal yang aman.`)
      const canonicalPath = page.path.replace(/\/$/, "") || "/"
      if (pageIds.has(page.id)) errors.push(`content.pages[${index}].id duplikat.`)
      if (pagePaths.has(canonicalPath)) errors.push(`content.pages[${index}].path duplikat.`)
      pageIds.add(page.id)
      pagePaths.add(canonicalPath)
      const sectionIds = new Set<string>()
      page.sections.forEach((section, sectionIndex) => {
        if (!record(section) || !nonEmpty(section.id) || !sectionTypes.has(String(section.type))) {
          errors.push(`content.pages[${index}].sections[${sectionIndex}] tidak valid.`)
          return
        }
        if (sectionIds.has(section.id)) errors.push(`content.pages[${index}].sections[${sectionIndex}].id duplikat.`)
        sectionIds.add(section.id)
        if (section.title !== undefined && typeof section.title !== "string") errors.push("Judul section harus berupa teks.")
        if (section.body !== undefined && typeof section.body !== "string") errors.push("Isi section harus berupa teks.")
        if (section.items !== undefined && !stringArray(section.items)) errors.push("Section items harus berupa array teks.")
        if (section.type === "list" && (!Array.isArray(section.items) || section.items.length === 0 || !stringArray(section.items))) {
          errors.push("Section list wajib memiliki minimal satu item teks.")
        }
      })
    })
    if (!stringArray(value.content.tags)) errors.push("content.tags harus berupa array teks.")
  }

  if (!record(value.html) || !["light", "dark", "system"].includes(String(value.html.theme)) || typeof value.html.accent !== "string" || !/^#[0-9a-fA-F]{6}$/.test(value.html.accent)) {
    errors.push("html.theme atau html.accent tidak valid.")
  }

  const availableSceneIds = new Set<string>()
  if (!record(value.threejs) || typeof value.threejs.enabled !== "boolean" || !Array.isArray(value.threejs.scenes)) {
    errors.push("threejs tidak valid.")
  } else value.threejs.scenes.forEach((scene, index) => {
    if (record(scene) && nonEmpty(scene.id)) {
      if (availableSceneIds.has(scene.id)) errors.push(`threejs.scenes[${index}].id duplikat.`)
      availableSceneIds.add(scene.id)
    }
    if (!record(scene) || !nonEmpty(scene.id) || !nonEmpty(scene.title) || !nonEmpty(scene.sceneType)
      || !stringArray(scene.assetIds) || !hexColor(scene.background) || !record(scene.camera)
      || !vector3(scene.camera.position) || typeof scene.camera.fov !== "number"
      || scene.camera.fov < 10 || scene.camera.fov > 120 || !Array.isArray(scene.nodes)) {
      errors.push(`threejs.scenes[${index}] tidak valid.`)
      return
    }
    const registeredAssetIds = scene.assetIds as string[]
    if (new Set(registeredAssetIds).size !== registeredAssetIds.length) errors.push(`threejs.scenes[${index}].assetIds tidak boleh duplikat.`)
    const nodeIds = new Set<string>()
    const parentById = new Map<string, string>()
    scene.nodes.forEach((node, nodeIndex) => {
      if (!record(node) || !nonEmpty(node.id) || !nonEmpty(node.name) || !sceneNodeTypes.has(node.type as SceneNodeType)) {
        errors.push(`threejs.scenes[${index}].nodes[${nodeIndex}] tidak valid.`)
        return
      }
      if (nodeIds.has(node.id)) errors.push(`threejs node ID duplikat: ${node.id}.`)
      nodeIds.add(node.id)
      if (node.parentId !== undefined) {
        if (typeof node.parentId !== "string" || node.parentId === node.id) errors.push(`threejs node parent tidak valid: ${node.id}.`)
        else parentById.set(node.id, node.parentId)
      }
      for (const vectorField of ["position", "rotation", "scale", "rotationSpeed"]) {
        if (node[vectorField] !== undefined && !vector3(node[vectorField])) errors.push(`threejs node ${node.id}: ${vectorField} harus berupa Vector3.`)
      }
      for (const colorField of ["color", "emissive"]) {
        if (node[colorField] !== undefined && !hexColor(node[colorField])) errors.push(`threejs node ${node.id}: ${colorField} harus hex color.`)
      }
      if (node.type === "gltf-model" && (!nonEmpty(node.assetId) || !registeredAssetIds.includes(node.assetId))) errors.push(`threejs node ${node.id}: assetId GLB wajib terdaftar pada scene.`)
      if (node.type !== "gltf-model" && node.assetId !== undefined) errors.push(`threejs node ${node.id}: assetId hanya berlaku untuk gltf-model.`)
      if (node.intensity !== undefined && (typeof node.intensity !== "number" || !Number.isFinite(node.intensity) || node.intensity < 0)) errors.push(`threejs node ${node.id}: intensity tidak valid.`)
      for (const materialField of ["roughness", "metalness"]) if (node[materialField] !== undefined && (typeof node[materialField] !== "number" || !Number.isFinite(node[materialField]) || node[materialField] < 0 || node[materialField] > 1)) errors.push(`threejs node ${node.id}: ${materialField} harus di antara 0 dan 1.`)
      if (node.emissiveIntensity !== undefined && (typeof node.emissiveIntensity !== "number" || !Number.isFinite(node.emissiveIntensity) || node.emissiveIntensity < 0 || node.emissiveIntensity > 100)) errors.push(`threejs node ${node.id}: emissiveIntensity tidak valid.`)
      for (const sizeField of ["radius", "width", "height", "depth", "majorRadius", "minorRadius"]) {
        if (node[sizeField] !== undefined && (typeof node[sizeField] !== "number" || !Number.isFinite(node[sizeField]) || node[sizeField] <= 0)) errors.push(`threejs node ${node.id}: ${sizeField} harus positif.`)
      }
    })
    for (const [nodeId, parentId] of parentById) {
      if (!nodeIds.has(parentId)) errors.push(`threejs node ${nodeId}: parent ${parentId} tidak ditemukan.`)
      const seen = new Set([nodeId])
      let cursor: string | undefined = parentId
      while (cursor) {
        if (seen.has(cursor)) {
          errors.push(`threejs scene mengandung parent cycle pada node ${nodeId}.`)
          break
        }
        seen.add(cursor)
        cursor = parentById.get(cursor)
      }
    }
  })

  if (!record(value.storyboard) || !Array.isArray(value.storyboard.shots)) {
    errors.push("storyboard.shots wajib berupa array.")
  } else value.storyboard.shots.forEach((shot, index) => {
    if (!record(shot) || !nonEmpty(shot.id) || !nonEmpty(shot.title) || !Number.isInteger(shot.durationMs) || Number(shot.durationMs) < 1 || Number(shot.durationMs) > 3_600_000) {
      errors.push(`storyboard.shots[${index}] tidak valid.`)
      return
    }
    if (shot.sceneId !== undefined && typeof shot.sceneId !== "string") errors.push("storyboard sceneId harus berupa teks.")
    else if (typeof shot.sceneId === "string" && !availableSceneIds.has(shot.sceneId)) errors.push(`storyboard sceneId tidak ditemukan: ${shot.sceneId}.`)
    if (shot.narration !== undefined && typeof shot.narration !== "string") errors.push("storyboard narration harus berupa teks.")
  })


  if (value.learningExperience !== undefined) {
    const experience = value.learningExperience
    const gates = record(experience) ? experience.releaseGates : undefined
    if (!record(experience) || !record(experience.sourceDossier) || !record(experience.thematicConcept)
      || !Array.isArray(experience.videoPlan) || !Array.isArray(experience.deliveryPlan)
      || !record(gates)
      || !["sourceReview", "academicReview", "mediaQA", "teacherApproval"].every(key => gates[key] === "pending")) {
      errors.push("learningExperience blueprint tidak valid atau release gate tidak fail-closed.")
    }
  }

  if (value.learning !== undefined) {
    const learning = value.learning
    if (!record(learning) || !nonEmpty(learning.subject) || !nonEmpty(learning.grade)
      || typeof learning.curriculum !== "string" || typeof learning.language !== "string"
      || !stringArray(learning.objectives) || learning.objectives.length > 30
      || !Array.isArray(learning.lessons) || learning.lessons.length < 1 || learning.lessons.length > 20
      || !Array.isArray(learning.assessment) || learning.assessment.length > 100) {
      errors.push("learning artifact tidak valid.")
    } else {
      const lessonIds = new Set<string>()
      const activityIds = new Set<string>()
      const questionIds = new Set<string>()
      learning.lessons.forEach((lesson, index) => {
        if (!record(lesson) || !nonEmpty(lesson.id) || !nonEmpty(lesson.title) || typeof lesson.content !== "string"
          || !stringArray(lesson.objectives) || !Array.isArray(lesson.activities) || lesson.activities.length > 30) {
          errors.push(`learning.lessons[${index}] tidak valid.`)
          return
        }
        if (lessonIds.has(lesson.id)) errors.push("learning lesson ID duplikat.")
        lessonIds.add(lesson.id)
        lesson.activities.forEach((activity, activityIndex) => {
          if (record(activity) && nonEmpty(activity.id)) {
            if (activityIds.has(activity.id)) errors.push(`learning activity ID duplikat: ${activity.id}.`)
            activityIds.add(activity.id)
          }
          if (!record(activity) || !nonEmpty(activity.id) || !nonEmpty(activity.title) || typeof activity.content !== "string"
            || !["explanation", "example", "practice", "reflection", "quiz", "worksheet", "question-bank", "simulation", "game"].includes(String(activity.type))
            || (activity.questions !== undefined && (!Array.isArray(activity.questions) || activity.questions.length > 30 || !activity.questions.every(validLearningQuestion)))) {
            errors.push(`learning.lessons[${index}].activities[${activityIndex}] tidak valid.`)
          }
          if (record(activity) && Array.isArray(activity.questions)) activity.questions.forEach(question => {
            if (!record(question) || !nonEmpty(question.id)) return
            if (questionIds.has(question.id)) errors.push(`learning question ID duplikat: ${question.id}.`)
            questionIds.add(question.id)
          })
        })
      })
      if (!learning.assessment.every(validLearningQuestion)) errors.push("learning.assessment berisi soal yang tidak valid.")
      learning.assessment.forEach(question => {
        if (!record(question) || !nonEmpty(question.id)) return
        if (questionIds.has(question.id)) errors.push(`learning question ID duplikat: ${question.id}.`)
        questionIds.add(question.id)
      })
    }
  }

  if (!Array.isArray(value.artifacts)) errors.push("artifacts wajib berupa array.")
  else value.artifacts.forEach((artifact, index) => {
    if (!record(artifact) || !nonEmpty(artifact.id) || !nonEmpty(artifact.kind) || !nonEmpty(artifact.uri) || !Number.isInteger(artifact.manifestRevision) || Number(artifact.manifestRevision) < 1) {
      errors.push(`artifacts[${index}] tidak valid.`)
    }
  })
  if (!Number.isInteger(value.revision) || Number(value.revision) < 1) errors.push("revision harus integer positif.")
  return errors
}

export function createProjectManifest(input: {
  title: string
  brief: string
  kind?: ProjectKind
  language?: string
  audience?: string
  outputs?: OutputTarget[]
  now?: string
}): ProjectManifest {
  const now = input.now ?? new Date().toISOString()
  return {
    schemaVersion: PROJECT_MANIFEST_VERSION,
    project: {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      brief: input.brief.trim(),
      kind: input.kind ?? "custom",
      language: input.language ?? "id",
      createdAt: now,
      updatedAt: now
    },
    audience: { description: input.audience ?? "", objectives: [] },
    sources: [],
    outputs: input.outputs?.length ? [...new Set(input.outputs)] : ["html"],
    content: { pages: [], tags: [] },
    html: { theme: "system", accent: "#2563eb" },
    threejs: { enabled: false, scenes: [] },
    storyboard: { shots: [] },
    artifacts: [],
    revision: 1
  }
}

export function migrateLegacySceneManifest(legacy: Record<string, unknown>, now?: string): ProjectManifest {
  const title = nonEmpty(legacy.title) ? legacy.title : "Proyek hasil migrasi"
  const objectives = stringArray(legacy.learningObjectives) ? legacy.learningObjectives : []
  const scene = record(legacy.scene) ? legacy.scene : {}
  const timestamp = now ?? new Date().toISOString()
  return {
    schemaVersion: PROJECT_MANIFEST_VERSION,
    project: {
      id: nonEmpty(legacy.id) ? legacy.id : crypto.randomUUID(),
      title,
      brief: `Migrasi dari Scene Manifest lama: ${title}`,
      kind: "learning",
      language: nonEmpty(legacy.language) ? legacy.language : "id",
      createdAt: timestamp,
      updatedAt: timestamp
    },
    audience: {
      description: [legacy.subject, legacy.grade].filter(nonEmpty).join(" · "),
      objectives
    },
    sources: [],
    outputs: ["html", "learning", ...(record(legacy.video) ? ["video" as const] : [])],
    content: { pages: [], tags: ["migrated-legacy-scene-manifest"] },
    html: { theme: "system", accent: "#2563eb" },
    threejs: {
      enabled: true,
      scenes: [{
        id: "legacy-scene",
        title,
        sceneType: nonEmpty(scene.type) ? scene.type : "legacy",
        assetIds: [],
        background: "#0b1220",
        camera: { position: [0, 4.8, 11], fov: 45 },
        nodes: []
      }]
    },
    storyboard: { shots: [] },
    artifacts: [],
    revision: 1
  }
}
