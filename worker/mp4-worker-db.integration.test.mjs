import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const databaseUrl = process.env.MP4_TEST_DATABASE_URL;
const schema = "mp4_lifecycle_" + randomUUID().replaceAll("-", "");
const migrationPath = fileURLToPath(new URL("../db/migrations/20261215_mp4_render_jobs.sql", import.meta.url));
const cleanupMigrationPath = fileURLToPath(new URL("../db/migrations/20261215_mp4_render_artifact_cleanup.sql", import.meta.url));
const workerId = "lifecycle-worker-a";
const projectId = "123e4567-e89b-42d3-a456-426614174000";
const jobId = "123e4567-e89b-42d3-a456-426614174001";

function psql(sql, extraEnv = {}) {
  return execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-qAt", "-F", "\t", "-c", sql], {
    encoding: "utf8",
    env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public`, ...extraEnv }
  }).trim();
}
function scalar(sql) { return psql(sql).split("\n").at(-1); }

test("MP4 queue lifecycle against disposable PostgreSQL", { skip: !databaseUrl }, async t => {
  assert.ok(databaseUrl, "MP4_TEST_DATABASE_URL is required for this integration test");
  psql(`CREATE SCHEMA "${schema}"`, { PGOPTIONS: "" });
  try {
    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", migrationPath], {
      env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public` },
      stdio: "pipe"
    });
    execFileSync("psql", [databaseUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q", "-f", cleanupMigrationPath], {
      env: { ...process.env, PGOPTIONS: `-c search_path=${schema},public` },
      stdio: "pipe"
    });

    // Durable artifact cleanup: atomic queue records, SKIP LOCKED claim, fenced completion and retry.
    const cleanupId = "123e4567-e89b-42d3-a456-426614174007";
    const cleanupMp4 = "edu3d/renders/workspace_lifecycle/" + cleanupId + ".mp4";
    const cleanupSrt = cleanupMp4.replace(/\.mp4$/, ".srt");
    psql(`
      INSERT INTO mp4_render_jobs (id, workspace_id, project_id, manifest_revision, request, idempotency_key, status)
      VALUES ('${cleanupId}', 'workspace_lifecycle', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-cleanup', 'failed');
      INSERT INTO mp4_render_artifact_cleanup (job_id, workspace_id, mp4_path, srt_path)
      VALUES ('${cleanupId}', 'workspace_lifecycle', '${cleanupMp4}', '${cleanupSrt}');
    `);
    assert.equal(scalar(`SELECT status || ':' || attempts FROM mp4_render_artifact_cleanup WHERE job_id='${cleanupId}'`), "pending:0");
    const cleanupClaim = `
      WITH candidate AS (
        SELECT id FROM mp4_render_artifact_cleanup
        WHERE status='pending' AND available_at<=now() AND attempts<max_attempts
        ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE mp4_render_artifact_cleanup q
      SET status='processing', attempts=q.attempts+1, locked_by='cleanup-a', locked_at=now()
      FROM candidate c WHERE q.id=c.id RETURNING q.job_id, q.attempts;
    `;
    assert.equal(scalar(cleanupClaim), cleanupId + "\t1");
    assert.equal(scalar(`
      UPDATE mp4_render_artifact_cleanup SET status='completed'
      WHERE job_id='${cleanupId}' AND status='processing' AND locked_by='stale-cleaner' RETURNING id;
    `), "");
    psql(`
      UPDATE mp4_render_artifact_cleanup SET status='pending', available_at=now()-interval '1 second',
        locked_by=NULL, locked_at=NULL, last_error='SIMULATED_BLOB_FAILURE'
      WHERE job_id='${cleanupId}' AND status='processing' AND locked_by='cleanup-a';
    `);
    assert.equal(scalar(cleanupClaim.replaceAll("cleanup-a", "cleanup-b")), cleanupId + "\t2");
    assert.equal(scalar(`
      UPDATE mp4_render_artifact_cleanup SET status='completed', locked_by=NULL, locked_at=NULL,
        completed_at=now(), last_error=NULL
      WHERE job_id='${cleanupId}' AND status='processing' AND locked_by='cleanup-b' RETURNING job_id;
    `), cleanupId);
    assert.equal(scalar(`SELECT status || ':' || attempts FROM mp4_render_artifact_cleanup WHERE job_id='${cleanupId}'`), "completed:2");
    assert.equal(scalar(`
      SELECT count(*) FROM mp4_render_jobs j
      WHERE j.id='${cleanupId}' AND NOT EXISTS (
        SELECT 1 FROM mp4_render_artifact_cleanup q WHERE q.job_id=j.id AND q.status <> 'completed'
      );
    `), "1");

    const exhaustedCleanupId = "123e4567-e89b-42d3-a456-426614174008";
    psql(`
      INSERT INTO mp4_render_jobs (id, workspace_id, project_id, manifest_revision, request, idempotency_key, status)
      VALUES ('${exhaustedCleanupId}', 'workspace_lifecycle', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-cleanup-exhausted', 'queued');
      INSERT INTO mp4_render_artifact_cleanup (job_id, workspace_id, mp4_path, srt_path, status, attempts, max_attempts, locked_at, locked_by)
      VALUES ('${exhaustedCleanupId}', 'workspace_lifecycle',
        'edu3d/renders/workspace_lifecycle/${exhaustedCleanupId}.mp4',
        'edu3d/renders/workspace_lifecycle/${exhaustedCleanupId}.srt', 'processing', 12, 12, now()-interval '10 minutes', 'dead-cleaner');
    `);
    psql(`
      UPDATE mp4_render_artifact_cleanup
      SET status=CASE WHEN attempts>=max_attempts THEN 'failed' ELSE 'pending' END,
        locked_by=NULL, locked_at=NULL, available_at=now(),
        last_error=COALESCE(last_error,'CLEANUP_LEASE_EXPIRED')
      WHERE job_id='${exhaustedCleanupId}' AND status='processing'
        AND locked_at < now()-interval '30 seconds';
    `);
    assert.equal(scalar(`SELECT status FROM mp4_render_artifact_cleanup WHERE job_id='${exhaustedCleanupId}'`), "failed");
    assert.equal(scalar(`
      SELECT count(*) FROM mp4_render_jobs j
      WHERE j.id='${exhaustedCleanupId}' AND NOT EXISTS (
        SELECT 1 FROM mp4_render_artifact_cleanup q WHERE q.job_id=j.id AND q.status <> 'completed'
      );
    `), "0");

    // Enqueue idempotency: repeated submission of the same workspace/key creates one row.
    const enqueue = `
      INSERT INTO mp4_render_jobs
        (id, workspace_id, project_id, manifest_revision, request, idempotency_key)
      VALUES ('${jobId}', 'workspace_lifecycle', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-1')
      ON CONFLICT (workspace_id, idempotency_key) DO NOTHING
      RETURNING id;
    `;
    assert.equal(scalar(enqueue), jobId);
    assert.equal(scalar(enqueue.replace(jobId, "123e4567-e89b-42d3-a456-426614174002")), "");
    assert.equal(scalar("SELECT count(*) FROM mp4_render_jobs WHERE workspace_id='workspace_lifecycle' AND idempotency_key='idem-1'"), "1");

    // Claim uses the worker's row-locking strategy and increments attempts exactly once.
    const claim = `
      WITH candidate AS (
        SELECT id FROM mp4_render_jobs
        WHERE status='queued' AND available_at <= now() AND (attempts < max_attempts OR cancel_requested_at IS NOT NULL)
          AND NOT EXISTS (SELECT 1 FROM mp4_render_artifact_cleanup q WHERE q.job_id=mp4_render_jobs.id AND q.status <> 'completed')
        ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE mp4_render_jobs j
      SET status='processing', attempts=CASE WHEN cancel_requested_at IS NULL THEN attempts+1 ELSE attempts END, locked_by='${workerId}',
          locked_at=now(), heartbeat_at=now(), updated_at=now()
      FROM candidate c WHERE j.id=c.id RETURNING j.id, j.attempts;
    `;
    assert.equal(scalar(claim), jobId + "\t1");

    // Heartbeat and progress are fenced by owner, processing status and cancellation state.
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET progress=45, heartbeat_at=now()
      WHERE id='${jobId}' AND locked_by='${workerId}' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING progress;
    `), "45");
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET progress=99
      WHERE id='${jobId}' AND locked_by='stale-worker' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING id;
    `), "");

    // Owner cancellation wins over success finalization; terminal transition is fenced.
    psql(`UPDATE mp4_render_jobs SET cancel_requested_at=now() WHERE id='${jobId}'`);
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET status='succeeded', progress=100
      WHERE id='${jobId}' AND locked_by='${workerId}' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING id;
    `), "");
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET status='cancelled', error_code='CANCELLED_BY_OWNER',
        finished_at=now(), locked_by=NULL, locked_at=NULL, heartbeat_at=NULL
      WHERE id='${jobId}' AND locked_by='${workerId}' AND status='processing'
        AND cancel_requested_at IS NOT NULL RETURNING id, workspace_id;
    `), jobId + "\tworkspace_lifecycle");
    assert.equal(scalar(`SELECT status FROM mp4_render_jobs WHERE id='${jobId}'`), "cancelled");

    // Retry path: failure releases the lease and schedules a backoff without losing attempts.
    const retryId = "123e4567-e89b-42d3-a456-426614174003";
    psql(`
      INSERT INTO mp4_render_jobs (id, workspace_id, project_id, manifest_revision, request, idempotency_key)
      VALUES ('${retryId}', 'workspace_lifecycle', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-retry');
    `);
    const retryClaim = claim.replaceAll(jobId, retryId);
    assert.equal(scalar(retryClaim), retryId + "\t1");
    psql(`
      UPDATE mp4_render_jobs SET status='queued', error_code='TRANSIENT_RENDER_ERROR',
        available_at=now()-interval '1 second', locked_by=NULL, locked_at=NULL, heartbeat_at=NULL
      WHERE id='${retryId}' AND locked_by='${workerId}' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING id;
    `);
    assert.equal(scalar(`SELECT status || ':' || attempts || ':' || COALESCE(locked_by, '') FROM mp4_render_jobs WHERE id='${retryId}'`), "queued:1:");
    assert.equal(scalar(retryClaim), retryId + "\t2");

    // Lease expiry requeues a retryable job and makes the old owner unable to finalize it.
    psql(`
      UPDATE mp4_render_jobs SET heartbeat_at=now()-interval '10 minutes'
      WHERE id='${retryId}' AND locked_by='${workerId}';
      UPDATE mp4_render_jobs SET status=CASE WHEN cancel_requested_at IS NOT NULL THEN 'queued' WHEN attempts >= max_attempts THEN 'failed' ELSE 'queued' END,
        locked_by=NULL, locked_at=NULL, heartbeat_at=NULL, available_at=now()-interval '1 second',
        error_code=CASE WHEN cancel_requested_at IS NOT NULL THEN 'CANCEL_PENDING_AFTER_LEASE_EXPIRY' ELSE 'WORKER_LEASE_EXPIRED' END
      WHERE id='${retryId}' AND status='processing'
        AND heartbeat_at < now()-interval '30 seconds';
    `);
    assert.equal(scalar(`SELECT status FROM mp4_render_jobs WHERE id='${retryId}'`), "queued");
    assert.equal(scalar(retryClaim.replaceAll(workerId, "worker-b")), retryId + "\t3");
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET status='succeeded', progress=100
      WHERE id='${retryId}' AND locked_by='${workerId}' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING id;
    `), "");
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET status='succeeded', progress=100, finished_at=now()
      WHERE id='${retryId}' AND locked_by='worker-b' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING id;
    `), retryId);

    // Exhausted attempts become terminal failed during stale lease recovery.
    const exhaustedId = "123e4567-e89b-42d3-a456-426614174004";
    psql(`
      INSERT INTO mp4_render_jobs (id, workspace_id, project_id, manifest_revision, request, idempotency_key, status, attempts, max_attempts, locked_by, heartbeat_at)
      VALUES ('${exhaustedId}', 'workspace_lifecycle', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-exhausted', 'processing', 3, 3, 'dead-worker', now()-interval '10 minutes');
      UPDATE mp4_render_jobs SET status=CASE WHEN cancel_requested_at IS NOT NULL THEN 'queued' WHEN attempts >= max_attempts THEN 'failed' ELSE 'queued' END,
        locked_by=NULL, locked_at=NULL, heartbeat_at=NULL,
        available_at=CASE WHEN cancel_requested_at IS NOT NULL THEN now()-interval '1 second' ELSE available_at END,
        error_code=CASE WHEN cancel_requested_at IS NOT NULL THEN 'CANCEL_PENDING_AFTER_LEASE_EXPIRY' ELSE 'WORKER_LEASE_EXPIRED' END
      WHERE id='${exhaustedId}' AND status='processing'
        AND heartbeat_at < now()-interval '30 seconds';
    `);
    assert.equal(scalar(`SELECT status || ':' || error_code FROM mp4_render_jobs WHERE id='${exhaustedId}'`), "failed:WORKER_LEASE_EXPIRED");
 
    // A cancellation requested before lease expiry remains claimable for terminal cleanup,
    // even when the normal retry budget has already been exhausted.
    const cancelledExpiredId = "123e4567-e89b-42d3-a456-426614174005";
    psql(`
      INSERT INTO mp4_render_jobs (id, workspace_id, project_id, manifest_revision, request, idempotency_key, status, attempts, max_attempts, locked_by, heartbeat_at, cancel_requested_at)
      VALUES ('${cancelledExpiredId}', 'workspace_lifecycle', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-cancel-expired', 'processing', 3, 3, 'dead-worker', now()-interval '10 minutes', now()-interval '1 minute');
      UPDATE mp4_render_jobs SET status=CASE WHEN cancel_requested_at IS NOT NULL THEN 'queued' WHEN attempts >= max_attempts THEN 'failed' ELSE 'queued' END,
        locked_by=NULL, locked_at=NULL, heartbeat_at=NULL, available_at=now()-interval '1 second',
        error_code=CASE WHEN cancel_requested_at IS NOT NULL THEN 'CANCEL_PENDING_AFTER_LEASE_EXPIRY' ELSE 'WORKER_LEASE_EXPIRED' END
      WHERE id='${cancelledExpiredId}' AND status='processing'
        AND heartbeat_at < now()-interval '30 seconds';
    `);
    assert.equal(scalar(claim.replaceAll(jobId, cancelledExpiredId).replaceAll(workerId, "cleanup-worker")), cancelledExpiredId + "\t3");
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET status='cancelled', error_code='CANCELLED_BY_OWNER',
        finished_at=now(), locked_by=NULL, locked_at=NULL, heartbeat_at=NULL
      WHERE id='${cancelledExpiredId}' AND locked_by='cleanup-worker' AND status='processing'
        AND cancel_requested_at IS NOT NULL RETURNING id;
    `), cancelledExpiredId);
    assert.equal(scalar(`SELECT status FROM mp4_render_jobs WHERE id='${cancelledExpiredId}'`), "cancelled");

    // If cancellation arrives just before a failed render is released, retry release must lose.
    const cancelFailureId = "123e4567-e89b-42d3-a456-426614174006";
    psql(`
      INSERT INTO mp4_render_jobs (id, workspace_id, project_id, manifest_revision, request, idempotency_key, status, attempts, locked_by, heartbeat_at)
      VALUES ('${cancelFailureId}', 'workspace_lifecycle', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-cancel-failure', 'processing', 1, '${workerId}', now());
      UPDATE mp4_render_jobs SET cancel_requested_at=now() WHERE id='${cancelFailureId}';
    `);
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET status='queued', error_code='TRANSIENT_RENDER_ERROR',
        available_at=now()+interval '5 seconds', locked_by=NULL, locked_at=NULL, heartbeat_at=NULL
      WHERE id='${cancelFailureId}' AND locked_by='${workerId}' AND status='processing'
        AND cancel_requested_at IS NULL RETURNING id;
    `), "");
    assert.equal(scalar(`
      UPDATE mp4_render_jobs SET status='cancelled', error_code='CANCELLED_BY_OWNER',
        finished_at=now(), locked_by=NULL, locked_at=NULL, heartbeat_at=NULL
      WHERE id='${cancelFailureId}' AND locked_by='${workerId}' AND status='processing'
        AND cancel_requested_at IS NOT NULL RETURNING id;
    `), cancelFailureId);


    // Workspace/idempotency isolation is enforced by the composite unique key, not a global key.
    psql(`
      INSERT INTO mp4_render_jobs (workspace_id, project_id, manifest_revision, request, idempotency_key)
      VALUES ('workspace_other', '${projectId}', 1, '{"projectId":"${projectId}","manifestRevision":1,"shots":[]}', 'idem-1');
    `);
    assert.equal(scalar("SELECT count(*) FROM mp4_render_jobs WHERE idempotency_key='idem-1'"), "2");
  } finally {
    psql(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`, { PGOPTIONS: "" });
  }
});
