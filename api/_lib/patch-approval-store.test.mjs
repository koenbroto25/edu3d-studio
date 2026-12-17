import test from "node:test";
import assert from "node:assert/strict";
import { BlobPatchApprovalStore } from "./patch-approval-store.ts";

function fakeBlob() {
  const records = new Map(); let version = 0; let failNextConditional = false;
  return {
    records,
    forceNextEtagConflict() { failNextConditional = true; },
    async head(path) { const item = records.get(path); return item ? { etag: item.etag } : null; },
    async get(path) {
      const item = records.get(path);
      return item ? { statusCode: 200, stream: new Response(item.body).body } : null;
    },
    async put(path, body, options) {
      const current = records.get(path);
      if (options.allowOverwrite === false && current) throw new Error("already exists");
      if (options.ifMatch && failNextConditional) { failNextConditional = false; throw new Error("etag conflict"); }
      if (options.ifMatch && current?.etag !== options.ifMatch) throw new Error("etag conflict");
      if (options.ifMatch && !current) throw new Error("missing");
      records.set(path, { body, etag: "etag-" + (++version) });
    }
  };
}
const record = (id = "store-case-01", status = "pending") => ({
  proposal: { proposalId: id, patchRef: "patch-proposal/" + id, files: ["docs/a.md"], patchBytes: 12 },
  proposerId: "user:proposer", status, createdAt: "2026-12-17T00:00:00.000Z",
  expiresAt: "2026-12-18T00:00:00.000Z", revision: 1
});

test("private patch approval store creates and reads identity-checked records", async () => {
  const blob = fakeBlob();
  const store = new BlobPatchApprovalStore(blob);
  await store.create(record());
  assert.equal((await store.read("store-case-01")).status, "pending");
  await assert.rejects(() => store.create(record()), /already exists/);
  await assert.rejects(() => store.read("../escape"), /Invalid patch proposal ID/);
});

test("private patch approval store uses conditional ETag writes", async () => {
  const blob = fakeBlob();
  const store = new BlobPatchApprovalStore(blob);
  await store.create(record());
  await store.save({ ...record("store-case-01", "approved"), revision: 2 });
  assert.equal((await store.read("store-case-01")).status, "approved");
  const path = "edu3d/orchestration/patch-approvals/store-case-01.json";
  blob.forceNextEtagConflict();
  await assert.rejects(() => store.save({ ...record("store-case-01", "rejected"), revision: 3 }), /etag conflict/);
});

test("private patch approval store rejects a stale revision even when a new ETag exists", async () => {
  const blob = fakeBlob();
  const store = new BlobPatchApprovalStore(blob);
  await store.create(record("store-revision-01"));
  const winner = { ...record("store-revision-01", "approved"), revision: 2 };
  await store.save(winner);
  const stale = { ...record("store-revision-01", "rejected"), revision: 2 };
  await assert.rejects(() => store.save(stale), /revision conflict/i);
  assert.equal((await store.read("store-revision-01")).status, "approved");
});
