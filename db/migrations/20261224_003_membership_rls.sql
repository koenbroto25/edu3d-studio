-- PFA-04 follow-up: workspace-scoped membership RLS and least-privilege Neon Auth lookup.
-- Apply only after API routes use EDU3D_APP_DATABASE_URL and EDU3D_AUTHZ_DATABASE_URL.
DO $$
DECLARE app_role record; authz_role record;
BEGIN
  SELECT rolsuper, rolbypassrls, rolcanlogin INTO app_role FROM pg_roles WHERE rolname = 'edu3d_app';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'edu3d_app role is missing';
  END IF;
  IF app_role.rolsuper OR app_role.rolbypassrls OR NOT app_role.rolcanlogin THEN
    RAISE EXCEPTION 'A pre-provisioned LOGIN, non-SUPERUSER, non-BYPASSRLS edu3d_app role is required';
  END IF;
  SELECT rolsuper, rolbypassrls, rolcanlogin INTO authz_role FROM pg_roles WHERE rolname = 'edu3d_authz_reader';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'edu3d_authz_reader role is missing';
  END IF;
  IF authz_role.rolsuper OR authz_role.rolbypassrls OR NOT authz_role.rolcanlogin THEN
    RAISE EXCEPTION 'edu3d_authz_reader must be a LOGIN role without SUPERUSER or BYPASSRLS';
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO edu3d_app;
GRANT SELECT, INSERT, UPDATE ON public.workspace_memberships TO edu3d_app;
GRANT USAGE ON SCHEMA public TO edu3d_authz_reader;
REVOKE ALL ON public.workspace_memberships FROM edu3d_authz_reader;
GRANT SELECT (workspace_id, user_id, role, status) ON public.workspace_memberships TO edu3d_authz_reader;
REVOKE ALL ON public.workspaces FROM edu3d_authz_reader;
GRANT SELECT (id, status) ON public.workspaces TO edu3d_authz_reader;
GRANT USAGE ON SCHEMA neon_auth TO edu3d_app;
GRANT SELECT (id, email, name, "emailVerified", banned, "banExpires")
  ON neon_auth."user" TO edu3d_app;

DROP POLICY IF EXISTS workspace_memberships_app_admin_select ON public.workspace_memberships;
CREATE POLICY workspace_memberships_app_admin_select ON public.workspace_memberships
  FOR SELECT TO edu3d_app
  USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND current_setting('app.role', true) = 'admin'
  );

DROP POLICY IF EXISTS workspace_memberships_app_admin_insert ON public.workspace_memberships;
CREATE POLICY workspace_memberships_app_admin_insert ON public.workspace_memberships
  FOR INSERT TO edu3d_app
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND current_setting('app.role', true) = 'admin'
    AND invited_by = NULLIF(current_setting('app.user_id', true), '')::uuid
    AND role NOT IN ('owner', 'admin')
  );

DROP POLICY IF EXISTS workspace_memberships_app_admin_update ON public.workspace_memberships;
CREATE POLICY workspace_memberships_app_admin_update ON public.workspace_memberships
  FOR UPDATE TO edu3d_app
  USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND current_setting('app.role', true) = 'admin'
    AND role NOT IN ('owner', 'admin')
  )
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid
    AND current_setting('app.role', true) = 'admin'
    AND role NOT IN ('owner', 'admin')
  );

DROP POLICY IF EXISTS workspace_memberships_authz_self_select ON public.workspace_memberships;
CREATE POLICY workspace_memberships_authz_self_select ON public.workspace_memberships
  FOR SELECT TO edu3d_authz_reader
  USING (
    user_id = NULLIF(current_setting('app.user_id', true), '')::uuid
    AND status = 'active'
  );

ALTER TABLE public.workspace_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_memberships FORCE ROW LEVEL SECURITY;

COMMENT ON TABLE public.workspace_memberships IS
  'RLS enforced: edu3d_app Admin mutations are workspace-scoped; edu3d_authz_reader may read only the verified user membership set in its transaction context.';
