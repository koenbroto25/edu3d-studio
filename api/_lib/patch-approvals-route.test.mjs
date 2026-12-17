import test from "node:test";
import assert from "node:assert/strict";
import { createPatchApprovalHandler } from "../patch-approvals.ts";

function response() {
  return { statusCode: 200, headers: {}, body: undefined,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    json(value) { this.body = value; }, end() {} };
}
function memoryStore() {
  const records = new Map();
  return { records,
    async create(record) { if (records.has(record.proposal.proposalId)) throw new Error("already exists"); records.set(record.proposal.proposalId, structuredClone(record)); },
    async read(id) { return records.has(id) ? structuredClone(records.get(id)) : null; },
    async save(record) { if (!records.has(record.proposal.proposalId)) throw new Error("missing"); records.set(record.proposal.proposalId, structuredClone(record)); }
  };
}
const admin = { id: "user:admin-1", role: "admin", workspaceId: "workspace-1" };
const proposal = (id) => ({ proposalId: id, candidateHead: "a".repeat(40), allowedPaths: ["docs"], patch: "--- a/docs/guide.md\n+++ b/docs/guide.md\n-old\n+new\n" });

test("patch approval API persists submissions and enforces separation of duties", async () => {
  const store = memoryStore();
  const handler = createPatchApprovalHandler({ enabled: true, resolvePrincipal: async () => admin, createStore: () => store });
  const submit = response();
  await handler({ method: "POST", headers: {}, body: { action: "submit", proposal: proposal("approval-api-001") } }, submit);
  assert.equal(submit.statusCode, 201);
  assert.equal(submit.body.record.status, "pending");
  const self = response();
  await handler({ method: "POST", headers: {}, body: { action: "decide", proposalId: "approval-api-001", decision: "approved" } }, self);
  assert.equal(self.statusCode, 409);
  const reviewerHandler = createPatchApprovalHandler({
    enabled: true, resolvePrincipal: async () => ({ ...admin, id: "user:reviewer-2" }), createStore: () => store
  });
  const decision = response();
  await reviewerHandler({ method: "POST", headers: {}, body: { action: "decide", proposalId: "approval-api-001", decision: "approved" } }, decision);
  assert.equal(decision.statusCode, 200);
  assert.equal(decision.body.record.status, "approved");
  const duplicate = response();
  await reviewerHandler({ method: "POST", headers: {}, body: { action: "decide", proposalId: "approval-api-001", decision: "rejected" } }, duplicate);
  assert.equal(duplicate.statusCode, 409);
});

test("patch approval API refuses client-supplied verification and fails closed without trusted evidence", async () => {
  const store = memoryStore();
  const handler = createPatchApprovalHandler({ enabled: true, resolvePrincipal: async () => admin, createStore: () => store });
  const submit = response();
  await handler({ method: "POST", headers: {}, body: { action: "submit", proposal: proposal("approval-api-002") } }, submit);
  const attempt = response();
  await handler({ method: "POST", headers: {}, body: {
    action: "auto-approve", proposalId: "approval-api-002",
    ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true
  } }, attempt);
  assert.equal(attempt.statusCode, 503);
  assert.equal((await store.read("approval-api-002")).status, "pending");
});

test("patch approval API auto-approves only with injected server-verified evidence", async () => {
  const store = memoryStore();
  const handler = createPatchApprovalHandler({
    enabled: true, resolvePrincipal: async () => admin, createStore: () => store,
    getVerifiedEvidence: async () => ({
      failureCategory: "test", ciPassed: true, securityScanPassed: true,
      dependencyAuditPassed: true, exactHeadVerified: true
    })
  });
  const submit = response();
  await handler({ method: "POST", headers: {}, body: { action: "submit", proposal: proposal("approval-api-003") } }, submit);
  const approve = response();
  await handler({ method: "POST", headers: {}, body: { action: "auto-approve", proposalId: "approval-api-003" } }, approve);
  assert.equal(approve.statusCode, 200);
  assert.equal(approve.body.status, "auto-approved");
  assert.equal(approve.body.record.status, "approved");
  assert.equal(approve.body.record.decision.reviewerId, "system:auto-policy:v1");
});

test("patch approval API is disabled by default and rejects non-admin users", async () => {
  const store = memoryStore();
  const disabled = createPatchApprovalHandler({ enabled: false, resolvePrincipal: async () => admin, createStore: () => store });
  const hidden = response();
  await disabled({ method: "GET", headers: {}, query: { id: "missing" } }, hidden);
  assert.equal(hidden.statusCode, 404);
  const service = createPatchApprovalHandler({
    enabled: true, resolvePrincipal: async () => ({ ...admin, role: "service" }), createStore: () => store
  });
  const denied = response();
  await service({ method: "POST", headers: {}, body: { action: "submit", proposal: proposal("approval-api-004") } }, denied);
  assert.equal(denied.statusCode, 403);
});

test("patch approval API hides records from a different workspace", async () => {
  const store = memoryStore();
  const ownerHandler = createPatchApprovalHandler({ enabled: true, resolvePrincipal: async () => admin, createStore: () => store });
  const submit = response();
  await ownerHandler({ method: "POST", headers: {}, body: { action: "submit", proposal: proposal("approval-api-workspace") } }, submit);
  const otherWorkspace = createPatchApprovalHandler({
    enabled: true,
    resolvePrincipal: async () => ({ id: "user:other", role: "admin", workspaceId: "workspace-other" }),
    createStore: () => store
  });
  const read = response();
  await otherWorkspace({ method: "GET", headers: {}, query: { id: "approval-api-workspace" } }, read);
  assert.equal(read.statusCode, 404);
  const decide = response();
  await otherWorkspace({ method: "POST", headers: {}, body: { action: "decide", proposalId: "approval-api-workspace", decision: "approved" } }, decide);
  assert.equal(decide.statusCode, 404);
  assert.equal((await store.read("approval-api-workspace")).status, "pending");
});

test("patch approval revalidates evidence and rejects a queue record changed during verification", async () => {
  const store = memoryStore();
  const handler = createPatchApprovalHandler({
    enabled: true, resolvePrincipal: async () => admin, createStore: () => store,
    getVerifiedEvidence: async () => {
      const current = store.records.get("approval-race-001");
      if (!current) return null;
      if (current.revision === 1) {
        store.records.set("approval-race-001", { ...current, revision: 2, candidateHead: "b".repeat(40) });
      }
      return { failureCategory: "test", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
    }
  });
  const submit = response();
  await handler({ method: "POST", headers: {}, body: { action: "submit", proposal: proposal("approval-race-001") } }, submit);
  assert.equal(submit.statusCode, 201);
  const attempt = response();
  await handler({ method: "POST", headers: {}, body: { action: "auto-approve", proposalId: "approval-race-001" } }, attempt);
  assert.equal(attempt.statusCode, 409);
  assert.equal((await store.read("approval-race-001")).status, "pending");
  assert.equal((await store.read("approval-race-001")).candidateHead, "b".repeat(40));
});

test("patch approval submission validates an optional originating workflow run ID", async () => {
  const store = memoryStore();
  const handler = createPatchApprovalHandler({ enabled: true, resolvePrincipal: async () => admin, createStore: () => store });
  const invalid = response();
  await handler({ method: "POST", headers: {}, body: { action: "submit", proposal: { ...proposal("approval-origin-invalid"), originRunId: -1 } } }, invalid);
  assert.equal(invalid.statusCode, 400);
});
