-- Durable, lease-fenced private MP4/SRT orphan cleanup queue.
-- Apply after 20261215_mp4_render_jobs.sql in a disposable environment first.
CREATE TABLE IF NOT EXISTS mp4_render_artifact_cleanup (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES mp4_render_jobs(id) ON DELETE CASCADE,
  workspace_id text NOT NULL,
  mp4_path text NOT NULL,
  srt_path text NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','processing','completed','failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 12),
  max_attempts integer NOT NULL DEFAULT 12 CHECK (max_attempts BETWEEN 1 AND 12),
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_by text,
  locked_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (job_id),
  CHECK (mp4_path ~ '^edu3d/renders/[A-Za-z0-9_-]{1,128}/[0-9a-fA-F-]{36}\.mp4$'),
  CHECK (srt_path = regexp_replace(mp4_path, '\.mp4$', '.srt'))
);
CREATE INDEX IF NOT EXISTS mp4_render_artifact_cleanup_claim_idx
  ON mp4_render_artifact_cleanup (available_at, created_at)
  WHERE status IN ('pending','processing');
CREATE INDEX IF NOT EXISTS mp4_render_artifact_cleanup_job_idx
  ON mp4_render_artifact_cleanup (job_id, status);
