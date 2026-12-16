-- Add fencing token without rewriting the original queue migration.
-- Safe to apply repeatedly in isolated environments.
ALTER TABLE ai_generation_jobs
  ADD COLUMN IF NOT EXISTS lease_token uuid;

CREATE INDEX IF NOT EXISTS ai_generation_jobs_lease_token_idx
  ON ai_generation_jobs (id, lease_token)
  WHERE status = 'processing';
