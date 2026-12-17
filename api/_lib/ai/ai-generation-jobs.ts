
export type AiJobStatus = "queued" | "processing" | "succeeded" | "failed" | "cancelled";
export type AiStage = "classify" | "plan" | "scene" | "review";
export type AiJobPrincipal = { id: string; workspaceId: string };
export type AiJobRequest = {
  brief: { title: string; brief: string; language: string; audience?: string; subject?: string; grade?: string; curriculum?: string; sourceText?: string; forceKind?: string };
  projectId: string;
  requestedModel?: string;
  modelPolicy?: Record<string, unknown>;
};
export type Queryable = { query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, any>[]; rowCount?: number | null }> };
export type AiJobRow = {
  id: string; workspace_id: string; owner_id: string; project_id: string | null;
  idempotency_key: string; request_hash: string; request: AiJobRequest; status: AiJobStatus;
  current_stage: AiStage | null; progress: number; attempts: number; max_attempts: number;
  locked_by: string | null; lease_token: string | null; cancel_requested_at: string | null;
  result: unknown; error_code: string | null;
  created_at: string; updated_at: string; finished_at: string | null;
};

const STAGES: AiStage[] = ["classify", "plan", "scene", "review"];
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

export class IdempotencyConflictError extends Error { constructor() { super("IDEMPOTENCY_KEY_REUSED"); this.name = "IdempotencyConflictError"; } }
export class LeaseLostError extends Error { constructor() { super("AI_JOB_LEASE_LOST"); this.name = "LeaseLostError"; } }

/** Pin each API query to one transaction and bind verified principal scope locally. */
export class TenantScopedQueryable implements Queryable {
  private readonly pool: { connect: () => Promise<any> };
  private readonly principal: AiJobPrincipal;
  private readonly secretBytes: Uint8Array;

  constructor(pool: { connect: () => Promise<any> }, principal: AiJobPrincipal, secretHex: string) {
    this.pool = pool;
    this.principal = principal;
    if (!principal.id || !principal.workspaceId) throw new Error("AUTH_REQUIRED");
    if (!/^[0-9a-f]{64}$/i.test(secretHex)) throw new Error("AI_TENANT_CONTEXT_SECRET_REQUIRED");
    this.secretBytes = Uint8Array.from(secretHex.match(/.{2}/g)!, byte => Number.parseInt(byte, 16));
  }

  private async signTenantContext(): Promise<string> {
    const key = await crypto.subtle.importKey(
      "raw", this.secretBytes.buffer as ArrayBuffer, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
    );
    const payload = new TextEncoder().encode(this.principal.workspaceId + "\n" + this.principal.id);
    const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, payload));
    return Array.from(signature, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async query(sql: string, params?: unknown[]): Promise<{ rows: Record<string, any>[]; rowCount?: number | null }> {
    const signature = await this.signTenantContext();
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "SELECT set_config('app.workspace_id',$1,true), set_config('app.owner_id',$2,true), set_config('app.tenant_signature',$3,true)",
        [this.principal.workspaceId, this.principal.id, signature]
      );
      const result = await client.query(sql, params);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      try { await client.query("ROLLBACK"); } catch {}
      throw error;
    } finally {
      client.release();
    }
  }
}

export class AiGenerationJobRepository {
  private readonly db: Queryable;

  constructor(db: Queryable) {
    this.db = db;
  }

  async enqueue(principal: AiJobPrincipal, idempotencyKey: string, request: AiJobRequest): Promise<{ job: AiJobRow; created: boolean }> {
    if (!principal.id || !principal.workspaceId) throw new Error("AUTH_REQUIRED");
    if (!/^[A-Za-z0-9._:-]{8,128}$/.test(idempotencyKey)) throw new Error("INVALID_IDEMPOTENCY_KEY");
    const serialized = JSON.stringify(request);
    if (new TextEncoder().encode(serialized).length > 262144) throw new Error("AI_REQUEST_TOO_LARGE");
    const requestHash = await sha256(serialized);
    const inserted = await this.db.query(
      `INSERT INTO ai_generation_jobs
        (workspace_id, owner_id, project_id, idempotency_key, request_hash, request, model_policy)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb)
       ON CONFLICT (workspace_id,idempotency_key) DO NOTHING
       RETURNING *`,
      [principal.workspaceId, principal.id, request.projectId ?? null, idempotencyKey, requestHash, serialized, JSON.stringify(request.modelPolicy ?? {})]
    );
    if (inserted.rows[0]) return { job: inserted.rows[0] as AiJobRow, created: true };
    const existing = await this.db.query(
      "SELECT * FROM ai_generation_jobs WHERE workspace_id=$1 AND idempotency_key=$2",
      [principal.workspaceId, idempotencyKey]
    );
    const job = existing.rows[0] as AiJobRow | undefined;
    // A workspace-level key may already belong to another owner. RLS intentionally hides that row;
    // report a generic idempotency conflict instead of leaking its existence via a 502 race error.
    if (!job) throw new IdempotencyConflictError();
    if (job.request_hash !== requestHash) throw new IdempotencyConflictError();
    return { job, created: false };
  }

