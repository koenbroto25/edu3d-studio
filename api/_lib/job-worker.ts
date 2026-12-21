import { createJobBlobLeaseStore, type JobBlobLeasePort } from "./job-blob-lease-store.js"
import { createJobLeaseRuntime, LeaseStateConflictError } from "./job-lease-runtime.js"
import { header, jsonError, methodNotAllowed, readBody, type ApiRequest, type ApiResponse } from "./http.js"
import { readJsonSnapshot } from "./job-blob-cas.js"

type WorkerIdentity = { workerId: string; workspaceId: string }
type OperatorIdentity = { operatorId: string; workspaceId: string }
type WorkerAuthenticator = (credential: string) => Promise<WorkerIdentity | null>
type OperatorAuthenticator = (credential: string) => Promise<OperatorIdentity | null>
type WorkerJob = {
  id: string
  workspaceId?: string
  workflow?: {
    tasks: Array<{
      id: string
      status: string
      attempt: number
      maxAttempts: number
      leaseState?: unknown
    }>
  }
}

type WorkerAction = "claim" | "heartbeat" | "checkpoint" | "complete" | "fail"
type OperatorAction = "cancel" | "recover-expired"

export interface JobWorkerHandlerOptions {
  blob: JobBlobLeasePort
  authenticateWorker: WorkerAuthenticator
  authenticateOperator?: OperatorAuthenticator
  createLeaseId?: () => string
  now?: () => string
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value)
}

function isPayloadWithinLimit(value: unknown): boolean {
  try {
    const serialized = JSON.stringify(value)
    return typeof serialized === "string" && new TextEncoder().encode(serialized).byteLength <= 256 * 1024
  } catch {
    return false
  }
}

function leaseInput(body: Record<string, unknown>): { leaseId: string; generation: number } | null {
  if (typeof body.leaseId !== "string" || !Number.isSafeInteger(body.generation) || (body.generation as number) < 1) return null
  return { leaseId: body.leaseId, generation: body.generation as number }
}

/**
 * Dedicated worker/operator endpoint handler. It never resolves a workspace
 * user principal and never accepts workerId/operatorId/workspaceId from the
 * request body. Scope and identities come only from server-side authenticators.
 */
