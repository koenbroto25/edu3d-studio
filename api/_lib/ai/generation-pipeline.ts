/**
 * Generation Pipeline — chains multiple AI tasks into the end-to-end flow:
 * User Brief -> classify -> plan -> scene -> review -> ProjectManifest revision
 */
import { randomUUID } from "./ai-orchestrator.js"
import { AiOrchestrator, type AiRunResult } from "./ai-orchestrator.js"
import { createProjectManifest, type ProjectKind, type ProjectManifest } from "../../../src/domain/project-manifest.js"
import { normalizeGeneratedLearning, normalizeGeneratedPages } from "../../../src/domain/ai-project-output.js"

export type BriefInput = { title: string; brief: string; language: string; audience?: string; forceKind?: ProjectKind }
export type PipelineStage = "classify" | "plan" | "scene" | "review"
export type PipelinePrevious = Partial<Pick<PipelineResult, "classify" | "plan" | "scene" | "review">>
export type PipelineOptions = { projectId: string; idempotencyKey?: string; explicitPaidOptIn?: boolean; signal?: AbortSignal; regenerate?: PipelineStage[]; currentRevision?: number; previous?: PipelinePrevious; orchestrator?: AiOrchestrator }
export type PipelineResult = { traceId: string; ok: boolean; revision: number; classify?: unknown; plan?: unknown; scene?: unknown; review?: unknown; manifest?: Partial<ProjectManifest>; stages: Array<{ stage: PipelineStage; ok: boolean; traceId: string; model: string; cached: boolean; error?: { code: string; message: string } }>; cancelled: boolean }

const STAGE_ORDER: PipelineStage[] = ["classify", "plan", "scene", "review"]

export class GenerationPipeline {
  private orchestrator: AiOrchestrator
  constructor(orchestrator?: AiOrchestrator) { this.orchestrator = orchestrator ?? new AiOrchestrator() }

  async run(brief: BriefInput, options: PipelineOptions): Promise<PipelineResult> {
    const traceId = options.idempotencyKey ? `pipe-${deterministicHash(options.idempotencyKey)}` : randomUUID()
    const revision = (options.currentRevision ?? 0) + 1
    const result: PipelineResult = { ...options.previous, traceId, ok: true, revision, stages: [], cancelled: false }
    if (options.signal?.aborted) { result.ok = false; result.cancelled = true; return result }

    const regenerate = options.regenerate ?? STAGE_ORDER
    const baseInput = { title: brief.title, brief: brief.brief, language: brief.language, audience: brief.audience ?? "" }

    if (regenerate.includes("classify")) {
      if (options.signal?.aborted) return cancel(result)
      const sub = await this.runStage("brief.classify", "classify", baseInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { result.ok = false; return result }
      result.classify = (await this.orchestrator.getUsageLedger().idempotencyGet(`${traceId}:classify`))?.value
    }

    if (regenerate.includes("plan")) {
      if (options.signal?.aborted) return cancel(result)
      const kind = brief.forceKind ?? (typeof result.classify === "object" && result.classify && "kind" in (result.classify as Record<string, unknown>) ? String((result.classify as Record<string, unknown>).kind) : "website")
      const taskId = kind === "learning" ? "lesson.generate" : "html.structure.generate"
      const planInput = kind === "learning" ? { subject: brief.title, grade: "General", language: brief.language, sourceText: brief.brief } : baseInput
      const sub = await this.runStage(taskId, "plan", planInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { result.ok = false; return result }
      result.plan = (await this.orchestrator.getUsageLedger().idempotencyGet(`${traceId}:plan`))?.value
    }

    if (regenerate.includes("scene")) {
      if (options.signal?.aborted) return cancel(result)
      const sub = await this.runStage("scene.generate", "scene", baseInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { result.ok = false; return result }
      result.scene = (await this.orchestrator.getUsageLedger().idempotencyGet(`${traceId}:scene`))?.value
    }

    if (regenerate.includes("review")) {
      if (options.signal?.aborted) return cancel(result)
      const reviewInput = { content: JSON.stringify({ plan: result.plan ?? null, scene: result.scene ?? null }), context: `Project: ${brief.title}; language: ${brief.language}` }
      const sub = await this.runStage("content.review", "review", reviewInput, traceId, options)
      result.stages.push(sub)
      if (!sub.ok) { result.ok = false; return result }
      result.review = (await this.orchestrator.getUsageLedger().idempotencyGet(`${traceId}:review`))?.value
      const verdict = (result.review as Record<string, unknown> | undefined)?.verdict
      if (verdict === "fail") { result.ok = false; return result }
    }

    if (result.plan) result.manifest = buildManifestRevision(brief, result.plan, revision, result.classify)
    return result
  }

  private async runStage(taskId: string, stage: PipelineStage, input: Record<string, unknown>, traceId: string, options: PipelineOptions): Promise<{ stage: PipelineStage; ok: boolean; traceId: string; model: string; cached: boolean; error?: { code: string; message: string } }> {
    const subResult: AiRunResult = await this.orchestrator.runTask({ taskId, input, projectId: options.projectId, idempotencyKey: `${traceId}:${stage}`, explicitPaidOptIn: options.explicitPaidOptIn })
    return { stage, ok: subResult.ok, traceId: subResult.traceId, model: subResult.model, cached: subResult.cached, ...(subResult.error ? { error: subResult.error } : {}) }
  }
}

function cancel(result: PipelineResult): PipelineResult { result.ok = false; result.cancelled = true; return result }

function buildManifestRevision(brief: BriefInput, plan: unknown, revision: number, classification?: unknown): ProjectManifest {
  const classifiedKind = classification && typeof classification === "object" && "kind" in classification
    ? String((classification as Record<string, unknown>).kind) : ""
  const validKinds: ProjectKind[] = ["website", "landing-page", "portfolio", "catalog", "dashboard", "report", "learning", "interactive", "presentation", "custom"]
  const inferredKind = brief.forceKind ?? (validKinds.includes(classifiedKind as ProjectKind) ? classifiedKind as ProjectKind : "custom")
  const manifest = createProjectManifest({
    title: brief.title,
    brief: brief.brief,
    kind: inferredKind,
    language: brief.language,
    audience: brief.audience,
    outputs: inferredKind === "learning" ? ["html", "learning"] : ["html"]
  })
  manifest.revision = revision
  manifest.project.updatedAt = new Date().toISOString()
  if (inferredKind === "learning") manifest.learning = normalizeGeneratedLearning(plan)
  else manifest.content.pages = normalizeGeneratedPages(plan)
  return manifest
}

function deterministicHash(input: string): string {
  let h1 = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) { h1 ^= input.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) }
  return (h1 >>> 0).toString(16).padStart(8, "0")
}
