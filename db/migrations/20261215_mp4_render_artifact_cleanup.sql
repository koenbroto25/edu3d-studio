-- Durable, idempotent cleanup work for terminal MP4 render artifacts.
-- Apply after 20261215_mp4_render_jobs.sql in an isolated environment first.
CREATE TABLE IF NOT EXISTS mp4_render_artifact_cleanup (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES mp4_render_jobs(id) ON DELETE CASCADE,
  workspace_id text NOT NULL,
  mp4_path text NOT NULL,
  srt_path text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_by text,
  locked_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (job_id),
  CHECK (mp4_path LIKE 'edu3d/renders/%' AND srt_path LIKE 'edu3d/renders/%.srt')
);
CREATE INDEX IF NOT EXISTS mp4_render_artifact_cleanup_claim_idx
  ON mp4_render_artifact_cleanup (available_at, created_at)
  WHERE status IN ('pending','processing');
