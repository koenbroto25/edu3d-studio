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

test("Neon membership grants the current API only to active owner/admin roles", async () => {
  const { neonStateToPrincipal } = await import("./authorization.ts");
  const base = { identityVerified: true, userId: "11111111-1111-4111-8111-111111111111", membershipActive: true,
    membershipRole: "owner", workspaceId: "1fd74cb7-94af-4b1e-947a-34953af91f08", authorizationAvailable: true };
  assert.deepEqual(neonStateToPrincipal(base), { id: "user:11111111-1111-4111-8111-111111111111", role: "admin", workspaceId: base.workspaceId });
  assert.equal(neonStateToPrincipal({ ...base, membershipRole: "editor" }), null);
  assert.equal(neonStateToPrincipal({ ...base, membershipRole: "viewer" }), null);
  assert.equal(neonStateToPrincipal({ ...base, membershipActive: false }), null);
  assert.equal(neonStateToPrincipal({ ...base, identityVerified: false }), null);
});
test("an invalid supplied Bearer token cannot fall back to a valid legacy admin cookie", async () => {
  const previousSecret = process.env.EDU3D_SESSION_SECRET, previousBase = process.env.NEON_AUTH_BASE_URL, previousJwks = process.env.NEON_AUTH_JWKS_URL;
  try {
    process.env.EDU3D_SESSION_SECRET = ADMIN_SECRET; process.env.NEON_AUTH_BASE_URL = ""; process.env.NEON_AUTH_JWKS_URL = "";
    const { createSessionToken } = await import("./http.ts");
    const legacyToken = await createSessionToken();
    const principal = await resolvePrincipal({ method: "GET", headers: { cookie: "edu3d_session=" + legacyToken, authorization: "Bearer invalid-neon-token" } });
    assert.equal(principal, null);
  } finally {
    if (previousSecret === undefined) delete process.env.EDU3D_SESSION_SECRET; else process.env.EDU3D_SESSION_SECRET = previousSecret;
    if (previousBase === undefined) delete process.env.NEON_AUTH_BASE_URL; else process.env.NEON_AUTH_BASE_URL = previousBase;
    if (previousJwks === undefined) delete process.env.NEON_AUTH_JWKS_URL; else process.env.NEON_AUTH_JWKS_URL = previousJwks;
  }
});