  async claim(workerId: string): Promise<{ job: AiJobRow; leaseToken: string } | null> {
    const leaseToken = crypto.randomUUID();
    const result = await this.db.query(
      `WITH candidate AS (
         SELECT id FROM ai_generation_jobs
         WHERE status='queued' AND available_at <= now() AND attempts < max_attempts
           AND cancel_requested_at IS NULL
         ORDER BY available_at, created_at
         LIMIT 1 FOR UPDATE SKIP LOCKED
       )
       UPDATE ai_generation_jobs j
       SET status='processing', attempts=j.attempts+1, locked_by=$1, lease_token=$2::uuid,
           locked_at=now(), heartbeat_at=now(), updated_at=now()
       FROM candidate c WHERE j.id=c.id
       RETURNING j.*`,
      [workerId, leaseToken]
    );
    return result.rows[0] ? { job: result.rows[0] as AiJobRow, leaseToken } : null;
  }

  async heartbeat(jobId: string, workerId: string, leaseToken: string, leaseSeconds = 90): Promise<void> {
    const result = await this.db.query(
      `UPDATE ai_generation_jobs SET heartbeat_at=now(), locked_at=now(),
         updated_at=now()
       WHERE id=$1 AND status='processing' AND locked_by=$2 AND lease_token=$3::uuid
       RETURNING id`,
      [jobId, workerId, leaseToken]
    );
    if (!result.rows.length) throw new LeaseLostError();
  }

  async checkpoints(jobId: string, workspaceId: string): Promise<Partial<Record<AiStage, unknown>>> {
    const result = await this.db.query(
      "SELECT stage, output FROM ai_generation_stage_checkpoints WHERE job_id=$1 AND workspace_id=$2",
      [jobId, workspaceId]
    );
    return Object.fromEntries(result.rows.map(row => [row.stage, row.output])) as Partial<Record<AiStage, unknown>>;
  }

  async saveCheckpoint(input: {
    jobId: string; workspaceId: string; workerId: string; leaseToken: string;
    stage: AiStage; input: unknown; output: unknown; modelId: string; promptId: string; promptVersion: number;
  }): Promise<void> {
    if (!STAGES.includes(input.stage)) throw new Error("INVALID_AI_STAGE");
    const inputJson = JSON.stringify(input.input), outputJson = JSON.stringify(input.output);
    if (new TextEncoder().encode(outputJson).length > 1048576) throw new Error("AI_STAGE_OUTPUT_TOO_LARGE");
    const result = await this.db.query(
      `INSERT INTO ai_generation_stage_checkpoints
        (job_id,workspace_id,stage,input_hash,output_hash,output,model_id,prompt_id,prompt_version)
       SELECT j.id,j.workspace_id,$5,$6,$7,$8::jsonb,$9,$10,$11
       FROM ai_generation_jobs j
       WHERE j.id=$1 AND j.workspace_id=$2 AND j.status='processing'
         AND j.locked_by=$3 AND j.lease_token=$4::uuid AND j.cancel_requested_at IS NULL
       ON CONFLICT (job_id,stage) DO UPDATE SET
         input_hash=EXCLUDED.input_hash, output_hash=EXCLUDED.output_hash,
         output=EXCLUDED.output, model_id=EXCLUDED.model_id,
         prompt_id=EXCLUDED.prompt_id, prompt_version=EXCLUDED.prompt_version,
         completed_at=now()
       RETURNING stage`,
      [input.jobId,input.workspaceId,input.workerId,input.leaseToken,input.stage,
       await sha256(inputJson),await sha256(outputJson),outputJson,input.modelId,input.promptId,input.promptVersion]
    );
    if (!result.rows.length) throw new LeaseLostError();
  }

  async updateProgress(jobId: string, workerId: string, leaseToken: string, stage: AiStage, progress: number): Promise<void> {
    const result = await this.db.query(
      `UPDATE ai_generation_jobs SET current_stage=$4,progress=$5,updated_at=now()
       WHERE id=$1 AND status='processing' AND locked_by=$2 AND lease_token=$3::uuid
         AND cancel_requested_at IS NULL RETURNING id`,
      [jobId,workerId,leaseToken,stage,Math.max(0,Math.min(99,Math.floor(progress)))]
    );
    if (!result.rows.length) throw new LeaseLostError();
  }

