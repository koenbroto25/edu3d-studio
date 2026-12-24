## Production migration & final code validation — 24 December 2026

**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main`  
**Latest validated code HEAD:** `c3a21d1987e8e6a6b24e3fc324b7cc7fa4a9f447`  
**CI #2113:** [run 51438411326](https://github.com/koenbroto25/edu3d-studio/actions/runs/51438411326) — **SUCCESS, 4/4 jobs** on that exact code SHA.

| Job / gate | Result |
|---|---|
| validate | PASS — dependency/security checks, API helper tests, W1 evidence, typecheck and build |
| browser-e2e | PASS — Chromium install, application build and browser smoke/acceptance tests |
| video-render | PASS — renderer tests/typecheck/build, RV-03 MP4 and metadata, RV-04 audio/video stream verification |
| release_scorecard | PASS — W1–W8 exact-head evidence bundle and W9 scorecard PASS |

**CI evidence artifacts (run #2113)**
- `validate-evidence`: `9699ac4841803887770707ce2e274dc0edee741514ef7df465f66aef17d03f59`
- `browser-evidence`: `e2d6d6c8e98dd233d605fb7df686c66fad15ab3c619f43887a3e95d953e58af2`
- `release-readiness-evidence`: `e63d4ffa375801d9f36c343fdb475380e212111ec7d4b52e56d262916c5b2791`
- `rv-03-remotion-acceptance`: `a441b86cc97c64acdc9dbfc830fe627de8e57ac4f805fd36ffd9c410b6471eff`
- `video-render-package-lock`: `769daa90530648187aa9611fd3ff7108f035c163b710803e2358e993117e930a`

### Neon Production migration record

**Target:** project `lucky-block-98939555`, default branch `main` (`br-silent-math-bi6f2bam`), database `edu3d`, PostgreSQL 18.7. Both migrations were applied on 24 December 2026 in separate transactions.

| Migration | Executed SQL SHA-256 | Result |
|---|---|---|
| `20261223_001_content_review.sql` | `1c87b3fdbda95259e735c97cc7afb079252f6c55a761c82781e905f9212530d0` | PASS — reviewer role constraint, `content_reviews`, indexes, RLS enabled, PUBLIC privileges revoked |
| `20261224_001_membership_audit.sql` | `c861b9158879528656ea68f9d2c01eba47c58ae87ededf0ed030eec97e496b6d` | PASS — `workspace_membership_events`, index, RLS enabled, PUBLIC privileges revoked |

**Production DB integration smoke test:** PASS. Verified table/constraint definitions, insert/read/delete on both new tables, rejection of invalid approved-state data, and cleanup. Post-test counts: 1 workspace, 2 Neon Auth users, 1 existing membership, 0 content review rows, 0 membership audit rows. No test business rows remain.

### Security qualification — RLS enabled, enforcement hardening remains open

Both new tables have `relrowsecurity=true`, no RLS policies, and no PUBLIC table privileges. This is default-deny for roles that neither bypass RLS nor have explicit grants. However, the current API connection uses `edu3d_owner`, which has `BYPASSRLS=true`; `neon_service` also bypasses RLS. The API currently applies identity, role, workspace and resource checks in application code. **Do not describe the database as enforcing tenant isolation through RLS yet.** A least-privilege non-bypass application role, explicit workspace/user context propagation, policy definitions, and negative cross-workspace DB tests remain a required security-hardening gate. No broad owner-role attribute change was made.

### Product closure status

- **PFA-01 schema:** PASS — review and membership audit migrations are applied to Neon Production.
- **PFA-02 membership audit DB smoke:** PASS; authenticated API/browser lifecycle acceptance remains pending.
- **PFA-03 content review DB smoke:** PASS; authenticated API/browser review lifecycle acceptance remains pending.
- **PFA-04 authorization/RLS enforcement:** PARTIAL — RLS flags and PUBLIC revocations verified; policy/least-privilege enforcement remains open.
- **PFA-05:** revision restore and cross-workspace snapshot protection still require final post-change acceptance evidence.
- **PFA-06:** static/offline package only; fresh-context download/reopen acceptance remains pending. No authenticated course assignment or server-side learner progress; downloaded copies cannot be remotely revoked.
- **PFA-07:** fresh-context offline scene reopen, responsive/touch acceptance, and physical WebGL device/browser evidence remain pending.
- **Release disposition:** `CI=PASS`, `W9=PASS` for code HEAD above; `DB_MIGRATIONS=APPLIED`, `DB_SMOKE=PASS`, `RLS_ENFORCEMENT=HARDENING_PENDING`, `PRODUCT=ACCEPTANCE_PENDING`, `DEPLOYMENT=NOT_DEPLOYED`.

**Operational boundaries:** no Vercel deployment, production Blob mutation, live worker activation, paid provider call, OAuth publication, or external publishing was performed.  
 
Repository: `koenbroto25/edu3d-studio`  
Branch: `main`  
Code checkpoint before documentation freeze: `e4e70c0ced823b32141f5d07fecb518bc63b379c`  
CI run #2095 / `51379551333`: queued at the time of this checkpoint; exact-head success not yet established.

## Change sets

- `2876714`: role capability boundary, core API capability guards and authorization tests.
- `215d61c`: durable review API and revision invalidation helper.
- `ce7cc1c`: approver identity preservation across publication transitions.
- `1a240c5`: owner-level resource isolation for project, asset and job routes.
- `bfe6b93`: role-scoped review queue UI.
- `320a472`: Admin membership provisioning API and audit migration.
- `a8b5486`: Admin membership provisioning UI.
- `914da2c`: checksummed portable scene JSON, GLB embedding and Blob URL reopen path.
- `e932666`: package bounds and membership safeguards.
- `8b7ca00`: approved-only static learner package route and ZIP32 writer.
- `e4e70c0`: publication/package isolation hardening and UI download action.

## Verification

- CI #2085 / run `51376347489`: SUCCESS 4/4 on `287671466be84d6a76cc6e6a8c2ac899c7b19019`.
- CI #2088 / run `51376933698`: SUCCESS 4/4 on `1a240c53152a1d2819d14ec5380ecacb0f32cbc9`.
- CI #2091 / run `51377854289`: validate PASS; video-render PASS; browser-e2e still in progress at the last inspection on the earlier SHA `a8b54863c8abc5f181f10b65cabefc5a14cce8eb`. It is not final-head evidence.
- CI #2095 / run `51379551333`: pending for code SHA `e4e70c0ced823b32141f5d07fecb518bc63b379c`; must be awaited.
- Added unit tests for role capability separation, author ownership isolation, revision invalidation, portable GLB checksum/tamper detection, offline asset-source loading and ZIP archive structure. These are included in the repository test command but are not claimed PASS until CI confirms.

## Neon migration checks — temporary branches only

- Prepared both source migrations together on a disposable Neon branch.
- Verified reviewer role constraint, content_reviews schema and RLS, membership audit table and RLS.
- Inserted a synthetic verified user on the temporary branch, provisioned reviewer membership, suspended it, and confirmed two audit events.
- Discarded the temporary branch after verification. No production/default branch migration or data mutation occurred.

## Remaining acceptance

- Exact-head CI and W9 must pass after final documentation commit.
- PFA-01–PFA-04 require database migration authorization and end-to-end acceptance; no production migration was applied.
- PFA-06 is scoped to static/offline export for this release wave, not an authenticated LMS. Progress is local; downloaded copies cannot be remotely revoked.
- PFA-07 still needs fresh-context offline reopen E2E, responsive/touch and real-device WebGL evidence.
- Content assurance remains continuous. Deployment remains NOT_DEPLOYED.

## Controls

No branch, PR, Vercel deployment, production Neon/Blob mutation, live worker activation, paid provider call or external publishing.


## CI remediation and latest checkpoint update

**Latest code/workflow SHA:** `4306c1a752cba878bc1cd2e31a8997d4a0ff5493`.

- CI #2091 browser failure: 17/18. Root cause: missing role in authenticated E2E fixtures plus governance components assuming arrays existed in empty API payloads. Corrected with explicit role fixtures, fail-closed unknown-role UI and array guards. Added E2E tests for unknown-role denial and Reviewer-only access.
- CI #2095 TypeScript failure: published-package route passed a RequestInfo/URL union to URL and Uint8Array<ArrayBufferLike> to Response. Corrected by normalizing URL source and copying bytes into ArrayBuffer.
- CI #2100: validate 288 PASS, typecheck/build PASS; browser E2E found 3 gizmo drag and 1 G04 journey regressions. Moved governance panels below editor.
- CI #2101 / run `51381876992`: validate PASS, 288 unit/helper tests; typecheck/build PASS; browser E2E 20/20 PASS. Video-render remains IN_PROGRESS at FFmpeg metadata-tools installation. Release scorecard waits.
- CI #2102 / run `51382735868`: queued with FFmpeg runner-preinstalled check and 180-second bounded fallback install.
- The temporary Neon schema/SQL verification described above succeeded; all temporary branches were discarded. Default/production Neon schema remains unchanged.
- Final docs commit and exact-head four-job CI/W9 are still required.


## Marathon 71 — repository and acceptance reconciliation (24 December 2026)

**Starting exact HEAD:** `6430b8b8dfe8494cf27414d27078d60623ace1c0`  
**CI #2116 / run:** `51442852991` — SUCCESS, 4/4 jobs on starting HEAD. All four named jobs completed successfully; video-render included RV-03 MP4 metadata, RV-04 stream verification; release_scorecard completed W9.  
**Production migrations:** applied; DB smoke PASS; test rows cleaned.  
**Security disposition:** RLS flags enabled and PUBLIC revoked, but no policies; current runtime roles reported BYPASSRLS. Effective DB-enforced tenant isolation NOT ESTABLISHED.  
**Product disposition:** PFA-04 OPEN; PFA-05/PFA-06/PFA-07 acceptance remains pending; PRODUCT=ACCEPTANCE_PENDING; DEPLOYMENT=NOT_DEPLOYED.

### Files/source inspected

- `AGENTS.md`, `README.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/MASTER_IMPLEMENTATION_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/PRODUCT-FIRST-RELEASE-POLICY.md`, `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`.
- Applied migration SQL source, `api/_lib/authorization.ts`, `api/reviews.ts`, `api/admin/memberships.ts`, `api/published-package.ts`, `api/projects.ts`, `api/jobs.ts`, revision/offline/WebGL tests and CI workflow.

### Findings

1. Review, membership and publication SQL paths instantiate serverless `neon(databaseUrl)`; inspected source did not establish one shared transaction-local workspace/user context wrapper.
2. RLS policies are absent on both new tables; current authorization filters are at API level. RLS must not be described as tenant isolation enforced by database.
3. Existing project restore flow uses workspace/owner checks, expected revision and snapshot conflict detection. Existing scene-context E2E is synthetic/mock API evidence, not two-workspace live integration evidence.
4. Portable GLB package tests verify byte identity/checksum and missing/tampered asset rejection; they do not prove browser reopen under a fresh context with network disabled.
5. WebGL E2E dispatches synthetic context-lost/restored events; it does not prove physical device/GPU, touch or viewport acceptance.
6. Roadmap/status/master plan/release docs contain old historical entries that contradict the current migration state. This entry and Marathon 71 roadmap section are authoritative for current status; preserve older content as audit history.

### Safety boundaries and work actually performed

This GitHub-only session cannot provision Neon roles or execute SQL. No runtime role, RLS policy, FORCE RLS, grants, production database, Blob, worker, provider, OAuth or deployment mutation was performed. No branch or PR was created, in accordance with AGENTS.md. The work in this update is repository documentation reconciliation and a detailed implementation/acceptance contract only.

### Next work order

A. Implement shared transaction-scoped Principal context in application DB adapter and unit-test missing-context, rollback, and pool isolation. Convert reviews, membership and published-package queries before adding policy DDL.  
B. Build SQL role/policy migration for dedicated no-BYPASSRLS runtime role; validate schema grants and negative cross-workspace/role tests against isolated non-production Neon DB.  
C. Add role-lifecycle browser/API acceptance, two-workspace restore tests, fresh-context offline ZIP browser acceptance, responsive/touch automation.  
D. Obtain real physical WebGL evidence separately. Run full 4-job CI/W9 on final exact SHA. Production deployment remains explicitly disabled.



## Marathon 72 — isolated PFA-04 RLS prototype (24 December 2026)

A Neon disposable branch `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`) was created from Production main. On that isolated branch only, a dedicated `edu3d_app` NO-BYPASSRLS role, workspace-scoped policies, FORCE RLS and least-privilege grants were prototyped for `content_reviews` and `workspace_membership_events`. Positive and negative checks passed: no-context deny-by-default, author own-row access, cross-workspace deny, unassigned-reviewer deny, Admin access, Admin-only audit insert/read, reviewer audit deny, and no UPDATE/DELETE privileges for audit events. Test rows were cleaned.

The corresponding source migration is `db/migrations/20261224_002_rls_enforcement.sql`. Evidence: `docs/qa/PFA-04-ISOLATED-RLS-VERIFICATION-2026-12-24.md`.

**Corrected PFA-04 status:** isolated policy prototype PASS; application transaction-context integration OPEN; Production RLS migration NOT APPLIED. The API still calls `neon(databaseUrl)` without a shared transaction-local verified Principal context, so `edu3d_app` is not yet safe to use as the production runtime. The existing `edu3d_authz_reader` / Neon Auth membership lookup must be preserved. No Production database or credential changes were made. No deployment was performed.

**Next blocking implementation:** build a transaction-bound Pool/client helper that begins a transaction, sets `app.user_id`, `app.workspace_id`, and `app.role` only from the already-verified Principal, runs all protected SQL on the same client, commits/rolls back, and releases the client. Convert review, membership and published-package routes and test context isolation, rollback, and API lifecycle before applying the role/policy migration to Production. Also add column/state-transition protection for review approval/publication fields.


## Marathon 73 — transaction-context foundation (24 December 2026)

Commits: helper `673faf23013a940d1607af13e2906f792b6d4d22`; helper tests `24b5c42e0a0180ed9ae6e8bc4f3e4316cd0b0950`; implementation checkpoint evidence `cedb888e7fc27e7596cae2d5bcc3afd2230a436d`. The helper uses only `EDU3D_APP_DATABASE_URL`, verifies UUID-backed Principal identity, sets transaction-local identity/workspace/role, parameterizes query interpolation, and commits/rolls back/releases correctly. Unit test step in CI #2127 passed. CI #2127 typecheck/build, browser and render jobs were still running at last poll; CI #2128 was queued.

No route conversion was completed in this wave. Review and published-package APIs remain on the previous database path; membership + audit must be redesigned as an atomic, workspace-scoped transaction. No dedicated app credential was provisioned. No Production migration or deployment. PFA-04 remains OPEN / NOT LIVE-VERIFIED.


## Marathon 74 — API/RLS integration and disposable verification (24 December 2026)

Integrated `withPrincipalTransaction` into review, published-package and Admin membership APIs. Added direct `current_user = edu3d_app` and `rolbypassrls = false` runtime checks. Neon Auth membership lookup now uses the separate `edu3d_authz_reader` role and transaction-local verified user context. Membership lifecycle writes use advisory locks, row locks, then update and audit INSERT as sequential statements in one transaction.

Applied exact source migrations 002 (26 statements) and 003 (21 statements) on disposable branch `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`). Verified both LOGIN roles are non-SUPERUSER/non-BYPASSRLS, and checked least-privilege grants. Admin/Author/Reviewer positive and negative row visibility, cross-workspace and no-context denial, authz self-read, append-only audit privileges, membership+audit success and audit-failure rollback all passed. Test rows were deleted; counts returned to baseline. Full evidence: `docs/qa/PFA-04-RLS-INTEGRATION-2026-12-24.md`; reusable psql harness: `db/tests/pfa04_rls_integration.sql`.

CI #2154 passed all four jobs on earlier SHA `44e98a52...`; not accepted as final because subsequent integration/migration changes followed. CI #2163 was still running and newer HEAD CI was queued at the time of this log. Final exact documentation SHA must produce four PASS jobs and W1–W8/W9 evidence.

No Production role/secret change, Production migration, or deployment. Production runtime URLs remain unprovisioned; Production activation remains BLOCKED pending separately controlled credential and migration release. Physical-device WebGL/touch and offline fresh-context acceptance remain open.
