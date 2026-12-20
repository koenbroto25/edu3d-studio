export type LeaseTaskStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export type TaskLease = {
  leaseId: string;
  workerId: string;
  generation: number;
  issuedAt: string;
  heartbeatAt: string;
  expiresAt: string;
};

export type LeaseTaskState = {
  version: 1;
  taskId: string;
  status: LeaseTaskStatus;
  attempt: number;
  maxAttempts: number;
  fencingGeneration: number;
  lease: TaskLease | null;
  checkpoint: unknown | null;
  output: unknown | null;
  error: string | null;
  updatedAt: string;
};

export type LeaseClaim = {
  state: LeaseTaskState;
  lease: TaskLease | null;
};

const MAX_LEASE_MS = 15 * 60 * 1000;
const MAX_WORKER_ID_LENGTH = 120;

function timestamp(value: string, label: string): number {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) throw new Error(label + " harus berupa timestamp ISO yang valid.");
  return parsed;
}

function validateLeaseDuration(durationMs: number): void {
  if (!Number.isInteger(durationMs) || durationMs < 1_000 || durationMs > MAX_LEASE_MS) {
    throw new Error("Durasi lease harus 1 detik sampai 15 menit.");
  }
}

function validateWorker(workerId: string, authorized: boolean): void {
  if (!authorized) throw new Error("Worker tidak memiliki otorisasi.");
  if (typeof workerId !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,119}$/.test(workerId)) {
    throw new Error("Worker ID tidak valid.");
  }
}

function validateLeaseId(leaseId: string): void {
  if (typeof leaseId !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{7,127}$/.test(leaseId)) {
    throw new Error("Lease ID harus berupa identifier opaque yang dibuat server.");
  }
}

export function createLeaseTask(
  taskId: string,
  maxAttempts = 3,
  now = new Date().toISOString()
): LeaseTaskState {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,79}$/.test(taskId)) throw new Error("Task ID tidak valid.");
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 5) {
    throw new Error("maxAttempts harus antara 1 dan 5.");
  }
  timestamp(now, "Waktu");
  return {
    version: 1, taskId, status: "queued", attempt: 0, maxAttempts,
    fencingGeneration: 0, lease: null, checkpoint: null, output: null, error: null, updatedAt: now
  };
}

/**
 * Pure transition only. The caller must generate leaseId server-side and persist
 * the returned state with a compare-and-swap against the current storage ETag.
 */
export function claimTaskLease(
  state: LeaseTaskState,
  workerId: string,
  leaseId: string,
  now: string,
  durationMs: number,
  authorized: boolean
): LeaseClaim {
  validateWorker(workerId, authorized);
  validateLeaseId(leaseId);
  validateLeaseDuration(durationMs);
  const nowMs = timestamp(now, "Waktu claim");
  if (state.status === "completed" || state.status === "failed" || state.status === "cancelled") {
    return { state, lease: null };
  }
  if (state.lease && timestamp(state.lease.expiresAt, "Expiry lease") > nowMs) {
    return { state, lease: null };
  }
  if (state.attempt >= state.maxAttempts) {
    const failed = { ...state, status: "failed" as const, lease: null, error: "Batas percobaan habis.", updatedAt: now };
    return { state: failed, lease: null };
  }
  const generation = state.fencingGeneration + 1;
  const lease: TaskLease = {
    leaseId, workerId, generation, issuedAt: now, heartbeatAt: now,
    expiresAt: new Date(nowMs + durationMs).toISOString()
  };
  const next: LeaseTaskState = {
    ...state, status: "running", attempt: state.attempt + 1,
    fencingGeneration: generation, lease, error: null, updatedAt: now
  };
  return { state: next, lease };
}

export function assertActiveTaskLease(
  state: LeaseTaskState,
  workerId: string,
  leaseId: string,
  generation: number,
  now: string,
  authorized: boolean
): TaskLease {
  validateWorker(workerId, authorized);
  const lease = state.lease;
  if (state.status !== "running" || !lease || lease.workerId !== workerId || lease.leaseId !== leaseId
    || lease.generation !== generation || state.fencingGeneration !== generation
    || timestamp(lease.expiresAt, "Expiry lease") <= timestamp(now, "Waktu operasi")) {
    throw new Error("Lease tidak aktif, identitas worker tidak cocok, atau sudah kedaluwarsa; worker stale ditolak.");
  }
  return lease;
}

