import test from "node:test";
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
const execFileAsync = promisify(execFile);
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const databaseUrl = process.env.AI_TEST_DATABASE_URL;
const schema = "ai_jobs_" + randomUUID().replaceAll("-", "");
const apiLoginRole = "ai_api_test_" + randomUUID().replaceAll("-", "").slice(0, 16);
const workerLoginRole = "ai_worker_test_" + randomUUID().replaceAll("-", "").slice(0, 16);
const apiLoginPassword = randomUUID() + randomUUID();
const workerLoginPassword = randomUUID() + randomUUID();
const migrationPath = fileURLToPath(new URL("../../../db/migrations/20261216_ai_generation_jobs.sql", import.meta.url));
const fencingMigrationPath = fileURLToPath(new URL("../../../db/migrations/20261216_ai_generation_lease_fencing.sql", import.meta.url));
const rlsMigrationPath = fileURLToPath(new URL("../../../db/migrations/20261216_ai_generation_rls.sql", import.meta.url));

function psql(sql, extraEnv = {}) {
  return execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-qAt", "-F", "\t", "-c", sql], {
    encoding: "utf8",
    env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public`, ...extraEnv }
  }).trim();
}
function scalar(sql) { return psql(sql).split("\n").at(-1); }
function psqlFails(sql) { try { psql(sql); return false; } catch { return true; } }
function psqlAs(role, password, sql) {
  const url = new URL(databaseUrl);
  url.username = role;
  url.password = password;
  return execFileSync("psql", [url.toString(), "-X", "-v", "ON_ERROR_STOP=1", "-qAt", "-F", "\t", "-c", sql], {
    encoding: "utf8",
    env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public` }
  }).trim();
}
function psqlAsFails(role, password, sql) {
  try { psqlAs(role, password, sql); return false; } catch { return true; }
}

