import test from "node:test";
import assert from "node:assert/strict";
import { AiGenerationJobRepository, LeaseLostError } from "./ai-generation-jobs.ts";

function fakeDb(rows) {
  const calls = [];
  return {
    calls,
    db: {
      async query(sql, params) {
        calls.push({ sql, params });
        return { rows, rowCount: rows.length };
      }
    }
  };
}

test("stale worker failure update is fenced and reported as lease loss", async () => {
  const { db, calls } = fakeDb([]);
  const repository = new AiGenerationJobRepository(db);

  await assert.rejects(
    repository.fail("job-id", "worker-old", "00000000-0000-4000-8000-000000000001", "AI_FAILED", true),
    LeaseLostError
  );

  assert.match(calls[0].sql, /locked_by=\$2 AND lease_token=\$3::uuid/);
  assert.match(calls[0].sql, /RETURNING id/);
  assert.deepEqual(calls[0].params, [
    "job-id", "worker-old", "00000000-0000-4000-8000-000000000001", "AI_FAILED", true
  ]);
});

test("current lease holder may record a retryable failure", async () => {
  const { db } = fakeDb([{ id: "job-id" }]);
  const repository = new AiGenerationJobRepository(db);

  await assert.doesNotReject(
    repository.fail("job-id", "worker-current", "00000000-0000-4000-8000-000000000002", "AI_FAILED", true)
  );
});

test("stale lease cannot heartbeat, checkpoint, advance, or finalize a job", async () => {
  const { db, calls } = fakeDb([]);
  const repository = new AiGenerationJobRepository(db);
  const lease = "00000000-0000-4000-8000-000000000003";

  await assert.rejects(repository.heartbeat("job-id", "worker-old", lease), LeaseLostError);
  await assert.rejects(repository.saveCheckpoint({
    jobId: "job-id", workspaceId: "workspace-a", workerId: "worker-old", leaseToken: lease,
    stage: "classify", input: { brief: "x" }, output: { kind: "lesson" },
    modelId: "test-model", promptId: "test.prompt", promptVersion: 1
  }), LeaseLostError);
  await assert.rejects(repository.updateProgress("job-id", "worker-old", lease, "classify", 22), LeaseLostError);
  await assert.rejects(repository.finish("job-id", "worker-old", lease, { ok: true }), LeaseLostError);

  assert.equal(calls.length, 4);
  for (const call of calls) {
    assert.match(call.sql, /lease_token=\$\d+::uuid/);
    assert.ok(call.params.includes(lease));
  }
});

test("lease recovery uses the configured stale-heartbeat threshold", async () => {
  const { db, calls } = fakeDb([{ id: "expired-job" }]);
  const repository = new AiGenerationJobRepository(db);

  const recovered = await repository.recoverExpiredLeases(45);

  assert.equal(recovered, 1);
  assert.match(calls[0].sql, /heartbeat_at < now\(\)-make_interval\(secs => \$1\)/);
  assert.deepEqual(calls[0].params, [45]);
});

test("lease recovery clamps invalidly large timeout values", async () => {
  const { db, calls } = fakeDb([]);
  const repository = new AiGenerationJobRepository(db);

  await repository.recoverExpiredLeases(99999);

  assert.deepEqual(calls[0].params, [3600]);
});