  async cancellationRequested(jobId: string, workerId: string, leaseToken: string): Promise<boolean> {
    const result = await this.db.query(
      "SELECT cancel_requested_at FROM ai_generation_jobs WHERE id=$1 AND status='processing' AND locked_by=$2 AND lease_token=$3::uuid",
      [jobId,workerId,leaseToken]
    );
    if (!result.rows.length) throw new LeaseLostError();
    return Boolean(result.rows[0].cancel_requested_at);
  }

  /**
   * Publish the private project artifact while holding the job row lock, then
   * mark the job successful in the same DB transaction. Lease recovery and
   * cancellation updates cannot pass this lock during the Blob CAS operation.
   */
  async finishWithProjectArtifact(
    jobId: string, workerId: string, leaseToken: string, resultValue: unknown,
    publishArtifact: () => Promise<unknown>
  ): Promise<unknown> {
    const pool = this.db as Queryable & { connect?: () => Promise<any> };
    if (typeof pool.connect !== "function") throw new Error("AI_ARTIFACT_FINALIZATION_REQUIRES_TRANSACTION_POOL");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const owned = await client.query(
        `SELECT id,workspace_id FROM ai_generation_jobs
         WHERE id=$1 AND status='processing' AND locked_by=$2
           AND lease_token=$3::uuid AND cancel_requested_at IS NULL
         FOR UPDATE`,
        [jobId, workerId, leaseToken]
      );
      if (!owned.rows.length) throw new LeaseLostError();
      const jobWorkspaceId = String(owned.rows[0].workspace_id);

      const projectArtifact = await publishArtifact();
      const resultRecord = resultValue && typeof resultValue === "object"
        ? resultValue as Record<string, any> : { value: resultValue };
      const manifest = resultRecord.manifest as Record<string, any> | undefined;
      let mediaDispatch: Record<string, unknown> | undefined;
      const shots = manifest?.storyboard?.shots;
      if (manifest && Array.isArray(shots) && shots.length > 0) {
        const mediaRequest = {
          projectId: projectArtifact && typeof projectArtifact === "object"
            ? (projectArtifact as Record<string, unknown>).projectId : manifest.project?.id,
          manifestRevision: projectArtifact && typeof projectArtifact === "object"
            ? (projectArtifact as Record<string, unknown>).revision : manifest.revision,
          output: { width: 1280, height: 720, fps: 24 },
          shots
        };
        const idempotencyKey = "ai-job-" + jobId;
        const inserted = await client.query(
          `INSERT INTO mp4_render_jobs
            (workspace_id,project_id,manifest_revision,request,idempotency_key)
           VALUES ($1,$2::uuid,$3,$4::jsonb,$5)
           ON CONFLICT (workspace_id,idempotency_key) DO NOTHING
           RETURNING id,status`,
          [jobWorkspaceId, mediaRequest.projectId,
           mediaRequest.manifestRevision, JSON.stringify(mediaRequest), idempotencyKey]
        );
        let mediaJob = inserted.rows[0];
        if (!mediaJob) {
          const existing = await client.query(
            `SELECT id,status,project_id,manifest_revision,request,
                    request = $3::jsonb AS request_matches
             FROM mp4_render_jobs WHERE workspace_id=$1 AND idempotency_key=$2`,
            [jobWorkspaceId, idempotencyKey, JSON.stringify(mediaRequest)]
          );
          mediaJob = existing.rows[0];
          if (!mediaJob || mediaJob.project_id !== mediaRequest.projectId
            || Number(mediaJob.manifest_revision) !== Number(mediaRequest.manifestRevision)
            || mediaJob.request_matches !== true) {
            throw new Error("AI_MEDIA_DISPATCH_IDEMPOTENCY_CONFLICT");
          }
        }
        mediaDispatch = { jobId: mediaJob.id, status: mediaJob.status, idempotencyKey };
      }
      const resultJson = JSON.stringify({
        ...resultRecord,
        projectArtifact,
        ...(mediaDispatch ? { mediaDispatch } : {})
      });
      const updated = await client.query(
        `UPDATE ai_generation_jobs SET status='succeeded',progress=100,result=$4::jsonb,
           locked_by=NULL,lease_token=NULL,locked_at=NULL,heartbeat_at=NULL,
           finished_at=now(),updated_at=now()
         WHERE id=$1 AND status='processing' AND locked_by=$2
           AND lease_token=$3::uuid AND cancel_requested_at IS NULL
         RETURNING id`,
        [jobId, workerId, leaseToken, resultJson]
      );
      if (!updated.rows.length) throw new LeaseLostError();
      await client.query("COMMIT");
      return projectArtifact;
    } catch (error) {
      try { await client.query("ROLLBACK"); } catch {}
      throw error;
    } finally {
      client.release();
    }
  }

  async finish(jobId: string, workerId: string, leaseToken: string, resultValue: unknown): Promise<void> {
    const result = await this.db.query(
      `UPDATE ai_generation_jobs SET status='succeeded',progress=100,result=$4::jsonb,
         locked_by=NULL,lease_token=NULL,locked_at=NULL,heartbeat_at=NULL,finished_at=now(),updated_at=now()
       WHERE id=$1 AND status='processing' AND locked_by=$2 AND lease_token=$3::uuid
         AND cancel_requested_at IS NULL RETURNING id`,
      [jobId,workerId,leaseToken,JSON.stringify(resultValue)]
    );
    if (!result.rows.length) throw new LeaseLostError();
  }

  async fail(jobId: string, workerId: string, leaseToken: string, errorCode: string, retryable: boolean): Promise<void> {
    const code = /^[A-Z0-9_]{1,64}$/.test(errorCode) ? errorCode : "AI_JOB_FAILED";
    const result = await this.db.query(
      `UPDATE ai_generation_jobs SET
         status=CASE WHEN cancel_requested_at IS NOT NULL THEN 'cancelled' WHEN $5 AND attempts < max_attempts THEN 'queued' ELSE 'failed' END,
         error_code=CASE WHEN cancel_requested_at IS NOT NULL THEN 'CANCELLED_BY_OWNER' ELSE $4 END,
         available_at=CASE WHEN $5 AND cancel_requested_at IS NULL THEN now() + make_interval(secs => LEAST(300, power(2, attempts)::int * 5)) ELSE available_at END,
         locked_by=NULL,lease_token=NULL,locked_at=NULL,heartbeat_at=NULL,
         finished_at=CASE WHEN cancel_requested_at IS NOT NULL OR NOT ($5 AND attempts < max_attempts) THEN now() ELSE NULL END,
         updated_at=now()
       WHERE id=$1 AND status='processing' AND locked_by=$2 AND lease_token=$3::uuid
       RETURNING id`,
      [jobId,workerId,leaseToken,code,retryable]
    );
    if (!result.rows.length) throw new LeaseLostError();
  }

  async cancel(principal: AiJobPrincipal, jobId: string): Promise<boolean> {
    const result = await this.db.query(
      `UPDATE ai_generation_jobs SET
         status=CASE WHEN status='queued' THEN 'cancelled' ELSE status END,
         cancel_requested_at=now(), finished_at=CASE WHEN status='queued' THEN now() ELSE finished_at END,
         updated_at=now()
       WHERE id=$1 AND workspace_id=$2 AND owner_id=$3 AND status IN ('queued','processing')
       RETURNING id`,
      [jobId,principal.workspaceId,principal.id]
    );
    return result.rows.length > 0;
  }

  async get(principal: AiJobPrincipal, jobId: string): Promise<AiJobRow | null> {
    const result = await this.db.query(
      "SELECT * FROM ai_generation_jobs WHERE id=$1 AND workspace_id=$2 AND owner_id=$3",
      [jobId,principal.workspaceId,principal.id]
    );
    return result.rows[0] as AiJobRow ?? null;
  }

  async recoverExpiredLeases(leaseSeconds = 90): Promise<number> {
    const result = await this.db.query(
      `UPDATE ai_generation_jobs SET
         status=CASE WHEN cancel_requested_at IS NOT NULL THEN 'cancelled' WHEN attempts >= max_attempts THEN 'failed' ELSE 'queued' END,
         error_code=CASE WHEN cancel_requested_at IS NOT NULL THEN 'CANCELLED_BY_OWNER' ELSE 'WORKER_LEASE_EXPIRED' END,
         available_at=now(), locked_by=NULL,lease_token=NULL,locked_at=NULL,heartbeat_at=NULL,
         finished_at=CASE WHEN cancel_requested_at IS NOT NULL OR attempts >= max_attempts THEN now() ELSE NULL END,updated_at=now()
       WHERE status='processing' AND heartbeat_at < now()-make_interval(secs => $1)
       RETURNING id`, [Math.max(1, Math.min(3600, Math.floor(leaseSeconds)))]
    );
    return result.rows.length;
  }
}

/** Refuse to run queue operations through a superuser or BYPASSRLS connection. */
export async function assertAiQueueRuntimeRole(db: Queryable): Promise<void> {
  const result = await db.query(
    `SELECT r.rolsuper, r.rolbypassrls
       FROM pg_roles r WHERE r.rolname = current_user`
  );
  const role = result.rows[0];
  if (!role || role.rolsuper === true || role.rolbypassrls === true) {
    throw new Error("AI_QUEUE_RUNTIME_ROLE_MUST_NOT_BYPASS_RLS");
  }
}
