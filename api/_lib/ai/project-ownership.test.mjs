import test from "node:test";
import assert from "node:assert/strict";
import { projectManifestBelongsToPrincipal } from "./project-ownership.ts";

const principal = { id: "user-a", workspaceId: "workspace-a" };

test("project ownership accepts exact project ID in the authenticated workspace", () => {
  assert.equal(projectManifestBelongsToPrincipal({
    project: { id: "11111111-1111-4111-8111-111111111111", workspaceId: "workspace-a", ownerId: "user-a" }
  }, "11111111-1111-4111-8111-111111111111", principal), true);
});

test("project ownership rejects another workspace", () => {
  assert.equal(projectManifestBelongsToPrincipal({
    project: { id: "11111111-1111-4111-8111-111111111111", workspaceId: "workspace-b" }
  }, "11111111-1111-4111-8111-111111111111", principal), false);
});

test("project ownership rejects mismatched IDs and malformed manifests", () => {
  assert.equal(projectManifestBelongsToPrincipal({
    project: { id: "22222222-2222-4222-8222-222222222222", workspaceId: "workspace-a" }
  }, "11111111-1111-4111-8111-111111111111", principal), false);
  assert.equal(projectManifestBelongsToPrincipal({}, "11111111-1111-4111-8111-111111111111", principal), false);
});

test("legacy unscoped projects are limited to the legacy single-admin workspace", () => {
  assert.equal(projectManifestBelongsToPrincipal({
    project: { id: "11111111-1111-4111-8111-111111111111" }
  }, "11111111-1111-4111-8111-111111111111", principal), false);
  assert.equal(projectManifestBelongsToPrincipal({
    project: { id: "11111111-1111-4111-8111-111111111111" }
  }, "11111111-1111-4111-8111-111111111111", {
    id: "legacy-admin", workspaceId: "workspace:single-admin"
  }), true);
});
