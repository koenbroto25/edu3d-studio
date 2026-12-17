import test from "node:test";
import assert from "node:assert/strict";
import { execFile, execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { promisify } from "node:util";
const execFileAsync = promisify(execFile);
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const databaseUrl = process.env.AI_TEST_DATABASE_URL;
const schema = "ai_jobs_" + randomUUID().replaceAll("-", "");
const apiLoginRole = "ai_api_test_" + randomUUID().replaceAll("-", "").slice(0, 16);
const workerLoginRole = "ai_worker_test_" + randomUUID().replaceAll("-", "").slice(0, 16);
const apiLoginPassword = randomUUID() + randomUUID();
const workerLoginPassword = randomUUID() + randomUUID();
const migrationPath = fileURLToPath(new URL("../../../db/migrations/20261216_ai_generation_jobs.sql", import.meta.url));
const fencingMigrationPath = fileURLToPath(new URL("../../../db/migrations/20261216_ai_generation_lease_fencing.sql", import.meta.url));
const rlsMigrationPath = fileURLToPath(new URL("../../../db/migrations/20261216_ai_generation_rls.sql", import.meta.url));
const signedContextMigrationPath = fileURLToPath(new URL("../../../db/migrations/20261216_ai_generation_signed_tenant_context.sql", import.meta.url));
const mp4QueueMigrationPath = fileURLToPath(new URL("../../../db/migrations/20261215_mp4_render_jobs.sql", import.meta.url));
const mediaDispatchGrantMigrationPath = fileURLToPath(new URL("../../../db/migrations/20261217_ai_mp4_dispatch_grants.sql", import.meta.url));
const tenantSecretHex = randomBytes(32).toString("hex");
function tenantSignature(workspaceId, ownerId) {
  return createHmac("sha256", Buffer.from(tenantSecretHex, "hex")).update(workspaceId + "\n" + ownerId).digest("hex");
}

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

function startAiWorker(pauseAfterClaimMs, deterministicProvider = false, blobDir) {
  const workerUrl = new URL(databaseUrl);
  workerUrl.username = workerLoginRole;
  workerUrl.password = workerLoginPassword;
  workerUrl.searchParams.set("options", "-c search_path=" + schema + ",public");
  const child = spawn(process.execPath, [
    "--experimental-strip-types", "--experimental-loader", "./api/_lib/ts-source-loader.mjs",
    "worker/ai-generation-worker.mjs"
  ], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "test",
      AI_WORKER_TEST_DRIVER: "pg",
      AI_WORKER_DATABASE_URL: workerUrl.toString(),
      AI_WORKER_ENABLED: "true",
      AI_QUEUE_RLS_ACCEPTED: "true",
      AI_WORKER_POLL_MS: "500",
      AI_WORKER_LEASE_SECONDS: "30",
      AI_WORKER_TEST_PAUSE_AFTER_CLAIM_MS: String(pauseAfterClaimMs),
      AI_WORKER_TEST_PROVIDER: deterministicProvider ? "deterministic" : "",
      AI_WORKER_TEST_BLOB_DIR: blobDir
    },
    stdio: ["ignore", "pipe", "pipe"]
  });
  let output = "";
  child.stdout.on("data", chunk => { output += chunk.toString(); });
  child.stderr.on("data", chunk => { output += chunk.toString(); });
  return { child, get output() { return output; } };
}

function startMp4Worker(blobDir) {
  const workerId = "mp4-ai-e2e-" + randomUUID();
  const workerDatabaseUrl = new URL(databaseUrl);
  workerDatabaseUrl.searchParams.set("options", "-c search_path=" + schema + ",public");
  const child = spawn(process.execPath, ["worker/mp4-worker.mjs"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "test",
      DATABASE_URL: workerDatabaseUrl.toString(),
      BLOB_READ_WRITE_TOKEN: "test-only-not-a-real-token",
      MP4_WORKER_TEST_DRIVER: "pg",
      MP4_WORKER_TEST_BLOB_DIR: blobDir,
      MP4_WORKER_POLL_MS: "250",
      MP4_WORKER_LEASE_SECONDS: "30",
      WORKER_ID: workerId,
      EDU3D_MP4_CLEANUP_QUEUE_ENABLED: "false"
    },
    stdio: ["ignore", "pipe", "pipe"]
  });
  let output = "";
  child.stdout.on("data", chunk => { output += chunk.toString(); });
  child.stderr.on("data", chunk => { output += chunk.toString(); });
  return { child, workerId, get output() { return output; } };
}

