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
  const previousLegacy = process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
  try {
    process.env.EDU3D_API_TOKEN = TOKEN;
    process.env.EDU3D_SESSION_SECRET = ADMIN_SECRET;
    delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
    assert.equal(await resolvePrincipal({ method: "GET", headers: {} }), null);
    const { createSessionToken } = await import("./http.ts");
    const adminToken = await createSessionToken();
    const legacyCookieRequest = { method: "GET", headers: { cookie: "edu3d_session=" + adminToken } };
    assert.equal(await resolvePrincipal(legacyCookieRequest), null, "legacy cookie is denied by default");
    process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION = "true";
    assert.deepEqual(await resolvePrincipal(legacyCookieRequest), {
      id: ADMIN_PRINCIPAL_ID, role: "admin", workspaceId: DEFAULT_WORKSPACE_ID
    }, "legacy cookie works only after explicit operator opt-in");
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
    if (previousLegacy === undefined) delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
    else process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION = previousLegacy;
  }
});

test("Neon membership grants the current API only to active owner/admin roles", async () => {
  const { neonStateToPrincipal } = await import("./authorization.ts");
  const base = { identityVerified: true, userId: "11111111-1111-4111-8111-111111111111", membershipActive: true,
    membershipRole: "owner", workspaceId: "1fd74cb7-94af-4b1e-947a-34953af91f08", authorizationAvailable: true };
  assert.deepEqual(neonStateToPrincipal(base), { id: "user:11111111-1111-4111-8111-111111111111", role: "admin", workspaceId: base.workspaceId });
  assert.deepEqual(neonStateToPrincipal({ ...base, membershipRole: "editor" }), { id: "user:" + base.userId, role: "author", workspaceId: base.workspaceId });
  assert.deepEqual(neonStateToPrincipal({ ...base, membershipRole: "reviewer" }), { id: "user:" + base.userId, role: "reviewer", workspaceId: base.workspaceId });
  assert.deepEqual(neonStateToPrincipal({ ...base, membershipRole: "student" }), { id: "user:" + base.userId, role: "learner", workspaceId: base.workspaceId });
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


test("workspace boundaries isolate two principals and ownership is always server-stamped", () => {
  const workspaceA = "1fd74cb7-94af-4b1e-947a-34953af91f08";
  const workspaceB = "2fd74cb7-94af-4b1e-947a-34953af91f09";
  const principalA = { id: "user:11111111-1111-4111-8111-111111111111", role: "admin", workspaceId: workspaceA };
  const principalB = { id: "user:22222222-2222-4222-8222-222222222222", role: "admin", workspaceId: workspaceB };
  const resourceA = stampOwnership({ id: "project-a", ownerId: "attacker", workspaceId: workspaceB }, principalA);
  assert.equal(resourceA.ownerId, principalA.id);
  assert.equal(resourceA.workspaceId, workspaceA);
  assert.equal(belongsToWorkspace(resourceA, principalA), true);
  assert.equal(belongsToWorkspace(resourceA, principalB), false);
  assert.equal(belongsToWorkspace({ workspaceId: workspaceB }, principalB), true);
  assert.equal(belongsToWorkspace({ workspaceId: workspaceA }, principalB), false);
});

test("Neon workspace principals cannot inherit legacy unscoped resources", () => {
  const neonOwner = { id: "user:11111111-1111-4111-8111-111111111111", role: "admin", workspaceId: "1fd74cb7-94af-4b1e-947a-34953af91f08" };
  assert.equal(belongsToWorkspace({}, neonOwner), false);
  assert.equal(belongsToWorkspace({ workspaceId: DEFAULT_WORKSPACE_ID }, neonOwner), false);
});


test("legacy recovery endpoints are closed by default", async () => {
  const previousLegacy = process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
  const previousSecret = process.env.EDU3D_SESSION_SECRET;
  try {
    delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
    process.env.EDU3D_SESSION_SECRET = ADMIN_SECRET;
    const { createSessionToken } = await import("./http.ts");
    const sessionToken = await createSessionToken();
    const { default: sessionHandler } = await import("../auth/session.ts");
    const { default: loginHandler } = await import("../auth/login.ts");
    const makeResponse = () => {
      const state = { statusCode: 200, body: undefined, headers: {} };
      return {
        state,
        status(code) { state.statusCode = code; return this; },
        setHeader(name, value) { state.headers[name] = value; },
        json(value) { state.body = value; },
        end() {}
      };
    };
    const sessionResponse = makeResponse();
    await sessionHandler({ method: "GET", headers: { cookie: "edu3d_session=" + sessionToken } }, sessionResponse);
    assert.equal(sessionResponse.state.body.authenticated, false);
    assert.equal(sessionResponse.state.body.role, null);

    const loginResponse = makeResponse();
    await loginHandler({
      method: "POST",
      headers: { origin: "https://studio.example", host: "studio.example" },
      body: { password: "any-valid-looking-password" }
    }, loginResponse);
    assert.equal(loginResponse.state.statusCode, 410);
    assert.match(loginResponse.state.body.error, /dinonaktifkan/i);
  } finally {
    if (previousLegacy === undefined) delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
    else process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION = previousLegacy;
    if (previousSecret === undefined) delete process.env.EDU3D_SESSION_SECRET;
    else process.env.EDU3D_SESSION_SECRET = previousSecret;
  }
});

test("capability matrix separates Admin, author, reviewer, learner and service", async () => {
  const { hasCapability } = await import("./authorization.ts");
  const principal = role => ({ id: "user:" + role, role, workspaceId: "workspace-a" });
  assert.equal(hasCapability(principal("admin"), "publication:manage"), true);
  assert.equal(hasCapability(principal("author"), "ai:generate"), true);
  assert.equal(hasCapability(principal("author"), "publication:manage"), false);
  assert.equal(hasCapability(principal("reviewer"), "review:decide"), true);
  assert.equal(hasCapability(principal("reviewer"), "project:write"), false);
  assert.equal(hasCapability(principal("learner"), "learner:read"), true);
  assert.equal(hasCapability(principal("learner"), "asset:read"), false);
  assert.equal(hasCapability(principal("service"), "job:write"), true);
  assert.equal(hasCapability(principal("service"), "publication:manage"), false);
});

test("authors are restricted to owned resources inside their workspace", async () => {
  const { canAccessResource } = await import("./authorization.ts");
  const author = { id: "user:11111111-1111-4111-8111-111111111111", role: "author", workspaceId: "workspace-a" };
  const admin = { ...author, id: "user:admin", role: "admin" };
  assert.equal(canAccessResource({ workspaceId: "workspace-a", ownerId: author.id }, author), true);
  assert.equal(canAccessResource({ workspaceId: "workspace-a", ownerId: "user:other" }, author), false);
  assert.equal(canAccessResource({ workspaceId: "workspace-b", ownerId: author.id }, author), false);
  assert.equal(canAccessResource({ workspaceId: "workspace-a", ownerId: "user:other" }, admin), true);
});
