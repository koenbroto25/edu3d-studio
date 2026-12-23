import { get, list, put } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { belongsToWorkspace, hasCapability, resolvePrincipal, stampOwnership } from "./_lib/authorization.js";
import { createWorkflow, claimNextTask, completeTask, failTask, cancelWorkflow, resumeWorkflow, saveTaskCheckpoint, type WorkflowState, type TaskDefinition } from "./_lib/job-orchestrator.js";
import { readJsonSnapshot, writeJsonSnapshot } from "./_lib/job-blob-cas.js";

const PREFIX = "edu3d/jobs/";
const STAGES = ["draft","storyboard","scene","audio","html","video","quality-check","youtube","released"] as const;
type Stage = typeof STAGES[number];
type Job = {
  id: string;
  title: string;
  stage: Stage;
  progress: number;
  notes: string[];
  createdAt: string;
  updatedAt: string;
  revision: number;
  metadata: Record<string, unknown>;
  ownerId?: string;
  workspaceId?: string;
  workflow?: WorkflowState;
};

async function readJobSnapshot(id: string): Promise<{ job: Job; etag: string } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const snapshot = await readJsonSnapshot<Job>(
    () => get(PREFIX + id + ".json", { access: "private", useCache: false }),
    id
  );
  return snapshot ? { job: snapshot.value, etag: snapshot.etag } : null;
}

