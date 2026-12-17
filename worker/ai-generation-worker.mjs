import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { get, head, put } from "@vercel/blob";
import { setTimeout as sleep } from "node:timers/promises";
import { Pool as NeonPool } from "@neondatabase/serverless";
let Pool = NeonPool;
if (process.env.NODE_ENV === "test" && process.env.AI_WORKER_TEST_DRIVER === "pg") {
  const { Pool: PostgresPool } = await import("pg");
  Pool = PostgresPool;
}
import { AiGenerationJobRepository, LeaseLostError, assertAiQueueRuntimeRole } from "../api/_lib/ai/ai-generation-jobs.ts";
import { GenerationPipeline } from "../api/_lib/ai/generation-pipeline.ts";
import { getTask } from "../api/_lib/ai/task-registry.ts";
import { isRetryableAiFailure } from "./ai-generation-retry-policy.mjs";
import { publishAiProjectManifest } from "./ai-project-persistence.mjs";

const connectionString = process.env.AI_WORKER_DATABASE_URL || "";
if (process.env.AI_WORKER_ENABLED !== "true" || process.env.AI_QUEUE_RLS_ACCEPTED !== "true") throw new Error("AI_WORKER_ENABLED=true and AI_QUEUE_RLS_ACCEPTED=true are required to start the durable AI worker.");
if (!connectionString) throw new Error("Dedicated AI_WORKER_DATABASE_URL is required; API credentials and DATABASE_URL fallback are prohibited.");
const pool = new Pool({ connectionString, max: 2 });
await assertAiQueueRuntimeRole(pool);
const repository = new AiGenerationJobRepository(pool);
function createTestFileBlobStorage(root) {
  function resolve(path) {
    if (typeof path !== "string" || !path.startsWith("edu3d/")
      || path.split("/").some(part => !part || part === "." || part === "..")) {
      throw new Error("TEST_BLOB_PATH_INVALID");
    }
    return join(root, ...path.split("/"));
  }
  async function bytes(path) {
    try { return await readFile(resolve(path)); }
    catch (error) { if (error?.code === "ENOENT") return null; throw error; }
  }
  return {
    async get(path) {
      const value = await bytes(path);
      return value ? { statusCode: 200, stream: new Response(value).body } : null;
    },
    async head(path) {
      const value = await bytes(path);
      return value ? { etag: createHash("sha256").update(value).digest("hex") } : null;
    },
    async put(path, body, options) {
      const filename = resolve(path);
      const current = await bytes(path);
      const etag = current ? createHash("sha256").update(current).digest("hex") : null;
      if (options.ifMatch && etag !== options.ifMatch) {
        const error = new Error("precondition failed"); error.name = "PreconditionFailed"; throw error;
      }
      if (!options.allowOverwrite && current) {
        const error = new Error("precondition failed"); error.name = "PreconditionFailed"; throw error;
      }
      await mkdir(dirname(filename), { recursive: true, mode: 0o700 });
      await writeFile(filename, String(body), { mode: 0o600 });
      return { pathname: path };
    }
  };
}
const projectStorage = process.env.NODE_ENV === "test" && process.env.AI_WORKER_TEST_BLOB_DIR
  ? createTestFileBlobStorage(process.env.AI_WORKER_TEST_BLOB_DIR)
  : { get, head, put };

const workerId = process.env.AI_WORKER_ID || "ai-" + randomUUID();
const pollMs = Math.max(500, Number(process.env.AI_WORKER_POLL_MS || 2000));
const leaseSeconds = Math.max(30, Math.min(300, Number(process.env.AI_WORKER_LEASE_SECONDS || 90)));
const requestedHeartbeatMs = Math.max(1000, Number(process.env.AI_WORKER_HEARTBEAT_MS || 20000));
const heartbeatMs = Math.max(5000, Math.min(requestedHeartbeatMs, Math.floor(leaseSeconds * 1000 / 3)));
let stopping = false;
const shutdownController = new AbortController();
function requestShutdown(signal) {
  if (stopping) return;
  stopping = true;
  shutdownController.abort(new Error("WORKER_SHUTTING_DOWN:" + signal));
}
process.on("SIGTERM", () => requestShutdown("SIGTERM"));
process.on("SIGINT", () => requestShutdown("SIGINT"));

async function createGenerationPipeline() {
  if (process.env.NODE_ENV === "test" && process.env.AI_WORKER_TEST_PROVIDER === "deterministic") {
    const { createDeterministicTestOrchestrator } = await import("./ai-generation-worker.test-provider.mjs");
    return new GenerationPipeline(createDeterministicTestOrchestrator());
  }
  return new GenerationPipeline();
}

