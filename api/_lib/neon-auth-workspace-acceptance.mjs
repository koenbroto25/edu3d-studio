import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { inspectNeonIdentityToken } from "./neon-auth.ts";
import { createProjectManifest, validateProjectManifest } from "../../src/domain/project-manifest.ts";
import projectsHandler from "../projects.ts";

const required = ["NEON_AUTH_BASE_URL","NEON_AUTH_JWKS_URL","NEON_AUTH_ISSUER","DATABASE_URL",
  "EDU3D_AUTH_UAT_USER_A_TOKEN","EDU3D_AUTH_UAT_USER_B_TOKEN",
  "EDU3D_AUTH_UAT_WORKSPACE_A_ID","EDU3D_AUTH_UAT_WORKSPACE_B_ID","BLOB_READ_WRITE_TOKEN"];
for (const key of required) if (!process.env[key]) throw new Error("MISSING_REQUIRED_UAT_SETTING:" + key);
if (process.env.EDU3D_AUTH_UAT_CONFIRM !== "I_CONFIRM_DISPOSABLE_NEON_AUTH") throw new Error("EXPLICIT_DISPOSABLE_AUTH_CONFIRMATION_REQUIRED");
if (process.env.EDU3D_AUTH_UAT_ENVIRONMENT !== "isolated") throw new Error("REFUSING_NON_ISOLATED_AUTH_ENVIRONMENT");
if (process.env.EDU3D_BLOB_ACCEPTANCE_CONFIRM !== "I_CONFIRM_ISOLATED_BLOB_STORE") throw new Error("EXPLICIT_DISPOSABLE_BLOB_CONFIRMATION_REQUIRED");
if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") throw new Error("REFUSING_PRODUCTION_ACCEPTANCE_TARGET");

const workspaceA = process.env.EDU3D_AUTH_UAT_WORKSPACE_A_ID;
const workspaceB = process.env.EDU3D_AUTH_UAT_WORKSPACE_B_ID;
assert.notEqual(workspaceA, workspaceB, "UAT workspaces must be different");
const tokenA = process.env.EDU3D_AUTH_UAT_USER_A_TOKEN;
const tokenB = process.env.EDU3D_AUTH_UAT_USER_B_TOKEN;
const [aInA,bInB,aInB,bInA] = await Promise.all([
  inspectNeonIdentityToken(tokenA,workspaceA), inspectNeonIdentityToken(tokenB,workspaceB),
  inspectNeonIdentityToken(tokenA,workspaceB), inspectNeonIdentityToken(tokenB,workspaceA)
]);
const allowed = (state,workspace) => state.identityVerified && state.membershipActive
  && ["owner","admin"].includes(state.membershipRole) && state.workspaceId === workspace;
assert.ok(allowed(aInA,workspaceA),"User A must be active owner/admin in workspace A");
assert.ok(allowed(bInB,workspaceB),"User B must be active owner/admin in workspace B");
assert.notEqual(aInA.userId,bInB.userId,"UAT identities must be distinct");
assert.equal(allowed(aInB,workspaceB),false,"User A must be denied in workspace B");
assert.equal(allowed(bInA,workspaceA),false,"User B must be denied in workspace A");

// Exercise the actual project-library GET handler with two real Neon Auth identities.
// The fixture is written only to a dedicated private acceptance Blob namespace and deleted.
const projectId = randomUUID();
const pathname = "edu3d/projects/" + projectId + "/current.json";
const manifest = createProjectManifest({
  title: "Disposable AI project reopen acceptance",
  brief: "Private project library reopen and cross-workspace denial fixture.",
  kind: "custom", language: "id", outputs: ["html"]
});
manifest.project.id = projectId;
manifest.project.ownerId = "user:" + aInA.userId;
manifest.project.workspaceId = workspaceA;
if (validateProjectManifest(manifest).length) throw new Error("UAT_PROJECT_FIXTURE_INVALID");

async function invokeProjectRead(token, workspaceId) {
  const response = {
    statusCode: 200, body: undefined, headers: {},
    setHeader(name,value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  await projectsHandler({
    method: "GET",
    headers: { authorization: "Bearer " + token, "x-edu3d-workspace-id": workspaceId },
    query: { id: projectId }
  }, response);
  return response;
}

let accepted = false;
try {
  await put(pathname, JSON.stringify(manifest), {
    access: "private", addRandomSuffix: false, allowOverwrite: false,
    contentType: "application/json", cacheControlMaxAge: 60
  });
  const ownerRead = await invokeProjectRead(tokenA,workspaceA);
  assert.equal(ownerRead.statusCode,200,"User A must reopen its workspace project through the project API");
  assert.equal(ownerRead.body?.manifest?.project?.id,projectId,"Project API must return the exact stored manifest");
  const foreignRead = await invokeProjectRead(tokenB,workspaceB);
  assert.equal(foreignRead.statusCode,404,"User B in another workspace must not discover or reopen User A's project");
  accepted = true;
} finally {
  await del(pathname);
}

console.log(JSON.stringify({
  status: accepted ? "PASS" : "FAIL",
  isolatedEnvironment: true,
  identitiesVerified: 2,
  membershipsVerified: 2,
  crossWorkspaceTokenDenialsVerified: 2,
  privateProjectReopenVerified: true,
  crossWorkspaceProjectReadDenied: true,
  fixtureCleanup: "completed"
}));
