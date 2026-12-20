import type { LearningExperience } from "./learning-experience.js"
export const PROJECT_MANIFEST_VERSION = "1.1.0" as const
export const LEGACY_PROJECT_MANIFEST_VERSION = "1.0.0" as const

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


export type EducationalVisualElement =
  | { id: string; kind: "place-value-table"; columns: string[]; rows: Array<{ label: string; values: string[] }> }
  | { id: string; kind: "make-ten"; firstAddend: number; secondAddend: number; bridge: number; remainder: number; target: number; sum: number }
  | { id: string; kind: "number-line"; start: number; end: number; step: number; markers?: Array<{ value: number; label?: string }> }
  | { id: string; kind: "array-grid"; rows: number; columns: number; label?: string }
  | { id: string; kind: "bar-chart"; bars: Array<{ label: string; value: number }>; unit?: string }
  | { id: string; kind: "text-block"; text: string; fontSize?: number; align?: "start" | "center" | "end" }

export interface EducationalScene2D {
  id: string
  title: string
  background?: string
  elements: EducationalVisualElement[]
}

export interface VideoCueTimelineEntry {
  sequenceIndex: number
  startMs: number
  durationMs: number
  cueId: string
  sceneId: string
  audioAssetId?: string
  checkpointId?: string
  shotId?: string
}

export interface VideoProductionArtifact {
  scenes: EducationalScene2D[]
  timeline: VideoCueTimelineEntry[]
}

export type LearningQuestionType = "multiple-choice" | "short-answer" | "true-false"
export interface LearningQuestion {
  id: string
  type: LearningQuestionType
  prompt: string
  options?: string[]
  correctAnswer: string
  explanation?: string
  checkpointId?: string
}
export interface LearningActivity {
  id: string
  type: "explanation" | "example" | "practice" | "reflection" | "quiz" | "worksheet" | "question-bank" | "simulation" | "game"
  title: string
  content: string
  checkpointId?: string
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
  checkpointId?: string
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
    ...(question.checkpointId ? { checkpointId: question.checkpointId } : {}),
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
        ...(activity.checkpointId ? { checkpointId: activity.checkpointId } : {}),
        ...(activity.questions
          ? { questions: activity.questions.map(toStudentQuestion) }
          : {})
      }))
    })),
    assessment: learning.assessment.map(toStudentQuestion)
  }
}

