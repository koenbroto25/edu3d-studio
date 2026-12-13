import test from "node:test";
import assert from "node:assert/strict";
import {
  ADMIN_PRINCIPAL_ID, DEFAULT_WORKSPACE_ID, SERVICE_PRINCIPAL_ID,
  belongsToWorkspace, resolvePrincipal, stampOwnership
} from "./authorization.ts";

const TOKEN = "edu3d-test-token-with-at-least-32-characters";
const ADMIN_SECRET = "test-session-secret-with-more-than-32-characters";

test("resource scope is server-derived and legacy records remain in the single-admin workspace", () => {
  const admin = { id: ADMIN_PRINCIPAL_ID, role: "admin", workspaceId: DEFAULT_WORKSPACE_ID };
  assert.equal(belongsToWorkspace({}, admin), true);
  assert.equal(belongsToWorkspace({ workspaceId: DEFAULT_WORKSPACE_ID }, admin), true);
  assert.equal(belongsToWorkspace({ workspaceId: "workspace:other" }, admin), false);
  assert.deepEqual(stampOwnership({ id: "resource-1", workspaceId: "attacker" }, admin), {
    id: "resource-1", workspaceId: DEFAULT_WORKSPACE_ID, ownerId: ADMIN_PRINCIPAL_ID
  });
});

test("API token resolves only to a server service principal", async () => {
  const previous = process.env.EDU3D_API_TOKEN;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    const principal = await resolvePrincipal({ method: "POST", headers: { authorization: "Bearer " + TOKEN } });
    assert.deepEqual(principal, {
      id: SERVICE_PRINCIPAL_ID, role: "service", workspaceId: DEFAULT_WORKSPACE_ID
    });
  } finally {
    if (previous === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previous;
  }
});

test("invalid credentials and cross-origin cookie mutations have no principal", async () => {
  const previousToken = process.env.EDU3D_API_TOKEN;
  const previousSecret = process.env.EDU3D_SESSION_SECRET;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    process.env.EDU3D_SESSION_SECRET = ADMIN_SECRET;
    assert.equal(await resolvePrincipal({ method: "GET", headers: {} }), null);
    const { createSessionToken } = await import("./http.ts");
    const adminToken = await createSessionToken();
    assert.deepEqual(await resolvePrincipal({
      method: "GET", headers: { cookie: "edu3d_session=" + adminToken }
    }), { id: ADMIN_PRINCIPAL_ID, role: "admin", workspaceId: DEFAULT_WORKSPACE_ID });
    const token = await createSessionToken();
    assert.equal(await resolvePrincipal({
      method: "POST",
      headers: { cookie: "edu3d_session=" + token, origin: "https://attacker.invalid", host: "studio.example" }
    }), null);
  } finally {
    if (previousToken === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previousToken;
    if (previousSecret === undefined) delete process.env.EDU3D_SESSION_SECRET;
    else process.env.EDU3D_SESSION_SECRET = previousSecret;
  }
});
