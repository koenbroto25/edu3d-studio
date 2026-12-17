import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { createProjectManifest } from "../src/domain/project-manifest.ts";
import { publishAiProjectManifest } from "./ai-project-persistence.mjs";

function makeManifest(projectId) {
  const manifest = createProjectManifest({
    title: "States of Matter", brief: "A validated AI-generated learning project.", kind: "custom", language: "en"
  });
  manifest.project.id = projectId;
  return manifest;
}

function createMemoryBlobStore() {
  const objects = new Map();
  let beforeCurrentPut;
  return {
    objects,
    setBeforeCurrentPut(callback) { beforeCurrentPut = callback; },
    async get(path) {
      const item = objects.get(path);
      return item ? { statusCode: 200, stream: new Response(item.body).body } : null;
    },
    async head(path) {
      const item = objects.get(path);
      return item ? { etag: item.etag } : null;
    },
    async put(path, body, options) {
      if (path.endsWith("/current.json") && beforeCurrentPut) {
        const callback = beforeCurrentPut;
        beforeCurrentPut = undefined;
        await callback(objects, path);
      }
      const current = objects.get(path);
      if (options.ifMatch && current?.etag !== options.ifMatch) {
        const error = new Error("precondition failed"); error.name = "PreconditionFailed"; throw error;
      }
      if (!options.allowOverwrite && current) {
        const error = new Error("precondition failed"); error.name = "PreconditionFailed"; throw error;
      }
      const value = String(body);
      objects.set(path, { body: value, etag: createHash("sha256").update(value).digest("hex") });
      return { pathname: path };
    }
  };
}

const workspaceId = "workspace-e2e";
const ownerId = "owner-e2e";

test("AI manifest publisher writes private revision/current with checksum and supports exact retry", async () => {
  const storage = createMemoryBlobStore();
  const projectId = randomUUID();
  const jobId = randomUUID();
  const manifest = makeManifest(projectId);
  const first = await publishAiProjectManifest({ manifest, jobId, workspaceId, ownerId, storage });
  assert.equal(first.revision, 1);
  assert.equal(first.idempotentReplay, false);
  const current = JSON.parse(storage.objects.get(first.currentPath).body);
  assert.equal(current.project.ownerId, ownerId);
  assert.equal(current.project.workspaceId, workspaceId);
  assert.equal(current.project.id, projectId);
  assert.equal(current.revision, 1);
  assert.equal(first.sha256, createHash("sha256").update(JSON.stringify(current)).digest("hex"));
  assert.ok(storage.objects.has(first.revisionPath));

  const replay = await publishAiProjectManifest({ manifest, jobId, workspaceId, ownerId, storage });
  assert.equal(replay.idempotentReplay, true);
  assert.equal(replay.revision, 1);
  assert.equal(JSON.parse(storage.objects.get(first.currentPath).body).revision, 1);
});

test("AI manifest publisher advances an existing project revision without changing its owner", async () => {
  const storage = createMemoryBlobStore();
  const projectId = randomUUID();
  const first = await publishAiProjectManifest({
    manifest: makeManifest(projectId), jobId: randomUUID(), workspaceId, ownerId, storage
  });
  const second = await publishAiProjectManifest({
    manifest: makeManifest(projectId), jobId: randomUUID(), workspaceId, ownerId, storage
  });
  const current = JSON.parse(storage.objects.get(first.currentPath).body);
  assert.equal(second.revision, 2);
  assert.equal(current.revision, 2);
  assert.equal(current.project.ownerId, ownerId);
});

test("AI manifest publisher refuses cross-workspace overwrite", async () => {
  const storage = createMemoryBlobStore();
  const projectId = randomUUID();
  const first = await publishAiProjectManifest({
    manifest: makeManifest(projectId), jobId: randomUUID(), workspaceId, ownerId, storage
  });
  await assert.rejects(
    publishAiProjectManifest({
      manifest: makeManifest(projectId), jobId: randomUUID(), workspaceId: "other-workspace", ownerId: "other-owner", storage
    }),
    /AI_PROJECT_MANIFEST_OWNERSHIP_CONFLICT/
  );
  assert.equal(JSON.parse(storage.objects.get(first.currentPath).body).revision, 1);
});

test("AI manifest publisher uses the observed etag and refuses a concurrent current revision change", async () => {
  const storage = createMemoryBlobStore();
  const projectId = randomUUID();
  const first = await publishAiProjectManifest({
    manifest: makeManifest(projectId), jobId: randomUUID(), workspaceId, ownerId, storage
  });
  storage.setBeforeCurrentPut(async (objects, path) => {
    const prior = objects.get(path);
    const body = JSON.stringify({ ...JSON.parse(prior.body), revision: 99 });
    objects.set(path, { body, etag: createHash("sha256").update(body).digest("hex") });
  });
  await assert.rejects(
    publishAiProjectManifest({
      manifest: makeManifest(projectId), jobId: randomUUID(), workspaceId, ownerId, storage
    }),
    /AI_PROJECT_CURRENT_REVISION_CONFLICT/
  );
  assert.equal(JSON.parse(storage.objects.get(first.currentPath).body).revision, 99);
});
