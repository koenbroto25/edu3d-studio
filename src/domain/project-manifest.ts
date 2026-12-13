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
const sectionTypes = new Set(["hero", "heading", "paragraph", "list", "callout"])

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
  }

  if (!record(value.audience)) errors.push("audience wajib berupa object.")
  else {
    if (typeof value.audience.description !== "string") errors.push("audience.description harus berupa teks.")
    if (!stringArray(value.audience.objectives)) errors.push("audience.objectives harus berupa array teks.")
    if (value.audience.level !== undefined && typeof value.audience.level !== "string") errors.push("audience.level harus berupa teks.")
    if (value.audience.curriculum !== undefined && typeof value.audience.curriculum !== "string") errors.push("audience.curriculum harus berupa teks.")
  }

  if (!Array.isArray(value.sources)) errors.push("sources harus berupa array.")
  else value.sources.forEach((source, index) => {
    if (!record(source) || !nonEmpty(source.id) || !nonEmpty(source.name) || !["file", "url", "text"].includes(String(source.kind))) {
      errors.push(`sources[${index}] tidak valid.`)
      return
    }
    if (source.kind === "url") {
      try {
        if (typeof source.uri !== "string" || new URL(source.uri).protocol !== "https:") errors.push(`sources[${index}].uri harus URL HTTPS.`)
      } catch { errors.push(`sources[${index}].uri harus URL HTTPS.`) }
    }
    if (source.kind === "text" && !nonEmpty(source.text)) errors.push(`sources[${index}].text wajib diisi untuk sumber teks.`)
  })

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
      if (!page.path.startsWith("/") || page.path.includes("..")) errors.push(`content.pages[${index}].path harus berupa path internal.`)
      if (pageIds.has(page.id)) errors.push(`content.pages[${index}].id duplikat.`)
      if (pagePaths.has(page.path)) errors.push(`content.pages[${index}].path duplikat.`)
      pageIds.add(page.id)
      pagePaths.add(page.path)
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

  if (!record(value.threejs) || typeof value.threejs.enabled !== "boolean" || !Array.isArray(value.threejs.scenes)) {
    errors.push("threejs tidak valid.")
  } else value.threejs.scenes.forEach((scene, index) => {
    if (!record(scene) || !nonEmpty(scene.id) || !nonEmpty(scene.title) || !nonEmpty(scene.sceneType) || !stringArray(scene.assetIds)) {
      errors.push(`threejs.scenes[${index}] tidak valid.`)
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
    if (shot.narration !== undefined && typeof shot.narration !== "string") errors.push("storyboard narration harus berupa teks.")
  })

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
      scenes: [{ id: "legacy-scene", title, sceneType: nonEmpty(scene.type) ? scene.type : "legacy", assetIds: [] }]
    },
    storyboard: { shots: [] },
    artifacts: [],
    revision: 1
  }
}
