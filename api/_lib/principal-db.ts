import { Pool } from "@neondatabase/serverless";
import type { Principal } from "./authorization.js";

declare const process: { env: Record<string, string | undefined> };

type QueryResult<Row extends Record<string, unknown> = Record<string, unknown>> = Row[];
export type PrincipalSql = <Row extends Record<string, unknown> = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
) => Promise<QueryResult<Row>>;

type TransactionClient = {
  query(text: string, values?: unknown[]): Promise<unknown>;
  release(): void;
};
type TransactionPool = { connect(): Promise<TransactionClient> };

let pool: Pool | undefined;

/** The dedicated app URL must authenticate as edu3d_app (NOLOGIN role remains default until provisioned). */
export function getPrincipalPool(): Pool {
  const connectionString = process.env.EDU3D_APP_DATABASE_URL ?? "";
  if (!connectionString) throw new Error("EDU3D_APP_DATABASE_URL is required for RLS-protected queries.");
  if (!pool) pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5_000, idleTimeoutMillis: 10_000 });
  return pool;
}

export function createPrincipalSql(client: TransactionClient): PrincipalSql {
  return async <Row extends Record<string, unknown>>(strings: TemplateStringsArray, ...values: unknown[]) => {
    let text = strings[0] ?? "";
    for (let index = 0; index < values.length; index += 1) {
      text += "$" + (index + 1) + (strings[index + 1] ?? "");
    }
    const result = await client.query(text, values) as { rows?: Row[] };
    return result.rows ?? [];
  };
}

/** Transaction-local identity is set only from the server-verified Principal; never from request body/header fields. */
export async function runPrincipalTransaction<T>(
  transactionPool: TransactionPool,
  principal: Principal,
  operation: (sql: PrincipalSql) => Promise<T>
): Promise<T> {
  const userId = principal.id.startsWith("user:") ? principal.id.slice(5) : "";
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuid.test(userId) || !uuid.test(principal.workspaceId) || !["admin", "author", "reviewer"].includes(principal.role)) {
    throw new Error("A verified Neon Auth Principal is required for RLS-protected queries.");
  }

  const client = await transactionPool.connect();
  let began = false;
  try {
    await client.query("BEGIN");
    began = true;
    const roleResult = await client.query(
      "SELECT current_user AS role_name, r.rolbypassrls FROM pg_roles r WHERE r.rolname = current_user"
    ) as { rows?: Array<{ role_name?: string; rolbypassrls?: boolean }> };
    const runtimeRole = roleResult.rows?.[0];
    if (runtimeRole?.role_name !== "edu3d_app" || runtimeRole.rolbypassrls !== false) {
      throw new Error("EDU3D_APP_DATABASE_URL must authenticate directly as non-BYPASSRLS role edu3d_app.");
    }
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    await client.query("SELECT set_config('app.workspace_id', $1, true)", [principal.workspaceId]);
    await client.query("SELECT set_config('app.role', $1, true)", [principal.role]);
    const result = await operation(createPrincipalSql(client));
    await client.query("COMMIT");
    return result;
  } catch (error) {
    if (began) {
      try { await client.query("ROLLBACK"); } catch { /* preserve the original failure */ }
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function withPrincipalTransaction<T>(
  principal: Principal,
  operation: (sql: PrincipalSql) => Promise<T>
): Promise<T> {
  return runPrincipalTransaction(getPrincipalPool(), principal, operation);
}
