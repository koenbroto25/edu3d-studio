import test from "node:test";
import assert from "node:assert/strict";
import { createOrchestrationHandler } from "../orchestration.ts";
import { createEdu3dPilotPlan, createRunRecord } from "./orchestration.ts";

function response() {
  return {
    statusCode: 200, headers: {}, body: undefined,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    json(value) { this.body = value; },
    end() {}
  };
}
function memoryStore() {
  const records = new Map();
  return {
    records,
    async create(record) { if (records.has(record.runId)) throw new Error("duplicate"); records.set(record.runId, structuredClone(record)); },
    async save(record) { records.set(record.runId, structuredClone(record)); },
    async read(id) { return records.has(id) ? structuredClone(records.get(id)) : null; }
  };
}
const admin = { id: "user:owner-1", role: "admin", workspaceId: "workspace-1" };

test("authenticated admin can start and retrieve a workspace-owned mock pilot", async () => {
  const store = memoryStore();
  const handler = createOrchestrationHandler({ enabled: true, resolvePrincipal: async () => admin, createStore: () => store });
  const post = response();
  await handler({ method: "POST", headers: {}, body: { action: "pilot" } }, post);
  assert.equal(post.statusCode, 201);
  assert.equal(post.body.run.status, "succeeded");
  assert.equal(post.body.run.ownerId, admin.id);
  assert.equal(post.body.run.workspaceId, admin.workspaceId);
  const get = response();
  await handler({ method: "GET", headers: {}, query: { id: post.body.run.runId } }, get);
  assert.equal(get.statusCode, 200);
  assert.equal(get.body.run.status, "succeeded");
  assert.equal(get.headers["Cache-Control"], "no-store");
  const otherWorkspace = createOrchestrationHandler({
    enabled: true, resolvePrincipal: async () => ({ id: "user:other", role: "admin", workspaceId: "workspace-other" }), createStore: () => store
  });
  const isolated = response();
  await otherWorkspace({ method: "GET", headers: {}, query: { id: post.body.run.runId } }, isolated);
  assert.equal(isolated.statusCode, 404);
});

test("API is fail-closed when disabled, unauthorized, wrong role or wrong workspace", async () => {
  const store = memoryStore();
  const disabled = createOrchestrationHandler({ enabled: false, resolvePrincipal: async () => admin, createStore: () => store });
  const notFound = response();
  await disabled({ method: "POST", headers: {}, body: { action: "pilot" } }, notFound);
  assert.equal(notFound.statusCode, 404);

  const unauthorized = createOrchestrationHandler({ enabled: true, resolvePrincipal: async () => null, createStore: () => store });
  const denied = response();
  await unauthorized({ method: "POST", headers: {}, body: { action: "pilot" } }, denied);
  assert.equal(denied.statusCode, 401);

  const service = createOrchestrationHandler({ enabled: true, resolvePrincipal: async () => ({ ...admin, role: "service" }), createStore: () => store });
  const forbidden = response();
  await service({ method: "POST", headers: {}, body: { action: "pilot" } }, forbidden);
  assert.equal(forbidden.statusCode, 403);

  const handler = createOrchestrationHandler({ enabled: true, resolvePrincipal: async () => admin, createStore: () => store });
  const badAction = response();
  await handler({ method: "POST", headers: {}, body: { action: "execute-arbitrary-plan" } }, badAction);
  assert.equal(badAction.statusCode, 400);

  const wrongWorkspace = response();
  await handler({ method: "GET", headers: {}, query: { id: "missing-run" } }, wrongWorkspace);
  assert.equal(wrongWorkspace.statusCode, 404);
});

test("admin can resume only their own interrupted pilot checkpoint", async () => {
  const store = memoryStore();
  const plan = createEdu3dPilotPlan("api-resume-pilot");
  const checkpoint = createRunRecord(plan);
  checkpoint.ownerId = admin.id;
  checkpoint.workspaceId = admin.workspaceId;
  checkpoint.status = "running";
  checkpoint.tasks["lane-a-manifest"].status = "running";
  checkpoint.tasks["lane-a-manifest"].attempts = 1;
  store.records.set(checkpoint.runId, structuredClone(checkpoint));
  const handler = createOrchestrationHandler({ enabled: true, resolvePrincipal: async () => admin, createStore: () => store });
  const post = response();
  await handler({ method: "POST", headers: {}, body: { action: "resume", runId: checkpoint.runId } }, post);
  assert.equal(post.statusCode, 200);
  assert.equal(post.body.run.status, "succeeded");
  assert.equal(post.body.run.runId, checkpoint.runId);
  assert.ok(post.body.run.events.some(item => item.type === "run.resumed"));

  const otherOwner = createOrchestrationHandler({
    enabled: true,
    resolvePrincipal: async () => ({ id: "user:other-admin", role: "admin", workspaceId: admin.workspaceId }),
    createStore: () => store
  });
  const denied = response();
  await otherOwner({ method: "POST", headers: {}, body: { action: "resume", runId: checkpoint.runId } }, denied);
  assert.equal(denied.statusCode, 404);
});
