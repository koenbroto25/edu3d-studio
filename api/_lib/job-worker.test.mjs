import test from "node:test"
import assert from "node:assert/strict"
import { createWorkflow } from "./job-orchestrator.ts"
import { createJobWorkerHandler } from "./job-worker.ts"

const jobId = "123e4567-e89b-12d3-a456-426614174000"
const workspaceId = "workspace:test"
const t0 = "2026-12-21T00:00:00.000Z"

function fixture(overrides = {}) {
  const { initialTaskStatus = "queued", ...handlerOverrides } = overrides
  const workflow = createWorkflow([{ id: "render", maxAttempts: 2 }], 1, t0)
  if (initialTaskStatus !== "queued") {
    workflow.tasks = workflow.tasks.map(task => ({ ...task, status: initialTaskStatus, attempt: 1 }))
    workflow.status = "running"
  }
  let job = {
    id: jobId, title: "Worker route fixture", workspaceId, ownerId: "owner-a",
    stage: "video", progress: 0, notes: [], createdAt: t0, updatedAt: t0, revision: 1,
    metadata: {}, workflow
  }
  let etag = '"etag-1"'
  let counter = 1
  const blob = {
    async get(path, options) {
      assert.equal(path, "edu3d/jobs/" + jobId + ".json")
      assert.deepEqual(options, { access: "private", useCache: false })
      return { statusCode: 200, stream: new Response(JSON.stringify(job)).body, blob: { etag } }
    },
    async put(path, body, options) {
      assert.equal(path, "edu3d/jobs/" + jobId + ".json")
      assert.equal(options.access, "private")
      assert.equal(options.ifMatch, etag)
      job = JSON.parse(body)
      etag = '"etag-' + (++counter) + '"'
    }
  }
  const handler = createJobWorkerHandler({
    blob,
    authenticateWorker: async credential => credential === "worker-secret"
      ? { workerId: "worker-a", workspaceId }
      : null,
    createLeaseId: () => "lease-id-00000001",
    now: () => t0,
    ...handlerOverrides
  })
  const state = () => structuredClone(job)
  return { handler, state }
}

function response() {
  const state = { statusCode: 200, body: undefined, headers: {} }
  return {
    state,
    status(code) { state.statusCode = code; return this },
    setHeader(name, value) { state.headers[name] = value },
    json(value) { state.body = value },
    end() {}
  }
}

async function call(handler, body, credential = "worker-secret", method = "POST") {
  const res = response()
  await handler({ method, headers: credential ? { "x-edu3d-worker-token": credential } : {}, body }, res)
  return res.state
}

test("worker route fails closed without a server-authenticated worker credential", async () => {
  const { handler } = fixture()
  assert.equal((await call(handler, { jobId, taskId: "render", action: "claim" }, "")).statusCode, 401)
  assert.equal((await call(handler, { jobId, taskId: "render", action: "claim" }, "attacker-token")).statusCode, 401)
})

test("worker route claims, checkpoints, heartbeats and completes using server identity and lease fencing", async () => {
  const { handler, state } = fixture()
  const claimed = await call(handler, { jobId, taskId: "render", action: "claim" })
  assert.equal(claimed.statusCode, 200)
  const lease = claimed.body.result.lease
  assert.equal(lease.workerId, "worker-a")
  assert.equal(lease.generation, 1)
  assert.equal(state().workflow.tasks[0].leaseState.status, "running")
  assert.equal(state().workspaceId, workspaceId)

  const checkpoint = await call(handler, { jobId, taskId: "render", action: "checkpoint", leaseId: lease.leaseId, generation: lease.generation, checkpoint: { frame: 24 } })
  assert.equal(checkpoint.statusCode, 200)
  assert.deepEqual(state().workflow.tasks[0].checkpoint, { frame: 24 })

  const heartbeat = await call(handler, { jobId, taskId: "render", action: "heartbeat", leaseId: lease.leaseId, generation: lease.generation, durationMs: 120_000 })
  assert.equal(heartbeat.statusCode, 200)

  const completed = await call(handler, { jobId, taskId: "render", action: "complete", leaseId: lease.leaseId, generation: lease.generation, output: { artifact: "private://render.mp4" } })
  assert.equal(completed.statusCode, 200)
  assert.equal(state().workflow.tasks[0].status, "completed")
  assert.equal(state().workflow.tasks[0].leaseState.lease, null)
})

test("worker route rejects a wrong workspace and never trusts request-supplied identity", async () => {
  const { handler, state } = fixture({
    authenticateWorker: async credential => credential === "worker-secret"
      ? { workerId: "worker-a", workspaceId: "workspace:other" } : null
  })
  const denied = await call(handler, { jobId, taskId: "render", action: "claim", workerId: "worker-evil", workspaceId }, "worker-secret")
  assert.equal(denied.statusCode, 404)
  assert.equal(state().workflow.tasks[0].status, "queued")
})

test("worker route rejects stale fencing generations and oversized checkpoints", async () => {
  const { handler } = fixture()
  const claim = await call(handler, { jobId, taskId: "render", action: "claim" })
  const lease = claim.body.result.lease
  const stale = await call(handler, { jobId, taskId: "render", action: "complete", leaseId: lease.leaseId, generation: lease.generation + 1, output: {} })
  assert.equal(stale.statusCode, 409)
  const oversized = await call(handler, { jobId, taskId: "render", action: "checkpoint", leaseId: lease.leaseId, generation: lease.generation, checkpoint: { text: "x".repeat(300 * 1024) } })
  assert.equal(oversized.statusCode, 413)
})

test("worker route refuses to take over a legacy running task without lease state", async () => {
  const { handler, state } = fixture({ initialTaskStatus: "running" })
  const result = await call(handler, { jobId, taskId: "render", action: "claim" })
  assert.equal(result.statusCode, 409)
  assert.equal(state().workflow.tasks[0].status, "running")
  assert.equal(state().workflow.tasks[0].leaseState, undefined)
})

test("worker route validates failure messages and retry policy before touching lease state", async () => {
  const { handler } = fixture()
  const claim = await call(handler, { jobId, taskId: "render", action: "claim" })
  const lease = claim.body.result.lease
  const blank = await call(handler, { jobId, taskId: "render", action: "fail", leaseId: lease.leaseId, generation: lease.generation, error: "   " })
  assert.equal(blank.statusCode, 400)
  const invalidRetry = await call(handler, { jobId, taskId: "render", action: "fail", leaseId: lease.leaseId, generation: lease.generation, error: "provider failed", retryable: "yes" })
  assert.equal(invalidRetry.statusCode, 400)
})

test("worker route rejects unsupported methods and unknown actions", async () => {
  const { handler } = fixture()
  assert.equal((await call(handler, {}, "worker-secret", "GET")).statusCode, 405)
  assert.equal((await call(handler, { jobId, taskId: "render", action: "delete" })).statusCode, 400)
})