export interface ProjectManifest {
  schemaVersion: typeof PROJECT_MANIFEST_VERSION | typeof LEGACY_PROJECT_MANIFEST_VERSION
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
  /** Optional deterministic 2D video scenes and their explicit cue timeline. */
  videoProduction?: VideoProductionArtifact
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


function hasOnlyKeys(value: Record<string, unknown>, allowed: string[], path: string, errors: string[]): void {
  for (const key of Object.keys(value)) if (!allowed.includes(key)) errors.push(`${path}.${key} tidak didukung.`)
}

function collectLearningCheckpointIds(learning: unknown): Set<string> {
  const ids = new Set<string>()
  if (!record(learning) || !Array.isArray(learning.lessons)) return ids
  for (const lesson of learning.lessons) {
    if (!record(lesson) || !Array.isArray(lesson.activities)) continue
    for (const activity of lesson.activities) {
      if (!record(activity)) continue
      if (nonEmpty(activity.checkpointId)) ids.add(activity.checkpointId)
      if (Array.isArray(activity.questions)) for (const question of activity.questions) {
        if (record(question) && nonEmpty(question.checkpointId)) ids.add(question.checkpointId)
      }
    }
  }
  if (Array.isArray(learning.assessment)) for (const question of learning.assessment) {
    if (record(question) && nonEmpty(question.checkpointId)) ids.add(question.checkpointId)
  }
  return ids
}

/** Strictly validate the separate, deterministic 2D educational video contract. */
export function validateVideoProductionArtifact(value: unknown, learning?: unknown, storyboard?: unknown): string[] {
  const errors: string[] = []
  const root = "videoProduction"
  if (!record(value)) return [`${root} harus berupa object.`]
  hasOnlyKeys(value, ["scenes", "timeline"], root, errors)
  if (!Array.isArray(value.scenes) || value.scenes.length < 1 || value.scenes.length > 100) errors.push(`${root}.scenes harus berisi 1 sampai 100 scene.`)
  if (!Array.isArray(value.timeline) || value.timeline.length < 1 || value.timeline.length > 500) errors.push(`${root}.timeline harus berisi 1 sampai 500 cue.`)
  const sceneIds = new Set<string>()
  if (Array.isArray(value.scenes)) value.scenes.forEach((scene, index) => {
    const path = `${root}.scenes[${index}]`
    if (!record(scene)) { errors.push(`${path} harus berupa object.`); return }
    hasOnlyKeys(scene, ["id", "title", "background", "elements"], path, errors)
    if (!nonEmpty(scene.id)) errors.push(`${path}.id wajib diisi.`)
    else if (sceneIds.has(scene.id)) errors.push(`${path}.id duplikat.`)
    else sceneIds.add(scene.id)
    if (!nonEmpty(scene.title)) errors.push(`${path}.title wajib diisi.`)
    if (scene.background !== undefined && !hexColor(scene.background)) errors.push(`${path}.background harus hex color.`)
    if (!Array.isArray(scene.elements) || scene.elements.length < 1 || scene.elements.length > 100) {
      errors.push(`${path}.elements harus berisi 1 sampai 100 elemen.`)
      return
    }
    const elementIds = new Set<string>()
    scene.elements.forEach((element, elementIndex) => {
      const elementPath = `${path}.elements[${elementIndex}]`
      if (!record(element)) { errors.push(`${elementPath} harus berupa object.`); return }
      if (!nonEmpty(element.id)) errors.push(`${elementPath}.id wajib diisi.`)
      else if (elementIds.has(element.id)) errors.push(`${elementPath}.id duplikat.`)
      else elementIds.add(element.id)
      switch (element.kind) {
        case "place-value-table":
          hasOnlyKeys(element, ["id", "kind", "columns", "rows"], elementPath, errors)
          if (!Array.isArray(element.columns) || element.columns.length < 2 || element.columns.length > 10 || !stringArray(element.columns)) errors.push(`${elementPath}.columns harus berisi 2 sampai 10 label teks.`)
          if (!Array.isArray(element.rows) || element.rows.length < 1 || element.rows.length > 20) errors.push(`${elementPath}.rows harus berisi 1 sampai 20 baris.`)
          else element.rows.forEach((row, rowIndex) => {
            if (!record(row) || !nonEmpty(row.label) || !Array.isArray(row.values) || !row.values.every(item => typeof item === "string")
              || (Array.isArray(element.columns) && row.values.length !== element.columns.length)) errors.push(`${elementPath}.rows[${rowIndex}] harus memiliki label dan jumlah values yang sama dengan columns.`)
            else hasOnlyKeys(row, ["label", "values"], `${elementPath}.rows[${rowIndex}]`, errors)
          })
          break
        case "make-ten":
          hasOnlyKeys(element, ["id", "kind", "firstAddend", "secondAddend", "bridge", "remainder", "target", "sum"], elementPath, errors)
          const numericFields = ["firstAddend", "secondAddend", "bridge", "remainder", "target", "sum"] as const
          for (const field of numericFields) {
            if (!Number.isSafeInteger(element[field]) || Number(element[field]) < 0) errors.push(`${elementPath}.${field} harus integer non-negatif.`)
          }
          if (["firstAddend", "secondAddend", "bridge", "remainder", "target", "sum"].every(field => Number.isSafeInteger(element[field]) && Number(element[field]) >= 0)) {
            if (Number(element.firstAddend) + Number(element.bridge) !== Number(element.target)) errors.push(`${elementPath}.target harus sama dengan firstAddend + bridge.`)
            if (Number(element.bridge) + Number(element.remainder) !== Number(element.secondAddend)) errors.push(`${elementPath}.secondAddend harus sama dengan bridge + remainder.`)
            if (Number(element.target) + Number(element.remainder) !== Number(element.sum)) errors.push(`${elementPath}.sum harus sama dengan target + remainder.`)
          }
          break
        case "number-line":
          hasOnlyKeys(element, ["id", "kind", "start", "end", "step", "markers"], elementPath, errors)
          if (typeof element.start !== "number" || !Number.isFinite(element.start)) errors.push(`${elementPath}.start harus angka finite.`)
          if (typeof element.end !== "number" || !Number.isFinite(element.end) || typeof element.start !== "number" || element.end <= element.start) errors.push(`${elementPath}.end harus lebih besar dari start.`)
          if (typeof element.step !== "number" || !Number.isFinite(element.step) || element.step <= 0) errors.push(`${elementPath}.step harus positif.`)
          if (element.markers !== undefined && (!Array.isArray(element.markers) || element.markers.some(marker =>
            !record(marker) || typeof marker.value !== "number" || !Number.isFinite(marker.value)
            || (typeof element.start === "number" && marker.value < element.start)
            || (typeof element.end === "number" && marker.value > element.end)
            || (marker.label !== undefined && typeof marker.label !== "string")))) errors.push(`${elementPath}.markers tidak valid.`)
          else if (Array.isArray(element.markers)) element.markers.forEach((marker, markerIndex) => {
            if (record(marker)) hasOnlyKeys(marker, ["value", "label"], `${elementPath}.markers[${markerIndex}]`, errors)
          })
          break
        case "array-grid":
          hasOnlyKeys(element, ["id", "kind", "rows", "columns", "label"], elementPath, errors)
          if (!Number.isInteger(element.rows) || Number(element.rows) < 1 || Number(element.rows) > 100) errors.push(`${elementPath}.rows harus integer 1 sampai 100.`)
          if (!Number.isInteger(element.columns) || Number(element.columns) < 1 || Number(element.columns) > 100) errors.push(`${elementPath}.columns harus integer 1 sampai 100.`)
          if (Number(element.rows) * Number(element.columns) > 10000) errors.push(`${elementPath}.rows × columns maksimal 10000.`)
          if (element.label !== undefined && typeof element.label !== "string") errors.push(`${elementPath}.label harus teks.`)
          break
        case "bar-chart":
          hasOnlyKeys(element, ["id", "kind", "bars", "unit"], elementPath, errors)
          if (!Array.isArray(element.bars) || element.bars.length < 1 || element.bars.length > 30) errors.push(`${elementPath}.bars harus berisi 1 sampai 30 batang.`)
          else element.bars.forEach((bar, barIndex) => {
            if (!record(bar) || !nonEmpty(bar.label) || typeof bar.value !== "number" || !Number.isFinite(bar.value)) errors.push(`${elementPath}.bars[${barIndex}] tidak valid.`)
            else hasOnlyKeys(bar, ["label", "value"], `${elementPath}.bars[${barIndex}]`, errors)
          })
          if (element.unit !== undefined && typeof element.unit !== "string") errors.push(`${elementPath}.unit harus teks.`)
          break
        case "text-block":
          hasOnlyKeys(element, ["id", "kind", "text", "fontSize", "align"], elementPath, errors)
          if (!nonEmpty(element.text)) errors.push(`${elementPath}.text wajib diisi.`)
          if (element.fontSize !== undefined && (typeof element.fontSize !== "number" || !Number.isFinite(element.fontSize) || element.fontSize < 8 || element.fontSize > 120)) errors.push(`${elementPath}.fontSize harus 8 sampai 120.`)
          if (element.align !== undefined && !["start", "center", "end"].includes(String(element.align))) errors.push(`${elementPath}.align tidak didukung.`)
          break
        default:
          errors.push(`${elementPath}.kind tidak didukung.`)
      }
    })
  })
  const checkpointIds = collectLearningCheckpointIds(learning)
  const learningStoryboardShotIds = new Set<string>(record(storyboard) && Array.isArray(storyboard.shots) ? storyboard.shots.filter(record).map(shot => shot.id).filter(nonEmpty) : [])
  const cueIds = new Set<string>()
  const sequenceIndexes = new Set<number>()
  if (Array.isArray(value.timeline)) value.timeline.forEach((cue, index) => {
    const path = `${root}.timeline[${index}]`
    if (!record(cue)) { errors.push(`${path} harus berupa object.`); return }
    hasOnlyKeys(cue, ["sequenceIndex", "startMs", "durationMs", "cueId", "sceneId", "audioAssetId", "checkpointId", "shotId"], path, errors)
    if (!Number.isInteger(cue.sequenceIndex) || Number(cue.sequenceIndex) < 0) errors.push(`${path}.sequenceIndex harus integer non-negatif.`)
    else if (sequenceIndexes.has(Number(cue.sequenceIndex))) errors.push(`${path}.sequenceIndex duplikat.`)
    else sequenceIndexes.add(Number(cue.sequenceIndex))
    if (!Number.isInteger(cue.startMs) || Number(cue.startMs) < 0) errors.push(`${path}.startMs harus integer non-negatif.`)
    if (!Number.isInteger(cue.durationMs) || Number(cue.durationMs) < 1 || Number(cue.durationMs) > 3600000) errors.push(`${path}.durationMs harus integer 1 sampai 3600000.`)
    if (!nonEmpty(cue.cueId)) errors.push(`${path}.cueId wajib diisi.`)
    else if (cueIds.has(cue.cueId)) errors.push(`${path}.cueId duplikat: ${cue.cueId}.`)
    else cueIds.add(cue.cueId)
    if (!nonEmpty(cue.sceneId) || !sceneIds.has(cue.sceneId)) errors.push(`${path}.sceneId tidak merujuk scene yang tersedia.`)
    if (cue.audioAssetId !== undefined && !nonEmpty(cue.audioAssetId)) errors.push(`${path}.audioAssetId harus ID aset teks.`)
    if (cue.shotId !== undefined && (!nonEmpty(cue.shotId) || !learningStoryboardShotIds.has(cue.shotId))) errors.push(`${path}.shotId tidak merujuk storyboard shot yang tersedia.`)
    if (cue.checkpointId !== undefined && (!nonEmpty(cue.checkpointId) || !checkpointIds.has(cue.checkpointId))) errors.push(`${path}.checkpointId tidak merujuk checkpoint learning yang tersedia.`)
  })
  if (sequenceIndexes.size > 0) {
    const ordered = [...sequenceIndexes].sort((a, b) => a - b)
    if (ordered.some((sequenceIndex, index) => sequenceIndex !== index)) errors.push(`${root}.timeline.sequenceIndex harus berurutan mulai dari 0 tanpa celah.`)
  }
  return errors
}

export function validateProjectManifest(value: unknown): string[] {
  if (!record(value)) return ["Project Manifest harus berupa object."]
  const errors: string[] = []
  if (value.schemaVersion !== PROJECT_MANIFEST_VERSION && value.schemaVersion !== LEGACY_PROJECT_MANIFEST_VERSION) errors.push("schemaVersion tidak didukung.")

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
    if (record(experience) && record(experience.sourceDossier) && experience.sourceDossier.sourceRefs !== undefined) {
      if (!Array.isArray(experience.sourceDossier.sourceRefs)) errors.push("learningExperience.sourceDossier.sourceRefs harus berupa array.")
      else {
        const sourceIds = new Set(Array.isArray(value.sources) ? value.sources.filter(record).map(source => source.id).filter(nonEmpty) : [])
        experience.sourceDossier.sourceRefs.forEach((ref, index) => {
          if (!record(ref) || !nonEmpty(ref.sourceId) || !nonEmpty(ref.locator) || !nonEmpty(ref.claim)) {
            errors.push(`learningExperience.sourceDossier.sourceRefs[${index}] tidak valid.`)
          } else if (!sourceIds.has(ref.sourceId)) {
            errors.push(`learningExperience.sourceDossier.sourceRefs[${index}] tidak merujuk ProjectManifest.sources.`)
          }
        })
      }
    }
    if (record(experience) && record(experience.learning) && record(value.learning)) {
      const experienceLearning = experience.learning
      const manifestLearning = value.learning
      const sameObjectives = JSON.stringify(experienceLearning.objectives) === JSON.stringify(manifestLearning.objectives)
      const experienceLessons = Array.isArray(experienceLearning.lessons) ? experienceLearning.lessons : []
      const manifestLessons = Array.isArray(manifestLearning.lessons) ? manifestLearning.lessons : []
      const sameLessons = Array.isArray(experienceLearning.lessons) && Array.isArray(manifestLearning.lessons)
        && experienceLessons.length === manifestLessons.length
        && experienceLessons.every((lesson, index) => record(lesson) && record(manifestLessons[index])
          && lesson.id === manifestLessons[index].id && lesson.title === manifestLessons[index].title)
      if (experienceLearning.subject !== manifestLearning.subject || experienceLearning.grade !== manifestLearning.grade
        || !sameObjectives || !sameLessons) errors.push("learning dan learningExperience.learning harus menunjuk snapshot pembelajaran yang konsisten.")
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
      const checkpointIds = new Set<string>()
      const registerCheckpointId = (checkpointId: unknown, path: string) => {
        if (checkpointId === undefined) return
        if (!nonEmpty(checkpointId)) {
          errors.push(path + ".checkpointId tidak valid.")
          return
        }
        if (checkpointIds.has(checkpointId)) errors.push("learning checkpoint ID duplikat: " + checkpointId + ".")
        checkpointIds.add(checkpointId)
      }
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
          if (record(activity)) {
            registerCheckpointId(activity.checkpointId, "learning.lessons[" + index + "].activities[" + activityIndex + "]")
            if (Array.isArray(activity.questions)) activity.questions.forEach((question, questionIndex) => {
              if (!record(question)) return
              registerCheckpointId(question.checkpointId, "learning.lessons[" + index + "].activities[" + activityIndex + "].questions[" + questionIndex + "]")
              if (!nonEmpty(question.id)) return
              if (questionIds.has(question.id)) errors.push(`learning question ID duplikat: ${question.id}.`)
              questionIds.add(question.id)
            })
          }
        })
      })
      if (!learning.assessment.every(validLearningQuestion)) errors.push("learning.assessment berisi soal yang tidak valid.")
      learning.assessment.forEach((question, questionIndex) => {
        if (!record(question)) return
        registerCheckpointId(question.checkpointId, "learning.assessment[" + questionIndex + "]")
        if (!nonEmpty(question.id)) return
        if (questionIds.has(question.id)) errors.push(`learning question ID duplikat: ${question.id}.`)
        questionIds.add(question.id)
      })
    }
  }

  if (value.videoProduction !== undefined) {
    if (!Array.isArray(value.outputs) || !value.outputs.includes("video")) errors.push("videoProduction hanya dapat digunakan jika outputs memuat video.")
    errors.push(...validateVideoProductionArtifact(value.videoProduction, value.learning, value.storyboard))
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

/**
 * Upgrade a supported legacy manifest to the current additive schema.
 * New video fields remain optional; old records are not rewritten unless requested.
 */
export function migrateProjectManifest(value: unknown): ProjectManifest {
  if (!record(value)) throw new Error("Project Manifest harus berupa object.")
  if (value.schemaVersion !== LEGACY_PROJECT_MANIFEST_VERSION && value.schemaVersion !== PROJECT_MANIFEST_VERSION) {
    throw new Error("schemaVersion tidak didukung untuk migrasi.")
  }
  const migrated = { ...value, schemaVersion: PROJECT_MANIFEST_VERSION }
  const errors = validateProjectManifest(migrated)
  if (errors.length) throw new Error(`Project Manifest tidak dapat dimigrasikan: ${errors.join(" ")}`)
  return migrated as unknown as ProjectManifest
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
