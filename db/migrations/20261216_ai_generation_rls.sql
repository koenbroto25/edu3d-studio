-- Tenant RLS for durable AI generation queue.
-- Apply with a privileged migration identity, never with an application runtime role.
-- Login roles must be provisioned separately and granted membership in the matching NOLOGIN role.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'edu3d_ai_api') THEN
    CREATE ROLE edu3d_ai_api NOLOGIN NOSUPERUSER NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'edu3d_ai_worker') THEN
    CREATE ROLE edu3d_ai_worker NOLOGIN NOSUPERUSER NOBYPASSRLS;
  END IF;
END
$$;

ALTER ROLE edu3d_ai_api NOLOGIN NOSUPERUSER NOBYPASSRLS;
ALTER ROLE edu3d_ai_worker NOLOGIN NOSUPERUSER NOBYPASSRLS;

-- Runtime roles need schema USAGE before table privileges/RLS can apply.
DO $$
DECLARE target_schema name := current_schema();
BEGIN
  EXECUTE format('GRANT USAGE ON SCHEMA %I TO edu3d_ai_api, edu3d_ai_worker', target_schema);
END
$$;

ALTER TABLE ai_generation_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generation_jobs FORCE ROW LEVEL SECURITY;
ALTER TABLE ai_generation_stage_checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generation_stage_checkpoints FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ai_generation_jobs_api_tenant ON ai_generation_jobs;
CREATE POLICY ai_generation_jobs_api_tenant
  ON ai_generation_jobs FOR ALL TO edu3d_ai_api
  USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')
    AND owner_id = NULLIF(current_setting('app.owner_id', true), '')
  )
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')
    AND owner_id = NULLIF(current_setting('app.owner_id', true), '')
  );

DROP POLICY IF EXISTS ai_generation_jobs_worker ON ai_generation_jobs;
CREATE POLICY ai_generation_jobs_worker
  ON ai_generation_jobs FOR ALL TO edu3d_ai_worker
  USING (true)
  WITH CHECK (true);

-- Checkpoints are worker-managed only. The worker's role is separate from the API role.
DROP POLICY IF EXISTS ai_generation_checkpoints_worker ON ai_generation_stage_checkpoints;
CREATE POLICY ai_generation_checkpoints_worker
  ON ai_generation_stage_checkpoints FOR ALL TO edu3d_ai_worker
  USING (true)
  WITH CHECK (true);

REVOKE ALL ON ai_generation_jobs FROM PUBLIC;
REVOKE ALL ON ai_generation_stage_checkpoints FROM PUBLIC;

GRANT SELECT ON ai_generation_jobs TO edu3d_ai_api;
GRANT INSERT (workspace_id, owner_id, project_id, idempotency_key, request_hash, request, model_policy)
  ON ai_generation_jobs TO edu3d_ai_api;
GRANT UPDATE (status, cancel_requested_at, finished_at, updated_at)
  ON ai_generation_jobs TO edu3d_ai_api;

GRANT SELECT, INSERT, UPDATE ON ai_generation_jobs TO edu3d_ai_worker;
GRANT SELECT, INSERT, UPDATE ON ai_generation_stage_checkpoints TO edu3d_ai_worker;

COMMENT ON POLICY ai_generation_jobs_api_tenant ON ai_generation_jobs IS
  'API rows are scoped to verified workspace and owner settings applied transaction-locally by TenantScopedQueryable.';
COMMENT ON POLICY ai_generation_jobs_worker ON ai_generation_jobs IS
  'Dedicated non-owner, non-BYPASSRLS worker role may process jobs across workspaces.';
COMMENT ON POLICY ai_generation_checkpoints_worker ON ai_generation_stage_checkpoints IS
  'Only the dedicated worker role may read or write stage checkpoints.';
