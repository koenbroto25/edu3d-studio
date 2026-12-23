-- Edu3D Studio: reviewer membership role and private content review state.
-- Applied to Neon Production branch main on 2026-12-24.
-- Executed SQL SHA-256 before this metadata-only annotation: 1c87b3fdbda95259e735c97cc7afb079252f6c55a761c82781e905f9212530d0.
-- Acceptance record: docs/qa/MARATHON-EXECUTION-LOG-2026-12-24.md.
ALTER TABLE public.workspace_memberships
  DROP CONSTRAINT workspace_memberships_role_check;

ALTER TABLE public.workspace_memberships
  ADD CONSTRAINT workspace_memberships_role_check
  CHECK (role = ANY (ARRAY['owner','admin','editor','reviewer','viewer','student']));

CREATE TABLE public.content_reviews (
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  project_id uuid NOT NULL,
  content_version integer NOT NULL CHECK (content_version > 0),
  status text NOT NULL CHECK (status IN ('draft','submitted','changes_requested','approved','rejected')),
  assigned_reviewer_id uuid NULL REFERENCES neon_auth."user"(id) ON DELETE SET NULL,
  submitted_by uuid NULL REFERENCES neon_auth."user"(id) ON DELETE SET NULL,
  approved_by uuid NULL REFERENCES neon_auth."user"(id) ON DELETE SET NULL,
  approved_version integer NULL,
  published boolean NOT NULL DEFAULT false,
  review_history jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(review_history) = 'array'),
  updated_by uuid NULL REFERENCES neon_auth."user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, project_id),
  CHECK (
    (status = 'approved' AND approved_version IS NOT NULL AND approved_version = content_version)
    OR (status <> 'approved' AND approved_version IS NULL)
  ),
  CHECK (NOT published OR status = 'approved')
);

CREATE INDEX content_reviews_workspace_status_updated_idx
  ON public.content_reviews (workspace_id, status, updated_at DESC);

CREATE INDEX content_reviews_assignee_status_idx
  ON public.content_reviews (workspace_id, assigned_reviewer_id, status);

ALTER TABLE public.content_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.content_reviews FROM PUBLIC;
