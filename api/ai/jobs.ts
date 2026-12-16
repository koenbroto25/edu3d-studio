declare const process: { env: Record<string, string | undefined> };
import { Pool } from "@neondatabase/serverless";
import { get } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import { header, jsonError, methodNotAllowed, queryParam, readBody } from "../_lib/http.js";
import { resolvePrincipal } from "../_lib/authorization.js";
import { projectManifestBelongsToPrincipal } from "../_lib/ai/project-ownership.js";
import { validateProjectManifest } from "../../src/domain/project-manifest.js";
import { AiGenerationJobRepository, IdempotencyConflictError, TenantScopedQueryable, assertAiQueueRuntimeRole } from "../_lib/ai/ai-generation-jobs.js";

declare global { var __edu3dAiJobsPool: Pool | undefined; }

const PROJECT_ID_PATTERN = /^[0-9a-f-]{36}$/i;

async function canAccessProject(projectId: string, principal: { id: string; workspaceId: string }): Promise<boolean> {
  try {
    const blob = await get(`edu3d/projects/${projectId}/current.json`, { access: "private", useCache: false });
    if (!blob || blob.statusCode !== 200) return false;
    const manifest: unknown = JSON.parse(await new Response(blob.stream).text());
    if (validateProjectManifest(manifest).length) return false;
    return projectManifestBelongsToPrincipal(
      manifest as { project?: { id?: unknown; workspaceId?: unknown } },
      projectId,
      principal
    );
  } catch {
    // Fail closed: a missing/invalid private manifest or unavailable Blob store cannot authorize a project.
    return false;
  }
}
async function getRepository(principal: { id: string; workspaceId: string }): Promise<AiGenerationJobRepository> {
  if (process.env.AI_QUEUE_API_ENABLED !== "true" || process.env.AI_QUEUE_RLS_ACCEPTED !== "true") throw new Error("AI_QUEUE_API_DISABLED");
  const connectionString = process.env.AI_DATABASE_URL || "";
  if (!connectionString) throw new Error("AI_DATABASE_UNAVAILABLE");
  const tenantContextSecret = process.env.AI_TENANT_CONTEXT_SECRET || "";
  if (!/^[0-9a-f]{64}$/i.test(tenantContextSecret)) throw new Error("AI_TENANT_CONTEXT_SECRET_REQUIRED");
  globalThis.__edu3dAiJobsPool ??= new Pool({ connectionString, max: 2 });
  await assertAiQueueRuntimeRole(globalThis.__edu3dAiJobsPool);
  return new AiGenerationJobRepository(new TenantScopedQueryable(globalThis.__edu3dAiJobsPool, principal, tenantContextSecret));
}
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  try {
    const repository = await getRepository({ id: principal.id, workspaceId: principal.workspaceId });
    if (req.method === "POST") {
      const body = readBody(req);
      if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");
      const brief = body.brief;
      if (!brief || typeof brief !== "object" || Array.isArray(brief)) return jsonError(res, 400, "Brief AI tidak valid.");
      const b = brief as Record<string, unknown>;
      if (typeof b.title !== "string" || !b.title.trim() || b.title.length > 160
        || typeof b.brief !== "string" || !b.brief.trim() || b.brief.length > 12000
        || typeof b.language !== "string" || b.language.length > 32) {
        return jsonError(res, 400, "Title, brief, atau language tidak valid.");
      }
      const idempotencyKey = header(req, "idempotency-key");
      if (!idempotencyKey) return jsonError(res, 400, "Header Idempotency-Key wajib diisi.");
      if (body.projectId !== undefined && body.projectId !== null
        && (typeof body.projectId !== "string" || !PROJECT_ID_PATTERN.test(body.projectId.trim()))) {
        return jsonError(res, 400, "Project ID tidak valid.");
      }
      const suppliedProjectId = typeof body.projectId === "string" ? body.projectId.trim() : "";
      if (suppliedProjectId && !await canAccessProject(suppliedProjectId, principal)) {
        return jsonError(res, 404, "Project tidak ditemukan.");
      }
      const projectId = suppliedProjectId || crypto.randomUUID();
      const request = {
        brief: {
          title: b.title.trim(), brief: b.brief.trim(), language: b.language,
          ...(typeof b.audience === "string" ? { audience: b.audience.slice(0, 160) } : {}),
          ...(typeof b.subject === "string" ? { subject: b.subject.slice(0, 160) } : {}),
          ...(typeof b.grade === "string" ? { grade: b.grade.slice(0, 80) } : {}),
          ...(typeof b.curriculum === "string" ? { curriculum: b.curriculum.slice(0, 160) } : {}),
          ...(typeof b.sourceText === "string" ? { sourceText: b.sourceText.slice(0, 12000) } : {})
        },
        projectId,
        ...(typeof body.requestedModel === "string" ? { requestedModel: body.requestedModel.slice(0, 100) } : {}),
        modelPolicy: { paidFallback: false }
      };
      const result = await repository.enqueue({ id: principal.id, workspaceId: principal.workspaceId }, idempotencyKey, request);
      return res.status(result.created ? 202 : 200).json({ jobId: result.job.id, status: result.job.status, created: result.created });
    }
    if (req.method === "GET") {
      const id = queryParam(req, "id");
      if (!/^[0-9a-f-]{36}$/i.test(id)) return jsonError(res, 400, "ID job tidak valid.");
      const job = await repository.get({ id: principal.id, workspaceId: principal.workspaceId }, id);
      if (!job) return jsonError(res, 404, "Job tidak ditemukan.");
      return res.status(200).json({ job: {
        id: job.id, status: job.status, stage: job.current_stage, progress: job.progress,
        attempts: job.attempts, errorCode: job.error_code, result: job.result,
        createdAt: job.created_at, updatedAt: job.updated_at, finishedAt: job.finished_at
      } });
    }
    if (req.method === "DELETE") {
      const id = queryParam(req, "id");
      if (!/^[0-9a-f-]{36}$/i.test(id)) return jsonError(res, 400, "ID job tidak valid.");
      const cancelled = await repository.cancel({ id: principal.id, workspaceId: principal.workspaceId }, id);
      return cancelled ? res.status(202).json({ jobId: id, cancellationRequested: true }) : jsonError(res, 404, "Job tidak ditemukan atau sudah terminal.");
    }
    return methodNotAllowed(res, "GET, POST, DELETE");
  } catch (error) {
    if (error instanceof IdempotencyConflictError) return jsonError(res, 409, "Idempotency-Key sudah digunakan untuk request berbeda.");
    const message = error instanceof Error ? error.message : "";
    if (message === "AI_QUEUE_API_DISABLED") return jsonError(res, 503, "AI durable queue belum diaktifkan untuk runtime ini.");
    if (message === "AI_QUEUE_RUNTIME_ROLE_MUST_NOT_BYPASS_RLS") return jsonError(res, 503, "AI queue membutuhkan database runtime role non-BYPASSRLS.");
    if (message === "AI_DATABASE_UNAVAILABLE") return jsonError(res, 503, "AI job database belum dikonfigurasi.");
    if (message === "AI_TENANT_CONTEXT_SECRET_REQUIRED") return jsonError(res, 503, "AI tenant context secret belum dikonfigurasi secara aman.");
    if (message === "INVALID_IDEMPOTENCY_KEY") return jsonError(res, 400, "Idempotency-Key tidak valid.");
    if (message === "AI_REQUEST_TOO_LARGE") return jsonError(res, 413, "Request AI terlalu besar.");
    return jsonError(res, 502, "AI job service gagal memproses permintaan.");
  }
}
