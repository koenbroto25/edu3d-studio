import test from "node:test"
import assert from "node:assert/strict"
import { createWorkflow } from "./job-orchestrator.ts"
import { createLeaseTask, claimTaskLease } from "./job-lease.ts"
import { createJobLeaseRuntime } from "./job-lease-runtime.ts"
import { createJobBlobLeaseStore } from "./job-blob-lease-store.ts"

const jobId = "123e4567-e89b-12d3-a456-426614174000"
const t0 = "2026-12-20T00:00:00.000Z"

function fixture(workflow = createWorkflow([{ id: "render" }, { id: "package", dependsOn: ["render"] }], 1, t0)) {
  let job = {
    id: jobId, title: "Existing render job", stage: "video", progress: 0,
    notes: ["preserve this note"], createdAt: t0, updatedAt: t0, revision: 1,
    metadata: { source: "canonical-job" }, ownerId: "owner-1", workflow
  }
  let etag = '"etag-1"'
  let counter = 1
  const paths = []
  const blob = {
    async get(path, options) {
      paths.push(path)
      assert.equal(options.access, "private")
      assert.equal(options.useCache, false)
      return { statusCode: 200, stream: new Response(JSON.stringify(job)).body, blob: { etag } }
    },
    async put(path, body, options) {
      paths.push(path)
      assert.equal(options.access, "private")
      assert.equal(options.allowOverwrite, true)
      if (options.ifMatch !== etag) {
        const error = new Error("Blob ETag precondition failed")
        error.name = "BlobPreconditionFailedError"
        throw error
      }
      job = JSON.parse(body)
      etag = '"etag-' + (++counter) + '"'
    }
  }
  return {
    paths,
    store: createJobBlobLeaseStore(jobId, blob),
    getJob: () => structuredClone(job),
    mutateJob(mutator) { job = mutator(structuredClone(job)); etag = '"etag-' + (++counter) + '"' }
  }
}

function runtimeFor(store) {
  let now = t0
  let leaseCounter = 0
  return {
    runtime: createJobLeaseRuntime({
      store,
      authenticator: {
        async authenticate(credential) {
          if (credential === "worker-token") return { workerId: "worker-a" }
          if (credential === "worker-token-b") return { workerId: "worker-b" }
          throw new Error("Unauthorized worker")
        }
      },
      operatorAuthenticator: { async authorize(value) { return value === "operator-token" } },
      createLeaseId: () => "lease-id-" + String(++leaseCounter).padStart(4, "0"),
      now: () => now
    }),
    setNow(value) { now = value }
  }
}

test("writes lease transitions inside the existing private job record and advances its revision", async () => {
  const f = fixture()
  const { runtime, setNow } = runtimeFor(f.store)
  await runtime.createTask("render")
  const claim = await runtime.claimTask("render", "worker-token", 10_000)
  setNow("2026-12-20T00:00:02.000Z")
  await runtime.checkpointTask("render", "worker-token", claim.lease.leaseId, claim.lease.generation, { cueIndex: 2 })
  setNow("2026-12-20T00:00:03.000Z")
  await runtime.heartbeatTask("render", "worker-token", claim.lease.leaseId, claim.lease.generation, 10_000)
  setNow("2026-12-20T00:00:04.000Z")
  const completed = await runtime.completeTask("render", "worker-token", claim.lease.leaseId, claim.lease.generation, { artifactId: "private-render" })
  const job = f.getJob()
  assert.equal(completed.status, "completed")
  assert.equal(job.revision, 6)
  assert.equal(job.workflow.tasks[0].leaseState.status, "completed")
  assert.deepEqual(job.workflow.tasks[0].checkpoint, { cueIndex: 2 })
  assert.equal(job.workflow.tasks[0].output.artifactId, "private-render")
  assert.equal(job.workflow.tasks[0].status, "completed")
  assert.equal(job.workflow.tasks[1].status, "queued")
  assert.equal(job.progress, 50)
  assert.equal(job.ownerId, "owner-1")
  assert.deepEqual(job.notes, ["preserve this note"])
  assert.equal(new Set(f.paths).size, 1)
  assert.ok(f.paths.every(path => path === "edu3d/jobs/" + jobId + ".json"))
})

test("two writers using one ETag cannot both commit a lease generation", async () => {
  const f = fixture()
  assert.equal(await f.store.compareAndSwap("render", null, createLeaseTask("render", 3, t0)), true)
  const snapshot = await f.store.read("render")
  const first = claimTaskLease(snapshot.state, "worker-a", "lease-id-0001", t0, 10_000, true).state
  const second = claimTaskLease(snapshot.state, "worker-b", "lease-id-0002", t0, 10_000, true).state
  const results = await Promise.all([
    f.store.compareAndSwap("render", snapshot.versionToken, first),
    f.store.compareAndSwap("render", snapshot.versionToken, second)
  ])
  assert.equal(results.filter(Boolean).length, 1)
  assert.equal(results.filter(value => !value).length, 1)
  assert.equal(f.getJob().revision, 3)
})

test("stale ETag and unknown task fail closed without overwriting the canonical job", async () => {
  const f = fixture()
  await f.store.compareAndSwap("render", null, createLeaseTask("render", 3, t0))
  const snapshot = await f.store.read("render")
  f.mutateJob(job => ({ ...job, notes: [...job.notes, "another writer"] }))
  const next = claimTaskLease(snapshot.state, "worker-a", "lease-id-0001", t0, 10_000, true).state
  assert.equal(await f.store.compareAndSwap("render", snapshot.versionToken, next), false)
  assert.equal(await f.store.read("not-a-workflow-task"), null)
  assert.deepEqual(f.getJob().notes, ["preserve this note", "another writer"])
})


