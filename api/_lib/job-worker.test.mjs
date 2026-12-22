import test from "node:test"
import assert from "node:assert/strict"
import { createWorkflow } from "./job-orchestrator.ts"
import { createJobWorkerHandler } from "./job-worker.ts"

const jobId = "123e4567-e89b-12d3-a456-426614174000"
const workspaceId = "workspace:test"
const t0 = "2026-12-21T00:00:00.000Z"

function fixture(overrides = {}) {
  const { initialTaskStatus = "queued", workflow: suppliedWorkflow, ...handlerOverrides } = overrides
  const workflow = suppliedWorkflow ?? createWorkflow([{ id: "render", maxAttempts: 2 }], 1, t0)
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
  let successfulWrites = 0
  const blob = {
    async get(path, options) {
      assert.equal(path, "edu3d/jobs/" + jobId + ".json")
      assert.deepEqual(options, { access: "private", useCache: false })
      return { statusCode: 200, stream: new Response(JSON.stringify(job)).body, blob: { etag } }
    },
    async put(path, body, options) {
      assert.equal(path, "edu3d/jobs/" + jobId + ".json")
      assert.equal(options.access, "private")
      if (options.ifMatch !== etag) {
        const error = new Error("Blob ETag precondition failed")
        error.name = "BlobPreconditionFailedError"
        throw error
      }
      job = JSON.parse(body)
      etag = '"etag-' + (++counter) + '"'
      successfulWrites += 1
    }
  }
  let clock = t0
  const handler = createJobWorkerHandler({
    blob,
    authenticateWorker: async credential => credential === "worker-secret"
      ? { workerId: "worker-a", workspaceId }
      : null,
    authenticateOperator: async credential => credential === "operator-secret"
      ? { operatorId: "operator-a", workspaceId }
      : null,
    createLeaseId: () => "lease-id-00000001",
    now: () => clock,
    ...handlerOverrides
  })
  const state = () => structuredClone(job)
  return { handler, state, getSuccessfulWrites() { return successfulWrites }, setNow(value) { clock = value } }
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

async function callOperator(handler, body, credential = "operator-secret") {
  const res = response()
  await handler({ method: "POST", headers: credential ? { "x-edu3d-operator-token": credential } : {}, body }, res)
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


test("two independently authenticated workers cannot acquire the same task lease", async () => {
  const { handler, state } = fixture({
    authenticateWorker: async credential => credential === "worker-secret"
      ? { workerId: "worker-a", workspaceId }
      : credential === "worker-b-secret"
        ? { workerId: "worker-b", workspaceId }
        : null
  })
  const [first, second] = await Promise.all([
    call(handler, { jobId, taskId: "render", action: "claim" }, "worker-secret"),
    call(handler, { jobId, taskId: "render", action: "claim" }, "worker-b-secret")
  ])
  const leases = [first, second].filter(result => result.statusCode === 200 && result.body.result.lease)
  assert.equal(leases.length, 1)
  assert.ok(["worker-a", "worker-b"].includes(leases[0].body.result.lease.workerId))
  assert.equal(state().workflow.tasks[0].status, "running")
})

test("operator-only cancel uses a separate credential and fences the active worker", async () => {
  const { handler, state } = fixture()
  const claim = await call(handler, { jobId, taskId: "render", action: "claim" })
  const lease = claim.body.result.lease
  assert.equal((await callOperator(handler, { jobId, taskId: "render", action: "cancel" })).statusCode, 200)
  assert.equal(state().workflow.tasks[0].status, "cancelled")
  const stale = await call(handler, { jobId, taskId: "render", action: "heartbeat", leaseId: lease.leaseId, generation: lease.generation })
  assert.equal(stale.statusCode, 409)
  assert.equal((await call(handler, { jobId, taskId: "render", action: "cancel" })).statusCode, 401)
})

test("operator recovery reclaims only expired leases and advances the fencing generation", async () => {
  const { handler, state, setNow } = fixture()
  const first = await call(handler, { jobId, taskId: "render", action: "claim", durationMs: 1_000 })
  const firstLease = first.body.result.lease
  setNow("2026-12-21T00:00:02.000Z")
  const recovered = await callOperator(handler, { jobId, taskId: "render", action: "recover-expired" })
  assert.equal(recovered.statusCode, 200)
  assert.equal(state().workflow.tasks[0].status, "queued")
  assert.equal(state().workflow.tasks[0].leaseState.lease, null)
  const second = await call(handler, { jobId, taskId: "render", action: "claim", durationMs: 10_000 })
  assert.equal(second.statusCode, 200)
  assert.equal(second.body.result.lease.generation, firstLease.generation + 1)
})

test("operator actions are workspace-scoped and fail closed without the operator credential", async () => {
  const { handler, state } = fixture({
    authenticateOperator: async credential => credential === "operator-secret"
      ? { operatorId: "operator-a", workspaceId: "workspace:other" } : null
  })
  const denied = await callOperator(handler, { jobId, taskId: "render", action: "cancel" })
  assert.equal(denied.statusCode, 404)
  assert.equal(state().workflow.tasks[0].status, "queued")
  const missing = await callOperator(handler, { jobId, taskId: "render", action: "cancel" }, "")
  assert.equal(missing.statusCode, 401)
})

test("worker route rejects unsupported methods and unknown actions", async () => {
  const { handler } = fixture()
  assert.equal((await call(handler, {}, "worker-secret", "GET")).statusCode, 405)
  assert.equal((await call(handler, { jobId, taskId: "render", action: "delete" })).statusCode, 400)
})

test("completed worker task rejects duplicate completion without a second storage side effect", async () => {
  const { handler, state, getSuccessfulWrites } = fixture()
  const claimed = await call(handler, { jobId, taskId: "render", action: "claim" })
  const lease = claimed.body.result.lease
  const writesAfterClaim = getSuccessfulWrites()
  const output = { artifact: "private://render-once.mp4", checksum: "sha256:fixture" }
  const first = await call(handler, { jobId, taskId: "render", action: "complete", leaseId: lease.leaseId, generation: lease.generation, output })
  assert.equal(first.statusCode, 200)
  assert.equal(getSuccessfulWrites(), writesAfterClaim + 1)
  assert.deepEqual(state().workflow.tasks[0].output, output)
  const duplicate = await call(handler, { jobId, taskId: "render", action: "complete", leaseId: lease.leaseId, generation: lease.generation, output })
  assert.equal(duplicate.statusCode, 409)
  assert.equal(getSuccessfulWrites(), writesAfterClaim + 1)
  assert.deepEqual(state().workflow.tasks[0].output, output)
})

test("worker route executes a dependent render DAG on the existing canonical job record", async () => {
  const workflow = createWorkflow([{ id: "source" }, { id: "render", dependsOn: ["source"] }], 1, t0)
  const { handler, state, getSuccessfulWrites } = fixture({ workflow })
  const blocked = await call(handler, { jobId, taskId: "render", action: "claim" })
  assert.equal(blocked.statusCode, 409)
  assert.equal(state().workflow.tasks.find(task => task.id === "render").status, "queued")
  const sourceClaim = await call(handler, { jobId, taskId: "source", action: "claim" })
  assert.equal(sourceClaim.statusCode, 200)
  const sourceLease = sourceClaim.body.result.lease
  const sourceDone = await call(handler, { jobId, taskId: "source", action: "complete", leaseId: sourceLease.leaseId, generation: sourceLease.generation, output: { sourceRevision: 1 } })
  assert.equal(sourceDone.statusCode, 200)
  const renderClaim = await call(handler, { jobId, taskId: "render", action: "claim" })
  assert.equal(renderClaim.statusCode, 200)
  const renderLease = renderClaim.body.result.lease
  const renderDone = await call(handler, { jobId, taskId: "render", action: "complete", leaseId: renderLease.leaseId, generation: renderLease.generation, output: { artifact: "private://render-output.mp4", checksum: "sha256:fixture" } })
  assert.equal(renderDone.statusCode, 200)
  const finalJob = state()
  assert.equal(finalJob.workflow.status, "completed")
  assert.equal(finalJob.progress, 100)
  assert.equal(finalJob.workflow.tasks.every(task => task.status === "completed"), true)
  assert.equal(finalJob.workflow.tasks.find(task => task.id === "render").output.artifact, "private://render-output.mp4")
  assert.ok(finalJob.revision > 1)
  assert.equal(getSuccessfulWrites(), 6)
  assert.equal(finalJob.workspaceId, workspaceId)
  assert.equal(finalJob.ownerId, "owner-a")
})

test("RV-05 bounded simulation runs a dependency-gated DAG with one retry and terminal idempotency", async () => {
  const workflow = createWorkflow([
    { id: "ingest", maxAttempts: 1 },
    { id: "render", dependsOn: ["ingest"], maxAttempts: 2 },
    { id: "package", dependsOn: ["render"], maxAttempts: 1 }
  ], 1, t0)
  const { handler, state, getSuccessfulWrites } = fixture({ workflow })

  const blockedRender = await call(handler, { jobId, taskId: "render", action: "claim" })
  assert.equal(blockedRender.statusCode, 409)
  assert.equal(state().workflow.tasks.find(task => task.id === "render").status, "queued")

  const ingestClaim = await call(handler, { jobId, taskId: "ingest", action: "claim" })
  assert.equal(ingestClaim.statusCode, 200)
  const ingestLease = ingestClaim.body.result.lease
  const ingestDone = await call(handler, {
    jobId, taskId: "ingest", action: "complete",
    leaseId: ingestLease.leaseId, generation: ingestLease.generation,
    output: { sourceRevision: 4 }
  })
  assert.equal(ingestDone.statusCode, 200)

  const renderClaim = await call(handler, { jobId, taskId: "render", action: "claim" })
  assert.equal(renderClaim.statusCode, 200)
  const firstRenderLease = renderClaim.body.result.lease
  const retry = await call(handler, {
    jobId, taskId: "render", action: "fail",
    leaseId: firstRenderLease.leaseId, generation: firstRenderLease.generation,
    error: "Transient render worker interruption", retryable: true
  })
  assert.equal(retry.statusCode, 200)
  assert.equal(state().workflow.tasks.find(task => task.id === "render").status, "queued")

  const retryClaim = await call(handler, { jobId, taskId: "render", action: "claim" })
  assert.equal(retryClaim.statusCode, 200)
  const retryLease = retryClaim.body.result.lease
  assert.equal(retryLease.generation, firstRenderLease.generation + 1)
  const renderDone = await call(handler, {
    jobId, taskId: "render", action: "complete",
    leaseId: retryLease.leaseId, generation: retryLease.generation,
    output: { artifact: "simulated://rv05/render.mp4", checksum: "sha256:render-fixture" }
  })
  assert.equal(renderDone.statusCode, 200)

  const packageClaim = await call(handler, { jobId, taskId: "package", action: "claim" })
  assert.equal(packageClaim.statusCode, 200)
  const packageLease = packageClaim.body.result.lease
  const packageDone = await call(handler, {
    jobId, taskId: "package", action: "complete",
    leaseId: packageLease.leaseId, generation: packageLease.generation,
    output: { artifact: "simulated://rv05/package.zip", checksum: "sha256:package-fixture" }
  })
  assert.equal(packageDone.statusCode, 200)

  const final = state()
  assert.equal(final.workflow.status, "completed")
  assert.equal(final.progress, 100)
  assert.deepEqual(final.workflow.tasks.map(task => task.status), ["completed", "completed", "completed"])
  assert.equal(final.workflow.tasks.find(task => task.id === "render").attempt, 2)
  const writesAtCompletion = getSuccessfulWrites()
  const duplicate = await call(handler, {
    jobId, taskId: "package", action: "complete",
    leaseId: packageLease.leaseId, generation: packageLease.generation,
    output: { artifact: "simulated://rv05/package.zip", checksum: "sha256:package-fixture" }
  })
  assert.equal(duplicate.statusCode, 409)
  assert.equal(getSuccessfulWrites(), writesAtCompletion)
})
