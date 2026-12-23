-- Append-only audit records for Admin-managed workspace membership changes.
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