async function runJob(claim) {
  const { job, leaseToken } = claim;
  const brief = job.request.brief;
  const previous = await repository.checkpoints(job.id, job.workspace_id);
  const regenerate = ["classify", "plan", "scene", "review"].filter(stage => previous[stage] === undefined);
  console.info(JSON.stringify({
    event: "ai_worker_job_resumed",
    jobId: job.id,
    workerId,
    resumedStages: Object.keys(previous),
    remainingStages: regenerate
  }));
  const controller = new AbortController();
  const abortOnShutdown = () => controller.abort(new Error("WORKER_SHUTTING_DOWN"));
  if (shutdownController.signal.aborted) abortOnShutdown();
  else shutdownController.signal.addEventListener("abort", abortOnShutdown, { once: true });
  let leaseLost = false;
  const heartbeat = setInterval(async () => {
    try {
      await repository.heartbeat(job.id, workerId, leaseToken);
      if (await repository.cancellationRequested(job.id, workerId, leaseToken)) controller.abort();
    } catch { leaseLost = true; controller.abort(); }
  }, heartbeatMs);
  heartbeat.unref?.();
  try {
    // Deterministic process-lifecycle seam for disposable CI only; never enabled in production.
    const testPauseMs = process.env.NODE_ENV === "test"
      ? Math.max(0, Math.min(60000, Number(process.env.AI_WORKER_TEST_PAUSE_AFTER_CLAIM_MS || 0)))
      : 0;
    if (testPauseMs > 0) await sleep(testPauseMs, undefined, { signal: controller.signal });
    if (shutdownController.signal.aborted) return;
    if (await repository.cancellationRequested(job.id, workerId, leaseToken)) controller.abort();
    const pipeline = await createGenerationPipeline();
    const result = await pipeline.run(brief, {
      projectId: job.project_id || job.id,
      idempotencyKey: job.id,
      requestedModel: job.request.requestedModel || undefined,
      regenerate,
      previous,
      signal: controller.signal,
      onStageComplete: async checkpoint => {
        if (leaseLost) throw new LeaseLostError();
        if (await repository.cancellationRequested(job.id, workerId, leaseToken)) throw new Error("CANCELLED_BY_OWNER");
        const task = getTask(checkpoint.taskId);
        if (!task) throw new Error("AI_CHECKPOINT_TASK_UNKNOWN");
        await repository.saveCheckpoint({
          jobId: job.id, workspaceId: job.workspace_id, workerId, leaseToken,
          stage: checkpoint.stage, input: checkpoint.input, output: checkpoint.value,
          modelId: checkpoint.model, promptId: task.promptId, promptVersion: task.promptVersion
        });
        await repository.updateProgress(job.id, workerId, leaseToken, checkpoint.stage,
          (["classify", "plan", "scene", "review"].indexOf(checkpoint.stage) + 1) * 22);
      }
    });
    if (shutdownController.signal.aborted) {
      console.info(JSON.stringify({ event: "ai_worker_job_interrupted_for_shutdown", jobId: job.id, workerId }));
      return;
    }
    if (leaseLost) throw new LeaseLostError();
    if (result.cancelled || await repository.cancellationRequested(job.id, workerId, leaseToken)) {
      await pool.query(
        `UPDATE ai_generation_jobs SET status='cancelled',error_code='CANCELLED_BY_OWNER',
         locked_by=NULL,lease_token=NULL,locked_at=NULL,heartbeat_at=NULL,finished_at=now(),updated_at=now()
         WHERE id=$1 AND status='processing' AND locked_by=$2 AND lease_token=$3::uuid AND cancel_requested_at IS NOT NULL`,
        [job.id,workerId,leaseToken]
      );
      return;
    }
    if (!result.ok) {
      const code = result.stages.find(stage => !stage.ok)?.error?.code || result.manifestError?.code || "AI_PIPELINE_FAILED";
      const reviewRejected = result.review && typeof result.review === "object"
        && result.review.verdict === "fail";
      const retryable = !reviewRejected && !result.manifestError
        && result.stages.some(stage => !stage.ok && isRetryableAiFailure(stage.error?.code));
      await repository.fail(job.id,workerId,leaseToken,code,retryable);
      return;
    }
    if (!result.manifest) throw new Error("AI_PROJECT_MANIFEST_MISSING");
    const projectArtifact = await repository.finishWithProjectArtifact(
      job.id, workerId, leaseToken, result,
      () => publishAiProjectManifest({
        manifest: result.manifest,
        jobId: job.id,
        workspaceId: job.workspace_id,
        ownerId: job.owner_id,
        storage: projectStorage
      })
    );
    console.info(JSON.stringify({ event: "ai_worker_job_succeeded", jobId: job.id, workerId, projectArtifact }));
  } catch (error) {
    // Shutdown is not a job failure. Keep the fenced lease untouched and let the
    // normal expiry/recovery path requeue it for another worker.
    if (shutdownController.signal.aborted || error?.message === "WORKER_SHUTTING_DOWN") {
      console.info(JSON.stringify({ event: "ai_worker_job_interrupted_for_shutdown", jobId: job.id, workerId }));
      return;
    }
    if (error instanceof LeaseLostError || leaseLost) return;
    const rawCode = error && typeof error === "object" && "code" in error
      ? String(error.code)
      : error instanceof Error ? error.message : "";
    const code = /^[A-Z0-9_]{1,64}$/.test(rawCode) ? rawCode : "AI_WORKER_ERROR";
    try { await repository.fail(job.id,workerId,leaseToken,code,isRetryableAiFailure(rawCode)); } catch {}
  } finally {
    clearInterval(heartbeat);
    shutdownController.signal.removeEventListener("abort", abortOnShutdown);
  }
}

async function main() {
  console.info(JSON.stringify({ event: "ai_worker_started", workerId }));
  while (!stopping) {
    try {
      await repository.recoverExpiredLeases(leaseSeconds);
      const claim = await repository.claim(workerId);
      if (claim) { await runJob(claim); continue; }
    } catch (error) {
      console.error(JSON.stringify({ event: "ai_worker_loop_error", code: "QUEUE_POLL_FAILED", message: error instanceof Error ? error.message.slice(0, 300) : "unknown" }));
    }
    await sleep(pollMs);
  }
  await pool.end();
  console.info(JSON.stringify({ event: "ai_worker_stopped", workerId }));
}
main().catch(async error => { console.error("AI worker fatal:", error); await pool.end(); process.exitCode = 1; });
