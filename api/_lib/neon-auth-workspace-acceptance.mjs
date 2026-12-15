import assert from "node:assert/strict";
import { inspectNeonIdentityToken } from "./neon-auth.ts";

const required = ["NEON_AUTH_BASE_URL","NEON_AUTH_JWKS_URL","NEON_AUTH_ISSUER","DATABASE_URL",
  "EDU3D_AUTH_UAT_USER_A_TOKEN","EDU3D_AUTH_UAT_USER_B_TOKEN",
  "EDU3D_AUTH_UAT_WORKSPACE_A_ID","EDU3D_AUTH_UAT_WORKSPACE_B_ID"];
for (const key of required) if (!process.env[key]) throw new Error("MISSING_REQUIRED_UAT_SETTING:" + key);
if (process.env.EDU3D_AUTH_UAT_CONFIRM !== "I_CONFIRM_DISPOSABLE_NEON_AUTH") throw new Error("EXPLICIT_DISPOSABLE_NEON_CONFIRMATION_REQUIRED");
if (process.env.EDU3D_AUTH_UAT_ENVIRONMENT !== "isolated") throw new Error("REFUSING_NON_ISOLATED_AUTH_ENVIRONMENT");

const workspaceA = process.env.EDU3D_AUTH_UAT_WORKSPACE_A_ID;
const workspaceB = process.env.EDU3D_AUTH_UAT_WORKSPACE_B_ID;
assert.notEqual(workspaceA, workspaceB, "UAT workspaces must be different");
const tokenA = process.env.EDU3D_AUTH_UAT_USER_A_TOKEN;
const tokenB = process.env.EDU3D_AUTH_UAT_USER_B_TOKEN;
const [aInA,bInB,aInB,bInA] = await Promise.all([
  inspectNeonIdentityToken(tokenA,workspaceA), inspectNeonIdentityToken(tokenB,workspaceB),
  inspectNeonIdentityToken(tokenA,workspaceB), inspectNeonIdentityToken(tokenB,workspaceA)
]);
const allowed = (s,w) => s.identityVerified && s.membershipActive
  && ["owner","admin"].includes(s.membershipRole) && s.workspaceId === w;
assert.ok(allowed(aInA,workspaceA),"User A must be active owner/admin in workspace A");
assert.ok(allowed(bInB,workspaceB),"User B must be active owner/admin in workspace B");
assert.notEqual(aInA.userId,bInB.userId,"UAT identities must be distinct");
assert.equal(allowed(aInB,workspaceB),false,"User A must be denied in workspace B");
assert.equal(allowed(bInA,workspaceA),false,"User B must be denied in workspace A");
console.log(JSON.stringify({status:"PASS",isolatedEnvironment:true,users:2,workspaces:2,
  membershipsVerified:2,crossWorkspaceDenialsVerified:2}));
