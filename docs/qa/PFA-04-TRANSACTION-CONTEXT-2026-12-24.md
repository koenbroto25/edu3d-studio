# PFA-04 — transaction context and RLS integration checkpoint (24 December 2026)

## Implemented on main

- `api/_lib/principal-db.ts`: direct `edu3d_app` login validation, no-BYPASSRLS check, transaction-local verified Principal context, parameterized SQL, commit/rollback/release.
- `api/reviews.ts`: GET/POST on one Principal-bound transaction; advisory lock and row lock; assigned reviewer access preserved.
- `api/published-package.ts`: server-side approval/revision lookup through the RLS helper.
- `api/admin/memberships.ts`: membership lifecycle and audit writes share one transaction; advisory lock + row lock; audit failure rolls back membership change.
- `api/_lib/neon-auth.ts`: separate least-privilege `EDU3D_AUTHZ_DATABASE_URL` membership lookup with transaction-local verified user context.
- `db/migrations/20261224_002_rls_enforcement.sql` and `20261224_003_membership_rls.sql`: role guards, least-privilege grants, review/membership/audit RLS, FORCE RLS.
- `db/tests/pfa04_rls_integration.sql`: reusable disposable-branch integration matrix.
- Unit tests cover supported Principal roles, malformed identity/workspace, commit/rollback, SQL parameterization, and owner/BYPASSRLS URL rejection.

## Verification

- Disposable Neon branch: `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`).
- Exact migration sources 002 (26 statements) and 003 (21 statements) applied successfully.
- Direct LOGIN roles `edu3d_app` and `edu3d_authz_reader` both verified non-SUPERUSER and non-BYPASSRLS.
- Positive and negative role/workspace matrix passed; membership+audit success and rollback tests passed; test fixtures removed and baseline counts restored.
- Detailed evidence: `docs/qa/PFA-04-RLS-INTEGRATION-2026-12-24.md`.
- CI #2154: all four jobs PASS on earlier SHA `44e98a52...`; this is not the final integration SHA.
- CI #2163/#2168 were running/queued during this checkpoint; final W1–W8/W9 must be checked on the documentation commit's exact HEAD.

## Production status — still gated

- `EDU3D_APP_DATABASE_URL` and `EDU3D_AUTHZ_DATABASE_URL` have not been provisioned or verified in Production.
- Production role provisioning and migrations 002/003 have not been applied.
- No deployment was performed. API runtime will fail closed until the two dedicated URLs are configured.
- Physical-device WebGL/touch and offline fresh-context acceptance remain outstanding.

**PFA-04 status:** SOURCE INTEGRATION PASS; DISPOSABLE-BRANCH RLS PASS; PRODUCTION ACTIVATION BLOCKED. Do not claim Production RLS enforcement until the runtime credentials and migrations are applied and verified in a separately authorized release step.