export function createJobWorkerHandler(options: JobWorkerHandlerOptions) {
  return async function jobWorkerHandler(req: ApiRequest, res: ApiResponse): Promise<void> {
    if (req.method !== "POST") return methodNotAllowed(res, "POST")
    const body = readBody(req)
    if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.")

    const action = body.action
    const workerAction = ["claim", "heartbeat", "checkpoint", "complete", "fail"].includes(String(action))
    const operatorAction = ["cancel", "recover-expired"].includes(String(action))
    if (!workerAction && !operatorAction) return jsonError(res, 400, "Worker/operator action tidak dikenal.")

    const credential = header(req, workerAction ? "x-edu3d-worker-token" : "x-edu3d-operator-token")
    if (!credential) return jsonError(res, 401, "Credential khusus worker/operator wajib disediakan.")

    let workerIdentity: WorkerIdentity | null = null
    let operatorIdentity: OperatorIdentity | null = null
    try {
      if (workerAction) workerIdentity = await options.authenticateWorker(credential)
      else operatorIdentity = await options.authenticateOperator?.(credential) ?? null
    } catch {
      workerIdentity = null
      operatorIdentity = null
    }
    const workspaceId = workerIdentity?.workspaceId ?? operatorIdentity?.workspaceId
    if (!workspaceId || (workerAction && !workerIdentity) || (operatorAction && !operatorIdentity)) {
      return jsonError(res, 401, "Identitas worker/operator tidak valid.")
    }

    const jobId = body.jobId
    const taskId = body.taskId
    if (!isUuid(jobId) || typeof taskId !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,79}$/.test(taskId)) {
      return jsonError(res, 400, "jobId atau taskId tidak valid.")
    }

    try {
      const pathname = "edu3d/jobs/" + jobId + ".json"
      const snapshot = await readJsonSnapshot<WorkerJob>(
        () => options.blob.get(pathname, { access: "private", useCache: false }),
        jobId
      )
      if (!snapshot || snapshot.value.workspaceId !== workspaceId) {
        return jsonError(res, 404, "Job tidak ditemukan.")
      }
      const task = snapshot.value.workflow?.tasks.find(item => item.id === taskId)
      if (!task) return jsonError(res, 404, "Task tidak ditemukan.")

      const store = createJobBlobLeaseStore(jobId, options.blob)
      const runtime = createJobLeaseRuntime({
        store,
        authenticator: {
          async authenticate(candidate) {
            const verified = await options.authenticateWorker(candidate)
            if (!workerIdentity || !verified || verified.workerId !== workerIdentity.workerId
              || verified.workspaceId !== workerIdentity.workspaceId) {
              throw new Error("Worker credential tidak valid untuk identitas terautentikasi.")
            }
            return { workerId: verified.workerId }
          }
        },
        operatorAuthenticator: {
          async authorize(candidate) {
            const verified = await options.authenticateOperator?.(candidate)
            return Boolean(operatorIdentity && verified
              && verified.operatorId === operatorIdentity.operatorId
              && verified.workspaceId === operatorIdentity.workspaceId)
          }
        },
        createLeaseId: options.createLeaseId ?? (() => crypto.randomUUID()),
        ...(options.now ? { now: options.now } : {})
      })

      if (workerAction && !task.leaseState) {
        if (task.status !== "queued" || task.attempt !== 0) {
          return jsonError(res, 409, "Task legacy tidak dapat diambil alih otomatis; diperlukan rekonsiliasi operator.")
        }
        try {
          await runtime.createTask(taskId, task.maxAttempts)
        } catch (error) {
          if (!(error instanceof LeaseStateConflictError)) throw error
        }
      }
      if (!await store.read(taskId)) return jsonError(res, 409, "Lease task belum dapat diinisialisasi; baca ulang job.")

      let result: unknown
      if (operatorAction) {
        result = action === "cancel"
          ? await runtime.cancelTask(taskId, credential)
          : await runtime.recoverExpiredTask(taskId, credential)
      } else {
        const durationMs = body.durationMs === undefined ? 60_000 : body.durationMs
        if ((action === "claim" || action === "heartbeat")
          && (!Number.isSafeInteger(durationMs) || (durationMs as number) < 1_000 || (durationMs as number) > 900_000)) {
          return jsonError(res, 400, "durationMs harus 1.000 sampai 900.000 milidetik.")
        }
        switch (action as WorkerAction) {
          case "claim":
            result = await runtime.claimTask(taskId, credential, durationMs as number)
            break
          case "heartbeat": {
            const lease = leaseInput(body)
            if (!lease) return jsonError(res, 400, "leaseId dan generation wajib valid.")
            result = await runtime.heartbeatTask(taskId, credential, lease.leaseId, lease.generation, durationMs as number)
            break
          }
          case "checkpoint": {
            const lease = leaseInput(body)
            if (!lease || !Object.hasOwn(body, "checkpoint")) return jsonError(res, 400, "leaseId, generation, dan checkpoint wajib diisi.")
            if (!isPayloadWithinLimit(body.checkpoint)) return jsonError(res, 413, "Checkpoint maksimal 256 KiB dan harus berupa JSON.")
            result = await runtime.checkpointTask(taskId, credential, lease.leaseId, lease.generation, body.checkpoint)
            break
          }
          case "complete": {
            const lease = leaseInput(body)
            if (!lease || !Object.hasOwn(body, "output")) return jsonError(res, 400, "leaseId, generation, dan output wajib diisi.")
            if (!isPayloadWithinLimit(body.output)) return jsonError(res, 413, "Output maksimal 256 KiB dan harus berupa JSON.")
            result = await runtime.completeTask(taskId, credential, lease.leaseId, lease.generation, body.output)
            break
          }
          case "fail": {
            const lease = leaseInput(body)
            if (!lease || typeof body.error !== "string" || !body.error.trim()) return jsonError(res, 400, "leaseId, generation, dan alasan kegagalan wajib diisi.")
            if (body.retryable !== undefined && typeof body.retryable !== "boolean") return jsonError(res, 400, "retryable harus berupa boolean.")
            result = await runtime.failTask(taskId, credential, lease.leaseId, lease.generation, body.error.slice(0, 500), body.retryable !== false)
            break
          }
        }
      }
      res.setHeader("Cache-Control", "no-store")
      return res.status(200).json({ result })
    } catch (error) {
      if (error instanceof LeaseStateConflictError) return jsonError(res, 409, "Lease berubah bersamaan. Baca ulang sebelum mencoba kembali.")
      const message = error instanceof Error ? error.message : ""
      if (/credential|kredensial (worker|operator)|identitas (worker|operator) tidak valid|otorisasi (worker|operator)/i.test(message)) {
        return jsonError(res, 401, "Worker/operator tidak terotorisasi.")
      }
      if (/lease|task tidak sedang|stale|kedaluwarsa|terminal|percobaan/i.test(message)) {
        return jsonError(res, 409, "Transisi lease ditolak. Baca ulang status task sebelum mencoba kembali.")
      }
      return jsonError(res, 502, "Operasi worker/operator gagal pada private storage.")
    }
  }
}
