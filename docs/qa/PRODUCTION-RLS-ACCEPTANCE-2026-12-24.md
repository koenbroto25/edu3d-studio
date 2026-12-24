# Production RLS acceptance — 24 December 2026

## Target

- Neon project: `lucky-block-98939555`
- Database: `edu3d`
- Branch: `main` / `br-silent-math-bi6f2bam`
- Migrations: `20261224_002_rls_enforcement.sql`, `20261224_003_membership_rls.sql`

Both migrations were applied to Production in one transaction containing 47 SQL statements. The transaction completed successfully.

## Runtime identities

| Role | LOGIN | SUPERUSER | BYPASSRLS |
|---|---:|---:|---:|
| `edu3d_app` | true | false | false |
| `edu3d_authz_reader` | true | false | false |

Vercel sensitive variables were configured without recording their values:
- `EDU3D_APP_DATABASE_URL`: Production only, direct connection as `edu3d_app`.
- `EDU3D_AUTHZ_DATABASE_URL`: Production and Preview, direct connection as `edu3d_authz_reader`.

Direct Neon SQL authentication succeeded for both roles and returned the expected role attributes.

## Post-migration catalog

| Table | RLS enabled | FORCE RLS | Policy count |
|---|---:|---:|---:|
| `content_reviews` | true | true | 3 |
| `workspace_membership_events` | true | true | 2 |
| `workspace_memberships` | true | true | 4 |

## Negative and positive checks

| Test | Result |
|---|---|
| App role, no transaction-local context, read reviews/memberships/events | PASS — 0 rows |
| App role, valid Admin user/workspace context, own membership | PASS — 1 row |
| App role, same user but different workspace context | PASS — 0 rows |
| Authz reader, matching user context | PASS — 1 own membership |
| Authz reader, another user's membership | PASS — 0 rows |
| App role, audit insert without context | PASS — rejected by RLS |
| App role, UPDATE/DELETE audit event privileges | PASS — both false |
| Authz reader, INSERT membership privilege | PASS — false |

At the time of verification the database contained one workspace and one active owner membership; no review or membership-audit rows were present. No synthetic business data was inserted to manufacture positive acceptance.

## Code/runtime binding

`api/_lib/principal-db.ts` requires `EDU3D_APP_DATABASE_URL`, begins a transaction, verifies `current_user = edu3d_app` and `rolbypassrls = false`, then sets transaction-local user/workspace/role from the server-verified Principal. The protected routes use this wrapper: Admin memberships, reviews and published-package verification.

## Boundary

Database-level Production RLS acceptance is PASS. The configured Vercel environment variables will be consumed by the next deployment. The application was not redeployed in this task, so live API role journeys against the newly deployed runtime remain pending. No deployment was performed.
