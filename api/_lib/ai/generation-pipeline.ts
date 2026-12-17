/**
 * Generation Pipeline — chains multiple AI tasks into the end-to-end flow:
 * User Brief -> classify -> plan -> scene -> review -> ProjectManifest revision
 */
import { randomUUID } from "./ai-orchestrator.js"
import { AiOrchestrator, type AiRunResult } from "./ai-orchestrator.js"
import { createProjectManifest, validateProjectManifest, type ProjectKind, type ProjectManifest, type ProjectScene, type ProjectSceneNode } from "../../../src/domain/project-manifest.js"
import { normalizeGeneratedLearning, normalizeGeneratedPages } from "../../../src/domain/ai-project-output.js"

export type BriefInput = { title: string; brief: string; language: string; audience?: string; subject?: string; grade?: string; curriculum?: string; sourceText?: string; forceKind?: ProjectKind }
export type PipelineStage = "classify" | "plan" | "scene" | "review"
export type PipelinePrevious = Partial<Pick<PipelineResult, "classify" | "plan" | "scene" | "review">>
export type PipelineStageCheckpoint = { stage: PipelineStage; taskId: string; input: Record<string, unknown>; value: unknown; model: string; traceId: string; cached: boolean }
export type PipelineOptions = { projectId: string; idempotencyKey?: string; requestedModel?: string; explicitPaidOptIn?: boolean; signal?: AbortSignal; regenerate?: PipelineStage[]; currentRevision?: number; previous?: PipelinePrevious; orchestrator?: AiOrchestrator; onStageComplete?: (checkpoint: PipelineStageCheckpoint) => Promise<void> | void }
export type PipelineResult = { traceId: string; ok: boolean; revision: number; classify?: unknown; plan?: unknown; scene?: unknown; review?: unknown; manifest?: ProjectManifest; manifestError?: { code: string; message: string }; stages: Array<{ stage: PipelineStage; ok: boolean; traceId: string; model: string; cached: boolean; error?: { code: string; message: string } }>; cancelled: boolean }

const STAGE_ORDER: PipelineStage[] = ["classify", "plan", "scene", "review"]

export class GenerationPipeline {
  private orchestrator: AiOrchestrator
  constructor(orchestrator?: AiOrchestrator) { this.orchestrator = orchestrator ?? new AiOrchestrator() }

