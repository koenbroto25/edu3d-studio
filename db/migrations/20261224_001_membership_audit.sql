-- Workspace membership audit records for Admin-managed membership changes.
-- Applied to Neon Production branch main on 2026-12-24.
-- Executed SQL SHA-256 before this metadata-only annotation: c861b9158879528656ea68f9d2c01eba47c58ae87ededf0ed030eec97e496b6d.
-- Acceptance record: docs/qa/MARATHON-EXECUTION-LOG-2026-12-24.md.
CREATE TABLE public.workspace_membership_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  target_user_id uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  actor_user_id uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE RESTRICT,
  action text NOT NULL CHECK (action IN ('provision','role_changed','suspended','reactivated','revoked')),
  previous_role text NULL,
  next_role text NULL,
  previous_status text NULL,
  next_status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workspace_membership_events_workspace_created_idx
  ON public.workspace_membership_events (workspace_id, created_at DESC);
ALTER TABLE public.workspace_membership_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.workspace_membership_events FROM PUBLIC;
