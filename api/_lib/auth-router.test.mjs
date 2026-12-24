import test from "node:test";
import assert from "node:assert/strict";
import handler from "../auth/[action].ts";

function response() {
  return {
    statusCode: 0,
    headers: {},
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    json(value) { this.body = value; },
    end() {}
  };
}

test("auth router preserves legacy login disabled response", async () => {
  const original = process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
  delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
  try {
    const res = response();
    await handler({ method: "POST", headers: { origin: "https://app.example", host: "app.example" }, query: { action: "login" }, body: { password: "irrelevant" } }, res);
    assert.equal(res.statusCode, 410);
    assert.deepEqual(res.body, { error: "Login pemulihan admin lama dinonaktifkan. Gunakan Neon Auth." });
  } finally {
    if (original === undefined) delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
    else process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION = original;
  }
});

test("auth router enforces same-origin logout and expires the session cookie", async () => {
  const denied = response();
  await handler({ method: "POST", headers: { origin: "https://attacker.example", host: "app.example" }, query: { action: "logout" } }, denied);
  assert.equal(denied.statusCode, 403);

  const accepted = response();
  await handler({ method: "POST", headers: { origin: "https://app.example", host: "app.example" }, query: { action: "logout" } }, accepted);
  assert.equal(accepted.statusCode, 200);
  assert.match(accepted.headers["Set-Cookie"], /Max-Age=0/);
  assert.deepEqual(accepted.body, { authenticated: false });
});

test("auth router reports unauthenticated Neon session without requiring a database", async () => {
  const original = process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
  delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
  try {
    const res = response();
    await handler({ method: "GET", headers: {}, query: { action: "session" } }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      authenticated: false, role: null, identityVerified: false,
      membershipActive: false, authorizationAvailable: true
    });
  } finally {
    if (original === undefined) delete process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION;
    else process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION = original;
  }
});

test("auth router preserves per-route method restrictions and rejects unknown actions", async () => {
  const wrongMethod = response();
  await handler({ method: "GET", headers: {}, query: { action: "logout" } }, wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);
  assert.equal(wrongMethod.headers.Allow, "POST");

  const unknown = response();
  await handler({ method: "GET", headers: {}, query: { action: "unknown" } }, unknown);
  assert.equal(unknown.statusCode, 404);
});