  async run(brief: BriefInput, options: PipelineOptions): Promise<PipelineResult> {
    const traceId = options.idempotencyKey ? `pipe-${await deterministicHash(options.idempotencyKey)}` : randomUUID()
    const revision = (options.currentRevision ?? 0) + 1
    const result: PipelineResult = { ...options.previous, traceId, ok: true, revision, stages: [], cancelled: false }
    if (options.signal?.aborted) { result.ok = false; result.cancelled = true; return result }

    const regenerate = new Set(options.regenerate ?? STAGE_ORDER)
    // Invalidate downstream work when an upstream artifact changes.
    if (regenerate.has("classify")) { regenerate.add("plan"); regenerate.add("scene"); regenerate.add("review") }
    else if (regenerate.has("plan") || regenerate.has("scene")) regenerate.add("review")
    const baseInput = { title: brief.title, brief: brief.brief, language: brief.language, audience: brief.audience ?? "" }

    if (regenerate.has("classify")) {
      if (options.signal?.aborted) return cancel(result)
      const sub = await this.runStage("brief.classify", "classify", baseInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { if (options.signal?.aborted || sub.error?.code === "cancelled") return cancel(result); result.ok = false; return result }
      await options.onStageComplete?.({ stage: "classify", taskId: "brief.classify", input: baseInput, value: sub.value, model: sub.model, traceId: sub.traceId, cached: sub.cached })
      result.classify = sub.value
    }

    if (regenerate.has("plan")) {
      if (options.signal?.aborted) return cancel(result)
      const kind = brief.forceKind ?? (typeof result.classify === "object" && result.classify && "kind" in (result.classify as Record<string, unknown>) ? String((result.classify as Record<string, unknown>).kind) : "website")
      const taskId = kind === "learning" ? "lesson.generate" : "html.structure.generate"
      const planInput = kind === "learning" ? { subject: brief.subject ?? brief.title, grade: brief.grade ?? "General", language: brief.language, sourceText: [brief.brief, brief.sourceText, brief.curriculum ? `Kurikulum: ${brief.curriculum}` : ""].filter(Boolean).join("\n\n") } : baseInput
      const sub = await this.runStage(taskId, "plan", planInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { if (options.signal?.aborted || sub.error?.code === "cancelled") return cancel(result); result.ok = false; return result }
      await options.onStageComplete?.({ stage: "plan", taskId, input: planInput, value: sub.value, model: sub.model, traceId: sub.traceId, cached: sub.cached })
      result.plan = sub.value
    }

    if (regenerate.has("scene")) {
      if (options.signal?.aborted) return cancel(result)
      const sub = await this.runStage("scene.generate", "scene", baseInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { if (options.signal?.aborted || sub.error?.code === "cancelled") return cancel(result); result.ok = false; return result }
      await options.onStageComplete?.({ stage: "scene", taskId: "scene.generate", input: baseInput, value: sub.value, model: sub.model, traceId: sub.traceId, cached: sub.cached })
      result.scene = sub.value
    }

    if (regenerate.has("review")) {
      if (options.signal?.aborted) return cancel(result)
      const reviewInput = { content: JSON.stringify({ plan: result.plan ?? null, scene: result.scene ?? null }), context: `Project: ${brief.title}; language: ${brief.language}` }
      const sub = await this.runStage("content.review", "review", reviewInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { if (options.signal?.aborted || sub.error?.code === "cancelled") return cancel(result); result.ok = false; return result }
      await options.onStageComplete?.({ stage: "review", taskId: "content.review", input: reviewInput, value: sub.value, model: sub.model, traceId: sub.traceId, cached: sub.cached })
      result.review = sub.value
      const verdict = (result.review as Record<string, unknown> | undefined)?.verdict
      if (verdict === "fail") { result.ok = false; return result }
    }

    // A persisted review verdict remains authoritative after worker restart.
    // Do not let an empty regenerate list turn a previously rejected result into success.
    if (result.review && typeof result.review === "object"
      && (result.review as Record<string, unknown>).verdict === "fail") {
      result.ok = false
      return result
    }

    if (result.plan) {
      try { result.manifest = buildManifestRevision(brief, result.plan, revision, result.classify, result.scene, options.projectId) }
      catch (error) { result.ok = false; result.manifestError = { code: "manifest-validation", message: error instanceof Error ? error.message : "Generated manifest is invalid." }; return result }
    }
    return result
  }

  private async runStage(taskId: string, stage: PipelineStage, input: Record<string, unknown>, traceId: string, options: PipelineOptions): Promise<{ stage: PipelineStage; ok: boolean; traceId: string; model: string; cached: boolean; value?: unknown; error?: { code: string; message: string } }> {
    const subResult: AiRunResult = await this.orchestrator.runTask({ taskId, input, projectId: options.projectId, idempotencyKey: `${traceId}:${stage}`, requestedModel: options.requestedModel, explicitPaidOptIn: options.explicitPaidOptIn, signal: options.signal })
    return { stage, ok: subResult.ok, traceId: subResult.traceId, model: subResult.model, cached: subResult.cached, ...(subResult.ok ? { value: subResult.value } : {}), ...(subResult.error ? { error: subResult.error } : {}) }
  }
}

function cancel(result: PipelineResult): PipelineResult { result.ok = false; result.cancelled = true; return result }

function buildManifestRevision(brief: BriefInput, plan: unknown, revision: number, classification: unknown, generatedScene: unknown, projectId: string): ProjectManifest {
  const classifiedKind = classification && typeof classification === "object" && "kind" in classification
    ? String((classification as Record<string, unknown>).kind) : ""
  const validKinds: ProjectKind[] = ["website", "landing-page", "portfolio", "catalog", "dashboard", "report", "learning", "interactive", "presentation", "custom"]
  const inferredKind = brief.forceKind ?? (validKinds.includes(classifiedKind as ProjectKind) ? classifiedKind as ProjectKind : "custom")
  const scene = generatedScene === undefined ? null : normalizeGeneratedScene(generatedScene)
  const outputs: ProjectManifest["outputs"] = inferredKind === "learning" ? ["html", "learning", "video"] : ["html"]
  if (scene) outputs.push("threejs")
  const manifest = createProjectManifest({
    title: brief.title,
    brief: brief.brief,
    kind: inferredKind,
    language: brief.language,
    audience: brief.audience,
    outputs
  })
  // The manifest identity must remain the same as the durable queue/project identity.
  manifest.project.id = projectId
  manifest.revision = revision
  manifest.project.updatedAt = new Date().toISOString()
  if (inferredKind === "learning") {
    manifest.learning = normalizeGeneratedLearning(plan)
    manifest.storyboard.shots = buildLearningStoryboard(manifest.learning)
  }
  else manifest.content.pages = normalizeGeneratedPages(plan)
  if (scene) { manifest.threejs.enabled = true; manifest.threejs.scenes = [scene] }
  const errors = validateProjectManifest(manifest)
  if (errors.length) throw new Error("Generated Project Manifest failed validation: " + errors.join(" "))
  return manifest
}

function buildLearningStoryboard(learning: ProjectManifest["learning"]): ProjectManifest["storyboard"]["shots"] {
  if (!learning) return []
  return learning.lessons.slice(0, 20).map((lesson, index) => {
    const activitySummary = lesson.activities.slice(0, 2)
      .map(activity => activity.title + ": " + activity.content)
      .join("\\n\\n")
    const narration = (lesson.content + (activitySummary ? "\\n\\n" + activitySummary : "")).slice(0, 500)
    const words = narration.trim().split(/\\s+/).filter(Boolean).length
    const durationMs = Math.max(12000, Math.min(45000, Math.ceil(words / 2.2 * 1000)))
    return {
      id: "lesson-shot-" + String(index + 1).padStart(2, "0"),
      title: lesson.title.slice(0, 160),
      narration,
      durationMs
    }
  })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function safeVector(value: unknown, fallback: [number, number, number]): [number, number, number] {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(item => typeof item === "number" && Number.isFinite(item) && Math.abs(item) <= 100_000)) return fallback
  return [value[0], value[1], value[2]]
}

function safeHexColor(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value
  if (/^#[0-9a-fA-F]{3}$/.test(value)) return "#" + value.slice(1).split("").map(character => character + character).join("")
  return undefined
}

function normalizeGeneratedScene(value: unknown): ProjectScene {
  if (!isRecord(value) || typeof value.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(value.id)
    || typeof value.title !== "string" || !value.title.trim() || value.title.length > 160
    || !isRecord(value.camera) || !Array.isArray(value.nodes) || value.nodes.length < 1 || value.nodes.length > 60) {
    throw new Error("AI scene output is missing required fields or exceeds the node limit.")
  }
  const background = safeHexColor(value.background) ?? "#101827"
  const fov = typeof value.camera.fov === "number" && Number.isFinite(value.camera.fov) && value.camera.fov >= 10 && value.camera.fov <= 120
    ? value.camera.fov : 60
  const allowedTypes = new Set<ProjectSceneNode["type"]>(["group", "sphere", "box", "torus", "plane", "ambient-light", "point-light", "directional-light"])
  const nodes: ProjectSceneNode[] = value.nodes.map((raw, index) => {
    if (!isRecord(raw) || typeof raw.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(raw.id)
      || typeof raw.type !== "string" || !allowedTypes.has(raw.type as ProjectSceneNode["type"])) {
      throw new Error(`AI scene node ${index + 1} has an unsupported ID or type.`)
    }
    const type = raw.type as ProjectSceneNode["type"]
    const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim().slice(0, 120) : `${type}-${index + 1}`
    const node: ProjectSceneNode = {
      id: raw.id, name, type,
      position: safeVector(raw.position, [0, 0, 0]),
      rotation: safeVector(raw.rotation, [0, 0, 0]),
      scale: safeVector(raw.scale, [1, 1, 1])
    }
    if (typeof raw.parentId === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(raw.parentId)) node.parentId = raw.parentId
    const color = safeHexColor(raw.color); if (color) node.color = color
    const emissive = safeHexColor(raw.emissive); if (emissive) node.emissive = emissive
    const ranges: Record<string, [number, number]> = { emissiveIntensity: [0, 100], roughness: [0, 1], metalness: [0, 1], intensity: [0, 100_000], radius: [0.0001, 100_000], width: [0.0001, 100_000], height: [0.0001, 100_000], depth: [0.0001, 100_000], majorRadius: [0.0001, 100_000], minorRadius: [0.0001, 100_000] }
    for (const [field, range] of Object.entries(ranges)) {
      const candidate = raw[field]
      if (typeof candidate === "number" && Number.isFinite(candidate) && candidate >= range[0] && candidate <= range[1]) Object.assign(node, { [field]: candidate })
    }
    if (raw.rotationSpeed !== undefined) node.rotationSpeed = safeVector(raw.rotationSpeed, [0, 0, 0])
    return node
  })
  return {
    id: value.id, title: value.title.trim(), sceneType: "ai-generated", assetIds: [],
    background, camera: { position: safeVector(value.camera.position, [0, 0, 8]), fov }, nodes
  }
}

async function deterministicHash(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input))
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("")
}
