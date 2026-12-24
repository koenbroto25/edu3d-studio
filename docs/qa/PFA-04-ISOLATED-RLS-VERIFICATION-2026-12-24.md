# PFA-04 isolated Neon branch verification — 24 December 2026

## Scope and target

- Neon project: `edu3d-studio` (`lucky-block-98939555`)
- Parent: Production `main` (`br-silent-math-bi6f2bam`)
- Isolated test branch: `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`)
- Database: `edu3d`, PostgreSQL 18.7
- No Production branch changes were made.

## Baseline

- `edu3d_owner`: `BYPASSRLS=true`, elevated owner/migration capabilities.
- `neon_service`: `BYPASSRLS=true`.
- `edu3d_authz_reader`: login, no BYPASSRLS, only existing SELECT grant on workspace_memberships.
- `content_reviews`: RLS enabled, 0 policies, FORCE RLS false.
- `workspace_membership_events`: RLS enabled, 0 policies, FORCE RLS false.
- `workspace_memberships`: RLS disabled. Left unchanged to avoid breaking the Neon Auth principal-resolution lookup path.

## DDL prototyped on isolated branch

- Created `edu3d_app` as a non-owner, non-superuser, non-createdb, non-createrole, non-replication, non-BYPASSRLS role.
- Granted schema USAGE; SELECT/INSERT/UPDATE on `content_reviews`; SELECT/INSERT on `workspace_membership_events`.
- Created workspace-scoped policies for content review:
  - Admin can access rows in active workspace.
  - Author can access rows submitted by the verified user in active workspace.
  - Reviewer can access only rows assigned to the verified user in active workspace.
  - Insert restricted to Admin or Author submitting as the verified user.
- Created membership audit policies:
  - SELECT only for Admin in active workspace.
  - INSERT only for Admin in active workspace where actor_user_id equals verified user.
  - No UPDATE or DELETE privilege for runtime role.
- Enabled and FORCEd RLS on both tables.
- Existing owner/service BYPASSRLS attributes were not changed.

The committed migration source is `db/migrations/20261224_002_rls_enforcement.sql`. It is source-only and has not been applied to Production.

## Negative and positive checks

Executed against the isolated Neon branch under `SET ROLE edu3d_app`:

| Test | Result |
|---|---|
| No workspace/user/role context | 0 review rows |
| Author reads own review in active workspace | 1 row |
| Same author switches context to another workspace | 0 rows |
| Reviewer reads unassigned review | 0 rows |
| Admin reads active workspace review | 1 row |
| Admin inserts membership audit event | PASS |
| Admin reads inserted audit event | 1 row |
| Reviewer reads membership audit event | 0 rows |
| Runtime role UPDATE privilege on audit events | false |
| Runtime role DELETE privilege on audit events | false |
| Synthetic review row cleanup | PASS |
| Synthetic audit event cleanup | PASS |

The branch has no remaining synthetic rows from these tests.

## Explicit limitations / release gates

1. This validates policy semantics on a Neon branch only. It does not establish Production isolation.
2. The current API still uses `neon(databaseUrl)` calls without a shared transaction-local verified Principal context. Therefore `edu3d_app` cannot yet replace the current runtime connection.
3. The `edu3d_app` branch role is not provisioned with a Production login credential. Runtime credential provisioning must be out-of-band and secret-managed.
4. Column-level restrictions for approval/publication state transitions still need to be designed with the API workflow. RLS row policies do not replace domain transition validation.
5. The existing `edu3d_authz_reader` lookup path must continue working before any change to `workspace_memberships` RLS.
6. Production migration is intentionally blocked until the shared transaction wrapper is implemented, API paths are converted, role-specific DB integration tests pass, and rollback is rehearsed.

## Disposition

**PFA-04 = PROTOTYPE PASS / APPLICATION INTEGRATION OPEN / PRODUCTION NOT APPLIED.**

No deployment, Production SQL, Production credentials, Blob mutation, or worker activation occurred.