async function readJob(id: string): Promise<Job | null> {
  return (await readJobSnapshot(id))?.job ?? null;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  if (req.method === "GET" && !hasCapability(principal, "job:read")) return jsonError(res, 403, "Akses membaca job tidak diizinkan untuk role ini.");
  if (["POST", "PATCH"].includes(req.method ?? "") && !hasCapability(principal, "job:write")) return jsonError(res, 403, "Akses mengubah job tidak diizinkan untuk role ini.");
  if (req.method === "POST") {
    const body = readBody(req);
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    if (!title) return jsonError(res, 400, "Judul job wajib diisi.");
    if (title.length > 160) return jsonError(res, 400, "Judul job maksimal 160 karakter.");
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    let workflow: WorkflowState | undefined;
    if (body?.tasks !== undefined) {
      if (!Array.isArray(body.tasks)) return jsonError(res, 400, "tasks harus berupa array.");
      try {
        workflow = createWorkflow(body.tasks as TaskDefinition[], 1, now);
      } catch (error) {
        return jsonError(res, 400, error instanceof Error ? error.message : "Definisi workflow tidak valid.");
      }
    }
    const job: Job = stampOwnership({
      id, title, stage: "draft", progress: 0, notes: ["Job dibuat."],
      createdAt: now, updatedAt: now, revision: 1,
      metadata: body && typeof body.metadata === "object" && body.metadata !== null && !Array.isArray(body.metadata)
        ? body.metadata as Record<string, unknown> : {},
      ...(workflow ? { workflow } : {})
    }, principal);
    try {
      await put(PREFIX + id + ".json", JSON.stringify(job), {
        access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60
      });
      res.setHeader("Cache-Control", "no-store");
      return res.status(201).json({ job });
    } catch {
      return jsonError(res, 502, "Job gagal disimpan ke private storage.");
    }
  }

  if (req.method === "GET") {
    const id = queryParam(req, "id");
    if (id) {
      try {
        const job = await readJob(id);
        if (!job || !belongsToWorkspace(job, principal)) return jsonError(res, 404, "Job tidak ditemukan.");
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ job });
      } catch {
        return jsonError(res, 502, "Job gagal dibaca dari private storage.");
      }
    }
    const cursor = queryParam(req, "cursor");
    if (cursor.length > 2048) return jsonError(res, 400, "Cursor pagination tidak valid.");
    try {
      const page = await list({ prefix: PREFIX, limit: 100, ...(cursor ? { cursor } : {}) });
      const paths = page.blobs.map((blob) => blob.pathname)
        .filter((path) => path.endsWith(".json"))
        .map((path) => path.slice(PREFIX.length, -5))
        .filter((value) => /^[0-9a-f-]{36}$/i.test(value));
      const jobs = (await Promise.all(paths.map(readJob)))
        .filter((job): job is Job => job !== null && belongsToWorkspace(job, principal))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ jobs, cursor: page.cursor ?? null, hasMore: Boolean(page.hasMore) });
    } catch {
      return jsonError(res, 502, "Daftar job gagal dibaca dari private storage.");
    }
  }

  if (req.method === "PATCH") {
    const body = readBody(req);
    if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");
    const id = typeof body.id === "string" ? body.id : "";
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return jsonError(res, 400, "ID job tidak valid.");
    try {
      const snapshot = await readJobSnapshot(id);
      const current = snapshot?.job;
      if (!snapshot || !current || !belongsToWorkspace(current, principal)) return jsonError(res, 404, "Job tidak ditemukan.");

      if (typeof body.action === "string") {
        if (!current.workflow) return jsonError(res, 409, "Job ini belum memiliki workflow.");
        if (!Number.isInteger(body.expectedRevision) || body.expectedRevision !== current.revision) {
          return jsonError(res, 409, "Revision job tidak cocok. Baca ulang sebelum melanjutkan.");
        }
        let workflow = current.workflow;
        let claimedTask: unknown = null;
        try {
          switch (body.action) {
            case "claim": {
              const result = claimNextTask(workflow);
              workflow = result.workflow;
              claimedTask = result.task;
              break;
            }
            case "checkpoint":
              if (typeof body.taskId !== "string") return jsonError(res, 400, "taskId wajib diisi.");
              workflow = saveTaskCheckpoint(workflow, body.taskId, body.checkpoint);
              break;
            case "complete":
              if (typeof body.taskId !== "string") return jsonError(res, 400, "taskId wajib diisi.");
              workflow = completeTask(workflow, body.taskId, body.output);
              break;
            case "fail":
              if (typeof body.taskId !== "string" || typeof body.error !== "string") return jsonError(res, 400, "taskId dan error wajib diisi.");
              workflow = failTask(workflow, body.taskId, body.error, body.retryable !== false);
              break;
            case "cancel":
              workflow = cancelWorkflow(workflow);
              break;
            case "resume":
              workflow = resumeWorkflow(workflow);
              break;
            default:
              return jsonError(res, 400, "Action workflow tidak dikenal.");
          }
        } catch (error) {
          return jsonError(res, 409, error instanceof Error ? error.message : "Transisi workflow tidak valid.");
        }
        const completed = workflow.tasks.filter((task) => task.status === "completed").length;
        const next: Job = {
          ...current,
          workflow,
          progress: Math.round(completed / workflow.tasks.length * 100),
          updatedAt: new Date().toISOString(),
          revision: current.revision + 1,
          notes: [...current.notes, "Workflow action: " + body.action].slice(-50)
        };
        await writeJsonSnapshot((body, etag) => put(PREFIX + id + ".json", body, {
          access: "private", addRandomSuffix: false, allowOverwrite: true,
          ifMatch: etag, contentType: "application/json", cacheControlMaxAge: 60
        }), next, snapshot.etag);
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ job: next, claimedTask });
      }

      const nextStage = typeof body.stage === "string" ? body.stage : current.stage;
      if (!STAGES.includes(nextStage as Stage)) return jsonError(res, 400, "Tahap job tidak valid.");
      const nextProgress = typeof body.progress === "number" && Number.isFinite(body.progress)
        ? Math.max(0, Math.min(100, Math.round(body.progress))) : current.progress;
      const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : "";
      const next: Job = {
        ...current,
        stage: nextStage as Stage,
        progress: nextProgress,
        notes: note ? [...current.notes, note].slice(-50) : current.notes,
        updatedAt: new Date().toISOString(),
        revision: current.revision + 1
      };
      await writeJsonSnapshot((body, etag) => put(PREFIX + id + ".json", body, {
        access: "private", addRandomSuffix: false, allowOverwrite: true,
        ifMatch: etag, contentType: "application/json", cacheControlMaxAge: 60
      }), next, snapshot.etag);
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ job: next });
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      return jsonError(res, name.includes("Precondition") ? 409 : 502,
        name.includes("Precondition") ? "Job berubah secara bersamaan. Baca ulang sebelum memperbarui." : "Job gagal diperbarui.");
    }
  }
  return methodNotAllowed(res, "GET, POST, PATCH");
}
