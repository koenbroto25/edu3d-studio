import test from "node:test";
import assert from "node:assert/strict";
import { AiGenerationJobRepository, IdempotencyConflictError } from "./ai-generation-jobs.ts";

const principal = { id: "owner-a", workspaceId: "workspace-a" };
const request = {
  brief: { title: "Matter", brief: "Explain states of matter", language: "en" },
  projectId: "project-a"
};

function repositoryWith(results) {
  const calls = [];
  const db = {
    async query(sql, params) {
      calls.push({ sql, params });
      return { rows: results.shift() ?? [], rowCount: 0 };
    }
  };
  return { repository: new AiGenerationJobRepository(db), calls };
}

test("RLS-hidden workspace idempotency collision returns a generic conflict", async () => {
  const { repository, calls } = repositoryWith([[], []]);
  await assert.rejects(
    repository.enqueue(principal, "workspace-key-123", request),
    IdempotencyConflictError
  );
  assert.equal(calls.length, 2);
  assert.match(calls[0].sql, /ON CONFLICT \(workspace_id,idempotency_key\) DO NOTHING/);
  assert.match(calls[1].sql, /WHERE workspace_id=\$1 AND idempotency_key=\$2/);
});

test("same key with a different visible request hash returns conflict", async () => {
  const { repository } = repositoryWith([[], [{
    id: "existing-job", request_hash: "0".repeat(64), status: "queued"
  }]]);
  await assert.rejects(
    repository.enqueue(principal, "workspace-key-456", request),
    IdempotencyConflictError
  );
});

test("same key and same request returns the existing job", async () => {
  const { repository } = repositoryWith([[], [{
    id: "existing-job", request_hash: "placeholder"
  }]]);
  // The request hash is computed from the canonical serialized request by the repository.
  const { repository: freshRepository } = repositoryWith([[], []]);
  const crypto = globalThis.crypto;
  const serialized = JSON.stringify(request);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(serialized));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const same = repositoryWith([[], [{
    id: "existing-job", request_hash: hash, status: "queued"
  }]]);
  const result = await same.repository.enqueue(principal, "workspace-key-789", request);
  assert.equal(result.created, false);
  assert.equal(result.job.id, "existing-job");
  void repository;
  void freshRepository;
});
