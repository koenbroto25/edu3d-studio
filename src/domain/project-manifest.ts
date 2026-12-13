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
  html: {
    theme: "light" | "dark" | "system"
    accent: string
  }
  threejs: {
    enabled: boolean
    scenes: Array<{ id: string; title: string; sceneType: string; assetIds: string[] }>
  }
  storyboard: {
    shots: Array<{ id: string; title: string; durationMs: number; sceneId?: string; narration?: string }>
  }
  artifacts: Array<{ id: string; kind: string; uri: string; manifestRevision: number; checksum?: string }>
  revision: number
}

const projectKinds = new Set<ProjectKind>(["website", "landing-page", "portfolio", "catalog", "dashboard", "report", "learning", "interactive", "presentation", "custom"])
const outputTargets = new Set<OutputTarget>(["html", "learning", "threejs", "video", "youtube"])

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}
function stringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(nonEmpty)
}

export function validateProjectManifest(value: unknown): string[] {
  if (!record(value)) return ["Project Manifest harus berupa object."]
  const errors: string[] = []
  if (value.schemaVersion !== PROJECT_MANIFEST_VERSION) errors.push("schemaVersion tidak didukung.")
  if (!record(value.project)) errors.push("project wajib berupa object.")
  else {
    for (const field of ["id", "title", "brief", "language", "createdAt", "updatedAt"]) {
      if (!nonEmpty(value.project[field])) errors.push(`project.${field} wajib diisi.`)
    }
    if (!projectKinds.has(value.project.kind as ProjectKind)) errors.push("project.kind tidak didukung.")
  }
  if (!record(value.audience)) errors.push("audience wajib berupa object.")
  else if (!stringArray(value.audience.objectives)) errors.push("audience.objectives harus berupa array teks.")
  if (!Array.isArray(value.sources) || !value.sources.every(item => record(item) && nonEmpty(item.id) && nonEmpty(item.name) && ["file", "url", "text"].includes(String(item.kind)))) errors.push("sources berisi sumber yang tidak valid.")
  if (!Array.isArray(value.outputs) || value.outputs.length === 0 || !value.outputs.every(item => outputTargets.has(item as OutputTarget))) errors.push("outputs harus berisi minimal satu target yang didukung.")
  if (!record(value.content) || !Array.isArray(value.content.pages) || !Array.isArray(value.content.tags)) errors.push("content.pages dan content.tags wajib berupa array.")
  else {
    value.content.pages.forEach((page, index) => {
      if (!record(page) || !nonEmpty(page.id) || !nonEmpty(page.title) || !nonEmpty(page.path) || !Array.isArray(page.sections)) errors.push(`content.pages[${index}] tidak valid.`)
    })
    if (!stringArray(value.content.tags)) errors.push("content.tags harus berupa array teks.")
  }
  if (!record(value.html) || !["light", "dark", "system"].includes(String(value.html.theme)) || !nonEmpty(value.html.accent)) errors.push("html.theme atau html.accent tidak valid.")
  if (!record(value.threejs) || typeof value.threejs.enabled !== "boolean" || !Array.isArray(value.threejs.scenes)) errors.push("threejs tidak valid.")
  if (!record(value.storyboard) || !Array.isArray(value.storyboard.shots)) errors.push("storyboard.shots wajib berupa array.")
  if (!Array.isArray(value.artifacts)) errors.push("artifacts wajib berupa array.")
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
      scenes: [{ id: "legacy-scene", title, sceneType: nonEmpty(scene.type) ? scene.type : "legacy", assetIds: [] }]
    },
    storyboard: { shots: [] },
    artifacts: [],
    revision: 1
  }
}
