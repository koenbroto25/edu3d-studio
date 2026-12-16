import type { ApiRequest, ApiResponse } from "../../../api/_lib/http.js"
import { jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http.js"
import { resolvePrincipal } from "../../../api/_lib/authorization.js"
import { GenerationPipeline, type PipelinePrevious, type PipelineStage } from "../../../api/_lib/ai/generation-pipeline.js"
import type { ProjectKind } from "../../domain/project-manifest.js"

const PROJECT_KINDS: ProjectKind[] = ["website", "landing-page", "portfolio", "catalog", "dashboard", "report", "learning", "interactive", "presentation", "custom"]
const PIPELINE_STAGES: PipelineStage[] = ["classify", "plan", "scene", "review"]
const ALLOWED_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"] as const
const MAX_BODY_BYTES = 256 * 1024

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST")
  const principal = await resolvePrincipal(req)
  if (!principal) return jsonError(res, 401, "Unauthorized.")
  const body = readBody(req)
  if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.")

  let bodyBytes = 0
  try { bodyBytes = new TextEncoder().encode(JSON.stringify(body)).byteLength }
  catch { return jsonError(res, 400, "Request body harus berupa JSON yang valid.") }
  if (bodyBytes > MAX_BODY_BYTES) return jsonError(res, 413, "Request pipeline maksimal 256 KiB.")

  const title = typeof body.title === "string" ? body.title.trim() : ""
  const brief = typeof body.brief === "string" ? body.brief.trim() : ""
  const language = typeof body.language === "string" && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(body.language) ? body.language : "id"
  const audience = typeof body.audience === "string" ? body.audience.trim().slice(0, 1000) : ""
  const subject = typeof body.subject === "string" ? body.subject.trim() : ""
  const grade = typeof body.grade === "string" ? body.grade.trim() : ""
  const curriculum = typeof body.curriculum === "string" ? body.curriculum.trim() : ""
  const sourceText = typeof body.sourceText === "string" ? body.sourceText.trim() : ""
  const forceKind = body.kind === undefined ? undefined : typeof body.kind === "string" && PROJECT_KINDS.includes(body.kind as ProjectKind) ? body.kind as ProjectKind : null
  const model = typeof body.model === "string" ? body.model : "gemini-2.5-flash"
  const idempotencyKey = typeof body.idempotencyKey === "string" && /^[a-zA-Z0-9:_-]{8,128}$/.test(body.idempotencyKey)
    ? body.idempotencyKey : body.idempotencyKey === undefined ? crypto.randomUUID() : ""
  if (!title || title.length > 120) return jsonError(res, 400, "Judul wajib diisi dan maksimal 120 karakter.")
  if (!brief || brief.length > 8000) return jsonError(res, 400, "Brief wajib diisi dan maksimal 8.000 karakter.")
  if (forceKind === null) return jsonError(res, 400, "Jenis proyek tidak didukung.")
  if (subject.length > 120 || grade.length > 120 || curriculum.length > 120 || sourceText.length > 30_000) return jsonError(res, 400, "Subject/grade/kurikulum maksimal 120 karakter; source text maksimal 30.000 karakter.")
  if (forceKind === "learning" && (!subject || !grade)) return jsonError(res, 400, "Subject dan grade wajib diisi untuk proyek pembelajaran.")
  const baseInputBytes = new TextEncoder().encode(JSON.stringify({ title, brief, language, audience })).byteLength
  if (baseInputBytes > 12_000) return jsonError(res, 413, "Brief terlalu besar untuk tahap klasifikasi. Ringkas judul, brief, atau audience.")
  const learningSourceText = [brief, sourceText, curriculum ? `Kurikulum: ${curriculum}` : ""].filter(Boolean).join("\n\n")
  if (forceKind === "learning" && learningSourceText.length > 12_000) return jsonError(res, 413, "Brief dan materi sumber pembelajaran maksimal 12.000 karakter untuk satu generasi.")

  if (!(ALLOWED_MODELS as readonly string[]).includes(model)) return jsonError(res, 400, "Model harus salah satu model gratis yang telah diverifikasi.")
  if (!idempotencyKey) return jsonError(res, 400, "Idempotency key harus 8-128 karakter alfanumerik, titik dua, garis bawah, atau tanda hubung.")

  let regenerate: PipelineStage[] | undefined
  if (body.regenerate !== undefined) {
    if (!Array.isArray(body.regenerate) || body.regenerate.length < 1 || body.regenerate.length > PIPELINE_STAGES.length
      || body.regenerate.some(stage => typeof stage !== "string" || !PIPELINE_STAGES.includes(stage as PipelineStage))) {
      return jsonError(res, 400, "Daftar tahap regenerasi tidak valid.")
    }
    regenerate = [...new Set(body.regenerate as PipelineStage[])]
  }
  const currentRevision = body.currentRevision === undefined ? undefined
    : Number.isInteger(body.currentRevision) && Number(body.currentRevision) >= 0 ? Number(body.currentRevision) : null
  if (currentRevision === null) return jsonError(res, 400, "currentRevision harus bilangan bulat non-negatif.")
  const previous = body.previous === undefined ? undefined
    : body.previous && typeof body.previous === "object" && !Array.isArray(body.previous) ? body.previous as PipelinePrevious : null
  if (previous === null) return jsonError(res, 400, "previous harus berupa object.")

  try {
    const pipeline = await new GenerationPipeline().run(
      { title, brief, language, audience, ...(subject ? { subject } : {}), ...(grade ? { grade } : {}), ...(curriculum ? { curriculum } : {}), ...(sourceText ? { sourceText } : {}), ...(forceKind ? { forceKind } : {}) },
      {
        projectId: principal.workspaceId,
        idempotencyKey,
        requestedModel: model,
        explicitPaidOptIn: false,
        ...(regenerate ? { regenerate } : {}),
        ...(currentRevision !== undefined ? { currentRevision } : {}),
        ...(previous ? { previous } : {})
      }
    )
    res.setHeader("Cache-Control", "no-store")
    return res.status(200).json({ pipeline })
  } catch (error) {
    return jsonError(res, 502, error instanceof Error ? error.message : "Pipeline AI gagal dijalankan.")
  }
}
