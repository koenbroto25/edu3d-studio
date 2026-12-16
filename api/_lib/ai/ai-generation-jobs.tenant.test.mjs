import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { TenantScopedQueryable } from "./ai-generation-jobs.ts";

const SECRET = "a".repeat(64);
function expectedSignature(workspace, owner) {
  return createHmac("sha256", Buffer.from(SECRET, "hex")).update(workspace + "\n" + owner).digest("hex");
}

function createPool({ failQuery = false } = {}) {
  const calls = [];
  const releases = [];
  const pool = {
    async connect() {
      const client = {
        async query(sql, params) {
          calls.push({ sql, params });
          if (failQuery && sql === "SELECT protected_data") throw new Error("QUERY_FAILED");
          if (sql === "SELECT protected_data") return { rows: [{ ok: true }], rowCount: 1 };
          return { rows: [], rowCount: null };
        },
        release() { releases.push(true); }
      };
      return client;
    }
  };
  return { pool, calls, releases };
}

test("TenantScopedQueryable binds verified workspace and owner inside each pinned transaction", async () => {
  const { pool, calls, releases } = createPool();
  const db = new TenantScopedQueryable(pool, { id: "user-a", workspaceId: "workspace-a" }, SECRET);
  const result = await db.query("SELECT protected_data", [1]);
  assert.deepEqual(result.rows, [{ ok: true }]);
  assert.equal(calls[0].sql, "BEGIN");
  assert.equal(calls[1].sql, "SELECT set_config('app.workspace_id',$1,true), set_config('app.owner_id',$2,true), set_config('app.tenant_signature',$3,true)");
  assert.deepEqual(calls[1].params, ["workspace-a", "user-a", expectedSignature("workspace-a", "user-a")]);
  assert.equal(calls[2].sql, "SELECT protected_data");
  assert.equal(calls[3].sql, "COMMIT");
  assert.equal(releases.length, 1);
});

test("TenantScopedQueryable rolls back failed queries and always releases the pinned client", async () => {
  const { pool, calls, releases } = createPool({ failQuery: true });
  const db = new TenantScopedQueryable(pool, { id: "user-a", workspaceId: "workspace-a" }, SECRET);
  await assert.rejects(db.query("SELECT protected_data"), /QUERY_FAILED/);
  assert.equal(calls.at(-1).sql, "ROLLBACK");
  assert.equal(releases.length, 1);
});

test("TenantScopedQueryable rejects missing verified principal context", () => {
  const { pool } = createPool();
  assert.throws(() => new TenantScopedQueryable(pool, { id: "", workspaceId: "workspace-a" }), /AUTH_REQUIRED/);
  assert.throws(() => new TenantScopedQueryable(pool, { id: "user-a", workspaceId: "" }), /AUTH_REQUIRED/);
  assert.throws(() => new TenantScopedQueryable(pool, { id: "user-a", workspaceId: "workspace-a" }, "not-a-secret"), /AI_TENANT_CONTEXT_SECRET_REQUIRED/);
});
