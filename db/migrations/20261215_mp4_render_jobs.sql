-- Durable MP4 render queue. Apply explicitly in an isolated environment before starting worker.
CREATE TABLE IF NOT EXISTS mp4_render_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id text NOT NULL,
  project_id uuid NOT NULL,
  manifest_revision integer NOT NULL CHECK (manifest_revision > 0),
  request jsonb NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','processing','succeeded','failed','cancelled')),
  progress integer NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  attempts integer NOT NULL DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 3,
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_by text,
  locked_at timestamptz,
  heartbeat_at timestamptz,
  output_path text,
  output_bytes bigint,
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  idempotency_key text NOT NULL,
  UNIQUE (workspace_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS mp4_render_jobs_claim_idx
  ON mp4_render_jobs (available_at, created_at)
  WHERE status = 'queued';
CREATE INDEX IF NOT EXISTS mp4_render_jobs_lease_idx
  ON mp4_render_jobs (heartbeat_at)
  WHERE status = 'processing';

-- Cooperative cancellation checkpoint; worker stops after the current storyboard segment.
ALTER TABLE mp4_render_jobs ADD COLUMN IF NOT EXISTS cancel_requested_at timestamptz;
