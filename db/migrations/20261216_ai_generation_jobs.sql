-- Durable AI generation job queue and restart-safe stage checkpoints.
-- Apply only in an isolated environment after reviewing the runtime-role/RLS plan.
-- This migration intentionally does NOT enable RLS or grant runtime privileges:
-- the trusted workspace-context and non-BYPASSRLS role model must be implemented first.

CREATE TABLE IF NOT EXISTS ai_generation_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id text NOT NULL,
  owner_id text NOT NULL,
  project_id text,
  idempotency_key text NOT NULL,
  request_hash char(64) NOT NULL CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  request jsonb NOT NULL CHECK (octet_length(request::text) <= 262144),
  model_policy jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (octet_length(model_policy::text) <= 4096),
  status text NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','processing','succeeded','failed','cancelled')),
  current_stage text
    CHECK (current_stage IS NULL OR current_stage IN ('classify','plan','scene','review')),
  progress integer NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  max_attempts integer NOT NULL DEFAULT 3 CHECK (max_attempts BETWEEN 1 AND 10),
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_by text,
  lease_token uuid,
  locked_at timestamptz,
  heartbeat_at timestamptz,
  cancel_requested_at timestamptz,
  result jsonb,
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  UNIQUE (workspace_id, idempotency_key),
  UNIQUE (id, workspace_id),
  CHECK (length(idempotency_key) BETWEEN 8 AND 128),
  CHECK (
    (status = 'processing' AND locked_by IS NOT NULL AND locked_at IS NOT NULL)
    OR status <> 'processing'
  )
);

CREATE INDEX IF NOT EXISTS ai_generation_jobs_claim_idx
  ON ai_generation_jobs (available_at, created_at)
  WHERE status = 'queued';

CREATE INDEX IF NOT EXISTS ai_generation_jobs_lease_idx
  ON ai_generation_jobs (heartbeat_at)
  WHERE status = 'processing';

CREATE INDEX IF NOT EXISTS ai_generation_jobs_workspace_idx
  ON ai_generation_jobs (workspace_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_generation_stage_checkpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL,
  workspace_id text NOT NULL,
  stage text NOT NULL CHECK (stage IN ('classify','plan','scene','review')),
  input_hash char(64) NOT NULL CHECK (input_hash ~ '^[0-9a-f]{64}$'),
  output_hash char(64) NOT NULL CHECK (output_hash ~ '^[0-9a-f]{64}$'),
  output jsonb NOT NULL,
  model_id text NOT NULL,
  prompt_id text NOT NULL,
  prompt_version integer NOT NULL CHECK (prompt_version > 0),
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, stage),
  FOREIGN KEY (job_id, workspace_id)
    REFERENCES ai_generation_jobs(id, workspace_id) ON DELETE CASCADE,
  CHECK (octet_length(output::text) <= 1048576)
);

CREATE INDEX IF NOT EXISTS ai_generation_stage_workspace_idx
  ON ai_generation_stage_checkpoints (workspace_id, job_id);

COMMENT ON TABLE ai_generation_jobs IS
  'Durable AI generation queue. API/worker roles and RLS must be provisioned before enabling runtime use.';
COMMENT ON TABLE ai_generation_stage_checkpoints IS
  'Validated, restart-safe outputs for each AI generation stage; never store provider credentials or bearer tokens.';
