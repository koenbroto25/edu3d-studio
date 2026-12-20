import test from "node:test"
import assert from "node:assert/strict"
import { createJobLeaseRuntime, LeaseStateConflictError } from "./job-lease-runtime.ts"

function fixture() {
  const records = new Map()
  let version = 0
  const store = {
    async read(taskId) {
      const record = records.get(taskId)
      return record ? structuredClone(record) : null
    },
    async compareAndSwap(taskId, expectedVersionToken, nextState) {
      const current = records.get(taskId)
      if ((current?.versionToken ?? null) !== expectedVersionToken) return false
      version += 1
      records.set(taskId, { state: structuredClone(nextState), versionToken: "v" + version })
      return true
    }
  }
  const principals = new Map([["token-a", "worker-a"], ["token-b", "worker-b"]])
  const authenticator = {
    async authenticate(credential) {
      const workerId = principals.get(credential)
      if (!workerId) throw new Error("Unauthorized worker")
      return { workerId }
    }
  }
  const operatorAuthenticator = { async authorize(credential) { return credential === "operator-token" } }
  let leaseCounter = 0
  let clock = "2026-12-20T00:00:00.000Z"
  const runtime = createJobLeaseRuntime({
    store,
    authenticator,
    operatorAuthenticator,
    createLeaseId: () => "lease-id-" + String(++leaseCounter).padStart(4, "0"),
    now: () => clock
  })
  return { runtime, store, setNow(value) { clock = value } }
}

test("runtime rejects storage records with a mismatched task identity or missing version token", async () => {
  const { runtime, store } = fixture()
  await runtime.createTask("render-storage-check")
  const originalRead = store.read
  store.read = async taskId => {
    const record = await originalRead(taskId)
    return record ? { ...record, state: { ...record.state, taskId: "other-task" } } : null
  }
  await assert.rejects(() => runtime.claimTask("render-storage-check", "token-a", 10_000), /Record lease tidak valid/)
  store.read = async taskId => {
    const record = await originalRead(taskId)
    return record ? { ...record, versionToken: "" } : null
  }
  await assert.rejects(() => runtime.claimTask("render-storage-check", "token-a", 10_000), /Record lease tidak valid/)
})

test("runtime creates a task and binds claim, checkpoint, heartbeat and completion to authenticated worker identity", async () => {
  const { runtime, store, setNow } = fixture()
  await runtime.createTask("render-task")
  const claim = await runtime.claimTask("render-task", "token-a", 10_000)
  assert.equal(claim.lease.workerId, "worker-a")
  setNow("2026-12-20T00:00:04.000Z")
  await runtime.checkpointTask("render-task", "token-a", claim.lease.leaseId, claim.lease.generation, { cueIndex: 2 })
  setNow("2026-12-20T00:00:05.000Z")
  await runtime.heartbeatTask("render-task", "token-a", claim.lease.leaseId, claim.lease.generation, 10_000)
  setNow("2026-12-20T00:00:06.000Z")
  const completed = await runtime.completeTask("render-task", "token-a", claim.lease.leaseId, claim.lease.generation, { artifact: "private://render.mp4" })
  assert.equal(completed.status, "completed")
  assert.deepEqual((await store.read("render-task")).state.checkpoint, { cueIndex: 2 })
})

test("runtime rejects unknown credentials and a competing claim loses the atomic CAS race", async () => {
  const { runtime } = fixture()
  await runtime.createTask("render-race")
  await assert.rejects(() => runtime.claimTask("render-race", "invalid-token", 10_000), /Unauthorized/)
  const claims = await Promise.allSettled([
    runtime.claimTask("render-race", "token-a", 10_000),
    runtime.claimTask("render-race", "token-b", 10_000)
  ])
  assert.equal(claims.filter(item => item.status === "fulfilled" && item.value.lease).length, 1)
  assert.equal(claims.filter(item => item.status === "rejected" && item.reason instanceof LeaseStateConflictError).length, 1)
})

test("expired lease recovery fences stale workers from later completion", async () => {
  const { runtime, setNow } = fixture()
  await runtime.createTask("render-recovery")
  const first = await runtime.claimTask("render-recovery", "token-a", 1000)
  setNow("2026-12-20T00:00:02.000Z")
  await runtime.recoverExpiredTask("render-recovery", "operator-token")
  const second = await runtime.claimTask("render-recovery", "token-b", 10_000)
  assert.equal(second.lease.generation, first.lease.generation + 1)
  await assert.rejects(
    () => runtime.completeTask("render-recovery", "token-a", first.lease.leaseId, first.lease.generation, { artifact: "stale" }),
    /stale ditolak/
  )
})

test("runtime persists no-op claims only when state changes and keeps terminal task immutable", async () => {
  const { runtime } = fixture()
  await runtime.createTask("render-terminal")
  const claim = await runtime.claimTask("render-terminal", "token-a", 10_000)
  const done = await runtime.completeTask("render-terminal", "token-a", claim.lease.leaseId, claim.lease.generation, { artifact: "ok" })
  const duplicate = await runtime.claimTask("render-terminal", "token-b", 10_000)
  assert.equal(done.status, "completed")
  assert.equal(duplicate.lease, null)
  assert.equal(duplicate.state.status, "completed")
})

test("cancellation requires operator authorization and fences the running worker", async () => {
  const { runtime } = fixture()
  await runtime.createTask("render-cancel")
  const claim = await runtime.claimTask("render-cancel", "token-a", 10_000)
  await assert.rejects(() => runtime.cancelTask("render-cancel", "token-a"), /Otorisasi operator/)
  const cancelled = await runtime.cancelTask("render-cancel", "operator-token")
  assert.equal(cancelled.status, "cancelled")
  await assert.rejects(
    () => runtime.completeTask("render-cancel", "token-a", claim.lease.leaseId, claim.lease.generation, { artifact: "late" }),
    /stale ditolak/
  )
})

test("lease recovery requires operator authorization", async () => {
  const { runtime } = fixture()
  await runtime.createTask("render-auth-recovery")
  await assert.rejects(() => runtime.recoverExpiredTask("render-auth-recovery", ""), /Otorisasi operator/)
})


test("worker failure is persisted and retries are bounded by the task attempt limit", async () => {
  const { runtime, setNow, store } = fixture()
  await runtime.createTask("render-failure", 2)
  const first = await runtime.claimTask("render-failure", "token-a", 10_000)
  setNow("2026-12-20T00:00:02.000Z")
  const retry = await runtime.failTask("render-failure", "token-a", first.lease.leaseId, first.lease.generation, "temporary failure", true)
  assert.equal(retry.status, "queued")
  assert.equal(retry.attempt, 1)
  const second = await runtime.claimTask("render-failure", "token-b", 10_000)
  setNow("2026-12-20T00:00:04.000Z")
  const failed = await runtime.failTask("render-failure", "token-b", second.lease.leaseId, second.lease.generation, "permanent failure", true)
  assert.equal(failed.status, "failed")
  assert.equal((await store.read("render-failure")).state.status, "failed")
})
