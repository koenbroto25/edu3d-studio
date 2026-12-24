-- PFA-04 disposable-branch integration test.
-- Run with psql as the direct edu3d_app LOGIN (never the owner/BYPASSRLS URL):
-- psql "$EDU3D_APP_DATABASE_URL" -v workspace_id=... -v admin_user_id=... -v test_user_id=... -v review_project_id=... -f db/tests/pfa04_rls_integration.sql
-- Uses a transaction and ROLLBACK so every synthetic membership, audit event and review is removed.
\set ON_ERROR_STOP on
BEGIN;

DO $$
BEGIN
  IF current_user <> 'edu3d_app' THEN
    RAISE EXCEPTION 'Connect directly as edu3d_app; current_user=%', current_user;
  END IF;
  IF (SELECT rolbypassrls FROM pg_roles WHERE rolname = current_user) THEN
    RAISE EXCEPTION 'edu3d_app must not BYPASSRLS';
  END IF;
END
$$;

SELECT set_config('app.test_admin_user_id', :'admin_user_id', true);
SELECT set_config('app.test_user_id', :'test_user_id', true);
SELECT set_config('app.user_id', :'admin_user_id', true);
SELECT set_config('app.workspace_id', :'workspace_id', true);
SELECT set_config('app.role', 'admin', true);

-- Admin provisions a test reviewer and writes the matching audit event in this transaction.
INSERT INTO public.workspace_memberships(workspace_id,user_id,role,status,invited_by)
VALUES (:'workspace_id'::uuid, :'test_user_id'::uuid, 'reviewer', 'active', :'admin_user_id'::uuid);
INSERT INTO public.workspace_membership_events
  (workspace_id,target_user_id,actor_user_id,action,previous_role,next_role,previous_status,next_status)
VALUES (:'workspace_id'::uuid, :'test_user_id'::uuid, :'admin_user_id'::uuid,
  'provision', NULL, 'reviewer', NULL, 'active');

-- Admin may read all review rows and workspace membership/audit rows in its workspace.
DO $$
DECLARE n integer; n_text text;
BEGIN
  SELECT count(*) INTO n FROM public.workspace_memberships;
  IF n < 1 THEN RAISE EXCEPTION 'Admin membership visibility failed'; END IF;
  SELECT count(*) INTO n FROM public.workspace_membership_events;
  IF n < 1 THEN RAISE EXCEPTION 'Admin audit visibility failed'; END IF;
  BEGIN
    UPDATE public.workspace_memberships SET role='admin'
      WHERE user_id = current_setting('app.test_user_id')::uuid;
    RAISE EXCEPTION 'Admin unexpectedly elevated a membership';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  BEGIN
    UPDATE public.workspace_memberships SET status='suspended'
      WHERE user_id = current_setting('app.test_user_id')::uuid;
    INSERT INTO public.workspace_membership_events
      (workspace_id,target_user_id,actor_user_id,action,next_status)
    VALUES (current_setting('app.workspace_id')::uuid, current_setting('app.test_admin_user_id')::uuid,
      current_setting('app.user_id')::uuid, 'invalid_action', 'suspended');
    RAISE EXCEPTION 'Invalid audit action unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
  SELECT status INTO STRICT n_text FROM public.workspace_memberships
    WHERE user_id = current_setting('app.test_user_id')::uuid;
  IF n_text <> 'active' THEN RAISE EXCEPTION 'Membership update was not rolled back after audit failure'; END IF;
END
$$;

-- Author may submit only as self and then read that row.
SELECT set_config('app.user_id', :'test_user_id', true);
SELECT set_config('app.role', 'author', true);
INSERT INTO public.content_reviews
  (workspace_id,project_id,content_version,status,assigned_reviewer_id,submitted_by,review_history,updated_by)
VALUES (:'workspace_id'::uuid, :'review_project_id'::uuid, 1, 'submitted', :'test_user_id'::uuid,
  :'test_user_id'::uuid, '[]'::jsonb, :'test_user_id'::uuid);
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM public.content_reviews;
  IF n <> 1 THEN RAISE EXCEPTION 'Author own-row visibility failed: %', n; END IF;
  BEGIN
    INSERT INTO public.content_reviews
      (workspace_id,project_id,content_version,status,submitted_by,review_history,updated_by)
    VALUES (current_setting('app.workspace_id')::uuid, gen_random_uuid(), 1, 'submitted',
      current_setting('app.test_admin_user_id')::uuid, '[]'::jsonb, current_setting('app.user_id')::uuid);
    RAISE EXCEPTION 'Author unexpectedly inserted a review for another user';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END
$$;

-- Assigned reviewer sees the assigned row but cannot create reviews or write audit events.
SELECT set_config('app.role', 'reviewer', true);
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM public.content_reviews;
  IF n <> 1 THEN RAISE EXCEPTION 'Assigned reviewer visibility failed: %', n; END IF;
  BEGIN
    INSERT INTO public.content_reviews
      (workspace_id,project_id,content_version,status,submitted_by,review_history,updated_by)
    VALUES (current_setting('app.workspace_id')::uuid, gen_random_uuid(), 1, 'submitted',
      current_setting('app.user_id')::uuid, '[]'::jsonb, current_setting('app.user_id')::uuid);
    RAISE EXCEPTION 'Reviewer unexpectedly inserted a review';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  BEGIN
    INSERT INTO public.workspace_membership_events
      (workspace_id,target_user_id,actor_user_id,action,next_status)
    VALUES (current_setting('app.workspace_id')::uuid, current_setting('app.user_id')::uuid,
      current_setting('app.user_id')::uuid, 'provision', 'active');
    RAISE EXCEPTION 'Reviewer unexpectedly inserted an audit event';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  UPDATE public.workspace_memberships SET role='student'
    WHERE user_id=current_setting('app.user_id')::uuid;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 0 THEN RAISE EXCEPTION 'Reviewer changed membership'; END IF;
  IF has_table_privilege(current_user,'public.workspace_membership_events','UPDATE')
    OR has_table_privilege(current_user,'public.workspace_membership_events','DELETE') THEN
    RAISE EXCEPTION 'Audit table must be append-only for edu3d_app';
  END IF;
END
$$;

-- Cross-workspace and missing-context requests must return no rows.
SELECT set_config('app.workspace_id', '33333333-3333-4333-8333-333333333333', true);
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM public.content_reviews;
  IF n <> 0 THEN RAISE EXCEPTION 'Cross-workspace review access leaked'; END IF;
  SELECT count(*) INTO n FROM public.workspace_memberships;
  IF n <> 0 THEN RAISE EXCEPTION 'Cross-workspace membership access leaked'; END IF;
  SELECT count(*) INTO n FROM public.workspace_membership_events;
  IF n <> 0 THEN RAISE EXCEPTION 'Cross-workspace audit access leaked'; END IF;
END
$$;
SELECT set_config('app.user_id', '', true);
SELECT set_config('app.workspace_id', '', true);
SELECT set_config('app.role', '', true);
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM public.content_reviews;
  IF n <> 0 THEN RAISE EXCEPTION 'Missing-context review access leaked'; END IF;
  SELECT count(*) INTO n FROM public.workspace_membership_events;
  IF n <> 0 THEN RAISE EXCEPTION 'Missing-context audit access leaked'; END IF;
  SELECT count(*) INTO n FROM public.workspace_memberships;
  IF n <> 0 THEN RAISE EXCEPTION 'Missing-context membership access leaked'; END IF;
END
$$;

-- The transaction intentionally rolls back all synthetic fixture rows.
ROLLBACK;
