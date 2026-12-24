# PFA-04 Transaction Context — implementation checkpoint (24 December 2026)

**Canonical branch:** `main`  
**Implementation commits:** helper `673faf23013a940d1607af13e2906f792b6d4d22`; tests `24b5c42e0a0180ed9ae6e8bc4f3e4316cd0b0950`.  
**Current HEAD at checkpoint:** `24b5c42e0a0180ed9ae6e8bc4f3e4316cd0b0950`.

## Implemented

- Added `api/_lib/principal-db.ts` with a dedicated `EDU3D_APP_DATABASE_URL` pool; it does not fall back to the BYPASSRLS owner connection.
- Added transaction-scoped `app.user_id`, `app.workspace_id`, and `app.role` settings, sourced only from the server-verified Neon Auth Principal.
- The helper starts/commits/rolls back one transaction, parameterizes template interpolations, and releases the client on every path.
- Rejects service/bootstrap principals and malformed user/workspace UUIDs before acquiring a connection.
- Added unit tests for context propagation, commit, rollback/release, invalid-principal rejection, and SQL parameterization.

## Verification in progress

- CI #2127 on helper commit: API helper tests PASS; dependency gate PASS; typecheck/build and other jobs still running at the last poll.
- CI #2128 on test commit: queued at the last poll.
- CI #2126 on prior docs/prototype HEAD `e8037225c960bf334bff0b8c1df713e8186f468b`: SUCCESS.

## Explicitly not complete

- Review and published-package routes are not yet converted to use this helper.
- Admin membership mutation/audit flow is not yet transactionally integrated with a non-bypass role.
- `EDU3D_APP_DATABASE_URL` is not provisioned or verified against Production.
- The staged RLS migration is not applied to Production.
- Therefore PFA-04 remains **OPEN / NOT LIVE-VERIFIED**. Do not enable the RLS migration or describe the API as RLS-enforced until every protected route is converted and tested against an isolated database using the dedicated role.

## Required next work

1. Convert review read/write and published-package verification to this helper; keep Neon Auth membership verification on its separate least-privilege authz path.
2. Design and test a safe atomic membership-write + audit transaction with explicit RLS policies for the membership table; do not split the membership mutation from its audit event.
3. Add API integration tests for workspace/role isolation, rollback, concurrent updates and route lifecycle.
4. Provision a dedicated non-BYPASSRLS runtime credential only after source and integration tests pass; keep Production migration gated until then.
5. Re-run all four CI jobs and W9 on one final exact SHA. Physical-device WebGL/touch and offline fresh-context evidence remain separate product acceptance gates.
