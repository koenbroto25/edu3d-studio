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
