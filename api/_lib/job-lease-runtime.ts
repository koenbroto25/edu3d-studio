import {
  createLeaseTask,
  claimTaskLease,
  heartbeatTaskLease,
  checkpointLeasedTask,
  completeLeasedTask,
  failLeasedTask,
  cancelTask as cancelLeaseTask,
  expireTaskLease,
  type LeaseTaskState,
  type TaskLease
} from "./job-lease.js"

export interface LeaseStorageRecord {
  state: LeaseTaskState
  versionToken: string
}

/** Adapter contract: implementations must make compareAndSwap atomic and durable. */
export interface LeaseStateStore {
  read(taskId: string): Promise<LeaseStorageRecord | null>
  compareAndSwap(taskId: string, expectedVersionToken: string | null, nextState: LeaseTaskState): Promise<boolean>
}

export interface AuthenticatedWorker {
  workerId: string
}

export interface WorkerAuthenticator {
  authenticate(credential: string): Promise<AuthenticatedWorker>
}

export interface TaskOperatorAuthenticator {
  authorize(credential: string): Promise<boolean>
}

export interface JobLeaseRuntimeOptions {
  store: LeaseStateStore
  authenticator: WorkerAuthenticator
  operatorAuthenticator: TaskOperatorAuthenticator
  createLeaseId: () => string
  now?: () => string
}

export class LeaseStateConflictError extends Error {
  constructor() {
    super("Lease state berubah bersamaan; operasi harus dibaca ulang sebelum dicoba kembali.")
    this.name = "LeaseStateConflictError"
  }
}

/**
 * Orchestrates lease transitions through an injected durable CAS store and authenticator.
 * This is intentionally not wired to a route, dispatcher, or production storage provider.
 */
export function createJobLeaseRuntime(options: JobLeaseRuntimeOptions) {
  const now = options.now ?? (() => new Date().toISOString())

  async function worker(credential: string): Promise<AuthenticatedWorker> {
    if (typeof credential !== "string" || !credential.trim()) throw new Error("Kredensial worker wajib disediakan.")
    const principal = await options.authenticator.authenticate(credential)
    if (!principal || typeof principal.workerId !== "string" || !principal.workerId.trim()) {
      throw new Error("Identitas worker tidak valid.")
    }
    return principal
  }

  async function operator(credential: string): Promise<void> {
    if (typeof credential !== "string" || !credential.trim()
      || !await options.operatorAuthenticator.authorize(credential)) {
      throw new Error("Otorisasi operator task ditolak.")
    }
  }

  async function read(taskId: string): Promise<LeaseStorageRecord> {
    const record = await options.store.read(taskId)
    if (!record) throw new Error("Task tidak ditemukan.")
    if (!record.state || record.state.taskId !== taskId
      || typeof record.versionToken !== "string" || !record.versionToken.trim()) {
      throw new Error("Record lease tidak valid atau tidak terikat pada task yang diminta.")
    }
    return record
  }

  return {
    async createTask(taskId: string, maxAttempts = 3): Promise<LeaseTaskState> {
      const state = createLeaseTask(taskId, maxAttempts, now())
      const created = await options.store.compareAndSwap(taskId, null, state)
      if (!created) throw new LeaseStateConflictError()
      return state
    },

    async claimTask(taskId: string, credential: string, durationMs: number): Promise<{ state: LeaseTaskState; lease: TaskLease | null }> {
      const principal = await worker(credential)
      const current = await read(taskId)
      const transition = claimTaskLease(current.state, principal.workerId, options.createLeaseId(), now(), durationMs, true)
      if (transition.state !== current.state
        && !await options.store.compareAndSwap(taskId, current.versionToken, transition.state)) {
        throw new LeaseStateConflictError()
      }
      return transition
    },

    async heartbeatTask(taskId: string, credential: string, leaseId: string, generation: number, durationMs: number): Promise<LeaseTaskState> {
      const principal = await worker(credential)
      const current = await read(taskId)
      const next = heartbeatTaskLease(current.state, principal.workerId, leaseId, generation, now(), durationMs, true)
      if (!await options.store.compareAndSwap(taskId, current.versionToken, next)) throw new LeaseStateConflictError()
      return next
    },

    async checkpointTask(taskId: string, credential: string, leaseId: string, generation: number, checkpoint: unknown): Promise<LeaseTaskState> {
      const principal = await worker(credential)
      const current = await read(taskId)
      const next = checkpointLeasedTask(current.state, principal.workerId, leaseId, generation, checkpoint, now(), true)
      if (!await options.store.compareAndSwap(taskId, current.versionToken, next)) throw new LeaseStateConflictError()
      return next
    },

    async completeTask(taskId: string, credential: string, leaseId: string, generation: number, output: unknown): Promise<LeaseTaskState> {
      const principal = await worker(credential)
      const current = await read(taskId)
      const next = completeLeasedTask(current.state, principal.workerId, leaseId, generation, output, now(), true)
      if (!await options.store.compareAndSwap(taskId, current.versionToken, next)) throw new LeaseStateConflictError()
      return next
    },

    async failTask(
      taskId: string,
      credential: string,
      leaseId: string,
      generation: number,
      failureMessage: string,
      retryable = true
    ): Promise<LeaseTaskState> {
      const principal = await worker(credential)
      const current = await read(taskId)
      const next = failLeasedTask(current.state, principal.workerId, leaseId, generation, failureMessage, retryable, now(), true)
      if (!await options.store.compareAndSwap(taskId, current.versionToken, next)) throw new LeaseStateConflictError()
      return next
    },

    async cancelTask(taskId: string, operatorCredential: string): Promise<LeaseTaskState> {
      await operator(operatorCredential)
      const current = await read(taskId)
      const next = cancelLeaseTask(current.state, now(), true)
      if (next !== current.state && !await options.store.compareAndSwap(taskId, current.versionToken, next)) {
        throw new LeaseStateConflictError()
      }
      return next
    },

    async recoverExpiredTask(taskId: string, operatorCredential: string): Promise<LeaseTaskState> {
      await operator(operatorCredential)
      const current = await read(taskId)
      const next = expireTaskLease(current.state, now())
      if (next !== current.state && !await options.store.compareAndSwap(taskId, current.versionToken, next)) {
        throw new LeaseStateConflictError()
      }
      return next
    }
  }
}