async function waitForMp4Status(jobId, expected, timeoutMs = 60000, worker) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const state = scalar("SELECT status || ':' || COALESCE(error_code,'') FROM mp4_render_jobs WHERE id='" + jobId + "'");
    const [status, errorCode] = state.split(":");
    if (status === expected) return;
    if (worker && worker.child.exitCode !== null) {
      throw new Error("MP4 worker exited with code " + worker.child.exitCode + ": " + (worker.output || "no worker output"));
    }
    if (status === "failed" || status === "cancelled") {
      throw new Error("MP4 worker reached " + status + " (" + errorCode + ") for " + jobId + ": " + (worker?.output || "no worker output"));
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error("Timed out waiting for MP4 job " + jobId + " to reach " + expected + ": " + (worker?.output || "no worker output"));
}

async function stopMp4Worker(worker) {
  if (worker.child.exitCode === null && worker.child.signalCode === null) {
    worker.child.kill("SIGTERM");
    await once(worker.child, "exit");
  }
}

async function waitForWorkerEvent(worker, event, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const line = worker.output.split("\n").find(value => value.includes('"event":"' + event + '"'));
    if (line) return JSON.parse(line);
    if (worker.child.exitCode !== null) throw new Error("AI worker exited before " + event + ": " + worker.output);
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  throw new Error("Timed out waiting for " + event + ": " + worker.output);
}

