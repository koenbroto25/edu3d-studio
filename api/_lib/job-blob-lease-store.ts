import { readJsonSnapshot, writeJsonSnapshot, type VersionedBlobRead } from "./job-blob-cas.js"
import type { LeaseStateStore, LeaseStorageRecord } from "./job-lease-runtime.js"
import type { LeaseTaskState } from "./job-lease.js"

type LeaseAwareTask = {
  id: string
  status: string
  attempt: number
  checkpoint: unknown | null
  output: unknown | null
  error: string | null
  updatedAt: string
  leaseState?: LeaseTaskState
  dependsOn?: string[]
  [key: string]: unknown
}

type LeaseAwareJob = {
  id: string
  revision: number
  updatedAt: string
  progress: number
  workflow?: {
    status: string
    updatedAt: string
    cancelledAt: string | null
    maxConcurrent?: number
    tasks: LeaseAwareTask[]
    [key: string]: unknown
  }
  [key: string]: unknown
}

export interface JobBlobLeasePort {
  get(path: string, options: { access: "private"; useCache: false }): Promise<VersionedBlobRead | null>
  put(path: string, body: string, options: {
    access: "private"
    addRandomSuffix: false
    allowOverwrite: true
    ifMatch: string
    contentType: "application/json"
    cacheControlMaxAge: number
  }): Promise<unknown>
}

function workflowStatus(tasks: LeaseAwareTask[], cancelledAt: string | null): string {
  if (cancelledAt) return "cancelled"
  if (tasks.length > 0 && tasks.every(task => task.status === "completed")) return "completed"
  if (tasks.some(task => task.status === "failed")) return "failed"
  if (tasks.some(task => task.status === "cancelled")) return "cancelled"
  if (tasks.some(task => task.status === "running" || task.status === "completed")) return "running"
  return "queued"
}

/**
 * Durable lease store backed by the existing private edu3d/jobs/{jobId}.json
 * record. Lease state is an additive field on the existing workflow task; no
 * second Blob object, queue, route, or worker is created or activated.
 *
 * The caller supplies the authenticated Blob SDK port. Every transition
 * re-reads the canonical job and commits with the ETag from that exact snapshot.
 */
export function createJobBlobLeaseStore(jobId: string, blob: JobBlobLeasePort): LeaseStateStore {
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) throw new Error("Job ID tidak valid.")
  const pathname = "edu3d/jobs/" + jobId + ".json"

  async function snapshot() {
    return readJsonSnapshot<LeaseAwareJob>(
      () => blob.get(pathname, { access: "private", useCache: false }),
      jobId
    )
  }

  return {
    async read(taskId: string): Promise<LeaseStorageRecord | null> {
      const current = await snapshot()
      if (!current?.value.workflow) return null
      const task = current.value.workflow.tasks.find(item => item.id === taskId)
      if (!task?.leaseState) return null
      if (task.leaseState.taskId !== taskId) {
        throw new Error("Lease pada workflow task tidak terikat pada task ID yang diminta.")
      }
      return { state: task.leaseState, versionToken: current.etag }
    },

    async compareAndSwap(taskId: string, expectedVersionToken: string | null, nextState: LeaseTaskState): Promise<boolean> {
      if (nextState.taskId !== taskId) return false
      const current = await snapshot()
      if (!current?.value.workflow) return false
      const workflow = current.value.workflow
      const index = workflow.tasks.findIndex(item => item.id === taskId)
      if (index < 0) return false
      const task = workflow.tasks[index]
      const wasRunningUnderLease = task.status === "running" && task.leaseState?.status === "running"

      // Enforce dependency and max-concurrency gates against the same fresh
      // canonical job snapshot that supplies the ETag for this CAS write.
      // Route-level checks alone would be vulnerable to concurrent claim races.
      if (nextState.status === "running" && !wasRunningUnderLease) {
        if (task.dependsOn !== undefined
          && (!Array.isArray(task.dependsOn) || task.dependsOn.some(dependency => typeof dependency !== "string" || !dependency))) return false
        const dependencies = task.dependsOn ?? []
        if (dependencies.some(dependency =>
          !workflow.tasks.some(candidate => candidate.id === dependency && candidate.status === "completed")
        )) return false

        const configuredLimit = workflow.maxConcurrent
        const concurrencyLimit = configuredLimit === undefined ? 2 : typeof configuredLimit === "number" && Number.isInteger(configuredLimit) && configuredLimit > 0 ? configuredLimit : 1
        const runningCount = workflow.tasks.filter(candidate => candidate.status === "running").length
        if (runningCount >= concurrencyLimit) return false
      }

      if (expectedVersionToken === null) {
        if (task.leaseState || task.status !== "queued" || task.attempt !== 0) return false
      } else if (current.etag !== expectedVersionToken || !task.leaseState) {
        return false
      }

      const updatedTask: LeaseAwareTask = {
        ...task,
        status: nextState.status,
        attempt: nextState.attempt,
        checkpoint: nextState.checkpoint,
        output: nextState.output,
        error: nextState.error,
        updatedAt: nextState.updatedAt,
        leaseState: nextState
      }
      const tasks = workflow.tasks.map((item, itemIndex) => itemIndex === index ? updatedTask : item)
      const cancelledAt = nextState.status === "cancelled" ? nextState.updatedAt : workflow.cancelledAt
      const nextWorkflow = {
        ...workflow,
        tasks,
        status: workflowStatus(tasks, cancelledAt),
        updatedAt: nextState.updatedAt,
        cancelledAt
      }
      const completed = tasks.filter(item => item.status === "completed").length
      const nextJob: LeaseAwareJob = {
        ...current.value,
        workflow: nextWorkflow,
        progress: Math.round(completed / tasks.length * 100),
        updatedAt: nextState.updatedAt,
        revision: current.value.revision + 1
      }

      try {
        await writeJsonSnapshot((body, etag) => blob.put(pathname, body, {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          ifMatch: etag,
          contentType: "application/json",
          cacheControlMaxAge: 60
        }), nextJob, current.etag)
        return true
      } catch (error) {
        const name = error instanceof Error ? error.name : ""
        if (name.includes("Precondition") || name.includes("ConditionNotMet")) return false
        throw error
      }
    }
  }
}
