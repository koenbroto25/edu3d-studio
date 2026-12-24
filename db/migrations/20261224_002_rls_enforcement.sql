-- PFA-04: database-enforced workspace isolation for review and membership audit.
-- Apply only after every protected API query uses a transaction-local verified Principal context.
-- Runtime role must be provisioned as a dedicated LOGIN role with no BYPASSRLS; its secret is configured out-of-band.
DO $$
DECLARE app_role record;
BEGIN
  SELECT rolsuper, rolbypassrls, rolcanlogin INTO app_role FROM pg_roles WHERE rolname = 'edu3d_app';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'edu3d_app must be provisioned out-of-band as a dedicated non-BYPASSRLS role before this migration';
  END IF;
  IF app_role.rolsuper OR app_role.rolbypassrls OR NOT app_role.rolcanlogin THEN
    RAISE EXCEPTION 'edu3d_app must be LOGIN and must not be SUPERUSER or BYPASSRLS';
  END IF;
END
$$;
-- Strip broad grants that Neon read_write role provisioning may add; re-grant only required objects below.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM edu3d_app;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM edu3d_app;
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA neon_auth FROM edu3d_app;
REVOKE ALL ON SCHEMA public FROM edu3d_app;
REVOKE ALL ON SCHEMA neon_auth FROM edu3d_app;
GRANT USAGE ON SCHEMA public TO edu3d_app;
GRANT SELECT, INSERT, UPDATE ON public.content_reviews TO edu3d_app;
GRANT SELECT, INSERT ON public.workspace_membership_events TO edu3d_app;
REVOKE ALL ON public.content_reviews, public.workspace_membership_events FROM PUBLIC;

DROP POLICY IF EXISTS content_reviews_workspace_select ON public.content_reviews;
CREATE POLICY content_reviews_workspace_select ON public.content_reviews
  FOR SELECT TO edu3d_app
  USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND (
      current_setting('app.role', true) = 'admin'
      OR (
        current_setting('app.role', true) = 'reviewer'
        AND assigned_reviewer_id = NULLIF(current_setting('app.user_id', true), '')::uuid
      )
      OR (
        current_setting('app.role', true) = 'author'
        AND submitted_by = NULLIF(current_setting('app.user_id', true), '')::uuid
      )
    )
  );

DROP POLICY IF EXISTS content_reviews_workspace_insert ON public.content_reviews;
CREATE POLICY content_reviews_workspace_insert ON public.content_reviews
  FOR INSERT TO edu3d_app
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND (
      current_setting('app.role', true) = 'admin'
      OR (
        current_setting('app.role', true) = 'author'
        AND submitted_by = NULLIF(current_setting('app.user_id', true), '')::uuid
      )
    )
  );

DROP POLICY IF EXISTS content_reviews_workspace_update ON public.content_reviews;
CREATE POLICY content_reviews_workspace_update ON public.content_reviews
  FOR UPDATE TO edu3d_app
  USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND (
      current_setting('app.role', true) = 'admin'
      OR (
        current_setting('app.role', true) = 'reviewer'
        AND assigned_reviewer_id = NULLIF(current_setting('app.user_id', true), '')::uuid
      )
      OR (
        current_setting('app.role', true) = 'author'
        AND submitted_by = NULLIF(current_setting('app.user_id', true), '')::uuid
      )
    )
  )
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND (
      current_setting('app.role', true) = 'admin'
      OR (
        current_setting('app.role', true) = 'reviewer'
        AND assigned_reviewer_id = NULLIF(current_setting('app.user_id', true), '')::uuid
      )
      OR (
        current_setting('app.role', true) = 'author'
        AND submitted_by = NULLIF(current_setting('app.user_id', true), '')::uuid
      )
    )
  );

DROP POLICY IF EXISTS membership_events_admin_select ON public.workspace_membership_events;
CREATE POLICY membership_events_admin_select ON public.workspace_membership_events
  FOR SELECT TO edu3d_app
  USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND current_setting('app.role', true) = 'admin'
  );

DROP POLICY IF EXISTS membership_events_admin_insert ON public.workspace_membership_events;
CREATE POLICY membership_events_admin_insert ON public.workspace_membership_events
  FOR INSERT TO edu3d_app
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND current_setting('app.role', true) = 'admin'
    AND actor_user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
  );

ALTER TABLE public.content_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reviews FORCE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_membership_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_membership_events FORCE ROW LEVEL SECURITY;

COMMENT ON TABLE public.content_reviews IS 'RLS enforced; edu3d_app requires app.user_id, app.workspace_id and app.role transaction-local context.';
COMMENT ON TABLE public.workspace_membership_events IS 'Append-only for edu3d_app; RLS restricts reads/writes to Admin in transaction-local workspace context.';