test("expired lease is recovered after runtime restart and fences the old worker generation", async () => {
  const f = fixture()
  const firstRuntime = runtimeFor(f.store)
  await firstRuntime.runtime.createTask("render")
  const firstClaim = await firstRuntime.runtime.claimTask("render", "worker-token", 1000)
  firstRuntime.setNow("2026-12-20T00:00:02.000Z")

  const restartedRuntime = runtimeFor(f.store)
  restartedRuntime.setNow("2026-12-20T00:00:02.000Z")
  const recovered = await restartedRuntime.runtime.recoverExpiredTask("render", "operator-token")
  assert.equal(recovered.status, "queued")
  assert.equal(recovered.lease, null)

  const secondClaim = await restartedRuntime.runtime.claimTask("render", "worker-token-b", 10_000)
  assert.equal(secondClaim.lease.generation, firstClaim.lease.generation + 1)
  await assert.rejects(
    () => restartedRuntime.runtime.completeTask("render", "worker-token", firstClaim.lease.leaseId, firstClaim.lease.generation, { artifactId: "stale-after-restart" }),
    /stale ditolak/
  )
  assert.equal(f.getJob().workflow.tasks[0].leaseState.lease.workerId, "worker-b")
})

test("lease checkpoint survives runtime reconstruction and can be completed after restart", async () => {
  const f = fixture()
  const firstRuntime = runtimeFor(f.store)
  await firstRuntime.runtime.createTask("render")
  const claim = await firstRuntime.runtime.claimTask("render", "worker-token", 10_000)
  firstRuntime.setNow("2026-12-20T00:00:02.000Z")
  await firstRuntime.runtime.checkpointTask("render", "worker-token", claim.lease.leaseId, claim.lease.generation, { cueIndex: 4 })
  const restartedRuntime = runtimeFor(f.store)
  restartedRuntime.setNow("2026-12-20T00:00:03.000Z")
  const completed = await restartedRuntime.runtime.completeTask("render", "worker-token", claim.lease.leaseId, claim.lease.generation, { artifactId: "resumed-render" })
  assert.equal(completed.status, "completed")
  assert.deepEqual(f.getJob().workflow.tasks[0].leaseState.checkpoint, { cueIndex: 4 })
  assert.equal(f.getJob().workflow.tasks[0].output.artifactId, "resumed-render")
})

test("CAS refuses a dependent task claim until every prerequisite is complete", async () => {
  const workflow = createWorkflow([{ id: "source" }, { id: "render", dependsOn: ["source"] }], 1, t0)
  const f = fixture(workflow)
  const { runtime } = runtimeFor(f.store)
  await runtime.createTask("render")
  await assert.rejects(() => runtime.claimTask("render", "worker-token", 10_000), /Lease state berubah bersamaan/)
  assert.equal(f.getJob().workflow.tasks.find(task => task.id === "render").status, "queued")

  f.mutateJob(job => ({
    ...job,
    workflow: {
      ...job.workflow,
      tasks: job.workflow.tasks.map(task => task.id === "source" ? { ...task, status: "completed" } : task)
    }
  }))
  const claim = await runtime.claimTask("render", "worker-token", 10_000)
  assert.equal(claim.lease.workerId, "worker-a")
})

test("CAS enforces maxConcurrent against the same persisted job snapshot", async () => {
  const workflow = createWorkflow([{ id: "one" }, { id: "two" }], 1, t0)
  workflow.maxConcurrent = 1
  const f = fixture(workflow)
  const { runtime } = runtimeFor(f.store)
  await runtime.createTask("one")
  await runtime.createTask("two")
  const first = await runtime.claimTask("one", "worker-token", 10_000)
  assert.ok(first.lease)
  await assert.rejects(() => runtime.claimTask("two", "worker-token-b", 10_000), /Lease state berubah bersamaan/)
  assert.equal(f.getJob().workflow.tasks.filter(task => task.status === "running").length, 1)
  assert.equal(f.getJob().workflow.tasks.find(task => task.id === "two").status, "queued")
})

test("CAS fails closed for malformed persisted dependency metadata", async () => {
  const workflow = createWorkflow([{ id: "source" }, { id: "render" }], 1, t0)
  const f = fixture(workflow)
  const { runtime } = runtimeFor(f.store)
  await runtime.createTask("render")
  f.mutateJob(job => ({
    ...job,
    workflow: {
      ...job.workflow,
      tasks: job.workflow.tasks.map(task => task.id === "render" ? { ...task, dependsOn: "source" } : task)
    }
  }))
  await assert.rejects(() => runtime.claimTask("render", "worker-token", 10_000), /Lease state berubah bersamaan/)
  assert.equal(f.getJob().workflow.tasks.find(task => task.id === "render").status, "queued")
})

test("CAS preserves the workflow-v1 default concurrency of two when the field is absent", async () => {
  const workflow = createWorkflow([{ id: "one" }, { id: "two" }, { id: "three" }], 1, t0)
  delete workflow.maxConcurrent
  const f = fixture(workflow)
  const { runtime } = runtimeFor(f.store)
  for (const taskId of ["one", "two", "three"]) await runtime.createTask(taskId)
  assert.ok((await runtime.claimTask("one", "worker-token", 10_000)).lease)
  assert.ok((await runtime.claimTask("two", "worker-token-b", 10_000)).lease)
  await assert.rejects(() => runtime.claimTask("three", "worker-token-b", 10_000), /Lease state berubah bersamaan/)
  assert.equal(f.getJob().workflow.tasks.filter(task => task.status === "running").length, 2)
})
