# PFA-04 — RLS and API integration evidence (24 December 2026)

## Scope and safety boundary

- Repository: `koenbroto25/edu3d-studio`, branch `main`.
- Disposable Neon branch: `pfa04-rls-hardening-20261224`, ID `br-noisy-forest-bigg704g`, parent Production main.
- No Production SQL migration, Production role/credential change, or deployment was performed.
- Test fixtures were created only on the disposable branch and removed after verification.

## Source integration

- `api/_lib/principal-db.ts`: dedicated Pool using only `EDU3D_APP_DATABASE_URL`; validates `current_user = edu3d_app` and `rolbypassrls = false`; validates verified UUID-backed Principal; sets user/workspace/role with transaction-local GUCs; parameterizes SQL; commits/rolls back and releases the client.
- `api/reviews.ts`: GET and POST queries use one Principal-bound transaction. POST uses an advisory transaction lock and `SELECT ... FOR UPDATE` to serialize first submissions and state transitions. Reviewer access is limited by workspace membership and the assigned-reviewer RLS predicate.
- `api/published-package.ts`: publication approval/revision verification uses the same RLS transaction before ZIP generation.
- `api/admin/memberships.ts`: membership reads and mutations use the RLS role. Membership mutation and audit insertion are sequential statements in the same transaction, protected by an advisory lock and row lock. Audit failure rolls back the membership change.
- `api/_lib/neon-auth.ts`: identity-to-membership lookup uses a separate `EDU3D_AUTHZ_DATABASE_URL` and `edu3d_authz_reader`; the verified JWT subject is set transaction-locally before the lookup.
- `db/migrations/20261224_002_rls_enforcement.sql` and `db/migrations/20261224_003_membership_rls.sql`: idempotent, fail-closed migration sources. The role is provisioned out-of-band; migrations reject SUPERUSER/BYPASSRLS roles and remove broad Neon read-write grants before adding narrow object/column grants.

## Disposable-branch migration verification

The exact source for migration 002 (26 SQL statements) and migration 003 (21 SQL statements) was applied successfully to the disposable branch. Both role guards passed.

Verified role flags:

| Role | LOGIN | SUPERUSER | BYPASSRLS |
|---|---:|---:|---:|
| `edu3d_app` | true | false | false |
| `edu3d_authz_reader` | true | false | false |

Least-privilege checks:
- `edu3d_app`: SELECT/INSERT/UPDATE on `content_reviews`; SELECT/INSERT on `workspace_membership_events`; SELECT/INSERT/UPDATE on `workspace_memberships`; no membership DELETE, no audit UPDATE/DELETE, no workspace-table SELECT; only required Neon Auth user columns are granted.
- `edu3d_authz_reader`: column-limited SELECT on membership identity/role/status and workspace id/status; no membership write privileges. RLS permits only the user id in transaction-local `app.user_id`.

## Positive and negative integration matrix

Tests used the branch's existing workspace and two Neon Auth users. Test rows were synthetic.

| Context | Reviews visible | Memberships visible | Audit events visible | Result |
|---|---:|---:|---:|---|
| Admin, matching workspace | 1 | 2 | 1 | PASS |
| Author, own submitted row | 1 | 0 | 0 | PASS |
| Reviewer, assigned row | 1 | 0 | 0 | PASS |
| Author, not submitter | 0 | 0 | 0 | PASS |
| Reviewer, not assigned | 0 | 0 | 0 | PASS |
| Author, other workspace | 0 | 0 | 0 | PASS |
| Missing transaction context | 0 | 0 | 0 | PASS |

Additional checks:
- Author INSERT for own review: PASS.
- Author INSERT claiming another submitter: denied by RLS.
- Reviewer INSERT of a review: denied by RLS.
- Reviewer INSERT of a membership audit event: denied by RLS.
- Admin attempt to elevate a target membership to Admin: denied by RLS `WITH CHECK`.
- Reviewer membership UPDATE: zero rows affected.
- `edu3d_app` audit UPDATE/DELETE privileges and membership DELETE privilege: false.
- Direct login as `edu3d_app`: `current_user = edu3d_app`, `rolbypassrls = false`.
- Direct login as `edu3d_authz_reader`: own active membership visible after setting the verified user id; no-context lookup returns zero rows.
- Membership change followed by audit INSERT in the same transaction: PASS.
- Forced audit constraint failure after membership UPDATE: transaction rolled back; membership status remained unchanged.

## Fixture cleanup

After tests, disposable branch returned to baseline counts:

| Table | Count |
|---|---:|
| workspaces | 1 |
| workspace_memberships | 1 |
| neon_auth.user | 2 |
| content_reviews | 0 |
| workspace_membership_events | 0 |

A reusable psql integration harness is committed at `db/tests/pfa04_rls_integration.sql`. It uses a transaction and final ROLLBACK so synthetic fixtures do not persist.

## Remaining activation gates

- `EDU3D_APP_DATABASE_URL` and `EDU3D_AUTHZ_DATABASE_URL` are not provisioned/verified in Production.
- Production migrations 002/003 remain unapplied.
- Runtime secret wiring and Production role provisioning require a separately controlled release step.
- CI/W1–W8/W9 must pass on one final exact HEAD after the documentation checkpoint.
- Physical-device WebGL/touch and offline fresh-context acceptance remain separate gates.

**Disposition:** source integration and disposable-branch RLS verification PASS; Production activation remains BLOCKED pending runtime credentials and final exact-HEAD CI evidence.
