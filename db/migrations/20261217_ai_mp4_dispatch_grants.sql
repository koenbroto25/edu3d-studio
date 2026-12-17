-- Permit the dedicated AI worker role to atomically enqueue MP4 work.
-- Apply after 20261215_mp4_render_jobs.sql and 20261216_ai_generation_rls.sql.
-- The API role does not receive these privileges; media requests are created only
-- by the fenced AI job finalization transaction.
DO $$
BEGIN
  IF to_regclass('mp4_render_jobs') IS NULL THEN
    RAISE EXCEPTION 'mp4_render_jobs must be created before AI media dispatch grants';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='edu3d_ai_worker') THEN
    RAISE EXCEPTION 'edu3d_ai_worker role must exist before AI media dispatch grants';
  END IF;
END $$;

GRANT INSERT, SELECT ON TABLE mp4_render_jobs TO edu3d_ai_worker;