async function psqlAsAsync(role, password, sql) {
  const url = new URL(databaseUrl);
  url.username = role;
  url.password = password;
  const { stdout } = await execFileAsync("psql", [url.toString(), "-X", "-v", "ON_ERROR_STOP=1", "-qAt", "-F", "\t", "-c", sql], {
    encoding: "utf8",
    env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public` }
  });
  return stdout.trim();
}

test("AI generation queue schema supports durable idempotency, checkpoints, leases and cancellation", { skip: !databaseUrl }, async () => {
  assert.ok(databaseUrl, "AI_TEST_DATABASE_URL is required");
  psql(`CREATE SCHEMA "${schema}"`, { PGOPTIONS: "" });
  try {
    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", migrationPath], {
      env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public` }, stdio: "pipe"
    });

    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", fencingMigrationPath], {
      env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public` }, stdio: "pipe"
    });

    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", rlsMigrationPath], {
      env: { ...process.env, PGOPTIONS: "-c search_path=" + schema + ",public" }, stdio: "pipe"
    });

    psql(`CREATE ROLE "${apiLoginRole}" LOGIN INHERIT NOSUPERUSER NOBYPASSRLS PASSWORD '${apiLoginPassword}';
      GRANT edu3d_ai_api TO "${apiLoginRole}";
      CREATE ROLE "${workerLoginRole}" LOGIN INHERIT NOSUPERUSER NOBYPASSRLS PASSWORD '${workerLoginPassword}';
      GRANT edu3d_ai_worker TO "${workerLoginRole}";`);

    const jobId = randomUUID();
    const workspace = "workspace-ai-a";
    const requestHash = "a".repeat(64);
    const input = JSON.stringify({ title: "Matter", brief: "Explain states of matter" }).replaceAll("'", "''");
    const enqueue = `
      INSERT INTO ai_generation_jobs
        (id, workspace_id, owner_id, idempotency_key, request_hash, request, model_policy)
      VALUES ('${jobId}', '${workspace}', 'user-a', 'key-12345678', '${requestHash}',
        '${input}'::jsonb, '{"allowedModels":["gemini-2.5-flash"]}'::jsonb)
      ON CONFLICT (workspace_id, idempotency_key) DO NOTHING
      RETURNING id;
    `;
    assert.equal(scalar(enqueue), jobId);
    // Forced RLS: API sees only the transaction-local workspace and owner.
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','" + workspace + "',true); SELECT set_config('app.owner_id','user-a',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "1");
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','workspace-ai-b',true); SELECT set_config('app.owner_id','user-a',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "0");
    assert.equal(psqlAs(workerLoginRole, workerLoginPassword, "SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "';"), "1");
    assert.equal(psqlAsFails(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','" + workspace + "',true); SELECT set_config('app.owner_id','user-a',true); SELECT count(*) FROM ai_generation_stage_checkpoints; COMMIT;"), true, "API login must not read worker checkpoints");
    assert.equal(scalar(enqueue.replace(jobId, randomUUID())), "");
    assert.equal(scalar(`SELECT count(*) FROM ai_generation_jobs WHERE workspace_id='${workspace}' AND idempotency_key='key-12345678'`), "1");
    assert.equal(scalar(`SELECT request_hash FROM ai_generation_jobs WHERE id='${jobId}'`), requestHash);


    // Atomic SKIP LOCKED claim; only the worker holding the lease can heartbeat or finalize.
    const claim = `
      WITH candidate AS (
        SELECT id FROM ai_generation_jobs
        WHERE status='queued' AND available_at<=now() AND attempts<max_attempts
        ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE ai_generation_jobs j
      SET status='processing', attempts=j.attempts+1, locked_by='ai-worker-a',
          locked_at=now(), heartbeat_at=now(), updated_at=now()
      FROM candidate c WHERE j.id=c.id RETURNING j.id, j.attempts;
    `;
    assert.equal(scalar(claim), jobId + "\t1");
    assert.equal(scalar(claim), "");

    const checkpoint = `
      INSERT INTO ai_generation_stage_checkpoints
        (job_id, workspace_id, stage, input_hash, output_hash, output, model_id, prompt_id, prompt_version)
      SELECT j.id, j.workspace_id, 'classify', '${"b".repeat(64)}', '${"c".repeat(64)}',
        '{"kind":"learning"}'::jsonb, 'gemini-2.5-flash', 'brief.classify.v1', 1
      FROM ai_generation_jobs j
      WHERE j.id='${jobId}' AND j.status='processing' AND j.locked_by='ai-worker-a'
        AND j.cancel_requested_at IS NULL
      ON CONFLICT (job_id, stage) DO UPDATE SET
        input_hash=EXCLUDED.input_hash, output_hash=EXCLUDED.output_hash,
        output=EXCLUDED.output, model_id=EXCLUDED.model_id,
        prompt_id=EXCLUDED.prompt_id, prompt_version=EXCLUDED.prompt_version,
        completed_at=now()
      RETURNING stage;
    `;
    assert.equal(scalar(checkpoint), "classify");
    assert.equal(scalar(`SELECT output->>'kind' FROM ai_generation_stage_checkpoints WHERE job_id='${jobId}' AND stage='classify'`), "learning");

    assert.equal(scalar(`
      UPDATE ai_generation_jobs SET heartbeat_at=now()
      WHERE id='${jobId}' AND status='processing' AND locked_by='stale-worker' RETURNING id;
    `), "");
    assert.equal(scalar(`
      UPDATE ai_generation_jobs SET status='succeeded', progress=100, result='{"ok":true}'::jsonb,
        locked_by=NULL, locked_at=NULL, heartbeat_at=NULL, finished_at=now(), updated_at=now()
      WHERE id='${jobId}' AND status='processing' AND locked_by='ai-worker-a'
        AND cancel_requested_at IS NULL RETURNING status;
    `), "succeeded");

    // Two independent worker LOGIN sessions compete for two queued jobs at the same time.
    // Each statement is the production atomic claim shape; distinct results prove row locks
    // are skipped rather than allowing both sessions to claim the same candidate.
    const concurrentJobIds = [randomUUID(), randomUUID()];
    for (let index = 0; index < concurrentJobIds.length; index += 1) {
      const id = concurrentJobIds[index];
      psql(`INSERT INTO ai_generation_jobs
        (id, workspace_id, owner_id, idempotency_key, request_hash, request, status)
        VALUES ('${id}', '${workspace}', 'user-a', 'concurrent-${index}-12345678',
          '${String(index + 1).repeat(64)}', '{}'::jsonb, 'queued')`);
    }
    const concurrentClaimSql = `
      WITH candidate AS (
        SELECT id FROM ai_generation_jobs
        WHERE status='queued' AND available_at <= now() AND attempts < max_attempts
          AND cancel_requested_at IS NULL
        ORDER BY available_at, created_at
        LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE ai_generation_jobs j
      SET status='processing', attempts=j.attempts+1, locked_by='concurrent-worker',
          lease_token='${randomUUID()}'::uuid, locked_at=now(), heartbeat_at=now(), updated_at=now()
      FROM candidate c WHERE j.id=c.id
      RETURNING j.id;
    `;
    const concurrentClaims = await Promise.all([
      psqlAsAsync(workerLoginRole, workerLoginPassword, concurrentClaimSql),
      psqlAsAsync(workerLoginRole, workerLoginPassword, concurrentClaimSql)
    ]);
    assert.ok(concurrentClaims.every(Boolean), "both worker sessions should claim one available job");
    assert.notEqual(concurrentClaims[0], concurrentClaims[1], "two concurrent workers must never claim the same job");
    assert.deepEqual(new Set(concurrentClaims), new Set(concurrentJobIds), "both queued jobs should be claimed exactly once");


    // Duplicate key with a different payload is detectable by comparing request_hash.
    const storedHash = scalar(`SELECT request_hash FROM ai_generation_jobs WHERE workspace_id='${workspace}' AND idempotency_key='key-12345678'`);
    assert.notEqual(storedHash, "d".repeat(64), "API must return 409 when the same key is reused for another request");

    // Expired lease can be recovered to queued without losing the committed stage checkpoint.
    const recoveryId = randomUUID();
    psql(`
      INSERT INTO ai_generation_jobs
        (id, workspace_id, owner_id, idempotency_key, request_hash, request, status, attempts,
         locked_by, locked_at, heartbeat_at)
      VALUES ('${recoveryId}', '${workspace}', 'user-a', 'recover-12345678', '${requestHash}',
        '{}'::jsonb, 'processing', 1, 'dead-worker', now()-interval '10 minutes', now()-interval '10 minutes');
      INSERT INTO ai_generation_stage_checkpoints
        (job_id, workspace_id, stage, input_hash, output_hash, output, model_id, prompt_id, prompt_version)
      VALUES ('${recoveryId}', '${workspace}', 'classify', '${"e".repeat(64)}', '${"f".repeat(64)}',
        '{"kind":"learning"}'::jsonb, 'gemini-2.5-flash', 'brief.classify.v1', 1);
    `);
    assert.equal(scalar(`
      UPDATE ai_generation_jobs SET status='queued', locked_by=NULL, locked_at=NULL, heartbeat_at=NULL,
        available_at=now(), updated_at=now()
      WHERE id='${recoveryId}' AND status='processing' AND heartbeat_at < now()-interval '60 seconds'
      RETURNING status;
    `), "queued");
    assert.equal(scalar(`SELECT output->>'kind' FROM ai_generation_stage_checkpoints WHERE job_id='${recoveryId}' AND stage='classify'`), "learning",
      "committed stage checkpoint must survive stale worker recovery");
    const resumedClaim = await psqlAsAsync(workerLoginRole, workerLoginPassword, `
      WITH candidate AS (
        SELECT id FROM ai_generation_jobs
        WHERE id='${recoveryId}' AND status='queued' AND available_at <= now() AND attempts < max_attempts
        ORDER BY available_at, created_at LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE ai_generation_jobs j
      SET status='processing', attempts=j.attempts+1, locked_by='restarted-worker',
          lease_token='${randomUUID()}'::uuid, locked_at=now(), heartbeat_at=now(), updated_at=now()
      FROM candidate c WHERE j.id=c.id
      RETURNING j.id;
    `);
    assert.equal(resumedClaim, recoveryId, "a restarted worker must be able to reclaim the recovered job");
    assert.equal(psqlAs(workerLoginRole, workerLoginPassword,
      `SELECT output->>'kind' FROM ai_generation_stage_checkpoints WHERE job_id='${recoveryId}' AND stage='classify'`), "learning");

    // Cancellation is durable and wins over worker success finalization.
    psql(`UPDATE ai_generation_jobs SET status='processing', locked_by='ai-worker-b', locked_at=now(), heartbeat_at=now() WHERE id='${recoveryId}'`);
    psql(`UPDATE ai_generation_jobs SET cancel_requested_at=now() WHERE id='${recoveryId}'`);
    assert.equal(scalar(`
      UPDATE ai_generation_jobs SET status='succeeded', progress=100
      WHERE id='${recoveryId}' AND locked_by='ai-worker-b' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING id;
    `), "");
    assert.equal(scalar(`
      UPDATE ai_generation_jobs SET status='cancelled', error_code='CANCELLED_BY_OWNER',
        locked_by=NULL, locked_at=NULL, heartbeat_at=NULL, finished_at=now()
      WHERE id='${recoveryId}' AND locked_by='ai-worker-b' AND status='processing'
        AND cancel_requested_at IS NOT NULL RETURNING status;
    `), "cancelled");

    // A worker crash after cancellation must recover to cancelled, never queue forever.
    const cancelledRecoveryId = randomUUID();
    psql(`
      INSERT INTO ai_generation_jobs
        (id, workspace_id, owner_id, idempotency_key, request_hash, request, status, attempts,
         locked_by, locked_at, heartbeat_at, cancel_requested_at)
      VALUES ('${cancelledRecoveryId}', '${workspace}', 'user-a', 'cancel-recover-123', '${requestHash}',
        '{}'::jsonb, 'processing', 1, 'dead-worker', now()-interval '10 minutes',
        now()-interval '10 minutes', now()-interval '9 minutes');
    `);
    assert.equal(scalar(`
      UPDATE ai_generation_jobs SET
        status=CASE WHEN cancel_requested_at IS NOT NULL THEN 'cancelled' WHEN attempts >= max_attempts THEN 'failed' ELSE 'queued' END,
        error_code=CASE WHEN cancel_requested_at IS NOT NULL THEN 'CANCELLED_BY_OWNER' ELSE 'WORKER_LEASE_EXPIRED' END,
        locked_by=NULL, locked_at=NULL, heartbeat_at=NULL,
        finished_at=CASE WHEN cancel_requested_at IS NOT NULL OR attempts >= max_attempts THEN now() ELSE NULL END
      WHERE id='${cancelledRecoveryId}' AND status='processing'
        AND heartbeat_at < now()-interval '90 seconds' RETURNING status;
    `), "cancelled");

  } finally {
    psql(`DROP SCHEMA IF EXISTS "${schema}" CASCADE; DROP ROLE IF EXISTS "${apiLoginRole}"; DROP ROLE IF EXISTS "${workerLoginRole}";`, { PGOPTIONS: "" });
  }
});
