# AI Queue RLS and Runtime Role Design

Status: design gate; **not yet implemented or approved for activation**.

## Separate database identities

- API process: `AI_DATABASE_URL`, dedicated `edu3d_ai_api` role.
- Worker process: `AI_WORKER_DATABASE_URL`, dedicated `edu3d_ai_worker` role.
- Neither process may use `DATABASE_URL`, a database owner, superuser, or a `BYPASSRLS` role.
- The worker now requires `AI_WORKER_DATABASE_URL`; it must not share API credentials.

Both roles must be non-owner and `NOSUPERUSER NOBYPASSRLS`. Table ownership belongs to a separate migration/owner role that is never present in application runtime.

## RLS policy model

Enable and force RLS on both `ai_generation_jobs` and `ai_generation_stage_checkpoints`.

API policy:
- Read, insert, update and cancel only rows matching both transaction-local `app.workspace_id` and `app.owner_id`.
- Derive these values only from the verified Neon Auth principal, never from request JSON or query parameters.
- Apply the settings with `set_config(..., true)` inside a transaction pinned to one database connection. Do not set session-wide values on a pooled connection.
- Checkpoint access is scoped through the parent job's workspace and owner.

Worker policy:
- A separate policy grants the explicit `edu3d_ai_worker` database role queue-wide access required to claim, heartbeat, checkpoint, recover and finish jobs.
- Worker access must not be granted to the API role. The worker role remains non-owner and non-BYPASSRLS.
- The worker must use only `AI_WORKER_DATABASE_URL`.

## Grants and policy requirements

- Revoke all default PUBLIC table privileges.
- Grant API only the operations required by submit/status/cancel.
- Grant worker only the queue and checkpoint operations required by the worker.
- Add indexes supporting workspace/owner lookups and lease recovery.
- Use `FORCE ROW LEVEL SECURITY`; verify policies under the actual runtime roles, not the migration owner.
- Test forged workspace IDs, cross-owner reads, cross-workspace reads/writes, checkpoint access through foreign job IDs, and worker/API role separation.

## Implementation prerequisites

The current repository accepts a generic `Queryable` and issues independent pool queries. Before enabling RLS, introduce a transaction-scoped tenant repository method that pins a pool client and applies `SET LOCAL`/transaction-local `set_config` before every API repository operation. Do not add policies that rely on session state without this transaction boundary.

## Acceptance gate

Use a disposable PostgreSQL database to create the exact API and worker roles, apply migrations and policies, then run repository-level tests with two independent principals and two workspaces. Include pooled-connection reuse tests to prove tenant context never leaks. The Neon Auth two-user UAT must then pass in a disposable Neon Auth environment.

No Production migration or runtime flag may be enabled until all checks above pass.