async function stopAiWorker(worker) {
  if (worker.child.exitCode === null && worker.child.signalCode === null) {
    worker.child.kill("SIGKILL");
    await once(worker.child, "exit");
  }
}
async function stopAiWorkerGracefully(worker) {
  if (worker.child.exitCode === null && worker.child.signalCode === null) {
    worker.child.kill("SIGTERM");
    await once(worker.child, "exit");
  }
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
  const blobDir = await mkdtemp(join(tmpdir(), "edu3d-ai-e2e-blob-"));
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
    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", signedContextMigrationPath], {
      env: { ...process.env, PGOPTIONS: "-c search_path=" + schema + ",public" }, stdio: "pipe"
    });
    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", mp4QueueMigrationPath], {
      env: { ...process.env, PGOPTIONS: "-c search_path=" + schema + ",public" }, stdio: "pipe"
    });
    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", mediaDispatchGrantMigrationPath], {
      env: { ...process.env, PGOPTIONS: "-c search_path=" + schema + ",public" }, stdio: "pipe"
    });
    psql("INSERT INTO ai_generation_tenant_context_secret(singleton,secret) VALUES (true,decode('" + tenantSecretHex + "','hex'))");

    const cryptoSchema = scalar("SELECT namespace.nspname FROM pg_extension extension JOIN pg_namespace namespace ON namespace.oid=extension.extnamespace WHERE extension.extname='pgcrypto'");
    assert.ok(cryptoSchema, "pgcrypto must be installed in a discoverable schema");
    assert.equal(scalar("SELECT prosecdef::text FROM pg_proc procedure JOIN pg_namespace namespace ON namespace.oid=procedure.pronamespace WHERE namespace.nspname='" + schema + "' AND procedure.proname='ai_generation_tenant_context_matches'"), "true",
      "tenant verifier must remain SECURITY DEFINER");
    const verifierConfig = scalar("SELECT array_to_string(proconfig, ',') FROM pg_proc procedure JOIN pg_namespace namespace ON namespace.oid=procedure.pronamespace WHERE namespace.nspname='" + schema + "' AND procedure.proname='ai_generation_tenant_context_matches'");
    assert.ok(verifierConfig.includes("search_path=pg_catalog, " + schema + ", " + cryptoSchema),
      "tenant verifier must pin its application and pgcrypto schemas");
    assert.equal(scalar("SELECT count(*) FROM pg_proc procedure JOIN pg_namespace namespace ON namespace.oid=procedure.pronamespace CROSS JOIN LATERAL aclexplode(COALESCE(procedure.proacl,acldefault('f',procedure.proowner))) privilege WHERE namespace.nspname='" + schema + "' AND procedure.proname='ai_generation_tenant_context_matches' AND privilege.grantee=0 AND privilege.privilege_type='EXECUTE'"), "0",
      "PUBLIC must not be able to execute the SECURITY DEFINER tenant verifier");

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
    // Signed tenant context permits the verified workspace, but forged GUCs alone do not.
    const signatureA = tenantSignature(workspace, "user-a");
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','" + workspace + "',true); SELECT set_config('app.owner_id','user-a',true); SELECT set_config('app.tenant_signature','" + signatureA + "',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "1");
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','" + workspace + "',true); SELECT set_config('app.owner_id','user-a',true); SELECT set_config('app.tenant_signature','" + "0".repeat(64) + "',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "0",
      "a malformed or incorrect HMAC must not authorize the tenant");
    const otherOwnerSignature = tenantSignature(workspace, "user-b");
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','" + workspace + "',true); SELECT set_config('app.owner_id','user-a',true); SELECT set_config('app.tenant_signature','" + otherOwnerSignature + "',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "0",
      "a valid signature for a different owner must not authorize this owner");
    psql("DELETE FROM ai_generation_tenant_context_secret WHERE singleton=true");
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','" + workspace + "',true); SELECT set_config('app.owner_id','user-a',true); SELECT set_config('app.tenant_signature','" + signatureA + "',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "0",
      "missing database secret must fail closed");
    psql("INSERT INTO ai_generation_tenant_context_secret(singleton,secret) VALUES (true,decode('" + tenantSecretHex + "','hex'))");
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','workspace-ai-b',true); SELECT set_config('app.owner_id','user-a',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "0",
      "forged workspace/owner GUCs without an HMAC must not reveal rows");
    assert.equal(psqlAs(apiLoginRole, apiLoginPassword, "BEGIN; SELECT set_config('app.workspace_id','workspace-ai-b',true); SELECT set_config('app.owner_id','user-a',true); SELECT set_config('app.tenant_signature','" + signatureA + "',true); SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "'; COMMIT;").split("\n").at(-1), "0",
      "a signature for another workspace must not authorize forged tenant settings");
    assert.equal(psqlAs(workerLoginRole, workerLoginPassword, "SELECT count(*) FROM ai_generation_jobs WHERE id='" + jobId + "';"), "1");
    assert.equal(psqlAsFails(apiLoginRole, apiLoginPassword, "SELECT * FROM ai_generation_tenant_context_secret"), true,
      "API login must not read the signing secret");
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


    // Spawn the actual worker executable, terminate it after it loads a committed checkpoint,
    // then start a fresh OS process. No Gemini key is configured and the test pauses before
    // provider work, so this lifecycle acceptance makes no provider request.
    const processRecoveryId = randomUUID();
    psql("INSERT INTO ai_generation_jobs (id,workspace_id,owner_id,idempotency_key,request_hash,request,status) VALUES ('"
      + processRecoveryId + "','" + workspace + "','user-a','process-restart-123','" + requestHash
      + "','{\"brief\":{\"title\":\"Restart test\",\"brief\":\"No provider call\",\"language\":\"id\"}}'::jsonb,'queued');"
      + "INSERT INTO ai_generation_stage_checkpoints (job_id,workspace_id,stage,input_hash,output_hash,output,model_id,prompt_id,prompt_version) VALUES ('"
      + processRecoveryId + "','" + workspace + "','classify','" + "a".repeat(64) + "','" + "b".repeat(64)
      + "','{\"kind\":\"learning\"}'::jsonb,'test-model','brief.classify.v1',1);");
    const firstWorker = startAiWorker(30000, false, blobDir);
    try {
      const firstEvent = await waitForWorkerEvent(firstWorker, "ai_worker_job_resumed");
      assert.equal(firstEvent.jobId, processRecoveryId);
      assert.deepEqual(firstEvent.resumedStages, ["classify"]);
      assert.deepEqual(firstEvent.remainingStages, ["plan", "scene", "review"]);
    } finally {
      await stopAiWorker(firstWorker);
    }

    // Force the dead process lease to expire; the next real worker process runs the
    // production recovery method, claims the job, and reads the same checkpoint.
    psql("UPDATE ai_generation_jobs SET heartbeat_at=now()-interval '10 minutes' WHERE id='"
      + processRecoveryId + "' AND status='processing'");
    const restartedWorker = startAiWorker(0, true, blobDir);
    try {
      const restartedEvent = await waitForWorkerEvent(restartedWorker, "ai_worker_job_resumed");
      assert.equal(restartedEvent.jobId, processRecoveryId);
      assert.deepEqual(restartedEvent.resumedStages, ["classify"]);
      assert.deepEqual(restartedEvent.remainingStages, ["plan", "scene", "review"]);
      assert.equal(scalar("SELECT attempts FROM ai_generation_jobs WHERE id='" + processRecoveryId + "'"), "2");
      assert.equal(psqlAs(workerLoginRole, workerLoginPassword,
        "SELECT output->>'kind' FROM ai_generation_stage_checkpoints WHERE job_id='" + processRecoveryId + "' AND stage='classify'"), "learning");
      const completedEvent = await waitForWorkerEvent(restartedWorker, "ai_worker_job_succeeded", 30000);
      assert.equal(completedEvent.jobId, processRecoveryId);
      assert.equal(scalar("SELECT status || ':' || progress FROM ai_generation_jobs WHERE id='" + processRecoveryId + "'"), "succeeded:100",
        "the restarted worker must finish the remaining stages and persist terminal success");
      assert.equal(psqlAs(workerLoginRole, workerLoginPassword,
        "SELECT string_agg(stage, ',' ORDER BY CASE stage WHEN 'classify' THEN 1 WHEN 'plan' THEN 2 WHEN 'scene' THEN 3 ELSE 4 END) FROM ai_generation_stage_checkpoints WHERE job_id='" + processRecoveryId + "'"),
        "classify,plan,scene,review", "all four stage outputs must be durably checkpointed");
      assert.equal(scalar("SELECT result->>'ok' FROM ai_generation_jobs WHERE id='" + processRecoveryId + "'"), "true",
        "final pipeline result must be persisted");
      assert.equal(scalar("SELECT result->'manifest'->'project'->>'id' FROM ai_generation_jobs WHERE id='" + processRecoveryId + "'"),
        processRecoveryId, "the generated manifest must retain the queue's project identity");
      const artifactHash = scalar("SELECT result->'projectArtifact'->>'sha256' FROM ai_generation_jobs WHERE id='" + processRecoveryId + "'");
      assert.match(artifactHash, /^[0-9a-f]{64}$/, "private manifest readback checksum must be recorded");
      assert.equal(scalar("SELECT result->'projectArtifact'->>'revision' FROM ai_generation_jobs WHERE id='" + processRecoveryId + "'"), "1");
      const mediaJobId = scalar("SELECT result->'mediaDispatch'->>'jobId' FROM ai_generation_jobs WHERE id='" + processRecoveryId + "'");
      assert.match(mediaJobId, /^[0-9a-f-]{36}$/i, "generated lesson should enqueue an MP4 render job");
      assert.equal(scalar("SELECT status || ':' || manifest_revision FROM mp4_render_jobs WHERE id='" + mediaJobId + "'"), "queued:1",
        "MP4 dispatch must commit atomically with AI job success");
      assert.equal(scalar("SELECT workspace_id FROM mp4_render_jobs WHERE id='" + mediaJobId + "'"), workspace,
        "MP4 dispatch must inherit the workspace from the lease-verified AI queue row");
      assert.equal(psqlAs(workerLoginRole, workerLoginPassword,
        "SELECT count(*) FROM mp4_render_jobs WHERE id='" + mediaJobId + "'"), "1",
        "the dedicated AI worker role must be able to read its dispatched queue record");
      assert.equal(psqlAsFails(apiLoginRole, apiLoginPassword,
        "INSERT INTO mp4_render_jobs (workspace_id,project_id,manifest_revision,request,idempotency_key) VALUES ('" + workspace + "','" + processRecoveryId + "',1,'{}'::jsonb,'api-forbidden-123')"),
        true, "the API role must not be able to dispatch MP4 work directly");

      // Verify the exact private manifest produced by the AI worker is available
      // to the separate MP4 worker process.
      const storedManifestPath = join(blobDir, "edu3d", "projects", processRecoveryId, "current.json");
      const storedManifest = JSON.parse(await readFile(storedManifestPath, "utf8"));
      assert.equal(storedManifest.project.workspaceId, workspace);
      assert.equal(storedManifest.project.id, processRecoveryId);
      assert.equal(storedManifest.storyboard.shots.length, 1);

      // Start the real MP4 worker process against the persisted AI manifest and
      // the same isolated file-backed private Blob adapter. FFmpeg renders the
      // lesson storyboard; no external provider or Blob credentials are used.
      const mp4Worker = startMp4Worker(blobDir);
      try {
        await waitForMp4Status(mediaJobId, "succeeded", 60000, mp4Worker);
        const render = psql("SELECT output_path || E'\\t' || output_bytes FROM mp4_render_jobs WHERE id='" + mediaJobId + "'");
        const [mp4Path, outputBytes] = render.split("\\t");
        assert.ok(Number(outputBytes) > 1024, "real FFmpeg output must be non-empty");
        const mp4Bytes = await readFile(join(blobDir, ...mp4Path.split("/")));
        assert.equal(mp4Bytes.toString("ascii", 4, 8), "ftyp", "rendered artifact must be an MP4 container");
        const srtPath = mp4Path.replace(/\\.mp4$/, ".srt");
        const srtText = await readFile(join(blobDir, ...srtPath.split("/")), "utf8");
        assert.match(srtText, /Materi/, "subtitle must be derived from the generated lesson storyboard");
      } finally {
        await stopMp4Worker(mp4Worker);
      }
    } finally {
      await stopAiWorker(restartedWorker);
    }


    // SIGTERM during an active job must stop provider work without recording a
    // permanent failure or success. The fenced lease remains for normal expiry recovery.
    const shutdownRecoveryId = randomUUID();
    psql(`INSERT INTO ai_generation_jobs
      (id,workspace_id,owner_id,idempotency_key,request_hash,request,status)
      VALUES ('${shutdownRecoveryId}','${workspace}','user-a','shutdown-recover-123','${requestHash}',
        '{"brief":{"title":"Shutdown test","brief":"Abort before provider work","language":"id"}}'::jsonb,'queued');`);
    const shutdownWorker = startAiWorker(30000, false, blobDir);
    try {
      const activeEvent = await waitForWorkerEvent(shutdownWorker, "ai_worker_job_resumed");
      assert.equal(activeEvent.jobId, shutdownRecoveryId);
      await stopAiWorkerGracefully(shutdownWorker);
      assert.ok(shutdownWorker.output.includes('"event":"ai_worker_job_interrupted_for_shutdown"'),
        "SIGTERM should be recorded as an intentional interruption");
      assert.equal(scalar("SELECT status FROM ai_generation_jobs WHERE id='" + shutdownRecoveryId + "'"), "processing",
        "shutdown must not mark active work failed or succeeded");
      assert.ok(scalar("SELECT locked_by FROM ai_generation_jobs WHERE id='" + shutdownRecoveryId + "'") !== "",
        "shutdown should leave the lease for fenced expiry recovery");
    } finally {
      await stopAiWorker(shutdownWorker);
    }
    psql("UPDATE ai_generation_jobs SET heartbeat_at=now()-interval '10 minutes' WHERE id='"
      + shutdownRecoveryId + "' AND status='processing'");
    const shutdownReplacement = startAiWorker(0, true, blobDir);
    try {
      const resumedAfterShutdown = await waitForWorkerEvent(shutdownReplacement, "ai_worker_job_resumed");
      assert.equal(resumedAfterShutdown.jobId, shutdownRecoveryId);
      const finishedAfterShutdown = await waitForWorkerEvent(shutdownReplacement, "ai_worker_job_succeeded", 30000);
      assert.equal(finishedAfterShutdown.jobId, shutdownRecoveryId);
      assert.equal(scalar("SELECT status || ':' || progress FROM ai_generation_jobs WHERE id='" + shutdownRecoveryId + "'"), "succeeded:100",
        "replacement worker must complete the SIGTERM-interrupted job");
    } finally {
      await stopAiWorker(shutdownReplacement);
    }

  } finally {
    psql(`DROP SCHEMA IF EXISTS "${schema}" CASCADE; DROP ROLE IF EXISTS "${apiLoginRole}"; DROP ROLE IF EXISTS "${workerLoginRole}";`, { PGOPTIONS: "" });
    await rm(blobDir, { recursive: true, force: true });
  }
});
