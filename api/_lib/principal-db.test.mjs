import test from "node:test";
import assert from "node:assert/strict";
import { runPrincipalTransaction, createPrincipalSql } from "./principal-db.ts";

const principal = {
  id: "user:11111111-1111-4111-8111-111111111111",
  workspaceId: "22222222-2222-4222-8222-222222222222",
  role: "author"
};

function fakePool({ failAt, roleName = "edu3d_app", bypass = false } = {}) {
  const calls = [];
  let released = false;
  return {
    calls,
    get released() { return released; },
    async connect() {
      return {
        async query(text, values) {
          calls.push({ text, values });
          if (text === failAt) throw new Error("synthetic failure");
          if (text.includes("FROM pg_roles")) return { rows: [{ role_name: roleName, rolbypassrls: bypass }] };
          return { rows: text.startsWith("SELECT") ? [{ ok: true }] : [] };
        },
        release() { released = true; }
      };
    }
  };
}

test("sets verified principal context in one transaction and commits", async () => {
  const pool = fakePool();
  const result = await runPrincipalTransaction(pool, principal, async (sql) => {
    const rows = await sql`SELECT ${"safe-value"} AS value`;
    assert.equal(rows[0].ok, true);
    return "done";
  });
  assert.equal(result, "done");
  assert.deepEqual(pool.calls.map((call) => call.text), [
    "BEGIN",
    "SELECT current_user AS role_name, r.rolbypassrls FROM pg_roles r WHERE r.rolname = current_user",
    "SELECT set_config('app.user_id', $1, true)",
    "SELECT set_config('app.workspace_id', $1, true)",
    "SELECT set_config('app.role', $1, true)",
    "SELECT $1 AS value",
    "COMMIT"
  ]);
  assert.equal(pool.calls[2].values[0], "11111111-1111-4111-8111-111111111111");
  assert.equal(pool.calls[3].values[0], principal.workspaceId);
  assert.equal(pool.calls[4].values[0], "author");
  assert.equal(pool.released, true);
});

test("rolls back on operation failure and always releases client", async () => {
  const pool = fakePool();
  await assert.rejects(() => runPrincipalTransaction(pool, principal, async () => {
    throw new Error("operation failed");
  }), /operation failed/);
  assert.equal(pool.calls.at(-1).text, "ROLLBACK");
  assert.equal(pool.released, true);
});

test("rejects non-Neon or invalid principals before acquiring a connection", async () => {
  let connected = false;
  const pool = { async connect() { connected = true; throw new Error("must not connect"); } };
  await assert.rejects(() => runPrincipalTransaction(pool, {
    id: "principal:server-api-token", workspaceId: principal.workspaceId, role: "service"
  }, async () => null), /verified Neon Auth Principal/);
  assert.equal(connected, false);
});

test("parameterizes SQL template interpolations", async () => {
  const calls = [];
  const sql = createPrincipalSql({ async query(text, values) { calls.push({ text, values }); return { rows: [] }; }, release() {} });
  await sql`SELECT * FROM t WHERE id = ${"x' OR true --"} AND workspace_id = ${principal.workspaceId}`;
  assert.equal(calls[0].text, "SELECT * FROM t WHERE id = $1 AND workspace_id = $2");
  assert.deepEqual(calls[0].values, ["x' OR true --", principal.workspaceId]);
});

test("accepts each supported Neon Auth role and binds its own workspace context", async () => {
  for (const role of ["admin", "author", "reviewer"]) {
    const pool = fakePool();
    const scoped = { ...principal, role, workspaceId: "33333333-3333-4333-8333-333333333333" };
    await runPrincipalTransaction(pool, scoped, async (sql) => {
      await sql`SELECT current_setting('app.role', true)`;
    });
    assert.equal(pool.calls[4].values[0], role);
    assert.equal(pool.calls[3].values[0], scoped.workspaceId);
    assert.equal(pool.calls.at(-1).text, "COMMIT");
  }
});

test("rejects learner role and malformed workspace/user UUIDs", async () => {
  for (const scoped of [
    { ...principal, role: "learner" },
    { ...principal, workspaceId: "not-a-workspace" },
    { ...principal, id: "user:not-a-user" }
  ]) {
    let connected = false;
    const pool = { async connect() { connected = true; throw new Error("must not connect"); } };
    await assert.rejects(() => runPrincipalTransaction(pool, scoped, async () => null), /verified Neon Auth Principal/);
    assert.equal(connected, false);
  }
});

test("rolls back when transaction context initialization fails", async () => {
  const pool = fakePool({ failAt: "SELECT set_config('app.role', $1, true)" });
  await assert.rejects(() => runPrincipalTransaction(pool, principal, async () => "unreachable"), /synthetic failure/);
  assert.equal(pool.calls.at(-1).text, "ROLLBACK");
  assert.equal(pool.released, true);
});

test("rejects owner or BYPASSRLS runtime database connections", async () => {
  for (const pool of [fakePool({ roleName: "edu3d_owner", bypass: true }), fakePool({ roleName: "edu3d_app", bypass: true })]) {
    await assert.rejects(() => runPrincipalTransaction(pool, principal, async () => null), /must authenticate directly as non-BYPASSRLS role edu3d_app/);
    assert.equal(pool.calls.at(-1).text, "ROLLBACK");
    assert.equal(pool.released, true);
  }
});