export function heartbeatTaskLease(
  state: LeaseTaskState,
  workerId: string,
  leaseId: string,
  generation: number,
  now: string,
  durationMs: number,
  authorized: boolean
): LeaseTaskState {
  validateLeaseDuration(durationMs);
  const current = assertActiveTaskLease(state, workerId, leaseId, generation, now, authorized);
  const nowMs = timestamp(now, "Waktu heartbeat");
  const lease = {
    ...current, heartbeatAt: now,
    expiresAt: new Date(nowMs + durationMs).toISOString()
  };
  return { ...state, lease, updatedAt: now };
}

/** Persist a worker checkpoint only while the exact lease generation is active. */
export function checkpointLeasedTask(
  state: LeaseTaskState,
  workerId: string,
  leaseId: string,
  generation: number,
  checkpoint: unknown,
  now: string,
  authorized: boolean
): LeaseTaskState {
  if (checkpoint === undefined) throw new Error("Checkpoint task wajib disediakan.");
  assertActiveTaskLease(state, workerId, leaseId, generation, now, authorized);
  return { ...state, checkpoint, updatedAt: now };
}

/**
 * Pure cancellation transition. Production callers must enforce operator authorization
 * and persist this state with durable compare-and-swap; this helper does neither.
 */
export function cancelTask(state: LeaseTaskState, now: string, authorized: boolean): LeaseTaskState {
  if (!authorized) throw new Error("Pembatalan task tidak memiliki otorisasi.");
  timestamp(now, "Waktu pembatalan");
  if (state.status === "completed" || state.status === "failed" || state.status === "cancelled") return state;
  return {
    ...state,
    status: "cancelled",
    lease: null,
    error: "Task dibatalkan oleh operator.",
    updatedAt: now
  };
}

export function expireTaskLease(state: LeaseTaskState, now: string): LeaseTaskState {
  const nowMs = timestamp(now, "Waktu recovery");
  if (state.status !== "running" || !state.lease || timestamp(state.lease.expiresAt, "Expiry lease") > nowMs) {
    return state;
  }
  return {
    ...state, status: state.attempt >= state.maxAttempts ? "failed" : "queued",
    lease: null,
    error: state.attempt >= state.maxAttempts ? "Batas percobaan habis setelah lease kedaluwarsa." : "Lease kedaluwarsa; task siap diklaim ulang.",
    updatedAt: now
  };
}

export function completeLeasedTask(
  state: LeaseTaskState,
  workerId: string,
  leaseId: string,
  generation: number,
  output: unknown,
  now: string,
  authorized: boolean
): LeaseTaskState {
  if (output === undefined) throw new Error("Output task wajib disediakan.");
  assertActiveTaskLease(state, workerId, leaseId, generation, now, authorized);
  return { ...state, status: "completed", lease: null, output, error: null, updatedAt: now };
}

/** Record a worker failure only while the exact lease generation is active. */
export function failLeasedTask(
  state: LeaseTaskState,
  workerId: string,
  leaseId: string,
  generation: number,
  failureMessage: string,
  retryable: boolean,
  now: string,
  authorized: boolean
): LeaseTaskState {
  assertActiveTaskLease(state, workerId, leaseId, generation, now, authorized);
  if (typeof retryable !== "boolean") throw new Error("Flag retryable harus boolean.");
  if (typeof failureMessage !== "string" || !failureMessage.trim()) {
    throw new Error("Alasan kegagalan task wajib diisi.");
  }
  const canRetry = retryable && state.attempt < state.maxAttempts;
  return {
    ...state,
    status: canRetry ? "queued" : "failed",
    lease: null,
    output: null,
    error: failureMessage.trim().slice(0, 500),
    updatedAt: now
  };
}
