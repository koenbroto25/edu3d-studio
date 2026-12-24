

## Gelombang A closeout update — 24 Dec 2026 (post-deployment)

- Latest reviewed source remains `main @ 82071f55573f8d2f722201a79d8788ad12783d0e`.
- Vercel Production deployment `dpl_EjDA7Z6MpUtcGLKEBmtHUrpTGnQw` for that exact SHA is now **READY**, aliases include `edu3d-studio.vercel.app`. This is a successful deployment, not proof of live role acceptance.
- CI run `51577723264` for the exact SHA is still **PENDING** with no jobs reported at the last check. An earlier run `51577698890` is still in progress on a superseded intermediate SHA `c8770990e44f5eb602e428fb0f7c3988bb107021`; do not treat its eventual result as evidence for current HEAD. The previous complete exact-head run `51575975769` passed 4/4 on `c9e69c29efff83db8062de79adaee4d0584fa461`.
- Gelombang A status: A1–A7 automated/source and integration evidence pass as described in the preceding checkpoint. A8 remains **PARTIALLY OPEN**: current evidence covers baseline browser/mobile viewport checks, not full role-specific usability and accessibility sign-off. Physical Android/iOS WebGL and authorized real-account Admin/Author/Reviewer/Learner acceptance also remain open. No account credentials or test identities were supplied in this session, and no physical device is attached; these are not honestly closable by source-only work.
- Production database and application data were not changed. No additional migration was run. No manual deployment was triggered; Vercel's Git integration deployed the exact current SHA.

### Next marathon — Gelombang B: integrated release-candidate hardening

**B0 — Stabilize one candidate:** wait for CI on exact `82071f55573f8d2f722201a79d8788ad12783d0e`; if pending remains queued, inspect Actions runner/queue and rerun only through normal workflow controls if justified. No source change until a failure is identified.

**B1 — Live smoke:** verify production URL availability, asset loading, auth route behavior, API health, and browser console/network errors. Separate unauthenticated public smoke from authenticated role journeys. Do not claim role acceptance without authorized accounts.

**B2 — Role journey acceptance:** Admin provisioning and suspension; Author create/save/submit/revise; Reviewer assign/comment/request changes/approve; Learner open approved publication/download offline. Capture positive and negative authorization evidence for each workspace.

**B3 — Accessibility and UX:** execute a role-by-role review at desktop and mobile breakpoints; keyboard-only navigation, visible focus, labels/names, contrast, zoom/reflow, touch target, modal focus management, error recovery and loading/empty states. Log findings with severity, repair source on main, and rerun browser E2E.

**B4 — Runtime/security:** confirm deployed runtime environment variables and Neon Auth origin/CORS; exercise JWT expiry/refresh, session invalidation, membership lifecycle, cross-workspace denial, publication revision binding and audit rollback. Verify RLS using the actual runtime roles without exposing credentials.

**B5 — Offline/3D/video acceptance:** download a real approved project; reopen in a fresh browser context without network; verify package checksum and no answer-key leak. Exercise GLB import/export and context restore on available physical devices; run full MP4 render and stream validation.

**B6 — Evidence/release:** run complete CI and W1–W8/W9 on one immutable SHA; update roadmap, status matrix and release report; mark each item PASS only with a linked artifact/log. Product final requires all critical gates closed; external device/account gates stay explicit until evidence exists.

Execution policy remains: repository `koenbroto25/edu3d-studio`, branch `main` only; no branch creation/deletion; no Production DB changes or migrations without explicit approval; no deploy except the connected Git automation or a separately authorized action.


## Gelombang A — engineering closure checkpoint (24 December 2026)

**Canonical source:** `koenbroto25/edu3d-studio` · `main` · reviewed HEAD `c9e69c29efff83db8062de79adaee4d0584fa461`.  
**Exact-head CI:** [CI #2187](https://github.com/koenbroto25/edu3d-studio/actions/runs/51575975769) — **SUCCESS, 4/4 jobs** on this SHA: `validate`, `browser-e2e`, `video-render`, `release_scorecard`. Validate includes dependency audit, API/domain tests, typecheck and build; browser E2E includes Chromium smoke/acceptance; video-render produces RV-03/RV-04 MP4 and stream metadata evidence; release_scorecard creates exact-head W1–W8 bundle and W9 PASS.

### A1–A8 disposition (source + automated evidence)

| Lane | Engineering evidence on reviewed source | Closure qualification |
|---|---|---|
| A1 Auth & Admin | Bearer parsing fix is on main; auth router, Neon JWT verification, membership role mapping, admin membership lifecycle and fail-closed auth tests exist; Neon Auth origin/CORS acceptance documented | **AUTOMATED SOURCE GATE PASS**. Real user sign-in/OTP/refresh and role workflows still need authorized account acceptance after deploying this SHA. |
| A2 Authorization & RLS | Capability/ownership matrix tests; transaction-local principal context; non-BYPASSRLS runtime-role assertion; Production RLS migrations 002/003 and catalog/positive/negative role checks recorded in `docs/qa/PRODUCTION-RLS-ACCEPTANCE-2026-12-24.md` | **DB POLICY ACCEPTANCE PASS**. Runtime code must be deployed and exercised against configured Production role URLs before live API acceptance. |
| A3 Review lifecycle | Domain transition tests cover submit, assignment, independent reviewer decision, comments, resubmission, approve/reject, publish/unpublish and revision invalidation; API uses principal transaction and publication guard | **DOMAIN + CI PASS**. Authenticated live Admin/Author/Reviewer flow remains pending authorized test identities and deployed runtime. |
| A4 Revision & recovery | Revision history tests and G04 browser export journey exercise save/reopen/restore and conflict fixture behavior; server checks ownership and expected revision | **AUTOMATED FIXTURE GATE PASS**. Live private Blob concurrency/restore acceptance remains separate. |
| A5 Offline learner | Browser export uses pinned real Three.js runtime; ZIP integrity and local fresh-context reopen/no external requests; answer-key leakage check documented | **AUTOMATED OFFLINE GATE PASS**. Authorized download of a real approved/published Production project still pending. |
| A6 3D/WebGL | Scene contract, GLTF lifecycle/resource disposal, software WebGL initialization, context restoration and portable GLB checksum tests | **AUTOMATED SOFTWARE GATE PASS**. Physical Android/iOS GPU and hardware stability remain external acceptance. |
| A7 Video | Remotion unit/type/build; actual RV-03 and RV-04 renders; FFprobe metadata and audio/video stream verification | **AUTOMATED RENDER GATE PASS** on CI #2187. |
| A8 UX & accessibility | Workspace/auth entry smoke and 390×844 mobile touch/no-overflow browser acceptance are present | **BASELINE BROWSER GATE PASS**. Full role-specific UX/usability and accessibility review is not evidenced as complete; keep open for live role acceptance. |

### Corrected production facts and precedence

- Production deployment `dpl_5EpzP8V5az8TAQXhdZuqMiLBqFAG` is READY on older SHA `6b75c88da67873e2c8342885d6b1eaeb5b8cc29c`; it is not the reviewed `c9e69c2` source.
- Production RLS migrations `20261224_002_rls_enforcement.sql` and `20261224_003_membership_rls.sql` are recorded as applied atomically; `edu3d_app` and `edu3d_authz_reader` are non-BYPASSRLS LOGIN roles. The RLS acceptance record is authoritative for database state. Older checkpoint text saying migrations 002/003 were not applied is superseded by that later acceptance record.
- User reports reconnecting Git to Vercel. A deployment lookup for `main @ c9e69c29efff83db8062de79adaee4d0584fa461` returned no deployment at the time of this checkpoint. Do not infer deployment success from reconnection alone.
- No deployment was triggered as part of Gelombang A. No Production schema/data/credential change was made in this checkpoint.

### Gelombang A exit decision

**Engineering/source and CI portion of A1–A7: PASS on exact reviewed SHA. A8: baseline automated checks PASS, full role UX/accessibility review OPEN.** The complete Gelombang A is therefore **NOT YET FULLY ACCEPTED**: authorized live role journeys, live publication/download, post-deployment runtime binding, physical-device WebGL and full UX/accessibility remain explicit gates. Do not relabel these as code failures or silently mark them complete. Next step is Gelombang B integration/release candidate validation, then one authorized deployment and live acceptance.
## Production deployment and post-deployment acceptance — 24 December 2026

**Repository:** `koenbroto25/edu3d-studio` · **Branch:** `main`  
**Production deployment:** [Vercel deployment](https://vercel.com/apphubsite/edu3d-studio/5EpzP8V5az8TAQXhdZuqMiLBqFAG) · [Public app](https://edu3d-studio.vercel.app)  
**Deployed source SHA:** `6b75c88da67873e2c8342885d6b1eaeb5b8cc29c`  
**Deployment ID:** `dpl_5EpzP8V5az8TAQXhdZuqMiLBqFAG` · **Target:** Production · **State:** READY.  
**CI #2182:** [run 51529311600](https://github.com/koenbroto25/edu3d-studio/actions/runs/51529311600) — **SUCCESS, 4/4 jobs** on the exact deployed SHA. W1–W8 evidence and W9 scorecard passed.

### Production deployment — PASS
- Vercel confirmed the Production deployment READY and assigned `edu3d-studio.vercel.app`, `edu3d-studio-apphubsite.vercel.app`, and the main branch alias.
- Public app root returned HTTP 200; the referenced JavaScript and CSS bundles both returned HTTP 200.
- `/api/health` returned HTTP 200 with service status `ok`.
- `/api/auth/session` returned HTTP 200, `authorizationAvailable=true`, and unauthenticated state as expected for a request without a session.
- Direct deployment host and branch aliases are behind Vercel SSO; the public custom app domain is reachable.

### Post-deployment API smoke — PASS for anonymous-access boundary
| Endpoint | Anonymous request result |
|---|---|
| `/api/admin/memberships` | 401 — expected |
| `/api/reviews` | 401 — expected |
| `/api/projects` | 401 — expected |
| `/api/jobs` | 401 — expected |
| `/api/assets` | 401 — expected |
| `/api/published-package` GET | 401 — expected; previous 500 no longer reproduced |
| `/api/published-package` HEAD | 405 — expected method restriction |
| `/api/published-package` POST | 405 — expected method restriction |
| `/api/auth/session` | 200 — expected unauthenticated session payload |
| `/api/health` | 200 — expected |

### Published-package runtime remediation — deployed and smoke-verified
- Blob access, project validation, learner package rendering, private-asset loading and ZIP generation are lazy-loaded only after method, principal and capability checks.
- Server-side TypeScript module specifiers in the publication dependency graph use emitted `.js` specifiers.
- Added regression tests for anonymous GET (401) and unsupported POST (405).
- Local test suite: **302/302 PASS**; TypeScript + Vite build: **PASS**; serverless route bundle import: **PASS**.
- CI #2182 on deployed SHA: `validate`, `browser-e2e`, `video-render`, and `release_scorecard` all PASS.
- Production anonymous smoke confirms GET 401, HEAD 405 and POST 405. The authorized package-download path still requires an approved/published project and an authorized Admin/Author test account; it has not been exercised with real credentials.

### Remaining external acceptance
- Live Admin, Author, Reviewer and Learner journeys require authorized test accounts. No user credentials were fabricated or used.
- Physical Android/iOS WebGL GPU acceptance requires an actual device; software WebGL and mobile emulation are not substitutes.
- Preview deployment SSO prevents direct anonymous browser testing of the exact deployment hostname; use the public custom domain for public smoke checks.

### Current release disposition
- CI/W1–W9 on deployed SHA: **PASS**.
- Production deployment: **DEPLOYED — READY**.
- Public root, JS/CSS bundles, API health and auth-session smoke: **PASS**.
- Protected API anonymous-denial checks: **PASS**, including published-package after remediation.
- Authorized Admin/Author/Reviewer/Learner workflows: **PENDING_AUTHORIZED_TEST_ACCOUNTS**.
- Authorized learner package download for a genuinely approved/published project: **PENDING_ROLE_ACCEPTANCE**.
- Physical-device WebGL: **EXTERNAL_ACCEPTANCE_REQUIRED**.
- Full release acceptance: **OPEN** until role and physical-device acceptance are evidenced.

Older entries below that state `DEPLOYMENT=NOT_DEPLOYED` or `published-package remediation pending` are historical snapshots and are superseded by this checkpoint.

---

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
 
**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main`  
**Code + CI workflow checkpoint:** `4306c1a752cba878bc1cd2e31a8997d4a0ff5493`  
**CI #2101 / run `51381876992`:** validate SUCCESS (288 unit/helper tests, typecheck and build PASS); browser-e2e SUCCESS (20/20); video-render still IN_PROGRESS at the FFmpeg metadata-tools step; release_scorecard waits for video-render. This is not yet a complete four-job PASS.  
**CI #2102 / run `51382735868`:** pending; contains the bounded FFmpeg fallback workflow change.  
**Release disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.

### CI remediation history

- CI #2091 failed browser acceptance (17/18) because the test auth fixtures omitted an application role and new governance panels did not safely handle empty API payloads. Fixed by failing closed for unknown roles, safe empty-array handling, explicit Admin role fixtures, and added unknown-role/reviewer-only E2E tests.
- CI #2095 exposed TypeScript errors in the approved-package route: Request/URL union handling and Response binary body typing. Fixed by normalizing the request URL and copying asset bytes to an ArrayBuffer. Later validate passed 288 tests plus typecheck/build.
- CI #2100 passed validate (288 tests) but exposed three gizmo drag regressions and one G04 browser journey regression. The cause was governance panels inserted before the editor and shifting the existing editor interaction layout. Moved Admin/review panels below the editor workspace.
- CI #2101 confirms the layout correction: 20/20 browser E2E PASS. Video-render is still active, so W9 and release acceptance remain pending.
- CI #2102 adds a check for runner-preinstalled ffmpeg/ffprobe and a 180-second timeout on fallback package installation. Do not cancel active evidence jobs.

### Product implementation at this checkpoint

- Role/capability mapping and core API capability checks are implemented. Authors are owner-scoped within a workspace; Reviewer is limited to assigned review work; unknown roles fail closed.
- Review API and role-scoped UI support submit, assignment, change requests, resubmit, approve/reject, publish/unpublish, audit history and revision binding. New project revisions invalidate stale approval/publication.
- Admin membership API/UI provisions already registered and email-verified Neon Auth identities, allows non-privileged role changes and suspension/reactivation/revocation, and records membership audit events. It does not send invitation emails.
- Server-side static learner package generation checks the private approval/publication record and exact current revision before producing a ZIP. Learner delivery for this wave is static/offline, not an authenticated LMS; progress remains device-local and already-downloaded copies cannot be remotely revoked.
- Portable Three.js scene JSON embeds referenced GLBs with SHA-256 validation. Imported assets use Blob URLs. Server package ZIP includes bundled viewer/runtime and referenced GLBs. Fresh-context offline reopen E2E and real-device/touch evidence are still outstanding.

### Database and deployment boundary

- Migrations `20261223_001_content_review.sql` and `20261224_001_membership_audit.sql` were prepared, applied only on disposable Neon branches for schema/SQL checks, and those branches were discarded.
- Reviewer role constraint, content_reviews table, membership audit table and RLS were verified on temporary branches. A synthetic verified user was provisioned as reviewer, suspended, and two audit events were verified.
- Read-only inspection confirmed the default/production Neon branch still has neither new table and its role constraint remains unchanged. No production migration or data mutation was performed.
- API routes depending on these tables remain unavailable until separate explicit production migration authorization.
- No Vercel deployment, Blob production mutation, live worker activation, paid provider call or external publishing occurred.

### Current acceptance matrix

| Gate | Implementation state | Remaining closure |
|---|---|---|
| PFA-01 | Review domain, persistence API and UI implemented in source | Apply authorized schema; test API/database/browser transitions on accepted schema |
| PFA-02 | Server-owned approval/revision gate and ZIP endpoint implemented | Full DB-backed allow/deny, stale revision and unpublish E2E |
| PFA-03 | Capability matrix, core route guards, owner isolation and fail-closed UI | Exhaustive route/cross-workspace matrix against accepted schema |
| PFA-04 | Existing-user provisioning, role changes, status lifecycle and audit API/UI | Authorized migration and Admin browser acceptance; no email invitation workflow |
| PFA-05 | Revision restore and cross-workspace snapshot rejection retained | Reconfirm on final exact HEAD |
| PFA-06 | Static/offline export contract implemented | Reopen/download acceptance; authenticated course assignment/progress is out of scope; downloaded copies cannot be remotely revoked |
| PFA-07 | Embedded GLB package, SHA-256 validation, bundled viewer/runtime and ZIP | Fresh-context offline reopen, responsive/touch matrix and physical WebGL device evidence |

**Do not mark PRODUCT FINAL from validate or browser success alone.** Require all four CI jobs on the final documentation SHA, W9 evidence, authorized DB schema integration, and the remaining PFA acceptance evidence. Keep deployment NOT_DEPLOYED.


## MARATHON 69 — product workflow implementation checkpoint (24 December 2026)

**Repository:** `koenbroto25/edu3d-studio`  
**Canonical branch:** `main`  
**Code checkpoint SHA:** `e4e70c0ced823b32141f5d07fecb518bc63b379c`  
**CI at checkpoint:** run #2095 / `51379551333` — QUEUED/PENDING on the code checkpoint. Do not call this SHA CI-green until all four required jobs finish.  
**Prior verified checkpoints:** CI #2088 / `51376933698` SUCCESS, 4/4 on `1a240c53152a1d2819d14ec5380ecacb0f32cbc9`; CI #2085 / `51376347489` SUCCESS, 4/4 on `287671466be84d6a76cc6e6a8c2ac899c7b19019`.  
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.  
**Safety boundary:** no production migration, production Blob mutation, Vercel deployment, live worker activation, paid provider call, OAuth publication or external publishing.

### Implemented on main

1. **Role/capability boundary:** owner/admin maps to Admin; editor maps to Author; reviewer maps to Reviewer; student maps to Learner; viewer is denied application capabilities. Service credentials retain only project/asset/job capabilities. Core Projects, Assets, Jobs and AI routes enforce capabilities.
2. **Resource isolation:** Authors are limited to resources they own inside their active workspace. Admin/Service remain workspace-scoped. Project, asset and job read/update paths use the ownership boundary.
3. **Review workflow:** `api/reviews.ts` provides review queue reads and submit/assign/request-changes/resubmit/approve/reject/publish/unpublish transitions. The React review panel exposes author, reviewer and Admin actions. Events bind to actor, timestamp and project revision.
4. **Revision invalidation:** when a project revision advances, prior approval/publication and reviewer assignment are invalidated before a new submission can be accepted. The published-package endpoint independently checks that the database approval version still equals the current project revision, so a stale record cannot authorize a download.
5. **Admin membership provisioning:** `api/admin/memberships.ts` supports existing verified Neon Auth users, restricted non-privileged roles, suspend/reactivate/revoke and role changes. Owner/Admin memberships cannot be overwritten. A dedicated membership event table records administrative changes. This is provisioning of existing verified identities, not email invitation delivery.
6. **Approved-only offline package:** `api/published-package.ts` checks server-owned approval/publication and exact revision before producing a ZIP. Generic learner HTML excludes teacher answer keys; G04 publication files are rendered server-side only after the publication check. The export includes a publication metadata file.
7. **Three.js portability:** scene JSON packages embed referenced GLB bytes with SHA-256 verification; imported GLBs load from Blob URLs without a subsequent private API fetch. Existing offline viewer packaging includes the Three.js runtime and referenced GLB files. A ZIP32 STORE writer is added for static package delivery.

### Database migration verification — temporary branches only

- `db/migrations/20261223_001_content_review.sql`: reviewer membership role, private content_reviews table, indexes, RLS enabled and PUBLIC privileges revoked.
- `db/migrations/20261224_001_membership_audit.sql`: workspace membership event table, index, RLS enabled and PUBLIC privileges revoked.
- Both migrations were prepared and schema-checked on disposable Neon branches. A synthetic verified user was provisioned as reviewer, suspended, and two audit events were confirmed. Temporary branches were discarded after testing.
- **Neither migration was applied to the production/default Neon branch.** The new API routes return an explicit unavailable/schema response until a separately authorized migration is applied. No production data or schema was changed.

### Honest PFA disposition

| Gate | Current implementation | Remaining acceptance |
|---|---|---|
| PFA-01 Review lifecycle | Domain, persistence API and role-scoped UI added | Exact-head CI; disposable-DB/API integration and browser journey; production schema remains unapplied |
| PFA-02 Publication safety | Server-owned approval/version check and approved-only ZIP endpoint added | Exact-head CI; end-to-end deny/allow, stale revision, unpublish and revocation tests |
| PFA-03 Identity/capability | Role mapping, capability matrix, core route guards and owner isolation added | Exhaustive route matrix and cross-workspace/role browser/API tests on accepted schema |
| PFA-04 Admin lifecycle | Existing-user provisioning, role changes and append-only audit API/UI added | Migration application authorization; invitation delivery is not implemented; browser acceptance |
| PFA-05 Revision recovery | Existing restore-as-new-revision and workspace isolation retained | Regression on final exact HEAD |
| PFA-06 Learner delivery | Release scope for this wave is static/offline export, not an authenticated LMS. Local progress is device-local; answer keys are excluded. | Browser package download/reopen acceptance. Offline copies cannot be remotely revoked after download; authenticated assignment/progress is out of scope for this static-export contract |
| PFA-07 Portable 3D | Embedded GLB portable scene, checksums, offline viewer/runtime and ZIP export added | Fresh-context offline reopen E2E, responsive/touch matrix and real-device WebGL evidence |

### Execution and release controls

- Continue direct to `main`; no branches or PRs.
- Do not apply either migration to production without separate explicit authorization.
- Run focused tests and then all four CI jobs on the final code/documentation SHA. On failure, inspect logs, fix root cause, and rerun; do not weaken assertions or cancel active evidence jobs to reduce queue time.
- W9 `TECHNICAL-READY` is not product acceptance. Do not mark PFA gates PASS based solely on unit tests or a green scorecard.
- Keep deployment `NOT_DEPLOYED`; no Vercel deployment is part of this marathon.


## CURRENT EXECUTION DASHBOARD — Marathon 67 (23 December 2026)

**Canonical branch:** `main`  
**Verified code SHA:** `4a69d51e90316c009d190e081b37e1b56d5d2860`  
**CI:** [#2077 / run 51367622064](https://github.com/koenbroto25/edu3d-studio/actions/runs/51367622064) — terminal SUCCESS, 4/4 required jobs.  
**Automated evidence:** validate 282/282 unit/helper tests, typecheck and build PASS; browser E2E 18/18 PASS; renderer tests 15/15 PASS; RV-03/RV-04 render and stream verification PASS; W9 `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`.  
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.  
**Safety boundary:** no production migration, production data/storage mutation, deployment, live worker activation, paid provider call or external publishing was performed.

| Lane | Current disposition | Evidence / remaining work |
|---|---|---|
| W0 exact-head CI | PASS | CI #2077, run 51367622064, exact SHA `4a69d51e90316c009d190e081b37e1b56d5d2860`, all four required jobs SUCCESS. |
| W1 review workflow | OPEN | Domain state machine/tests exist; authenticated persistence, assignment/queue UI and durable review audit are not yet integrated. |
| W2 publication safety | PARTIAL | G04 client export is preview-only; server-owned approval and protected learner delivery remain open. |
| W3 roles/security | OPEN | Existing API principal remains admin/service; do not widen role access without route-level capability guards. |
| W4 Admin provisioning | OPEN | Membership provisioning and role-aware Admin UI remain unimplemented. |
| W5 project revision/recovery | IMPLEMENTED / CI-VERIFIED | Restore-as-new-revision path, ETag guard, workspace consistency guard and regression tests; API-level cross-workspace acceptance remains to be extended. |
| W6 learner delivery | OPEN | Static/offline export versus authenticated learner workspace scope still needs an explicit product decision and matching access/progress acceptance. |
| W7 Three.js/offline | PARTIAL | Existing synthetic lifecycle tests pass; portable package closure/reopen evidence remains incomplete. |
| W8 integration/regression | PASS FOR CURRENT CI | 282 helper/unit tests, 18 browser E2E and 15 renderer tests pass; limitations remain per lane. |
| W9 evidence/scorecard | PASS | W9 `TECHNICAL-READY`, unresolvedCount 0, errors []; not equivalent to product FINAL or deployment. |

**Next implementation priority:** complete the authenticated review/publication workflow and its role guards; then Admin provisioning, learner-delivery scope, and offline package acceptance. Keep production migration and deployment disabled unless separately authorized.
## MARATHON 66 — consolidated finalization and exact-head closeout (23 December 2026)

**Canonical branch:** `main`  
**Pre-work SHA:** `dcaf7231b6f8edd4ef5cb62f776b2d9a00dbf518`  
**Finalization action:** reconcile the current exact-head evidence across roadmap, status matrix, master plan and release report. No source-code changes were needed: the current four-job CI is green.  
**Latest workflow:** [CI #2065 / run 51318480712](https://github.com/koenbroto25/edu3d-studio/actions/runs/51318480712), exact HEAD `dcaf7231b6f8edd4ef5cb62f776b2d9a00dbf518`, terminal SUCCESS, all four required jobs PASS.

| Gate | Result | Evidence boundary |
|---|---|---|
| validate | PASS | API/helper tests, deterministic W1 report, typecheck, application build and dependency audit completed |
| browser-e2e | PASS | Chromium browser smoke suite; not Firefox/WebKit, physical device or human screen-reader certification |
| video-render | PASS | Remotion tests/typecheck/build, canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification |
| release_scorecard | PASS | W1–W8 evidence aggregation and W9 scorecard; `TECHNICAL-READY`, unresolvedCount 0, errors [] |

**W1 exact report boundary:** 9/9 chapters structurally PASS; 8/9 section-level crosswalks verified; M09 1/9 source-mapped-only; 9/9 chapter contents remain item-level UNVERIFIED; 31/31 pinned source references resolve; 9/9 answer-key isolation checks PASS. M03 CP-versus-essential-material conflict remains (working ceiling 100); M07 Q07 remains HOLD/excluded; 21 assessment-alignment review signals remain open. Structural validation and reference resolution do not certify item-level mathematical correctness or source fidelity.

**Retained CI #2065 artifacts (expire 23 March 2027):**

| Artifact | ID | SHA-256 |
|---|---:|---|
| release-readiness-evidence | 17657021489 | `249adf9e1738836cde28b375b91497e1a4d6f1d3d5ae678c77d57c9f92680355` |
| validate-evidence | 17656991229 | `683d5b44a23cf55a87ec10214be3c07a7b3301f2c1ed86728a435f7d277c39fc` |
| browser-evidence | 17655208390 | `8764ed0a1be24e19276e718b98d9b335fa9ca4eb83985a5569e1bb1b47e5e7a9` |
| RV-03/RV-04 acceptance | 17656249360 | `e483a1ade08705ae260ea4d0f7be24533a409e17709e4a94bee8c82e3633c709` |
| video-render package lock | 17656787933 | `6daba1cbb4ab742e8b09d7a2c75bf1c2075bead4c4750e7a152b72a7f8a9a070` |

**Final disposition at this verified SHA:** `TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`. W7/W8 are deterministic simulation only; worker/storage flags remain OFF. No Vercel deployment, production Neon/Blob mutation, live worker activation, paid provider call, OAuth publication or external publishing occurred.

**Closeout rule:** this addendum is documentation and therefore advances HEAD. CI must be rerun on the resulting documentation SHA; only that exact-head run can certify the documentation freeze. Do not alter academic statuses to make the scorecard look complete. Remaining content assurance is a quality backlog, not a CI failure.

---

## ACCEPTANCE POLICY OVERRIDE — NO EXTERNAL APPROVALS (21 December 2026)

This section is authoritative for current and future execution. It supersedes active requirements for academic reviewer/teacher sign-off, physical-device access, disposable private Blob credentials, and product-owner pilot/release approval. Older entries are historical evidence, not active blockers.

| Lane | New closeout evidence (no external dependency) | Truthful limitation |
|---|---|---|
| W1 content | Source/objective traceability, item-level schema/range checks, coverage and scope lint, answer-key leakage tests, deterministic content-quality scorecard. | Ambiguous source facts are marked UNVERIFIED; automation does not invent authoritative content. |
| W2 UX | Scripted Admin/teacher browser journeys, save/reopen/failure tests, keyboard/focus, accessibility-tree/axe, responsive viewport matrix. | Browser emulation is not physical-device certification. |
| W3 learner | Browser-engine tests, touch/viewport emulation, offline/network simulation, keyboard/accessibility-tree, privacy/progress isolation. | Simulated input/device states must be labelled as such. |
| W4 3D | Injected WebGL context loss/restore, lifecycle/resource tests, texture/shader assertions, headless browser smoke. | No claim of physical GPU testing. |
| W5 media | Deterministic render, manifest/cue/checkpoint parity, captions/audio-video metadata, frame snapshots, rubric lint. | No human narration or teacher approval claim. |
| W7 worker | Local deterministic Blob/CAS emulator; competing worker simulations; ETag/fencing/restart/reclaim/cancel/retry/idempotency tests. | No live private-Blob or external credential claim. |
| W8 RV-05 | Local orchestrator/worker simulation and exact-main CI; bounded runtime and flags OFF until automated gates pass. | No production worker activation. |
| W9 release readiness | Automated scorecard: exact-main CI, all suites, no critical/high defects, security/privacy checks and immutable evidence bundle. | Technical readiness is not deployment; deployment remains disabled. |

**New status vocabulary:** `AUTOMATED-PASS`, `AUTOMATED-FAIL`, `SIMULATED-PASS`, `UNVERIFIED-SOURCE`, `NOT-RUN`. Do not use `APPROVED` or imply external sign-off. No external approval is required to advance a technical lane.

---

## CURRENT EXECUTION DASHBOARD — Marathon 20 (21 December 2026)

**Code baseline under validation:** `38428968125778e234aabdbd8f0b6bbe230da7fa` on `main`.  
**Last completed exact-head CI:** #1891 / run `50804560377`, SUCCESS 3/3 on parent `9ee6947f3e86465510a13d5be1e94dd076b421b2`.  
**Current code-change CI:** #1900 / run `50805940606`, pending/queued at last check; no jobs reported yet.  
**Historical audit run:** #1892 had browser-e2e SUCCESS, validate FAILURE (245/246 tests; one new W1 assertion was too strict), and video-render still in progress. Do not count #1892 as green.

| Lane | Current disposition | Evidence / remaining work |
|---|---|---|
| W0 CI | PARENT GREEN; CURRENT CODE CI PENDING | #1891 passed 3/3 on parent; #1900 awaits execution on code SHA 3842896. |
| W1 content | AUTOMATED STRUCTURAL AUDIT ADDED; CI PENDING | New `g04-academic-audit.test.mjs` covers all nine chapters, source-reference resolution, explicit uncertainty, no self-approval, and objective/session structure. Source confidence: 2/9 crosswalk-verified (M01/M02), 7/9 draft-from-mapping (M03–M09). No independent remote source-content verification is claimed. |
| W2 authoring UX | KEYBOARD/NARROW-VIEWPORT E2E ADDED; CI PENDING | New editor test checks keyboard focus, accessible names on visible buttons, and 375px horizontal overflow. Full save/failure/reopen and automated accessibility-tree/axe matrix remains open. |
| W3 learner | EXISTING EXPORT SAFETY TESTS | Nine player packages, 36 online sessions, 12 manual clinics excluded, answer-key stripping and revision-scoped progress are covered by existing tests. Full browser-engine/offline/accessibility matrix remains open. |
| W4 visual/3D | NESTED TEXTURE FIX + LIFECYCLE TESTS | Source-level tests and software-WebGL CI smoke exist. #1891 E2E had 11 passed / 2 skipped; do not interpret as physical GPU certification or full restore coverage. |
| W5 media | PARENT RENDER PIPELINE GREEN | #1891 video-render passed, including MP4, frame snapshots, metadata and audio/video stream verification. Current code SHA rerun pending. |
| W6 integrated QA | PARTIAL | Parent CI green; latest code suite pending. Security/privacy/offline/recovery evidence must be aggregated. |
| W7 durable worker | LOCAL SIMULATION TEST COVERAGE EXISTS; FLAGS OFF | Existing suites cover Blob-like CAS races, stale ETags, lease fencing/restart, competing workers, workspace auth, cancellation/recovery and bounded retry. These are deterministic mocks/simulations, not live private Blob acceptance. |
| W8 RV-05 | NOT CLOSED | Integrate only after W7 evidence and exact-head CI; use existing orchestrator, no second queue/store. |
| W9 scorecard | NOT RUN | Generate only after W1–W8 have exact-SHA evidence and no unresolved critical/high defects. |

**Current release decision: NOT RELEASE-READY.** No external approval is a technical gate, but source confidence, current CI, full W2/W3 matrices, W8 integration and W9 scorecard remain incomplete. No Vercel deploy, production Neon/Blob write, paid provider call, worker activation or external publishing.

---

## HISTORICAL EXECUTION DASHBOARD — Marathon 18 (superseded by Marathon 20)

**Canonical branch:** `main` · **Current exact head:** this dashboard's parent commit · **Exact-head CI: NOT YET REPORTED**.

- W4 code fix `46324cf`: WebGL restoration now recursively flags nested material-uniform textures with cycle protection.
- W4 regression `7b3324b`: covers nested uniform arrays, shared texture references and cyclic material metadata.
- CI #1880–#1886 were cancelled/superseded or ran on prior SHAs. CI #1887 is running on the previous docs parent `40d26cb...`, not this current main commit; require a fresh exact-head CI run.
- CI #1876 remains the last completed 3/3 SUCCESS baseline, on SHA `ddd35166...`; it does not include Marathon 18 code.

| Lane | Marathon 18 disposition | Remaining acceptance |
|---|---|---|
| W0 CI | **EXACT-HEAD CI NOT YET REPORTED** | Require all three jobs on the current `main` commit. |
| W1 academic/source | **AUTOMATED CONTENT AUDIT REQUIRED — 9/9 chapters** | Source/objective traceability, item-level schema/coverage/scope lint, answer-key isolation; ambiguous claims marked UNVERIFIED. |
| W2 authoring UX | **CODE + PRIOR CI VERIFIED; AUTOMATED JOURNEY SUITE REQUIRED** | Scripted save/reopen/failure, keyboard/focus, accessibility-tree/axe and responsive viewport matrix. |
| W3 learner player | **AUTOMATED SAFETY GUARDS; EMULATION MATRIX REQUIRED** | Browser engines, touch/viewport emulation, offline/network simulation, accessibility-tree, privacy/progress isolation. |
| W4 visual/3D | **NESTED TEXTURE RESTORE FIX IMPLEMENTED; CI PENDING** | Injected WebGL context loss/restore, lifecycle/asset/shader tests, viewport matrix and provenance checks. |
| W5 media | **REMOTION/RV-03/RV-04 PRIOR CI VERIFIED** | Deterministic multi-scene render, captions/audio-video metadata, cue/checkpoint parity and rubric lint. |
| W6 integrated QA | **PRIOR AUTOMATED BASELINE PASS; CURRENT HEAD PENDING** | Exact-head CI then privacy, emulated viewport/offline and recovery regression. |
| W7 durable worker | **ROUTE/AUTH/CAS IMPLEMENTED; LOCAL SIMULATION REQUIRED; FLAGS OFF** | Deterministic Blob/CAS emulator, competing workers, fencing, restart/reclaim, cancellation/retry/idempotency. |
| W8 RV-05 | **BLOCKED BY W7 AUTOMATED SIMULATION** | Existing orchestrator only after local worker simulation and exact-head CI pass. |
| W9 pilot/release | **AUTOMATED SCORECARD NOT RUN** | Exact-main CI, all suites, no critical/high defects, security/privacy and immutable evidence bundle. No external approval gate. |

### Marathon 18 parallel closeout

1. W1: run nine chapter item-level source/learning-objective audits; label unsupported or ambiguous claims UNVERIFIED rather than waiting for reviewer sign-off.
2. W2: execute Admin/teacher create-edit-preview-save-context-switch-reopen-export matrix; fix only reproducible defects.
3. W3: verify nine player packages, 36 online sessions, manual clinic exclusion, answer-key separation and progress isolation; run browser/device emulation and automated accessibility checks.
4. W4: validate nested material texture restoration, lifecycle cleanup, late GLTF completion/error behavior, responsive viewport and asset provenance with deterministic WebGL injection. Report simulation honestly.
5. W5: reconcile manifest cue timeline, audio/video synchronization, captions and learner checkpoint parity; run objective-based rubric lint.
6. W7: inspect worker identity/workspace boundaries, lease fencing, CAS, retries and cancellation using local deterministic Blob/CAS and competing-worker simulations; no external credentials.
7. W6: serialize integration after lane findings; run exact-head CI and retain job-level evidence.

**Gate sequence:** G1 source/manifest traceability freeze → G2 automated W2/W3/W4/W5 suites + exact-head CI → G3 W7 local Blob/CAS and worker simulation → G4 RV-05 local orchestrator integration → G5 automated release scorecard. No external approvals or physical/hosted resources are gates.

**No-go controls:** no branches/PRs, no Vercel deployment, no production Neon/Blob writes, no paid provider calls, no worker activation, no external publishing.

**Release posture: NOT RELEASE-READY.**

---

# Edu3D Studio — P0–P4 Status Matrix (current as of 2026-12-21)

## CURRENT EXECUTION DASHBOARD — 21 December 2026 (Marathon 17)

**Canonical branch:** `main` · **Exact verified SHA:** `ddd3516610535e9284207a6526e3af506c3b0b27` · **CI #1876 / run `50750303579`: SUCCESS (3/3 jobs)**.

- `validate`: dependency security gate, API helper tests, typecheck and build all completed successfully.
- `browser-e2e`: Chromium setup, application build and browser smoke tests completed successfully.
- `video-render`: Remotion unit tests, typecheck, build, canonical-manifest acceptance MP4, first/middle/last frame snapshots, RV-03 MP4 metadata, RV-04 audio/video stream verification, and evidence upload completed successfully.
- This exact-head run verifies the W2 source metadata save/export validation currently on main. It does not represent a teacher sign-off, academic approval, physical-device acceptance, live provider/storage verification, or release approval.

| Lane | Marathon 17 disposition | Next closeout action |
|---|---|---|
| W0 CI | **CI-VERIFIED on exact SHA `ddd35166...`** | Re-run after any subsequent code/docs commit; retain job-level evidence. |
| W1 academic/source | **ACADEMIC HOLD** (all nine chapters) | Item-level backtest, source/scope reconciliation and named teacher/source-owner sign-off. |
| W2 authoring UX | **CI-VERIFIED implementation; HUMAN ACCEPTANCE OPEN** | Admin/teacher create → edit sources → preview → save → context switch → reopen → export; keyboard/focus/screen-reader/responsive/error-state review. |
| W3 learner player | **AUTOMATED GUARDS; DEVICE ACCEPTANCE OPEN** | Real screen-reader, touch/mobile, offline and progress-sync/teacher-analytics acceptance. |
| W4 visual/3D | **PARTIAL; PHYSICAL DEVICE GATE OPEN** | Rights/provenance and scene identity audit; mobile framing; real GPU/WebGL restore. |
| W5 media | **REMOTION + RV-03/RV-04 CI-VERIFIED** | Teacher-reviewed multi-scene lesson, captions/narration and checkpoint parity. |
| W6 integrated QA | **AUTOMATED CI PASS; CROSS-DEVICE ACCEPTANCE OPEN** | Physical WebGL, privacy, accessibility, offline and recovery regression. |
| W7 durable worker | **IMPLEMENTED; NOT LIVE-ACCEPTED; FLAGS OFF** | Disposable private Blob race/restart/reclaim/idempotency acceptance and operator/worker identity boundary. |
| W8 RV-05 | **BLOCKED BY W7** | Integrate through existing orchestrator only after W7 acceptance. |
| W9 pilot/release | **NOT STARTED** | Teacher-approved immutable lesson, controlled pilot, defect closure and explicit owner release decision. |

### Marathon 17 parallel execution plan

1. **W1 academic lane:** backtest the nine chapter dossiers independently; preserve all HOLD decisions until each item has traceable evidence and a named reviewer. Keep documented M03/M07/M09 constraints intact.
2. **W2 authoring lane:** run a reproducible Admin/teacher journey matrix covering empty/intermediate/invalid source edits, multi-source changes, save failure, context switch, reopen and ZIP export; add code only for reproducible defects.
3. **W3 learner lane:** inspect the nine player exports and 36 online-session contract; verify the 12 manual clinics, answer keys and HOLD items remain excluded; separate automated evidence from real assistive-technology/device acceptance.
4. **W4/W5 media lane:** audit rights/provenance and identity continuity; use only existing approved assets/WAVs; verify multi-cue timing, captions, checkpoint parity and rendered artifact evidence.
5. **W7 security lane:** inspect worker auth, workspace scoping, lease fencing, CAS and retry/cancel/recovery against the AW-01 contract; run synthetic tests only until disposable private storage is explicitly available. Do not activate flags.
6. **W6 integration lane:** after independent lanes report, serialize shared-file integration and run exact-head CI; verify manifest revision, learner answer-key separation, tenant boundaries, artifact checksums and recovery.

**Serialized gates:** G1 academic/source freeze → G2 W2/W3/W4/W5 acceptance + exact-head CI → G3 W7 disposable private-Blob live acceptance → G4 W8 RV-05 through the existing orchestrator → G5 teacher sign-off and controlled pilot → explicit owner release decision.

**Release posture: NOT RELEASE-READY.**

---

## CURRENT EXECUTION DASHBOARD — 21 December 2026 (Marathon 16)

**Canonical branch:** `main` · **Latest implementation SHA:** `d19ec4c3a782782f8343374e4a14b762bc9ddb66` (W2 save/export validation; exact-head CI #1875 pending) · **Last exact-head docs CI:** #1871 PASS on `51d0a6376a3ac6ca116ea8be9995a3c9ee782194`.

- CI #1865 / run `50733282147`: all 3 jobs SUCCESS on the code SHA. Job inspection confirms dependency security, API helper tests, typecheck/build, browser E2E, Remotion renderer tests/typecheck/build, acceptance MP4, frame snapshots, RV-03 metadata, RV-04 audio/video streams and evidence upload all succeeded.
- Exact-head CI #1871 / run `50749258413` passed all 3 jobs on docs SHA `51d0a637...`. W2 implementation SHA `d19ec4c...` triggered CI #1875 / run `50750149069`, pending at this snapshot; runs #1872–#1874 were superseded/cancelled before full acceptance.
- Latest source-level work remains as recorded in Marathon 11–13: per-source editor and save/reopen E2E; keyboard hint disclosure, aria-live progress status, answer-key/manual-clinic exclusion and M07 HOLD-item exclusion; nine-chapter raw-material risk register.

| Lane | Status | Next acceptance gate |
|---|---|---|
| W0 CI | PRIOR CODE + DOCS SHA CI-VERIFIED; CURRENT W2 SHA PENDING | CI #1871 passed docs SHA `51d0a637...`; CI #1875 pending on `d19ec4c...`; not human/live acceptance. |
| W1 | SOURCE DOSSIERS AUDITED / ALL NINE CHAPTERS HOLD | Item-level academic backtest, workload validation and named teacher/source-owner sign-off. |
| W2 | PER-SOURCE EDITOR IN `HtmlStudioPanel` + SAVE/REOPEN E2E; SAVE/EXPORT VALIDATION ADDED | Exact-head CI #1875; full Admin/teacher journey and human UX/accessibility acceptance. |
| W3 | AUTOMATED LEARNER-SAFETY + KEYBOARD GUARDS | Real screen-reader, mobile/touch, offline, progress sync and teacher analytics acceptance. |
| W4 | PARTIAL | Rights/provenance, visual identity/scene continuity and physical GPU/device acceptance. |
| W5 | ISOLATED REMOTION / RV-03 / RV-04 CI PASS | Teacher-approved multi-scene media, captions, narration and checkpoint synchronization. |
| W6 | API + BROWSER + VIDEO CI PASS ON CODE SHA | Physical WebGL, privacy, accessibility and recovery regression. |
| W7 | WORKER ROUTE + AUTH + CANONICAL BLOB CAS IMPLEMENTED / NOT ACCEPTED | Disposable private Blob live race/restart/idempotency and identity acceptance; flags OFF. |
| W8 | BLOCKED BY W7 | Existing orchestrator integration only after W7 acceptance. |
| W9 | NOT STARTED | Teacher-approved immutable lesson, controlled pilot and owner release decision. |

**Release status: NOT RELEASE-READY.** Automated CI is green for the code SHA only; human and live acceptance gates remain open.

## Marathon 16 — parallel closeout execution plan (21 December 2026)

### Marathon 16 implementation increment
- W2 per-source editor is present in `HtmlStudioPanel.tsx`; incomplete values are allowed during typing. Final manifest save/export rejects missing names, URI/text, unsafe URL schemes, oversized values, and invalid metadata types. Source identity and kind are immutable.
- Regression coverage distinguishes intermediate editing from final save validation. This increment is **IMPLEMENTED pending exact-head CI #1875**; human UX/accessibility acceptance remains open.

### Parallel lanes
- **W1 Academic:** run a chapter-by-chapter item backtest against pinned sources; preserve CP Fase B scope, keep M03 at 100 until written resolution, retain M07 Q07 HOLD/excluded, and validate M09 cross-domain traceability. No chapter moves to approved without a named reviewer.
- **W2 Authoring UX:** validate Admin/teacher project creation, source metadata/text/URI editing, preview, save, context switch, reopen and ZIP export. Add recovery tests for empty, invalid, multi-source and failed-save states.
- **W3 Learner:** validate 9/9 player exports, 36/36 online sessions, 12/12 manual clinic exclusion, answer-key/HOLD-item isolation, keyboard, screen reader, mobile, offline and progress persistence.
- **W4/W5 Visual-media:** audit rights and identity consistency; complete a multi-scene/multi-cue lesson using existing approved assets and WAV artifacts; verify captions, audio/video timing, checkpoint parity and MP4 evidence.
- **W7 Runtime/security:** inspect worker/operator credential separation, workspace scoping, lease fencing, CAS, retry/cancel/recovery; run only against disposable private storage. Keep all worker flags OFF absent acceptance.
- **W6 Assurance:** cross-lane regression for tenant isolation, secret handling, immutable manifest revisions, artifact checksums, answer-key privacy, retry/restart and mobile/accessibility.

### Serialized integration gates
G1 source/manifest freeze → G2 W2/W3/W4/W5 acceptance and exact-head CI → G3 W7 disposable private Blob acceptance → G4 RV-05 integration through the existing orchestrator → G5 teacher sign-off and controlled pilot → explicit owner release decision.

### Stop conditions
No branch or PR, no Vercel deployment, no production Neon/Blob mutation, no paid provider call, no worker activation, no external publication. Missing credentials/device/teacher approvals are blockers, not reasons to infer success.

**Release remains NOT RELEASE-READY.**

---

## Update — 2026-12-18 final integration pass (rows below reflect the state BEFORE this pass)

- Merged into main: **#20** (squash `1079cc87` — WebGL context restore + learner-safe test chain) and **#13** (squash `9efcd50` — Three.js production acceptance gates). main @ `9efcd50`.
- **#14 closed unmerged as redundant**: its tip `e94882e` is an ancestor of #20's head `798bc6e`, and main's tree equals `798bc6e`'s tree except #13's docs file (verified with `git diff`). No unique work lost.
- **#22 superseded by this integration PR**: its two docs files land verbatim here; its test-file refinements are preserved as `src/services/html-renderer-hardening.test.mjs` (answer-value absence `/3000/`, visible-option guards `<span>4000</span>` and `name="q-0" value="Air"`, broadened explanation-payload strips, submit-for-review status wording). The three conflicted test files adopt main's verified versions, so the PR #22 conflict is resolved by construction.
- **Merge blocker (issue #19) resolved in practice**: squash merges via the API succeeded today (#20, #13); no approval was faked or bypassed.
- Local evidence on exact heads: #22 head `1394df7` → tsc PASS, unit 87/87, build PASS, e2e 10/10; merged-candidate tree `76ef3ad6` → tsc PASS, unit 103/103, build PASS, e2e 10 passed / 2 skipped / 0 failed; this integration tree → tsc PASS, unit 104/104, build PASS, e2e 10 passed / 2 skipped / 0 failed (Chromium 160.0.8195.19 headless shell).
- Remote CI check runs remain UNVERIFIED per the evidence policy below; locally executed runs on exact SHAs remain the authoritative evidence.

Live companion to `docs/ROADMAP.md` (the historical single source of truth) and to tracking issue #21. This file is the current execution dashboard: statuses, exact-head evidence, and unblock actions.

## How to read statuses

`NOT_STARTED` → `IN_PROGRESS` → `IMPLEMENTED` (source exists) → `CI-VERIFIED` (automated tests/typecheck/build pass on an exact SHA) → `LIVE-VERIFIED` (real provider/storage run) → `ACCEPTED` → `RELEASED`. A status never skips levels: green CI is not live verification, and live verification is not deployment.

**Evidence policy update (2026-12-21):** exact-head Actions run #1803 (`50678698066`) on synchronized main has been inspected at job and step level and is accepted as CI evidence. Earlier concerns about implausible remote durations remain historical and do not override this verified run. Future runs must be checked against the exact head SHA, job conclusions and relevant logs; skipped tests remain skipped.

## P0 — Foundation (repo, CI, roadmap, acceptance harness)

| Area | Status | Evidence |
| --- | --- | --- |
| Repo + CI (validate: tests, typecheck, build; browser-e2e; worker jobs) | `CI-VERIFIED` (local evidence) | batch 2026-12-18 @ `f2716d9e282daf4c5f4b2b66a66f554385ea20b0` (batch commit, PR #22): local unit tests 87/87, typecheck PASS, build PASS, Playwright e2e 10/10. The prior 3 failures were the roadmap 13.10 assertion bug recurring (student option values treated as leaked answer keys); assertions corrected in this batch. main @ `99bd0e5` remains the last integrated SHA. |
| Roadmap as single source of truth | `IN_PROGRESS` | `docs/ROADMAP.md` maintained via #4/#8/#14; live dashboard: this file (PR #22). ROADMAP (306,629 bytes) exceeds the single-commit size limit of the available GitHub tooling: the prepared append is committed as `docs/roadmap-pending-append-2026-12-18.md` and must be folded verbatim (append-only) into ROADMAP at the next integration pass or by the owner. |
| Integration to main | `BLOCKED_EXTERNAL` | #19 — ruleset requires approval from someone other than the last pusher; squash-merge attempt on #14 re-blocked with the same 405 on 2026-12-18. Owner action required (second-account approve / admin bypass / reviewer bot). No approval was faked or bypassed. |

## P1 — Learning material production

| Area | Status | Evidence |
| --- | --- | --- |
| Server-side structured learning generator (lessons, activities, assessment) | `IMPLEMENTED` on main | learner-safe export keeps choices, strips teacher keys |
| Learner-safe HTML export + answer-key isolation tests | `CI-VERIFIED` (local evidence) | batch commit `f2716d9e282daf4c5f4b2b66a66f554385ea20b0`: unit 87/87 + e2e 10/10 local. Stale e2e “exports learning practice and grades … locally” rewritten to the learner-safe submit-for-review contract (no browser-side grading, no embedded answer keys) — it had been written against the pre-13.63 renderer. |
| Indonesian learning material production fixture | `IN_PROGRESS` | #17 (draft) |
| CADAS G04-M01 Numeria learning package | `IN_PROGRESS` | #10 (draft) |
| P0–P3 learning production acceptance | `IN_PROGRESS` | #18 (draft) |

## P2 — AI production engine

| Area | Status | Evidence |
| --- | --- | --- |
| Server-side Gemini structured page/section generation | `IMPLEMENTED` on main | server-side only; keys never reach the browser |
| Quota-aware Gemini key round-robin | `CI-VERIFIED` | #9 head `a2f07d1`, run 50011272404 success |
| AI Studio workflow + production media worker | `CI-VERIFIED` | #3 head `40332f0`, run 50052648972 — validate, blender-render, browser-e2e, worker-lifecycle-integration, worker-image all success |
| Durable workflow state machine for production jobs | `IN_PROGRESS` | #7 (draft) |
| Provider cancellation propagation + runtime acceptance register | `IN_PROGRESS` | #16 (draft, stacked on #3) |
| Live provider operation | `BLOCKED_EXTERNAL` | requires configured Gemini credentials + live run evidence; not provable from source |

## P3 — 3D & media production

| Area | Status | Evidence |
| --- | --- | --- |
| Manifest-driven Three.js scene studio + GLB assets | `IMPLEMENTED` on main | `SceneCanvas.tsx`, `SceneStudioPanel.tsx` |
| Scene validation before renderer construction | `CI-VERIFIED` | #14 (`fail closed before creating renderer for invalid scene`) |
| Resource lifecycle disposal (geometry/material/texture, GLTF after unmount) | `CI-VERIFIED` | #14 `src/domain/threejs-resource-lifecycle.ts` + tests |
| Actual WebGL context restoration | `CI-VERIFIED` | #20 head `798bc6e`, run 50093092044 success; issue #15 now `In review` |
| Real GPU/device restoration gate | `NOT_STARTED` | release gate — physical device evidence required; mocks never count |
| Mobile viewport 3D acceptance | `NOT_STARTED` | next wave item |
| Blender-backed MP4 render | `SUPERSEDED` | Lihat bagian "P3 — Video render (Remotion)" di bawah; keputusan render engine direvisi di docs/ROADMAP.md §2 |
| Portable scene package (checksum byte identity, offline reopen) | `CI-VERIFIED` | #14 portable export + GLB offline tests |

## P4 — Product release

| Area | Status | Evidence |
| --- | --- | --- |
| Neon Auth (email/password + OTP, JWT verification, workspace membership) | `IMPLEMENTED`, live gates open | live OTP delivery, real issuer confirmation, runtime DB connectivity, Super Admin bootstrap = acceptance gates |
| `auth-workspace-uat` CI job | `BLOCKED_EXTERNAL` | job exists but is skipped — needs provisioned secrets/environment |
| Blob storage persistence + revisions | `IMPLEMENTED` | main; isolated acceptance dispatch enabled by #2 |
| Publishing (YouTube OAuth/upload, Canva) | `NOT_STARTED` | README release gap |
| Deployment | `NOT_STARTED` | explicitly gated: "Do not deploy or promote through Vercel until trial acceptance passes and the owner explicitly approves deployment" |

## Ready-to-merge queue (validated locally on exact heads)

1. **#14** → 2. **#20** → 3. **#22** (status dashboard + 2026-12-18 batch: learner-export assertion corrections, stale e2e rewrite to learner-safe contract, pending-append register; chained onto #14) → 4. **#9** → 5. **#3** → 6. **#8**, **#4** → 7. **#2**

Then redirect drafts: #17, #18, #13, #16, #7, #10, #12/#11, #6. Closed as superseded in this pass: #1 (107-file scope mismatch), #5 (covered by #14).

## External actions required from owner

1. **Unblock merges (#19)**: approve the queued PRs from a second account, or grant admin bypass on the `main` ruleset, or add a reviewer bot. Keep branch protection otherwise intact.
2. **Fold the pending append**: copy `docs/roadmap-pending-append-2026-12-18.md` verbatim to the end of `docs/ROADMAP.md` (append-only), then delete the staging file.
3. **Live verification credentials**: Gemini API keys (P2), Neon live verification environment (P4 `auth-workspace-uat`), Blob acceptance dispatch secrets (P4).
4. **Deployment approval** (P4): explicit owner sign-off after acceptance gates pass.


## Authoritative status correction after PR #29 — 19 December 2026

This addendum supersedes stale historical statements above that the staged ROADMAP append was pending, that the integration merge queue was blocked, or that the two staging files remained in the repository. Those statements are retained as historical audit records only.

- PR #29 is **MERGED**. Merge commit: `a04a350ad837e6c154b5f0cdabc6063373505a9d`. PR: https://github.com/koenbroto25/edu3d-studio/pull/29.
- `docs/ROADMAP.md` now contains the staged batch 1 and batch 2 content.
- `docs/roadmap-pending-append-2026-12-18.md` and `docs/roadmap-pending-append-2026-12-18-batch-2.md` were deleted by the same PR.
- The PR branch was deleted after merge. No assertion is made here that every other stale branch has been deleted.
- The screenshot supplied by the repository owner shows **2 checks passed** on the merge event. This does not establish local typecheck/unit/build/E2E on the post-merge SHA.
- Workflow-run lookup for merge SHA `a04a350` returned no push workflow runs through the available GitHub query. Local validation on this exact SHA has not been executed in this session; therefore post-merge code validation remains **NOT VERIFIED**.

## Current release posture — 19 December 2026

**Release status: NOT ACCEPTED FOR PRODUCTION.** The roadmap is consolidated, but product acceptance remains open. The prior 18 December release report's “READY WITH EXTERNAL GATES” label is historical and must not be interpreted as present-day production readiness.

### Priority gates, in roadmap order

1. **P0 — Fresh main baseline:** establish the exact current `main` SHA; run typecheck, unit tests, production build, dependency/security audit, and Playwright E2E on that exact SHA. Record actual pass/fail/skip results. Earlier results on `01870c64` or pre-PR-29 commits are not post-merge evidence.
2. **P1 — Learning production:** reconcile and complete Indonesian learning-material fixture, CADAS G04-M01 Numeria package, and P0–P3 production acceptance. Require source traceability, independent academic review, teacher approval, learner usability, learner-safe export, and actual media artifacts where required.
3. **P2 — AI Work:** audit canonical code before implementation; close durable orchestration lifecycle (dispatch, leases/heartbeat, idempotency, retry, cancel, checkpoint/resume, dead-letter and restart recovery); verify model/capability registry; prove safe key-pool behavior; implement and live-verify image/video generation, Creative Director artifacts, multimodal QA, targeted regeneration, cost governance, and one end-to-end project run. Do not label sequential failover as true round robin without code/test proof.
4. **P3 — 3D/media:** prove saved-project multi-shot Blender/MP4 production through the normal worker lifecycle; validate narration/caption synchronization, output playback, retry/cancel/cleanup, GLB failure paths, offline package reopen, mobile viewport/touch, and real GPU WebGL context restoration on a physical device.
5. **P4 — Product/security:** complete disposable two-principal Neon Auth UAT, JWT/workspace authorization, isolated private Blob upload/read/revision/delete round-trip, secret isolation, and authenticated Admin/teacher/learner browser acceptance. No production DB writes are authorized by this status update.
6. **Release candidate:** all required gates must pass on one immutable SHA; attach logs, artifacts, checksums, test counts, and human acceptance. Vercel deployment and external publishing remain disabled until the owner explicitly approves.

### Execution controls

- `AGENTS.md` is now the mandatory repository instruction file. Every agent MUST read it and the current ROADMAP, STATUS-MATRIX, RELEASE-REPORT, ARCHITECTURE, and relevant subsystem documents before each planning or work activity; repeat after context switches or material updates.
- `main` is the only permitted branch. No branch creation, branch switching, PR creation, or history rewriting without explicit written owner authorization.
- Do not trust stale historical PR/branch inventories. Re-inventory current GitHub state before branch cleanup or integration decisions.
- Do not merge/rebase the previously closed feature stacks by inference. Re-audit their unique changes against current main and roadmap first.
- Report status using evidence levels: PLANNED, IMPLEMENTED, TESTED, LIVE-VERIFIED, ACCEPTED, RELEASED. CI green alone is not production acceptance.

### Immediate next action

Run the fresh-main verification gate first, then update this matrix with the exact SHA and evidence. Only after that baseline is established should implementation resume against the highest-priority unmet roadmap acceptance criterion. If the execution environment cannot access GitHub or install/run Chromium, record the gate as BLOCKED/NOT RUN; do not substitute assumptions or old logs.


## Fresh-main CI evidence — 19 December 2026

### Baseline and evidence

- Exact tested `main` SHA: `74ea0a46ddd9ee8ce43c030be3fddad289420709` (documentation-only commit updating the release report after the PR #29 merge).
- GitHub Actions run #1406 / run ID `50446677898`: **SUCCESS**. Both `validate` and `browser-e2e` jobs completed successfully. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/50446677898.
- `npm test`: **111 passed, 0 failed, 0 skipped**.
- `npm run typecheck`: **PASS**.
- `npm run build`: **PASS**. Build emits a Vite warning: main JS chunk is approximately 942.75 kB minified (259.31 kB gzip), above the 500 kB advisory threshold; code splitting/performance review remains open. Third-party Zod PURE-annotation warnings also appear.
- Dependency security gate: `npm audit --audit-level=high` and `npm audit --omit=dev --audit-level=high`: **PASS** (workflow step succeeded).
- Playwright Chromium E2E: **10 passed, 2 skipped, 0 failed**. The CI log confirms Chromium and headless shell installation and execution of 12 tests. One explicit skip path in `e2e/editor-smoke.spec.ts` is software-WebGL context restoration not emitting a restore event; physical-device/GPU restoration remains unaccepted. The second skipped count has not yet been individually mapped from the retrieved log excerpt and must be identified before closing the E2E skip gate.

### Findings and remaining limitations

- These are CI results for the exact SHA above; they are not live-provider, live-Blob, Neon Auth production, MP4-worker, Canva, YouTube, physical-device, or deployment evidence.
- `docs/AI_GATEWAY.md` states the numbered Google key pool currently uses an in-memory round-robin cursor and cooldown **per Node.js runtime instance**. It is not globally coordinated across serverless instances. Do not claim globally fair rotation or shared cooldown. A shared durable coordinator and multi-instance/concurrency acceptance remain open.
- The E2E configuration uses Chromium software rendering flags (SwiftShader). This validates deterministic browser paths but does not replace real GPU/device WebGL acceptance.
- The main bundle-size warning is now a tracked performance follow-up; do not raise the warning threshold merely to hide it.

### Current evidence classification

- CI unit/typecheck/build/dependency audit: **TESTED / PASS** on the exact SHA above.
- Browser smoke suite: **TESTED / PASS with 2 skips**; skip gate remains open.
- Live provider, live private storage, asynchronous render worker, real-device GPU, external OAuth/publishing, production deployment: **NOT LIVE-VERIFIED / NOT ACCEPTED**.

### Next task planning gate

After this update, re-read `AGENTS.md`, `docs/ROADMAP.md`, this matrix, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, and the relevant QA contracts before the next task. Next work must begin with a focused AW-00 source audit of the current AI key-pool helper, model discovery/gateway routes, production-job persistence/dispatch, project manifest revision flow, private asset APIs, and their tests. Record exact paths and distinguish in-process behavior from cross-instance durable behavior. Do not implement a parallel queue or project/asset system. Then update this matrix and release report with findings and a new roadmap-mapped execution plan.


## Next execution plan after document re-read — 19 December 2026

Following the mandatory post-update reread of `AGENTS.md`, ROADMAP, STATUS-MATRIX, RELEASE-REPORT, ARCHITECTURE, AI_GATEWAY, and Three.js QA contract, the next task is defined as follows. This plan is a task boundary, not a claim that implementation is complete.

### Task AW-00A — source-level AI Work inventory

**Baseline for this audit:** tested source SHA `74ea0a46ddd9ee8ce43c030be3fddad289420709`; latest subsequent commits are documentation-only. Reconfirm current main SHA before opening files or making edits.

1. Locate and inspect the actual numbered Google key-pool helper and its tests. Verify cursor semantics, per-instance state, cooldown classification, retry bounds, concurrency behavior, secret masking, and exact permanent/transient error handling.
2. Locate Gemini model-discovery and generation routes. Record exact model IDs/capabilities, request/response schemas, timeout/retry behavior, usage metadata, and whether each path is mocked or live-verifiable.
3. Trace the canonical Project Manifest revision path from user brief through structured generation and save/reload. Identify whether immutable revisions and provenance are enforced or only documented.
4. Trace production-job records from create → update → worker/dispatcher → completion. Verify whether a worker/queue exists, how dispatch is triggered, whether leases/heartbeats/restart recovery exist, and which lifecycle states are persisted. Do not equate JSON job records with a durable queue.
5. Trace private asset APIs and storage boundaries: authentication/workspace authorization, allowed MIME/size, upload/read/list/delete, immutable IDs/checksums, owner scope, and whether direct large-media upload is supported.
6. Map each finding to existing unit/integration/E2E tests. Mark evidence as source-inspected, test-verified, live-verified, or unknown. Do not run paid provider calls or mutate production storage.

### Required outputs

- A compact source inventory with exact file paths and relevant exported functions/routes.
- A capability matrix: implemented, tested, live-verified, missing, and blocked by external credentials/device.
- A dependency graph showing which existing services should be reused; no parallel manifest, job, queue, or asset system.
- A ranked implementation backlog mapped to AW-01…AW-08 and P1/P3/P4 gates, each with a measurable acceptance test.
- Update ROADMAP only if the product scope/order/exit criteria genuinely change. Update STATUS-MATRIX and RELEASE-REPORT with audit evidence and the next plan.

### Guardrails and stop conditions

- No branch creation/switching; work only through the authorized main workflow.
- No deployment, public publishing, production DB writes, paid Gemini/Veo calls, or live storage mutation without explicit owner authorization.
- Do not implement distributed key rotation until the actual current helper and runtime model are confirmed. If cross-instance coordination requires a new persistent service, present the design and trade-offs before adding infrastructure.
- Do not begin AW-01 implementation until AW-00A establishes exact current contracts and test coverage.

**Exit criterion:** every AI Work subsystem in scope has an evidence-backed current-state record, known gaps, dependencies, and one ranked next implementation task. The next planning cycle must begin by rereading the mandatory documents again.


## AW-00A source-audit attempt — 19 December 2026

### Scope actually inspected

The mandatory document set was re-read from current `main` before this task: root `AGENTS.md`, `docs/ROADMAP.md`, this matrix, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, and `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`.

The GitHub file interface available in this session can retrieve a known path but did not expose repository tree enumeration or code search. Therefore this pass inspected the canonical architecture/gateway contracts but **could not independently inspect implementation source files**. No source paths or function-level behaviors are invented below.

### Confirmed documentation-level facts

- `docs/AI_GATEWAY.md` says numbered Google keys are discovered and numerically ordered; cursor and cooldown are in-memory per Node.js runtime. It describes cooldown for quota/rate-limit or invalid-credential responses and bounded fallback for selected transient provider/network failures. Actual concurrency behavior, classification details, retry bounds, and secret masking remain source-unverified.
- The same document lists protected model discovery, Gemini text generation, TTS, SRT voiceover/WAV composition, private asset upload/list/retrieval, production-job create/list/read/update, admin auth/session, and health routes. Exact route paths, schemas, authorization enforcement, and test coverage remain source-unverified in this pass.
- Job metadata is described as private JSON objects with conditional writes. The document explicitly says this is not a relational project/version database or durable worker queue; asynchronous render worker, lease/heartbeat, dispatch, restart recovery, and dead-letter behavior are not established.
- The asset API is described as limited media types with a small JSON/Base64 request cap. Authenticated direct-to-object-storage upload with short-lived grants and server-side completion verification is a target, not verified current capability.
- `docs/ARCHITECTURE.md` says current observed code includes a React/Vite app, solar-system Three.js demo, sample lesson manifest, protected Gemini adapters, voiceover/WAV utilities, private Blob APIs, JSON-backed job records, and single-administrator authentication. It explicitly does not demonstrate universal HTML compiler/export, generic manifest-driven Three.js builder/editor, dedicated MP4 worker, YouTube OAuth/upload, Canva OAuth, or multi-role workspace authentication.

### Audit classification

| Area | Current evidence from this pass | Status |
|---|---|---|
| Google key-pool | Architecture doc only; source/concurrency tests not inspected | DOCUMENTED; SOURCE-UNVERIFIED |
| Model discovery/generation | Route capabilities listed; exact model IDs and schemas not inspected | DOCUMENTED; SOURCE-UNVERIFIED |
| Project Manifest revision/provenance | Target contract documented; immutable persisted revision flow not established | NOT VERIFIED |
| Production job lifecycle | JSON job metadata documented; durable queue/worker explicitly not established | GAP DOCUMENTED |
| Private assets | Blob API listed; small Base64 cap and direct upload target documented | PARTIAL / SOURCE-UNVERIFIED |
| Universal HTML export | Explicitly absent in architecture baseline | GAP DOCUMENTED |
| Generic Three.js builder | Explicitly absent; demo only | GAP DOCUMENTED |
| MP4 render worker | Explicitly absent | GAP DOCUMENTED |
| YouTube/Canva OAuth | Explicitly absent | GAP DOCUMENTED |
| Multi-role workspace auth | Explicitly absent; single-admin auth observed | GAP DOCUMENTED |

### Decision and blocker

This task is **PARTIAL / BLOCKED**, not AW-00A complete. No code was changed because the source-level inventory cannot be responsibly completed from known-path file retrieval alone. No paid provider call, production storage mutation, deployment, or branch operation was performed.

### Next plan — AW-00A continuation

1. Obtain repository tree/code-search capability or a fresh clone of the exact current `main` SHA in an environment with GitHub network access. Reconfirm SHA before inspection.
2. Enumerate `api/`, `src/`, worker/queue folders, schemas, and tests. Search for key-pool symbols, Gemini/model routes, manifest schema/revision persistence, job persistence/dispatch, Blob APIs, and test references.
3. Read the exact source files and tests; build a path/function-level map and test coverage matrix. Explicitly distinguish request-local memory, per-instance state, persistent records, and actual background execution.
4. Reconcile source findings with the documentation claims above. Correct docs only where source evidence justifies it.
5. Produce a ranked AW-01…AW-08 implementation plan with dependencies and measurable acceptance criteria. Do not create a new queue/manifest/assets system until reuse assessment is complete.

Before that continuation or any other planning/work, repeat the mandatory read of current `AGENTS.md`, ROADMAP, STATUS-MATRIX, RELEASE-REPORT, ARCHITECTURE, AI_GATEWAY, and relevant QA contracts. This is the read-before-work gate required by root `AGENTS.md`.


## AW-00A source audit continuation — 19 December 2026

**Audited main SHA:** `be173fcaf338f59ee004567b891cef5b2032ab2c` (same source tree as the preceding documentation checkpoint). Repository tree was retrieved through the GitHub Git Trees API after the prior known-path-only limitation. A local clone was also attempted but remains unavailable because the execution container cannot resolve `github.com`.

### Source-inspected findings

| Area | Source evidence | Finding / status |
|---|---|---|
| Job workflow model | `api/_lib/job-orchestrator.ts`; `api/_lib/job-orchestrator.test.mjs` | A pure DAG state machine exists: 1–100 tasks, dependency/cycle validation, per-task max attempts 1–5, deterministic revision/task idempotency keys, max concurrency 2, 256 KiB checkpoint/output caps, claim/complete/fail/cancel/resume transitions. Unit tests cover DAG progression, bounded retry, cancellation/resume and bounds. **Implemented + test cases present; not yet execution/runtime verified in this audit.** |
| Job persistence/API | `api/jobs.ts` | Authenticated POST/GET/PATCH persists job JSON in private Blob. PATCH uses ETag `ifMatch` compare-and-swap and revision increments. Workflow actions are caller/API-driven (`claim`, `checkpoint`, `complete`, `fail`, `cancel`, `resume`). No worker dispatch, lease acquisition/expiry, heartbeat, scheduler, restart recovery loop, or dead-letter worker is present in this route. Therefore this is a persisted workflow state machine, **not a self-running durable queue/worker system**. |
| Authorization | `api/_lib/authorization.ts`; `api/_lib/authorization.test.mjs` | Server resolves service-token, verified Neon owner/admin membership, or explicitly enabled legacy admin session. Resource ownership is stamped server-side; workspace mismatch is denied. Tests include two-workspace isolation and legacy-session fail-closed cases. Role model currently maps accepted Neon owner/admin to API role `admin`; editor/viewer are denied. **Source + test coverage present; live Neon issuer/membership UAT remains unverified.** |
| Private assets | `api/_lib/assets.ts`; `api/assets.ts` | Private Blob records include UUID, path, MIME, size, SHA-256 and metadata; read validates record and recomputes checksum. API requires principal and scopes list/read to workspace metadata. Allowed MIME types: WAV, MPEG audio, PNG/JPEG/WebP, MP4, GLB. Upload is JSON/Base64 with 3 MiB binary cap; no direct signed large-object upload or asset delete endpoint appears in this API. **Implemented; no live Blob round-trip run in this audit.** |
| Project revisions | `api/projects.ts`; `src/domain/project-manifest.ts`; `src/services/orchestrator.ts` | Canonical manifest is schema-validated; project creation stamps workspace ownership, stores current manifest and a revision snapshot; updates use expected revision and Blob ETag conditional write. Client service exposes create/save/get/list/history. This is the canonical system to extend; do not introduce a second project store. Concurrency and history behavior still require API integration tests/live Blob acceptance. |
| Gemini project generation | `src/server/ai/generate-project.ts`; `src/domain/ai-project-output.ts`; `src/services/orchestrator.ts` | Protected POST generation resolves principal, bounds title/brief, checks model-name syntax, prompts for JSON-only page structures, uses 60-second timeout and normalizes/validates generated pages before returning a manifest. Client calls `/api/ai/generate-project`. This proves a text-to-HTML-project-draft path exists; it does not prove live credential success, source research, image generation, visual QA, or complete creative production. |
| Route surface | `api/ai/[action].ts`, `src/server/ai/*`, `api/jobs.ts`, `api/assets.ts`, `api/projects.ts` | Route adapter delegates AI action routing to named server handlers; exact model capabilities and key-pool behavior still need a focused pass through `api/_lib/http.ts` and all AI handler files. |
| Three.js/editor baseline | `src/components/SceneCanvas.tsx`, `src/components/SceneStudioPanel.tsx`, `src/domain/project-manifest.ts` | Tree confirms canonical scene editor, manifest and lifecycle/WebGL tests. No additional implementation claim is made beyond the existing Three.js acceptance contract. |

### Remaining AW-00 source inventory

1. Inspect `api/_lib/http.ts` and its tests for numbered Google key discovery/order, round-robin cursor, cooldown classes, retry/fallback bounds, concurrency races, redaction and error mapping.
2. Inspect every `src/server/ai/*.ts` handler and `api/ai/[action].ts` routing table to map exact supported capabilities, model discovery and usage/provenance behavior.
3. Inspect the full project manifest save/update/history code and corresponding tests; establish whether revision snapshots are atomic with current-pointer writes and whether orphan snapshots can occur.
4. Inspect asset route tests and verify upload/list/read denial, cross-workspace isolation, checksum failure, and cleanup behavior. Record missing delete/direct-upload contract.
5. Identify whether a separate render worker implementation exists elsewhere in the full repository tree; the current `api/jobs.ts` path alone does not dispatch one.

### Evidence boundary and next plan

- **Source-inspected:** findings in the table above, at the exact main SHA stated.
- **Test source inspected:** workflow and authorization unit tests exist and cover the listed pure logic; they were not executed in this session.
- **CI evidence:** prior exact-SHA run #1406 remains evidence only for SHA `74ea0a46...`; it must not be relabelled as a test run on `be173fca...`.
- **Live-verified:** none in this audit. No paid Gemini calls, live Blob writes, production database mutations, or deployment were performed.
- **Execution limitation:** local clone failed due DNS resolution; GitHub API source retrieval succeeded. Do not describe the local test suite as run.

**Task result: PARTIAL — source audit advanced; AW-00 not closed.** Continue with AW-00 remaining inventory above, then write a single ranked implementation plan against AW-01…AW-08. Highest architectural priority is to decide and prove the durable dispatch/worker boundary before building more AI stages. Reuse the existing manifest, job, asset and authorization contracts. Do not create a parallel queue/store. Keep main-only, no deployment, no publishing, no paid provider calls, and no production mutations.


## AW-00A source audit — gateway and repository-wide worker check — 19 December 2026

### Additional source findings

- **Google key pool — `api/_lib/http.ts`, tests `api/_lib/http.test.mjs`:** discovers `GOOGLE_API_KEY` and numbered `GOOGLE_API_KEY_N` variables, trims values and sorts numeric suffixes. A module-level cursor advances once per request before awaiting network I/O, so selection is round-robin within one warm Node.js runtime. A module-level cooldown map is also per runtime. HTTP 401 cools a key for five minutes; HTTP 429 and HTTP 403 containing quota/rate-limit markers cool it using Retry-After (capped at 15 minutes; defaults 60 seconds for 429 and 15 seconds for quota 403). HTTP 500/502/503/504 and network exceptions fall through to the next eligible key. Ordinary request/model/permission errors are returned without trying every key. If all eligible keys cool down, the helper throws a generic message without including a key. API keys are attached in the `x-goog-api-key` header, not placed in the URL. Tests cover numeric ordering, successful round-robin calls, quota fallback/cooldown and no retry for HTTP 400. **Not established:** cross-instance fairness/shared cooldown, true parallel race behavior across serverless instances, live quota behavior, cooldown expiry tests, exhaustive provider error classification, and a dedicated secret-redaction test.
- **AI route inventory:** repository tree confirms `api/ai/[action].ts` plus `src/server/ai/generate.ts`, `generate-project.ts`, `generate-learning.ts`, `generate-experience.ts`, `regenerate-section.ts`, `models.ts`, `tts.ts`, and `voiceover.ts`. Project draft generation source was inspected previously. Full route-by-route contract and model-discovery behavior remain open; do not assume image generation or multimodal QA from these filenames.
- **Repository-wide worker inventory:** Git Trees API returned the complete non-truncated tree (108 entries) for the audited source tree. No path named or grouped as a worker, render worker, Blender worker, queue, or video pipeline was present. The tracked workflow files include CI and Blob provider acceptance only. The current `api/jobs.ts` therefore has no repository-local worker/dispatcher counterpart in this tree. Historical isolated worker PR evidence does not make that code part of current `main`.
- **Asset test coverage:** `api/_lib/assets.test.mjs` covers record/path/type/integrity metadata and SHA-256/size validation. It does not exercise the HTTP API's cross-workspace denial, Blob upload/read/list behavior, deletion, or signed large uploads. Those remain integration/live acceptance gaps.
- **Project persistence:** `api/projects.ts` writes a revision snapshot and current manifest as separate Blob writes; update uses an ETag condition for the current object. Because the history snapshot and current-pointer update are not one transaction, partial failure can leave an orphan revision or a current pointer without its intended history snapshot. Add fault-injection/integration coverage before claiming atomic revision persistence. Do not change the storage architecture until this risk is tested and a migration-safe correction is designed.

### Updated evidence and next implementation sequence

AW-00 source audit is now **SUBSTANTIALLY COMPLETE FOR INVENTORY, NOT CLOSED FOR ALL CONTRACTS**. Remaining source work is to inspect the full AI handler/model contracts and project history error paths, then map exact tests. No source code was changed and no tests were executed locally in this session.

Ranked next work:
1. **AW-00 closeout:** finish route/schema inventory for every AI handler and model discovery; inspect complete project revision/history error handling; add a source-to-test matrix and risk register.
2. **AW-01 durable worker design/implementation:** reuse the existing job record and DAG state machine, but add an explicit durable dispatch mechanism, worker ownership/lease with expiry, heartbeat, stale-running recovery, idempotent artifact writes, bounded retries, cancellation propagation, and dead-letter/failure observability. Acceptance: two workers race to claim tasks, only one wins; crashed worker lease expires and task resumes from checkpoint; duplicate delivery creates no duplicate artifact; cancel stops provider/worker work; full workflow completes after process restart. No new parallel job store.
3. **AW-08 shared operational controls:** define distributed key cooldown/rate-limit coordination only if the selected worker/runtime topology requires it; add tests for 401, quota 403/429, Retry-After, 5xx, network failures, concurrency and no-secret logs. Keep existing per-instance helper until shared design is accepted.
4. **AW-02 generation contract:** map model capabilities and schema/usage/provenance consistently across existing handlers; use the canonical manifest and targeted regeneration; require live sandbox acceptance separately.
5. **AW-03/AW-05 visual assets and QA:** image provider adapter, private asset lifecycle (including larger direct upload and delete/retention contract), provenance and visual QA; only after AW-01 lifecycle exists.
6. **AW-06 end-to-end media:** deterministic renderer/worker, synchronized narration/captions, MP4 validation, retry/cancel/cleanup.
7. **AW-07 connectors:** Canva/YouTube only after authorization and sandbox round-trip; publication stays human-approved.
8. **P1/P3/P4 acceptance:** learning academic review, real device WebGL, Neon two-principal UAT, Blob isolation, and one immutable release candidate.

Production release remains **NOT ACCEPTED**. Prior CI run #1406 is still only evidence for SHA `74ea0a46...`; no new CI or local tests were run on the current documentation commits.


## AW-02 implementation increment — Gemini model discovery — 19 December 2026

**Code commit:** `230743117d20d678f91f8e94b186131e7615d0b6`

Changed `src/server/ai/models.ts`:
- Model discovery now follows provider `nextPageToken` pagination, with a hard cap of five pages per request.
- Duplicate model names are removed while preserving provider order.
- Repeated pagination tokens terminate safely to avoid a provider pagination loop.
- Provider response body details are no longer echoed to API clients; the endpoint returns a generic provider failure message while preserving the 429 status mapping.
- Existing principal authorization, no-store response behavior, request timeout and Gemini key-pool adapter are retained.

**Roadmap mapping:** AW-02 (model capability discovery / AI gateway contract), security support for AW-08.

**Evidence boundary:** source change committed to `main`; no local typecheck/unit tests or CI run were performed in this environment. No live Gemini request was made. The five-page cap intentionally returns the continuation token when more pages remain; callers must request subsequent pages if the model catalog exceeds the cap. The API handler currently does not accept a caller-supplied page token, so the returned continuation token is informational only in this increment and full client-driven pagination remains open.

### Next
1. Add handler-level tests for page aggregation, duplicate removal, repeated-token termination, page cap, provider 429/5xx and generic error redaction.
2. Add safe client-driven continuation-token support (bounded token length and provider URL parameterization) if the UI needs the full catalog.
3. Continue AW-00 closeout for all AI handlers and project revision failure paths.
4. Then implement AW-01 durable dispatch/worker lifecycle on the existing job/DAG persistence model; do not create a parallel queue.


## AW-02 implementation increment — caller-driven model pagination and handler tests — 19 December 2026

**Code commits on `main`:**
- `f114b9669946599fd299160474fdaac0e35f1a53` — model handler accepts a caller-supplied `pageToken` (bounded to 4,096 characters), continues provider pagination, preserves the five-page request cap, de-duplicates model names, terminates repeated tokens, and redacts provider error bodies.
- `ea5327c184f8e6230fa53a5c490e9a77a83b4453` — added handler tests under `api/_lib/models.test.mjs`, which is included by the repository's existing `npm test` script.
- `0831f40e4dd63f7394ed9db4e999a455eeb078ad` — removed the initially misplaced test file after moving it into the CI-discovered test directory.

**Test cases added:** continuation token round-trip; multi-page aggregation and duplicate removal; repeated-token termination; oversized-token rejection before provider access; provider error-body redaction; unauthenticated request rejection.

**Verification:** GitHub Actions Edu3D CI run #1423 (run ID `50452394780`) was **PENDING** when this document was updated. No local test/typecheck was run because the working container could not resolve GitHub for a fresh clone. No live Gemini request, paid provider call, deployment, or production mutation was made. Do not mark this increment TESTED until run #1423 completes successfully on exact SHA `0831f40e4dd63f7394ed9db4e999a455eeb078ad`.

**Roadmap mapping:** AW-02 model capability discovery and gateway contract; AW-08 safe error handling.

### Next
1. Inspect exact-head CI #1423 and fix any failure before further implementation.
2. Audit all remaining AI handlers and their route/client contracts (AW-00 closeout), including provider error-body handling, input limits, output schema validation, timeout and authorization.
3. Inspect project revision/history failure paths and add fault-injection tests.
4. Prioritize AW-01 durable dispatch/worker lifecycle on existing job/DAG records; no parallel queue or job store.
5. Keep production release **NOT ACCEPTED** pending the roadmap's full live, integration, device and owner acceptance gates.

 
## AW-00 AI handler security audit increment — 19 December 2026

Inspection of the remaining Gemini handlers found that `generate.ts`, `tts.ts`, and `voiceover.ts` included raw provider response-body text in client-facing errors (voiceover propagated it through a thrown error). These bodies can contain provider/account diagnostics and should not be reflected to clients.

**Fixes on main:**
- `22ad698925510e9ecd2e800811e3c58c71c1f785` — `src/server/ai/generate.ts`: return status-only generic provider errors.
- `8d63ac60183c304c56b0ac2133f234cc2fab869a` — `src/server/ai/tts.ts`: remove raw provider response-body reflection.
- `2e61209485bf7b1f947c51c2ba3fb79587438630` — `src/server/ai/voiceover.ts`: remove provider response-body details from thrown/client errors.

The other inspected handlers (`generate-project.ts`, `generate-learning.ts`, `generate-experience.ts`, `regenerate-section.ts`) use generic provider failure messages in their HTTP non-success paths. This is a source inspection, not full contract closure. Remaining audit work includes handler-specific output validation, timeout/size consistency, client contracts, TTS asset ownership/readback behavior, and dedicated redaction tests for every route.

No local test/typecheck or live provider request was performed. CI status must be checked on the latest exact main SHA before marking these changes TESTED.


## CI #1432 failure analysis and test correction — 19 December 2026

Exact-head CI #1432 on `c7dc69fe144c1f820f1cc82887bf08b473c80abb` completed with `browser-e2e` PASS and `validate` FAIL. Dependency audit passed; the API helper suite reported 115/116 passing. The single failure was the new continuation-token test: the handler correctly consumed the caller token and continued to the next provider page within its five-page aggregation cap, while the test incorrectly expected only one provider request and expected an intermediate token rather than the final response token. This was a test expectation defect, not a demonstrated handler failure.

Corrected `api/_lib/models.test.mjs` in commit `ac7274b4c1c8f4a94526417ea5045a5ac527da91`: the test now expects both provider requests and a null continuation token when the second page ends the sequence. Exact-head CI #1433 (run ID `50453709596`) was queued at the time of this note. Do not mark TESTED until it completes successfully.


## AW-01 durable worker architecture audit — 19 December 2026

Re-read current `api/jobs.ts`, `api/_lib/job-orchestrator.ts`, and `api/_lib/job-orchestrator.test.mjs` on `main`. The current implementation is a private-Blob persisted workflow state machine exposed through authenticated caller-driven POST/GET/PATCH actions. It validates DAG dependencies/cycles, caps workflows at 100 tasks, attempts at 1–5, concurrent running tasks at 2, checkpoint/output payloads at 256 KiB, and uses deterministic revision/task idempotency keys. PATCH checks `expectedRevision` and uses Blob ETag `ifMatch` compare-and-swap. Unit tests cover DAG progression, bounded retry/dead-letter status, checkpoint, cancellation/resume and concurrency/payload bounds.

**Critical gap confirmed:** no autonomous dispatcher/worker loop, task lease owner/token, lease expiry, heartbeat, stale-running-task recovery, scheduler/polling trigger, or durable progress event stream is implemented in the inspected canonical files. `claim` is an authenticated request action; it is not a background worker. `resume` requeues failed/cancelled/running tasks but there is no recovery process to detect abandoned work. ETag compare-and-swap prevents stale writes but does not itself provide lease fencing or guarantee exactly-once external side effects. Idempotency keys are stored in state but downstream artifact creation must still enforce them.

**Do not add a second queue or job store.** AW-01 design must extend the existing persisted job/DAG model with explicit claim lease/fencing semantics, atomic CAS transitions, heartbeat/expiry/recovery, bounded scheduler dispatch, worker identity, idempotent stage adapters, cancellation checkpoints, dead-letter visibility, and integration tests with simulated worker crashes and competing claims. Select a runtime/trigger only after comparing platform execution limits and avoiding long-running work inside request handlers. No deployment, production storage write, paid provider call, or live worker was performed.

### Verification status
CI #1432 failed on one incorrect new pagination-test expectation (115/116 API tests passed; browser E2E passed; dependency gate passed). The test was corrected in commit `ac7274b4c1c8f4a94526417ea5045a5ac527da91`. CI #1433 (run `50453709596`) was still in progress and documentation-head CI #1436 (run `50453746150`) was pending when this note was written. The code is therefore **IMPLEMENTED, NOT YET TESTED on the corrected exact head**. Production remains NOT ACCEPTED.


## Exact-head CI confirmation — corrected pagination code — 19 December 2026

CI run #1433 (`50453709596`) completed **SUCCESS** on code/test commit `ac7274b4c1c8f4a94526417ea5045a5ac527da91`: `validate` PASS (dependency security gate, API helper tests, typecheck, build) and `browser-e2e` PASS (application build and browser smoke tests). The corrected pagination handler test is now included in the passing API helper suite. This establishes **TESTED on that exact code SHA**. Documentation-only commits subsequently advanced `main` to `8134bbe62b196aa952af4d56584af0414ba4acde`; CI #1439 (`50453808757`) for the latest documentation head was pending at the last check. No live Gemini call, worker runtime, production storage, or production release acceptance is established.


## AW-01 worker lifecycle audit — 19 December 2026 (current main)

- Fresh main baseline: `c16b9340814d35ecbffe5748c7512e4506c59368`.
- CI #1442 / run `50453873582`: **SUCCESS**; both `validate` and `browser-e2e` jobs succeeded. Validate includes dependency security gate, API helper tests, typecheck and build; browser job includes Chromium install and smoke tests.
- Source audit reconfirmed that `api/jobs.ts` and `api/_lib/job-orchestrator.ts` implement an authenticated Blob-backed workflow state machine with DAG validation, bounded retry, checkpoint, cancel/resume, deterministic idempotency keys and ETag CAS.
- **AW-01 remains IN_PROGRESS / NOT ACCEPTED:** no autonomous dispatcher, worker loop, lease/heartbeat/expiry, stale-worker fencing/recovery or competing-worker integration acceptance exists in the inspected canonical code.
- Architecture decision and acceptance plan recorded in `docs/AW-01-DURABLE-WORKER-AUDIT.md`. The plan extends the existing job record; it explicitly prohibits a second queue/store and requires lease fencing + downstream idempotency.
- Runtime trigger selection remains **BLOCKED / NOT DECIDED**: inspected repository evidence does not establish an approved scheduler/worker runtime or its execution limits. Do not place long-running work in API request handlers or enable external infrastructure without owner approval.
- Branch inventory returned 26 branches including `main`. No branch was created, switched, merged or deleted. Branch cleanup remains a separate ancestry/unique-diff audit, not an assumption that all branches are obsolete.
- No code implementation, live worker, production storage write, paid provider call, deployment or publishing was performed in this increment.

**Next:** verify runtime/trigger limits and choose an approved short-lived worker model; then implement versioned lease/fencing transitions, CAS storage adapter, bounded dispatcher, crash/restart integration tests and idempotent artifact adapter contract. Require exact-head evidence before promoting AW-01 status.


## AW-01 follow-up — runtime and legacy branch audit — 19 December 2026

- Current main at start of follow-up: `5ca2cd54f4a62e5ab0e591d80cba1c1148205100`.
- Exact-head CI run `50454331850`: **SUCCESS**.
- Inspected `.github/workflows/ci.yml`: push/PR validation only; no job dispatch.
- Inspected `.github/workflows/blob-provider-acceptance.yml`: manual `workflow_dispatch` only, gated to an isolated private Blob acceptance round-trip; not a scheduler or production worker.
- Recursive main tree contains no `vercel.json`, scheduled worker workflow, queue consumer or worker entrypoint. Autonomous trigger is therefore **NOT IMPLEMENTED**.
- Read-only compare of `feat/aw1-durable-job-orchestrator` to current main: branch SHA `38078879db708a07eeaf4d6250404b05f8d3673e`, diverged, 12 ahead / 55 behind, merge base `99bd0e592ba43422db8a94ffd3b1a45b811cae82`. Its old implementation notes explicitly lack lease/heartbeat/scheduled dispatch/recovery; it does not close the current AW-01 gap. No merge/delete performed.
- Runtime selection is now **BLOCKED / OWNER DECISION REQUIRED**. Options for evaluation: dedicated scheduled GitHub Actions short-lived worker vs provisioned external worker/queue. Neither has been enabled.
- Safe next code slice: pure versioned lease/fencing transitions + deterministic tests, after defining v1 compatibility, lease identity, fencing generation, worker authorization and expiry semantics. No endpoint activation until tests and runtime decision.
- No code changes, production storage mutation, paid provider calls, deployment or publishing occurred in this follow-up.


## AW-01 lease-model implementation update — 19 December 2026

- Baseline: `main` @ `b98a0f8bf9c646b42012fe85a0b1b9eeb2db9071`; CI #1448 / run `50455693477`: SUCCESS, `validate` and `browser-e2e` both SUCCESS on that exact baseline.
- Added `api/_lib/job-lease.ts` and `api/_lib/job-lease.test.mjs` as an additive pure, versioned lease/fencing model.
- Scope: server-generated lease ID contract, worker authorization gate input, monotonic fencing generation, bounded lease, heartbeat, expiry/reclaim, attempt ceiling and stale-worker rejection.
- Evidence level at this point: **IMPLEMENTED; exact-head CI pending**. No local test result is claimed.
- Existing workflow v1 records and `api/jobs.ts` are unchanged. No lease endpoint, storage adapter, scheduler, worker, production write or deployment was activated.
- AW-01 remains **IN_PROGRESS / NOT LIVE-VERIFIED**. Required next gates: exact-head CI; ETag-CAS adapter with bounded retries; service-side worker authentication; v1 record compatibility policy; competing-writer and crash/restart integration tests in disposable private storage; approved worker runtime.
- Main-only constraint observed. No branch was created, switched, merged or deleted.


## AW-01 exact-head CI correction — 19 December 2026

- CI #1453 / run `50456542725` on `1e2b0a5d92298375569cc09f5bba6969681d1f2f`: **FAIL**. Dependency security gate PASS; API helper tests 121 PASS / 3 FAIL; browser E2E PASS; typecheck/build skipped after test failure.
- Audit isolated the three failures to test fixture timestamps that expired a 10-second lease at +5 seconds. Corrected boundary times in `api/_lib/job-lease.test.mjs`, commit `6f491658e053eef806a9b0c26e01649e910787b3`. Assertions remain intact.
- Evidence status: **IMPLEMENTED; exact-head revalidation pending**. AW-01 remains IN_PROGRESS / NOT LIVE-VERIFIED. No runtime/storage/API integration was activated.


## AW-01 exact-head CI and Blob concurrency correction — 19 December 2026

- Main SHA audited: `10c2bec6326295a5012c424f932dc91db6797998`.
- CI #1457 / run `50457189369`: **SUCCESS** on that exact SHA. `validate` and `browser-e2e` jobs both completed successfully; validation included dependency security gate, API helper tests, typecheck and build. Browser job included Chromium installation and browser smoke tests.
- The corrected pure lease/fencing model is now **TESTED on this exact SHA**. It remains standalone and is not connected to `api/jobs.ts` or a worker runtime.
- **New source-audit blocker:** `api/jobs.ts` reads job JSON with `get()`, discards the read's version metadata, then separately calls `head()` and uses that later ETag for `put(ifMatch)`. A concurrent update between GET and HEAD can cause stale JSON to be written with the newer ETag, defeating the intended lost-update protection. Conditional PUT alone is not sufficient unless the precondition is tied to the exact body read.
- Required remediation: use one provider-supported read snapshot containing both bytes and ETag/version, or another documented atomic version strategy; add a deterministic interleaving test. Verify the exact @vercel/blob 2.3.x API before implementation; do not guess fields.
- Existing v1 workflow API remains caller-driven and has no integrated lease/fencing, autonomous dispatcher, heartbeat/recovery loop or downstream idempotent artifact adapter. Worker authorization must be service-side, not a client-supplied boolean.
- Status: pure lease model **TESTED**; workflow CAS correctness **BLOCKED pending read/version pairing fix**; AW-01 **IN PROGRESS / NOT LIVE-VERIFIED / NOT ACCEPTED**; production **NOT ACCEPTED**.
- No code, production storage, paid provider, scheduler, deployment or publishing changes occurred in this audit increment.

**Next:** verify Blob SDK read-result contract; repair snapshot-consistent CAS and add race tests; then integrate persisted lease/fencing, worker auth, bounded dispatcher and crash/restart acceptance against disposable private storage. Runtime activation remains a separate owner approval.


## Correction: snapshot-consistent Blob ETag write — 19 December 2026

The prior section correctly identified that `get()` and `head()` were being called separately, but its proposed blocker is now remediated. The official Vercel Blob SDK reference documents that `get()` returns the content stream and `blob.etag` together in the same result. The API was updated to retain that ETag from the exact GET whose stream supplied the parsed job, and both PATCH write paths now pass that same snapshot ETag to `put(ifMatch)`.

- Commit: `ee60d0d89ffe7285cbe8dee2cfba28f2a3025994`.
- `readJobSnapshot()` returns the parsed job and its paired `result.blob.etag`; it fails closed if the stream or ETag is absent.
- Ordinary GET/list callers continue through `readJob()`, which unwraps the snapshot.
- PATCH no longer issues a separate `head()`; workflow actions and ordinary job updates both use `snapshot.etag`.
- This closes the identified GET→HEAD stale-body/new-ETag window by binding the conditional write to the exact body read.
- A deterministic handler-level concurrent interleaving test and exact-head CI are still required. Until those pass, this is **IMPLEMENTED, NOT YET TESTED** on the new code SHA; do not call concurrency acceptance complete.
- This does not implement lease fencing, worker service authentication, autonomous dispatch, heartbeat/recovery, or downstream idempotency.

Official API reference inspected: Vercel Blob SDK `get()` result documents `stream` and `blob.etag` together, and `put(ifMatch)` as the conditional-write mechanism. See https://vercel.com/docs/vercel-blob/using-blob-sdk.


## AW-01 snapshot-CAS testable adapter increment — 19 December 2026

### Pre-work alignment

- Start main SHA: `a029960ca1115be2ebc884151609326ef1ac9c27`.
- Read at task start: `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`, and `docs/AW-01-DURABLE-WORKER-AUDIT.md`.
- Roadmap: AW-01 durable orchestrator; acceptance focus is a CAS conflict that cannot overwrite a newer job revision.
- Baseline evidence: CI #1464 / run `50458032454` SUCCESS on `a029960ca1115be2ebc884151609326ef1ac9c27`; that run validates only the prior implementation, not this increment.
- Scope: extract the snapshot-bound JSON read/write seam, add deterministic fake-store conflict tests, preserve existing job schema and API behavior.
- Non-goals: no lease integration, worker identity, dispatcher, production Blob write, scheduler activation, deployment, paid provider call, or publication.

### Changes on main

- `api/_lib/job-blob-cas.ts`: `readJsonSnapshot` validates the GET result, parses the exact response stream and returns its paired `blob.etag`; `writeJsonSnapshot` serializes the next value and passes the same snapshot ETag to the conditional writer.
- `api/jobs.ts`: both PATCH paths now use the shared helper; the storage adapter callback passes the ETag to Blob `put(ifMatch)`.
- `api/_lib/job-blob-cas.test.mjs`: verifies paired body/ETag, fail-closed behavior for absent/invalid reads, conditional writer arguments, and a simulated concurrent update after GET. The stale write is rejected and the concurrent writer's value remains intact.

### Verification boundary

- Implementation commits: `c9030bfd3a7d347297ba03244c291c6dd17b4c7a`, `48b39b3dc317fd77f9228d63a95916c8c45d5efb`, `3b085e1370425c156ff0e7bb56f9014204725a81`.
- CI for this exact code head is required; no test result is claimed yet. The fake-store race test validates the adapter contract, not a live Blob service or a multi-process production test.
- Vercel Blob documentation confirms `get()` returns stream + `blob.etag` and conditional `put(ifMatch)` rejects mismatched ETags. This aligns with the installed lockfile package version `@vercel/blob 2.9.0` (package.json range `^2.3.1`).
- AW-01 remains IN PROGRESS / NOT LIVE-VERIFIED / NOT ACCEPTED. The lease model remains standalone; worker auth, durable lease persistence, autonomous dispatch, heartbeat/recovery and crash/restart integration remain open.

### Next

1. Require exact-head CI PASS for the new helper and route integration.
2. Review any CI failure from the actual logs; do not weaken the race assertions.
3. If green, add bounded CAS conflict reread/recompute at the job mutation boundary only after defining retry semantics and API response behavior.
4. Then integrate lease/fencing into persisted job records and service-side worker authentication; keep runtime trigger activation behind explicit owner approval.


## Exact-head verification — snapshot-bound Blob CAS adapter — 19 December 2026

- Main SHA verified: `84edf98bbf2a7cda2b823854cf55b6e47bf1dfca`.
- CI #1471 / run `50460609892`: **SUCCESS** on that exact SHA. Both `validate` and `browser-e2e` jobs completed successfully.
- Validate evidence: dependency security gate PASS; API helper suite **128 passed / 0 failed / 0 skipped**; TypeScript typecheck PASS; production build PASS.
- Browser evidence: build PASS; Playwright **10 passed / 2 skipped**. The two skips remain skips and are not counted as acceptance passes.
- The new `job-blob-cas.test.mjs` cases are included in the 128 passing API helper tests. The fake-store interleaving confirms a stale ETag conditional write is rejected and the concurrent writer's value is preserved.
- This verifies the helper/handler integration on the exact SHA, but it is not a live Vercel Blob multi-process acceptance test. No production Blob data was read or mutated by this CI run.
- Build emits existing dependency annotation and large-chunk warnings; build completed successfully. GitHub Actions also reports Node 20 action-runtime deprecation warnings. These are follow-up maintenance items, not failures in this run.
- AW-01 remains **IN PROGRESS / NOT LIVE-VERIFIED / NOT ACCEPTED**. Persisted lease/fencing integration, service-authenticated worker identity, autonomous dispatcher, heartbeat/recovery, crash/restart and downstream idempotent artifact tests remain open.

**Next:** proceed to the versioned lease persistence/authorization design and adapter integration only after defining v1 compatibility and bounded CAS conflict behavior. Keep the worker trigger/runtime inactive pending owner approval.



## AW-01 exact-head CI and worker-mutation authorization audit — 19 December 2026

### Pre-work alignment

- Start/current `main`: `cec7c42989dd13dfc6759263891d0800ee3c5e78`.
- Read current `AGENTS.md`, roadmap, status matrix, release report, architecture, AI gateway, Three.js acceptance contract, and AW-01 audit before this work.
- Roadmap workstream: AW-01 durable orchestrator. Acceptance target: persisted lease/fencing must protect every worker mutation, with server-verified worker identity and snapshot-bound CAS.
- Scope: verify prior pending CI; audit the actual job API authorization and v1 workflow mutation path; document the safe integration contract and next implementation slice.
- Non-goals: no schema/API mutation, no storage writes, no scheduler/worker activation, no deployment, no paid provider call, no publishing.

### Exact-head CI #1474

- GitHub main ref and CI head: `cec7c42989dd13dfc6759263891d0800ee3c5e78`.
- CI #1474 / run `50460739557`: **SUCCESS** on that exact SHA.
- `validate`: dependency security gate PASS; API helper tests **128 passed / 0 failed / 0 skipped**; TypeScript typecheck PASS; production build PASS.
- `browser-e2e`: Chromium install, application build, and browser smoke tests all PASS.
- Build completed with existing chunk-size/esbuild annotation warnings; Node 20 action-runtime deprecation and Node punycode/experimental-loader warnings were logged. They did not fail this run.
- This verifies the current code and documentation head only. It is not live Blob, worker, authentication, or production acceptance.

### Authorization audit finding

Inspected `api/jobs.ts`, `api/_lib/authorization.ts`, `api/_lib/job-orchestrator.ts`, and `api/_lib/job-lease.ts`.

- `PATCH /api/jobs` resolves a general application principal and then permits workflow actions (`claim`, `checkpoint`, `complete`, `fail`, `cancel`, `resume`) to any authenticated principal that belongs to the job workspace.
- `resolvePrincipal` can return either a Neon owner/admin principal, the legacy admin session, or the configured API-token service principal. The service principal is not a dedicated worker identity and is currently accepted by the general job API.
- The workflow v1 transitions have no lease ID, fencing generation, worker binding, or lease-expiry validation. A workspace administrator can currently drive these transitions; that is distinct from proving a worker owns a task.
- The standalone lease model still accepts an `authorized` boolean from its caller. It is a pure transition helper, not an authentication boundary.
- Consequently, **do not wire the lease model into the existing general PATCH path by trusting a request-body worker ID or boolean**. The worker path needs a separate server-side authentication/authorization boundary, least-privilege worker principal, and explicit allowed actions. User/admin project edits and worker task mutations must remain distinct.
- Existing v1 records must remain readable without silently inventing a lease. Use an additive versioned lease envelope or explicit v2 representation; only a successfully claimed task receives a server-generated lease ID and incremented fencing generation. Define deterministic v1-to-v2 read semantics before persistence.
- CAS policy: preserve the current user-facing 409 conflict behavior. Do not automatically replay a client mutation. A future worker adapter may perform a small bounded reread-and-recompute loop only when the operation is pure and still authorized against the latest state; never resend a stale serialized body or stale transition. Side effects must occur only after successful claim persistence and use downstream idempotency keys.

### Updated disposition

- Snapshot-bound Blob CAS helper and fake-store race test: **TESTED** on the current main line; prior exact-head CI #1471 and current CI #1474 pass.
- General job API workflow v1: **IMPLEMENTED**, but not a worker authorization/lease system.
- Lease transition model: **TESTED as a pure helper**, not persisted or integrated.
- Worker-specific authorization, persisted lease/fencing, heartbeat/recovery, dispatcher, crash/restart, competing-worker and live disposable-Blob acceptance: **NOT IMPLEMENTED / NOT LIVE-VERIFIED**.
- AW-01: **IN PROGRESS / NOT ACCEPTED FOR PRODUCTION**.

### Next implementation sequence

1. Specify and test the worker-only principal contract and action allowlist; do not broaden the general API token.
2. Define additive persisted lease envelope and deterministic v1 compatibility/read-upgrade rules.
3. Add storage adapter methods that read body+ETag together and use bounded CAS reread/recompute; preserve 409 for exhausted conflicts.
4. Integrate claim/heartbeat/checkpoint/complete/fail/cancel fencing so every mutation checks verified worker identity, lease ID, generation, status and expiry.
5. Add tests for privilege separation, v1 records, competing claims, stale worker, cancellation races, lease expiry/reclaim, and idempotent side effects.
6. Only after runtime selection and explicit owner approval, implement a bounded short-lived dispatcher; then run crash/restart and disposable private Blob acceptance.

No code, production storage, credentials, runtime trigger, deployment, paid provider, or publishing changes were made in this audit increment.


## P3 — Video render (Remotion) — ditambahkan 19 Desember 2026

Status P3 di bawah mengikuti bukti per workstream. RV-03A telah CI-VERIFIED; RV-03B masih terbuka. P3 berjalan paralel dengan, bukan menggantikan, AW-01.

| ID | Workstream | Status | Evidence |
|---|---|---|---|
| RV-01 | Render adapter boundary | CI-VERIFIED | Exact-head CI #1507 / run `50477713220` on `6cbea3f35307a3eb88fd7381c69e27f49431affe`: Node-only `video-render/src/remotion-render-adapter.mjs` + Remotion `4.0.550` runtime; 7 renderer unit tests PASS, renderer typecheck/build PASS, renderer npm audit 0 vulnerabilities. Actual MP4 render is RV-03, not yet claimed. |
| RV-02 | Manifest → render props mapping | CI-VERIFIED | RV-1b @ `fc9917b940649bb409fb4161b077a11b85d07696`; CI #1490 / run `50470450928` SUCCESS. Unit tests 141/141; dependency audit 0 vulnerabilities; typecheck/build PASS; browser E2E 10/10 PASS. Mapper preserves literal visual text/numbers, storyboard narration and learner-safe checkpoint prompts. No MP4/live-render acceptance implied. |
| RV-03A | First-scene render acceptance (place-value table) | CI-VERIFIED | CI #1512 / run `50481159107` on exact code SHA `430260095675e9e3f395448589477263ac5be30d`: `validate`, `browser-e2e`, `video-render` all SUCCESS. Real deterministic MP4 + 9 first/middle/last snapshots PASS; exact manifest-to-render-props checks and ffprobe metadata PASS. MP4: H.264, 1920×1080, 30fps, 15.000s, 112,332 bytes; SHA-256 `d64e76cef555835de7f391e475db51160ddbbf17bbdce18bbb24502fbd739ad5`. Visual review confirms place-value tables for 3,286 / 7,003 / 10,000. Technical first-scene gate only; not production/live verification. |
| RV-03B | Full reusable scene library (five patterns; 3 prop sets each) | IMPLEMENTED — CI PENDING | Renderer now supports place-value, make-ten/split-and-bridge, array/grouping, number line and bar chart. Canonical fixture contains 15 scenes (3 per pattern); snapshot gate targets 45 first/middle/last PNGs with exact prop/value assertions. Await exact-head CI and artifact review. RV-03 parent remains IN PROGRESS. |
| RV-04 | Audio integration (CADAS Voice Studio / Gemini TTS) | NOT_STARTED — AFTER RV-03 FINAL ACCEPTANCE | Start after RV-03B exact-head CI and artifact review pass. Use deterministic/pre-generated audio and automated cue/frame offset checks. |
| RV-05 | Durable render worker (reuses job-orchestrator.ts; depends on AW-01 worker-auth contract) | NOT_STARTED | — |
| RV-06 | Pre-render validation gate (denylist/scope linter) | NOT_STARTED | — |
| RV-07 | Post-render QA gate (frame-sample text assertion) | NOT_STARTED | — |
| RV-08 | Learner HTML practice linkage | NOT_STARTED | — |


## RV-1a exact-head verification — 19 December 2026

- Pre-work main: `46e4cb121e51ba4c09a239544b37be67fd05141c`; implementation head: `5fddda883c7fc8b478b29e48bc3d9f83ebb83e02`.
- Read `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, and `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md` before implementation and re-read the relevant current documents before this status update.
- CI #1486 / run `50469266495` completed **SUCCESS** on the exact implementation SHA.
- Dependency security gate: PASS; npm audit reported **0 vulnerabilities**.
- Unit tests: **135 passed / 0 failed / 0 skipped**. New manifest/video tests are test IDs 69–74 and all six passed.
- Typecheck: PASS (`npm run typecheck`).
- Production build: PASS (`npm run build`). Existing non-fatal Zod/Rollup annotation and large-chunk warnings remain.
- Browser E2E: **10 passed / 2 skipped / 0 failed** (Chromium 160.0.8195.19).
- Scope was limited to versioned manifest/schema tests and this status record. No Remotion adapter, renderer, worker, audio provider, production storage, scheduler, publishing, or deployment was activated.
- RV-02 is **CI-VERIFIED**, not live-render-verified or accepted. RV-01 and RV-03–RV-08 remain `NOT_STARTED`. AW-01 remains unchanged and `IN_PROGRESS / NOT ACCEPTED FOR PRODUCTION`.


## RV-1b — adapter boundary and pure manifest mapping — 19 December 2026

- Pre-work `main`: `589252ee90cc2745742101d9a55b909bb2b56d7c`. Re-read `AGENTS.md`, roadmap, status matrix, release report, architecture, AI gateway, and Three.js acceptance contract.
- Roadmap mapping: RV-1 (RV-01 + RV-02), pure domain contracts only. Scope excludes Remotion package installation, actual encoding, audio provider calls, job-worker wiring, production storage, deployment, and publishing.
- Added `src/domain/manifest-to-render-scenes.ts`: deterministic, side-effect-free mapping from the canonical ProjectManifest's typed 2D video scene/timeline, storyboard narration, and learner-safe learning checkpoints to render props. Text/numbers remain literal strings; checkpoint prompt projection strips teacher-only answer/explanation fields.
- Added `shotId` to timeline entries and validation against the canonical storyboard shot IDs; this links narration without treating a Three.js `ProjectScene` as a 2D video scene.
- Added `src/domain/video-render-adapter.ts`: swappable adapter interface, a Remotion-facing adapter wrapper/port, and a service factory. Remotion-specific package/runtime integration is deliberately not claimed; no renderer dependency is installed yet.
- Added tests for byte-exact text/number mapping, narration/checkpoint linkage, manifest immutability, invalid-manifest rejection, adapter delegation, and fake adapter substitution. At this point in the implementation sequence, exact-head CI was pending; this interim state is superseded by the RV-1b verification record below.
- No worker, queue, audio provider, paid API, private Blob write, scheduler, deploy, or publish was activated. AW-01 files remain protected.


## RV-1b exact-head verification — 19 December 2026

- Implementation SHA: `fc9917b940649bb409fb4161b077a11b85d07696`.
- CI #1490 / run `50470450928`: **SUCCESS** on the exact implementation SHA.
- Dependency security gate: PASS; both full and production-only npm audits reported **0 vulnerabilities**.
- Unit tests: **141 passed / 0 failed / 0 skipped**. This includes manifest validation, storyboard cue linkage, deterministic render-props mapping, learner-safe checkpoint text, adapter delegation, and fake adapter substitution.
- Typecheck: PASS (`npm run typecheck`).
- Production build: PASS (`npm run build`).
- Browser E2E: **10 passed / 0 failed / 0 skipped**.
- A prior attempt exposed four test failures (Set membership guard and Node 22 strip-only parameter property). Both root causes were fixed before the successful exact-head run; no assertions were weakened.
- RV-02 is now **CI-VERIFIED**. RV-01 remains **IN_PROGRESS**: the adapter seam and swap test exist, but the Remotion package/runtime binding and actual MP4 render are not implemented.
- No render worker, queue integration, audio provider, production storage write, scheduler activation, deployment, or publishing. AW-01 implementation files remain untouched.


## RV-1c — Remotion runtime architecture decision — 19 December 2026

- Pre-work `main` SHA: `1867936f98af0a0e29a9251312b887fb72e0f8af`; branch ancestry: `main` is 20 commits ahead of RV-0 baseline `46e4cb121e51ba4c09a239544b37be67fd05141c` and 0 commits behind it.
- Owner reviewed RV-1a and explicitly approved continuation before this increment.
- Read current `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, and `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`.
- Decision: isolate Remotion in a Node.js CLI project at `video-render/`, executed by a dedicated durable worker. Vercel Functions remain API/orchestration only and must not perform sustained media rendering. The Vite/browser application must not import Remotion runtime packages. No parallel queue is introduced; eventual orchestration must reuse the existing job system only after AW-01 acceptance.
- Rationale: Remotion rendering uses Node/CLI execution and media encoding; the architecture explicitly assigns sustained rendering to a dedicated worker and disallows long-running rendering in Vercel Functions. A separate package boundary also keeps renderer dependencies out of the client bundle and preserves the existing `VideoRenderAdapter` seam.
- This is an architecture decision only. It does not claim that the CLI package, worker runtime, Remotion dependency installation, or MP4 rendering is implemented. RV-01 remains `IN_PROGRESS`; RV-02 remains `CI-VERIFIED` on the exact RV-1b SHA. No new source tests were added in this documentation increment.
- AW-01 guard check: all four protected file blobs are unchanged between RV-0 baseline and pre-work `main`: `job-blob-cas.ts` `30ff6e91f2099a5ba5a9d8af9f39a3abd5a05501`; `job-lease.ts` `92ce2f8ba7dba0b4ab98afd2885a79def9b87914`; `job-orchestrator.ts` `25a7d812734f4a7c637c22a9e534333d37c53857`; `authorization.ts` `ad41987db9fa8328464ea0ce52f772d07dc03bed`.
- Current pre-work exact-head CI: #1503 / run `50471935265` SUCCESS on `1867936f98af0a0e29a9251312b887fb72e0f8af`. This is baseline evidence only, not verification of this documentation commit.
- Non-goals retained: no branch creation, no Vercel deployment, no paid AI calls, no production storage writes, no AW-01 edits, no worker wiring.
- Next: implement and test the isolated Remotion CLI/renderer boundary and concrete adapter; keep the adapter swappable; only mark RV-01 CI-VERIFIED after exact-head typecheck, unit tests, build and relevant E2E evidence pass.


## RV-1d — Remotion runtime package and composition boundary — 19 December 2026

- Pre-work main SHA: `67ee2ea480b8f2e2d1aae84a0a949929c2c77543`. The four protected AW-01 file blobs were checked against RV-0 and remain identical.
- Added isolated `video-render/` Node project. Exact Remotion package pins: `remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer` all `4.0.550`; React/React DOM `19.2.0`. Official Remotion package metadata recommends aligned exact versions; see npm package metadata and Remotion upgrade documentation.
- Added `video-render/src/Root.tsx`, `src/index.tsx`, deterministic scene rendering for all current `EducationalVisualElement` kinds, and `src/renderer.mjs` using Remotion `bundle`, `selectComposition`, and `renderMedia` on Node.
- Added `src/timeline.js` with explicit frame quantization: cue starts round to nearest frame; durations round upward to avoid shortening; tests cover 30fps boundaries, rounding and final duration.
- Added `src/render-manifest.mjs` acceptance fixture for 3286, 7003 and 10000. It validates the canonical manifest and calls the existing `manifestToRenderScenes()`; no separate mapping rules are introduced. Actual MP4 render is reserved for RV-03 (Part 3).
- Updated `.github/workflows/ci.yml` with a dedicated video-render job: isolated dependency install/audit, unit tests, typecheck, build validation, and generated package-lock artifact for later source-control review. Root CI jobs remain intact.
- Added `video-render/README.md` documenting the Node-only boundary and AW-01 integration prohibition. No Vercel Function imports Remotion; no queue or worker wiring.
- Current state pending exact-head CI: RV-01 IMPLEMENTED / CI PENDING; RV-02 remains CI-VERIFIED on RV-1b exact SHA. No render result or MP4 artifact is claimed in this commit.
- AW-01 protected files: NOT TOUCHED. No branch, deployment, paid AI call, production storage write, scheduler or publishing action.


## RV-1d exact-head verification — 19 December 2026

- Implementation SHA: `6cbea3f35307a3eb88fd7381c69e27f49431affe`.
- CI #1507 / run `50477713220`: **SUCCESS** on the exact implementation SHA; all three jobs `validate`, `browser-e2e`, and `video-render` completed SUCCESS.
- Root API/domain unit tests: **141 passed / 0 failed / 0 skipped**; dependency audit: **0 vulnerabilities**; root typecheck and production build PASS.
- Browser E2E: **10 passed / 0 failed / 2 skipped**. Skipped tests remain explicitly skipped and are not counted as passes.
- Isolated Remotion renderer tests: **7 passed / 0 failed / 0 skipped**; renderer TypeScript check and build validation PASS; isolated npm audit: **0 vulnerabilities**.
- CI initially exposed two renderer type errors and the new semver advisory. Corrected Composition generic usage and JSDoc parameter typing; pinned semver override to patched 7.8.6. No assertions were weakened. The rerun is green.
- Generated subproject lockfile uploaded as Actions artifact `17305229026`, SHA-256 `572bc6138d6c4d7943c06fa3c5a1b2d3b22f30ba627eafa321b09f8848556d14`. It is currently an artifact, not committed to Git; commit a reviewed lockfile before treating dependency resolution as fully reproducible for release.
- RV-01 **CI-VERIFIED** (adapter/runtime boundary and fake substitution). RV-02 remains **CI-VERIFIED** on RV-1b. Neither status implies MP4/live rendering.
- AW-01 protected files were not touched. No production storage, scheduler, paid provider, deployment, or publishing activity.


## RV-03 — first real Remotion render and frame-snapshot gate — started 19 December 2026

- Pre-work main SHA: `f99fff02b984f44d990d7f11509d16922e97d57e`. RV-01 and RV-02 have exact-head CI evidence; Part 2 is closed.
- Added a canonical acceptance fixture for 3286, 7003 and 10000; it validates the Project Manifest and derives props through the production `manifestToRenderScenes()` function.
- Added an automated frame-snapshot runner for first/middle/last frames of each cue. It asserts byte/value-exact source element props against the props passed to Remotion and checks each generated PNG is non-empty. OCR is not used.
- CI now ensures the Remotion browser, renders a real H.264 MP4, renders nine PNG snapshots, inspects MP4 metadata with ffprobe, and uploads artifacts. This is a hosted runner execution; it is not represented as a render performed on the owner's desktop.
- RV-03 remains IN_PROGRESS until the exact-head workflow succeeds and the MP4/metadata/frame artifact is inspected. If rendering fails or exact prop checks fail, stop this workstream as required by the prompt.


## RV-03 initial hard-stop report (superseded by recovery below) — 19 December 2026

- Implementation SHA: `42f815c77e38a640dccdcf0a51d303c3a208023f`.
- CI #1509 / run `50477954140`: overall **FAILURE** because the `video-render` job failed at `Render acceptance MP4 from canonical manifest`. The `validate` and `browser-e2e` jobs completed SUCCESS.
- Root API/domain suite: **141 passed / 0 failed / 0 skipped**; root dependency audits: **0 vulnerabilities**; typecheck/build PASS. Browser E2E: **10 passed / 0 failed / 2 skipped**.
- Renderer unit tests: **7 passed / 0 failed / 0 skipped**; renderer dependency audit: **0 vulnerabilities**; renderer typecheck/build PASS; `npx remotion browser ensure` PASS.
- Render failure: Remotion Webpack bundling could not resolve `./Root.js` imported by `video-render/src/index.tsx`. The actual `Root.tsx` exists, but Webpack resolution did not substitute the extensionless TypeScript/TSX source for the explicit `.js` specifier. The failure occurred before frame rendering/encoding.
- Result: **no MP4 was produced; no PNG frame snapshots were produced; no ffprobe metadata, file size or duration are available.** This is not evidence that Remotion's rendered text is inaccurate; the composition bundle failed before rendering.
- Historical disposition at this checkpoint: stop the video workstream and wait for explicit owner authorization. This hard stop was later explicitly reopened by the owner and superseded by the successful exact-head RV-03 recovery recorded in the section immediately below.
- AW-01 protected files were not touched. No deployment, paid AI call, production storage write, worker activation or publishing occurred.


## RV-03 recovery and exact-head acceptance verification — 19 December 2026

- Recovery authorized by owner in chat after the CI #1509 hard stop. Scope was restricted to RV-03 recovery; no RV-04/RV-05/RV-06–RV-08 work was started.
- Fixed the Remotion composition entrypoint import in `video-render/src/index.tsx`: `./Root.js` → `./Root`, allowing Webpack to resolve the actual `Root.tsx`. Commit: `dffee89db6ef0e2553f2ccc7eced2b7369b77435`.
- The next run exposed an environment-only CI defect: `ffprobe` was not installed on the Ubuntu runner. The actual MP4 render and nine snapshots had already passed, but metadata verification stopped with `ffprobe: command not found`. Added an explicit FFmpeg installation step before metadata verification. Commit: `430260095675e9e3f395448589477263ac5be30d`.
- CI #1512 / run `50481159107` completed **SUCCESS** on exact SHA `430260095675e9e3f395448589477263ac5be30d`. All three jobs completed SUCCESS:
  - `validate`: dependency security gate PASS; API/domain tests **141 passed / 0 failed / 0 skipped**; TypeScript typecheck PASS; production build PASS.
  - `browser-e2e`: **10 passed / 2 skipped / 0 failed**. Skips remain skips, not passes.
  - `video-render`: dependency audit **0 vulnerabilities**; renderer tests **7 passed / 0 failed / 0 skipped**; renderer typecheck/build PASS; Remotion browser setup PASS; MP4 render PASS; frame snapshot render PASS; FFmpeg metadata check PASS; both artifact uploads PASS.
- MP4 acceptance artifact: `rv-03-remotion-acceptance`, artifact ID `17307038185`, ZIP SHA-256 `79ea7892f552ee16e98682ee548e865e1d0bae2f995d84e32c161704ee5bff6b`. Contains the MP4, ffprobe JSON, and nine PNG snapshots (first/middle/last for each cue).
- MP4 facts independently inspected from the downloaded artifact: H.264, 1920×1080, 30fps, 15.000 seconds, 112,332 bytes. MP4 SHA-256: `d64e76cef555835de7f391e475db51160ddbbf17bbdce18bbb24502fbd739ad5`.
- Fixture content: 3,286 → Ribuan/Ratusan/Puluhan/Satuan = 3/2/8/6; 7,003 → 7/0/0/3 (zero placeholders remain visible in their correct place positions); 10,000 → Puluh ribu/Ribuan/Ratusan/Puluhan/Satuan = 1/0/0/0/0. The nine snapshots are non-empty, props are checked against the canonical source values without OCR, and visual inspection found no placeholder frame.
- Dependency lockfile generated by the exact CI install and uploaded as artifact `video-render-package-lock`, artifact ID `17307610380`; SHA-256 of contained `package-lock.json`: `c0bf9ac19dd9d34a7df9274d4e2fef9e7168e33946cd26b760906e214d00aca1`. It remains a CI artifact and is not yet committed to source control; commit/review it before declaring dependency installation fully reproducible for release.
- RV-03 is **CI-VERIFIED** and its technical acceptance gate is complete. This is not production/live verification or final owner sign-off. Do not advance other RV workstreams automatically.
- No Vercel deployment, paid AI call, production storage write, queue/worker activation, publishing, or branch creation occurred.



## RV roadmap alignment and next-stage correction — 19 December 2026

**Planning baseline:** `main` before this documentation update was `f0dee5b6d747204ccc64bc72de7635bf8299297a`. The current roadmap was re-read together with `AGENTS.md`, this status matrix, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AW-01-DURABLE-WORKER-AUDIT.md`, `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`, and `integrations/cadas-voice-studio/README.md`.

### Alignment finding

The prior recommendation to assess AW-01 before doing any further RV work was too broad. It correctly protected RV-05 worker integration, but it could be read as blocking RV-04 audio. The canonical `docs/ROADMAP.md` §3–§4 explicitly orders the work as: RV-03 first visual render → RV-04 audio sync → RV-05/06/07 worker and validation gates (only after AW-01 reaches integration-tested state) → RV-08 HTML linkage.

Corrected interpretation:
- AW-01 is a hard dependency for **RV-05 worker integration**, not for the independent **RV-04 audio** stage.
- RV-04 is now the next RV implementation stage; it must reuse the canonical manifest narration cue timestamps and remain behind the existing server-side audio/provider boundary.
- RV-05 remains blocked until worker identity, lease/fencing, CAS-backed claim/recovery, downstream idempotency, and runtime/trigger selection have passed the documented AW-01 acceptance gates.
- RV-06 and RV-07 are paired with RV-05 dispatch/render lifecycle and must fail closed before dispatch and before an output is marked verified.
- RV-08 follows, linking video cue IDs to learner HTML checkpoint IDs from the same manifest revision.

### Updated workstream status

| Workstream | Current status | Next gate |
| --- | --- | --- |
| RV-01 adapter boundary | `CI-VERIFIED` | Preserve adapter/fake substitution boundary |
| RV-02 manifest schema and mapping | `CI-VERIFIED` | Preserve schema migration and learner-safe projection |
| RV-03A first-scene render acceptance | `CI-VERIFIED` | Closed on CI #1512 exact code SHA; place-value scene and real MP4 evidence only |
| RV-03B full reusable scene library | `CI-VERIFIED` | Five prop-driven patterns; 15 scenes, 45 non-empty frame snapshots, exact-prop/value assertions and visual artifact review passed on CI #1534 |
| RV-04 audio integration | `NEXT` | Implement deterministic audio/cue frame synchronization and automated duration/offset checks |
| RV-05 durable render worker | `BLOCKED — AW-01` | Integration-tested worker identity, lease/fencing, CAS, recovery, idempotency and approved runtime |
| RV-06 pre-render validation | `NOT_STARTED` | Manifest validation + chapter scope/denylist rejection before job dispatch |
| RV-07 post-render QA | `NOT_STARTED` | Exact source-prop/frame-boundary checks; reject mismatch automatically |
| RV-08 learner HTML linkage | `NOT_STARTED` | Shared cue/checkpoint IDs and learner-safe HTML from one manifest revision |

**RV-03 finalization decision:** RV-03A and RV-03B are CI-VERIFIED; parent RV-03 is technically COMPLETE. RV-04 is next. RV-05 remains blocked by AW-01.

### RV-04 execution boundary

1. Inspect the current manifest narration cue fields, `/api/ai/tts` request/response contract, private asset registry interfaces, and the CADAS Voice Studio integration README before editing.
2. Start with a deterministic fixture or pre-generated audio asset. Port only framework-independent WAV/SRT utilities required by the cue contract; do not embed the original Next.js app or copy secrets.
3. Do not make paid Gemini TTS calls or write to production storage. Keep provider calls behind the existing server-side adapter.
4. Add automated checks that map cue timestamps to exact Remotion frame boundaries, verify audio start/end offsets and duration, and inspect audio stream metadata. Preserve answer-key isolation.
5. If the existing manifest lacks required audio fields, stop and propose a versioned additive schema change before implementing a new contract.
6. Run the exact-head root and renderer test/typecheck/build/security/E2E gates; update status only with observed results.

### Parallel dependency track and controls

AW-01 may continue on its separately approved scope, but RV-05 must not begin until its integration acceptance and runtime/trigger decision are evidenced. Reuse the existing Blob-backed job/DAG state and do not create a second queue or job store. No Vercel deploy, paid provider usage, production storage mutation, publishing, or branch creation.

The generated `video-render/package-lock.json` remains a CI artifact rather than a committed file. Review and commit it, then switch the isolated renderer install to `npm ci` and verify exact-head CI before claiming reproducible dependency installation. This is a release-reproducibility follow-up, not a reason to reorder RV-04.

### Verification of this planning update

- The roadmap and status matrix are being updated together to remove the ambiguity around the AW-01 dependency.
- The implementation evidence for RV-03 remains CI #1512 / run `50481159107` on `430260095675e9e3f395448589477263ac5be30d`; it is not being upgraded to LIVE-VERIFIED or ACCEPTED.
- CI #1516 / run `50481475595` for the previous documentation head `f0dee5b6d747204ccc64bc72de7635bf8299297a` completed SUCCESS. The new documentation commit still requires its own exact-head workflow result.


## RV-03 finalization record — 19 December 2026

### Final status

- **RV-03A — first-scene render acceptance: CI-VERIFIED / CLOSED.** Exact code SHA `430260095675e9e3f395448589477263ac5be30d`; CI #1512 / run `50481159107`; all three jobs succeeded. MP4 and nine frame snapshots were produced, metadata checked, and the three place-value examples visually reviewed.
- **RV-03B — full reusable scene library: NOT_STARTED / INCOMPLETE.** Four patterns remain to be built; all five patterns (including place-value) must meet the reusable prop-driven component and ≥3 representative visual snapshot sets criterion.
- **RV-03 parent: PARTIALLY COMPLETE.** Do not label the full library complete until RV-03B passes.
- **RV-04: NEXT.** Audio/cue synchronization may proceed after RV-03A. RV-03B is tracked separately and does not block RV-04.
- **RV-05: BLOCKED — AW-01.** No worker wiring until worker identity, lease/fencing, CAS recovery, idempotency and runtime/trigger acceptance are proven.

### Artifact identity

- MP4: `nilai-tempat-acceptance.mp4`, 112,332 bytes, H.264, 1920×1080, 30 fps, 15.000 seconds.
- MP4 SHA-256: `d64e76cef555835de7f391e475db51160ddbbf17bbdce18bbb24502fbd739ad5`.
- Artifact ZIP SHA-256: `79ea7892f552ee16e98682ee548e865e1d0bae2f995d84e32c161704ee5bff6b`.
- Evidence: first/middle/last frame snapshots for 3,286, 7,003 and 10,000; exact prop equality assertions; ffprobe metadata; visual inspection.
- This is CI artifact acceptance, not production/live rendering, release authorization or human acceptance of the complete library.

### Remaining actions

1. Keep RV-03B visible as a separate unfinished deliverable and implement its remaining patterns with snapshot tests.
2. Continue RV-04 using deterministic/pre-generated audio, exact cue-to-frame quantization and automated duration/offset/stream checks.
3. Review and commit the renderer lockfile; switch CI install to `npm ci` and verify exact-head CI before claiming reproducible renderer dependencies.
4. Preserve AW-01 as the hard dependency for RV-05 only.

No code implementation, deployment, production storage mutation, paid provider call, worker activation or publishing was performed in this documentation finalization.


## RV-03B implementation checkpoint — 19 December 2026

### Corrected repository audit

The renderer already implemented four of the five planned visual patterns: place-value table, array/grouping, number line and bar chart. The missing pattern was make-ten/split-and-bridge. The prior status wording that implied all four remaining patterns needed new implementation was inaccurate; the larger gap was missing make-ten support and missing representative acceptance coverage across all five.

### Changes committed directly to main

- `src/domain/project-manifest.ts`: added the `make-ten` visual contract and fail-closed arithmetic validation.
- `src/domain/manifest-to-render-scenes.ts`: added immutable make-ten mapping.
- `video-render/src/Root.tsx`: added deterministic make-ten/split-and-bridge composition.
- `video-render/src/acceptance-manifest.mjs`: expanded fixture to 15 scenes, three representative prop sets per pattern.
- `video-render/src/render-snapshots.mjs`: expanded to 45 first/middle/last frame snapshots, exact source props/value checks and per-pattern count assertions.
- `video-render/test/acceptance-manifest.test.mjs`: added five-pattern fixture and make-ten arithmetic tests.
- `src/domain/manifest-to-render-scenes.test.mjs`: added mapping and invalid-arithmetic tests.
- `video-render/package.json`: renderer tests now load the canonical TypeScript manifest source through the same source loader used by render acceptance.
- `video-render/README.md`: documented the expanded acceptance matrix.

### Current evidence status

Source changes are committed, so RV-03B is **IMPLEMENTED — CI PENDING**, not CI-VERIFIED. The current exact-head workflow must complete all root and renderer jobs, including real MP4 encoding and 45 snapshots. Visual artifact inspection is still a mandatory final step. Do not advance RV-03B or parent RV-03 to CI-VERIFIED before both gates pass.

The renderer package lockfile remains uncommitted; the previously generated CI lockfile artifact was reviewed for package identity and exact pinned Remotion versions, but is not yet available as a source-controlled file. The renderer CI still uses `npm install`; reproducible `npm ci` is not claimed.


## RV-03 final acceptance — 19 December 2026

- **Status:** RV-03A, RV-03B and parent RV-03 are **CI-VERIFIED / TECHNICALLY COMPLETE**.
- **Exact main SHA:** `2d9ef885461d4c2f66d7d2c8ba4fea78add78749`.
- **CI:** #1534 / run `50488036422`; all three jobs succeeded: `validate`, `video-render`, `browser-e2e`. All individual steps succeeded, including security gate, API helper tests, typecheck/build, renderer tests/typecheck/build, MP4 render, 45 snapshots, ffprobe metadata and browser smoke tests.
- **Coverage:** five patterns, 15 canonical scenes (three examples each), 45 first/middle/last PNG snapshots. All PNGs are non-empty; all 15 middle-frame samples were visually inspected. Exact source-prop/value assertions passed.
- **MP4:** `nilai-tempat-acceptance.mp4`, H.264, 1920×1080, 30 fps, 75.000 seconds, 512,421 bytes; SHA-256 `ed315206d2382dc6d6ebf289efdad47830b82cbbb07bbd7eeb4168921b741587`.
- **Artifact:** `rv-03-remotion-acceptance`, ID `17309717275`, 2,567,818 bytes; ZIP SHA-256 `f1ae01a2ddc70da41f4bd480b30da8c8da720e1a9cef188c7a707956f22d51c7`.
- **Scope boundary:** this is technical CI/artifact acceptance, not production deployment, publishing, or owner pedagogical sign-off. No Vercel deploy, paid AI call, production storage write, worker activation, or branch creation occurred.
- **Next:** RV-04 audio/cue synchronization. AW-01 remains a hard prerequisite for RV-05 only. Renderer lockfile reproducibility remains a separate follow-up; CI still uses `npm install`, so do not claim `npm ci` reproducibility.


## RV-04 kickoff — 19 December 2026

- **Baseline main SHA:** `a1f6b9c9c1c7d848a2efe902da39310bf2668501`.
- **RV-03:** CLOSED / CI-VERIFIED (five visual patterns, 15 scenes, 45 snapshots; exact-head CI #1536 passed all three jobs).
- **RV-04:** IN_PROGRESS — audio/cue integration. Work begins with the existing manifest `audioAssetId/startMs/durationMs` contract, existing authenticated server-side TTS/voiceover boundary, `api/_lib/wav.ts`, `api/_lib/srt.ts`, and isolated Remotion renderer.
- **AW-01 dependency:** not required for RV-04; remains mandatory before RV-05 only.
- **Acceptance target:** deterministic pre-generated WAV fixture mapped to manifest cue IDs; exact cue-to-frame quantization; MP4 audio mux; ffprobe verification of audio stream, offsets, sample rate, channel count and duration; failure tests for missing/invalid/overlapping/out-of-range audio.
- **Safety boundary:** local synthetic fixture only. No Gemini paid call, production Blob/database write, Vercel deploy, worker activation, publishing, or branch creation.
- **Current evidence:** planning/source audit only at baseline SHA above. No RV-04 implementation or acceptance is claimed until the exact-head CI and media artifact pass.


### RV-04 implementation checkpoint — 19 December 2026

| Workstream | Status | Evidence / next gate |
| --- | --- | --- |
| RV-03 | `CLOSED / CI-VERIFIED` | Five patterns, 15 scenes, 45 snapshots; exact-head CI #1536 passed all three jobs. |
| RV-04A cue/audio contract | `IMPLEMENTED — CI PENDING` | Pure cue plan maps `audioAssetId`, absolute `startMs`, measured WAV duration and 30fps boundaries; fail-closed validation for missing/invalid/out-of-range/overlapping clips. |
| RV-04B local WAV + MP4 mux | `IMPLEMENTED — CI PENDING` | Synthetic PCM fixture per manifest cue; existing WAV composer reused; isolated renderer muxes AAC into H.264 via FFmpeg. No Gemini or production storage. |
| RV-04C media acceptance | `IMPLEMENTED — CI PENDING` | CI renders 75s audio MP4 and ffprobe checks stream metadata/duration/start; decoded PCM RMS checks first/middle/final cue offsets and silence gap. |
| RV-05 | `BLOCKED — AW-01` | No worker wiring until AW-01 identity/lease/fencing/CAS/recovery/idempotency/runtime gates pass. |

**Implementation SHA:** `8acc9dcec3f58f87bb222166baa707cc8ca99d25`. **Current evidence level:** source implemented; exact-head CI and artifact review pending. Existing server-side TTS/voiceover APIs and WAV/SRT utilities were audited; live Gemini TTS, production Blob asset reads/writes, and worker dispatch were not used. The live asset-registry-to-renderer resolver remains a follow-up boundary; the current acceptance proves pre-generated local WAV integration only.

**Changed paths:** `video-render/src/audio-timeline.mjs`, `audio-fixture.mjs`, `render-audio-acceptance.mjs`, `verify-audio-acceptance.mjs`, `renderer.mjs`, `video-render/test/audio-timeline.test.mjs`, `video-render/package.json`, `.github/workflows/ci.yml`, `video-render/README.md`.

**Next:** wait for exact-head workflow, fix any failures without weakening assertions, inspect uploaded RV-04 media artifact, then update this matrix with exact CI run/artifact IDs and checksums. Do not start RV-05.


RV-04 implementation refinement at `17065e87c7609c582210b7f95b56403b6f5cfa6e`: blank asset IDs are rejected (only absent optional IDs are skipped); clips shorter than one frame are rejected; durationInFrames is derived from the rounded start/end frame boundaries. Regression tests cover both conditions. Exact-head CI is pending; do not advance the evidence status until all jobs and media artifact checks pass.


RV-04 test-fixture correction: exact-head CI #1557 exposed that a 17ms clip at 30fps correctly quantizes to one frame, so it is not a sub-frame input. The regression fixture now uses 10ms, which quantizes to zero frames and must be rejected. This corrects the test expectation; production validation logic is unchanged. Updated test SHA: `0f1970b11a2bec07f828fcb1e63a9564e316e457`. The failing run is retained as evidence and must not be described as passing; rerun exact-head CI on the corrected fixture.


## RV-04 evidence update — 19 December 2026

| Gate | Status | Exact evidence |
| --- | --- | --- |
| Root tests / typecheck / build / security | `CI-VERIFIED` | Run #1560: 144 tests passed, 0 failed; typecheck/build passed; audit 0 vulnerabilities. |
| Renderer tests / typecheck / build / security | `CI-VERIFIED` | Run #1560: 14 tests passed, 0 failed; renderer typecheck/build passed; audit 0 vulnerabilities. |
| Cue-to-frame plan and WAV composition | `CI-VERIFIED` | Manifest cue ID/audioAssetId/startMs/durationMs mapping; missing/blank/invalid/overlap/out-of-range/sub-frame rejection; deterministic 30fps boundaries. |
| MP4 audio mux | `CI-VERIFIED` | H.264 + AAC mono 24kHz; both streams 75.000s; audio starts at 0; duration tolerance 33.375ms. |
| Encoded cue offsets | `CI-VERIFIED` | Decoded PCM RMS: first 2779.17, middle 2780.10, final 2780.47; silent gap 0. |
| Browser E2E | `PASS WITH 2 SKIPS` | 10 passed, 2 skipped; skip gates remain open. |
| Real spoken narration / CADAS import / private asset resolution | `NOT VERIFIED` | Current fixture uses synthetic tone WAVs only. |

**Exact-head CI:** #1560, run ID `50490412536`, SHA `e1f9f1df226827dbff257163cc2b462aacc7509a`, all three jobs SUCCESS. https://github.com/koenbroto25/edu3d-studio/actions/runs/50490412536.

**Artifact:** `rv-03-remotion-acceptance`, ID `17311195309`, ZIP SHA-256 `ea9e230a1de2afdbb86252a6bc1cf6f32f0ed29582c1528849c5c69714b84057`. RV-04 MP4 SHA-256 `6a590e149ffd58f4843d4799e3ec20e3d6d29d01b4726fc39cc4cc114d79663f`, 678,562 bytes. WAV SHA-256 `031ac546b9adad2e168b11ef0880c31c5aa1e44d231a578b4d3bdc5840bc1d9c`, 3,600,044 bytes. ffprobe report is `rv04-ffprobe.json` inside the artifact.

**RV-04 status:** `IN_PROGRESS — local pre-generated WAV integration CI-VERIFIED`; not full narration acceptance. Synthetic tones prove timing/mux only. Remaining: RV-04D real pre-generated narration import through a local/injected asset resolver; RV-04E authorized non-production spoken narration acceptance and human playback review. No paid Gemini call, production storage write, deployment, publishing, or worker activation. RV-05 remains `BLOCKED — AW-01`.


## RV-04 engineering finalization — 19 December 2026

| Gate | Final engineering status | Acceptance boundary |
| --- | --- | --- |
| Cue ID / audioAssetId mapping and validation | `CI-VERIFIED` | Missing, blank, invalid, overlapping, out-of-range and sub-frame audio inputs fail closed. |
| WAV timeline composition | `CI-VERIFIED` | Uses existing `api/_lib/wav.ts`; preserves cue start positions and full clip duration. |
| MP4 audio mux and media checks | `CI-VERIFIED` | H.264 + AAC, 75.000s synchronized streams; audio starts at 0; decoded cue windows and silent gap verified. |
| Root / renderer validation and security | `CI-VERIFIED` | Root tests 144/144; renderer tests 14/14; typecheck/build pass; dependency audits 0 vulnerabilities. |
| Browser E2E | `PASS WITH 2 SKIPS` | 10 passed, 2 skipped; existing skip gates remain open. |
| Real spoken narration / CADAS import / private asset resolver | `NOT ACCEPTED` | Requires owner-approved real WAV input and human playback review; synthetic tones are not narration evidence. |

**Final documentation CI:** #1562 / run `50490999136`, exact SHA `ab274631754ebbc36ccde9835841caa96bd85a91`, all three jobs SUCCESS. The roadmap update CI #1561 / run `50490993015` also completed SUCCESS. Exact run: https://github.com/koenbroto25/edu3d-studio/actions/runs/50490999136.

**Refreshed artifacts:** `rv-03-remotion-acceptance` ID `17311700395` (3,119,932 bytes); `video-render-package-lock` ID `17310759670`. The previous media SHA-256 values remain recorded in the RV-04 evidence update above; this documentation CI reran the same render/verification workflow and uploaded a refreshed artifact.

**Final disposition:** RV-04 local audio integration is `ENGINEERING-COMPLETE / CI-VERIFIED`, not `ACCEPTED` for real spoken narration. RV-04D/E are explicitly gated on an approved narration asset and playback acceptance. RV-05 remains `BLOCKED — AW-01`. No deployment, paid AI call, production storage write, worker activation, publishing, or branch creation.


---

## CADAS Voice Generator subsystem — 19 December 2026

| Capability | Status | Evidence / limitation |
|---|---|---|
| Internal subsystem architecture and scope | DECIDED | `docs/ROADMAP.md` CADAS workstream; no separate CADAS runtime, branch, deploy, queue or storage |
| Project/revision-bound SRT dry-run plan | IMPLEMENTED | `src/server/audio/cadas-generator.ts`; stable cue IDs, SHA-256 source/cue hashes, voice profile, cue grouping |
| Local dry-run command | IMPLEMENTED | `src/server/audio/cadas-dry-run.mjs`; writes plan JSON only; reports zero provider requests and zero production storage writes |
| Unit tests | ADDED — NOT YET VERIFIED | `src/server/audio/cadas-generator.test.mjs`; included in root `npm test` command; exact-head CI/local run pending |
| Original CADAS source/license audit | IN_PROGRESS | ZIP is present at repository root; internal archive contents/license still need inspection before source-parity claims |
| Actual local WAV artifact workspace | NOT IMPLEMENTED | No WAV generation/writer or workspace containment yet |
| CADAS provider parity | NOT IMPLEMENTED | Existing Edu3D Gemini TTS adapter contract remains unverified; do not treat it as provider-ready |
| Batch synthesis / cue regeneration | NOT IMPLEMENTED | No live generation path yet |
| Project UI and run history | NOT IMPLEMENTED | No UI integration yet |
| Real spoken audio / human playback | NOT STARTED | Requires isolated authorized provider run and owner playback review |
| Remotion real narration handoff | NOT VERIFIED | RV-04 synthetic audio test is not CADAS real speech acceptance |

**Current exact implementation commits:** `22d6e26092fbaaae5ad4e6085f400db22498739a` (planner), `7e1b9373b6dcbbdc5b2a1bad53cdb788f5f08548` (tests), `efe2cad229889e3d1ea7575036ed7292e432d341` (dry-run CLI), `087dc45b0309e6a05bacb10d1966d8adb0ce9c19` (test discovery).

**Next action:** inspect the actual CADAS ZIP source and license, then port its proven TTS request/response and WAV/SRT behavior into the local workspace without importing secrets or the original Next.js runtime. Run exact-head CI before advancing any status.


## CADAS native generator — implementation checkpoint (19 December 2026)

| Area | Status | Evidence |
|---|---|---|
| Owner-uploaded CADAS archive inspection | COMPLETE — license absent | `docs/CADAS-SOURCE-AUDIT.md`; 38 entries inspected, no explicit license found; no verbatim source copied |
| Native local SRT → Gemini TTS → WAV generator | IMPLEMENTED — CI PENDING | `src/server/audio/cadas-generate-local.mjs`; local-only output, no production persistence |
| SRT fixture | ADDED | `fixtures/cadas/gemini-smoke.srt` |
| Secret isolation / manual paid test | IMPLEMENTED — NOT DISPATCHED | `.github/workflows/cadas-gemini-smoke.yml`; explicit manual confirmation, secret only on synthesis step |
| Local generator guard tests | ADDED — CI PENDING | `src/server/audio/cadas-generate-local.test.mjs`; no-key fail-closed and path containment |
| Real spoken WAV / human playback | NOT VERIFIED | No workflow dispatch or Gemini request in this session |
| Remotion real narration handoff | NOT VERIFIED | Requires real generated WAV and RV-04E playback/offset acceptance |

**Important:** the secret name is configured in repository settings, but the value and provider access are not readable through this session. The available GitHub integration has no workflow-dispatch operation, so the manual one-shot workflow could not be started here. Do not describe the generated artifact as spoken narration until the workflow artifact exists and is reviewed.


## Live Gemini one-shot result — workflow 50498965582 (19 December 2026)

- Manual workflow run: **SUCCESS**, run ID `50498965582`, run number 1, event `workflow_dispatch`, commit `80492bc6aff56000ed4ff0c06dd0b77665408308`. Job `one-shot-tts`: SUCCESS. URL: https://github.com/koenbroto25/edu3d-studio/actions/runs/50498965582.
- Artifact: `cadas-gemini-smoke-50498965582`, artifact ID `17313524800`, 381,813 bytes, downloaded and inspected. Contains `group-001.wav`, `narration.wav`, `manifest.json`, and `qa-report.json`.
- Run metadata: Gemini Interactions, model `gemini-3.8-flash-lite-tts`, voice `Charon`, one Indonesian cue, one group, exactly **one provider request**. No retries were performed.
- Cue WAV: 229,040 bytes, 4.610 s, PCM signed 16-bit little-endian, mono, 24,000 Hz; SHA-256 `30790c6677b75ad7b9c200beaaca99292ba90e51759fc107b7278ba550ed3a2c`.
- Composed WAV: 288,044 bytes, 6.000 s, PCM signed 16-bit little-endian, mono, 24,000 Hz; SHA-256 `84e72189122d159baa1ba48b64d4b5401b4e3ab2c087e87c25eed376e8949d32`. The clip is aligned at 0 ms and the composed file retains the 6-second SRT timeline. Checksums match the manifest.
- Automated QA report: PASS for SRT parsing, RIFF/WAV, PCM format, cue order, no truncation, duration, local-only output and zero production storage writes. ffprobe independently confirms stream metadata. Audio peak measured at -1.3 dBFS and mean at -17.4 dBFS.
- Local mux smoke test: generated a six-second H.264 640x360 30fps + AAC mono 24 kHz MP4 using the exact `narration.wav`; ffprobe confirms both streams and duration 6.000 s. This is a local FFmpeg mux check, **not** a full Remotion manifest render acceptance.
- **Acceptance remains OPEN for human playback.** The QA manifest records `reviewedByHuman: false`. No claim is made about pronunciation, naturalness, or transcript fidelity until a person listens to the audio.
- No Vercel deployment, production Blob/Neon write, durable worker dispatch, or external publishing occurred.


## Current RV-04 → Remotion integration checkpoint — 20 December 2026

| Gate | Status | Evidence |
|---|---|---|
| Gemini TTS real WAV | OWNER-REVIEWED / LIVE-VERIFIED | Workflow 50498965582, artifact 17313524800; user confirmed WAV files valid and passed review. |
| WAV → audio-only MP4 | MUX SMOKE TEST ONLY | Previous local FFmpeg test had audio stream but no visual scene; explicitly not a video production defect or RV-03 acceptance. |
| Real narration + deterministic Remotion scene | IMPLEMENTED — CI PENDING | `video-render/src/render-real-cadas-acceptance.mjs`; binds existing narration WAV to one canonical place-value scene and uses existing Remotion adapter. |
| Real Remotion MP4 QA | IMPLEMENTED — MANUAL WORKFLOW PENDING | `video-render/src/verify-real-cadas-acceptance.mjs`; H.264 visual stream, AAC narration, six-second A/V alignment, decoded audio and frame extraction. |
| Manual workflow | READY — NOT DISPATCHED | `.github/workflows/cadas-real-voice-remotion.yml`; downloads artifact from run 50498965582; no Gemini secret and no paid provider request. |
| Full lesson / multi-cue Remotion render | NOT YET VERIFIED | Current slice is one six-second cue/scene; full cue/scene coverage remains next RV-04 increment. |
| RV-05 worker | BLOCKED BY AW-01 | No worker or second queue introduced. |

The owner confirmed the generated cue and composed WAVs are valid. The earlier audio-only MP4 is a mux smoke test only; it is not a defect in WAV generation. Current implementation creates a genuine Remotion scene and muxes the previously generated narration. CI and manual workflow artifacts are still required before this integration slice can be marked CI-VERIFIED / LIVE-VERIFIED. No second Gemini request is made.


## RV-04 real narration + Remotion video acceptance — 20 December 2026

| Gate | Status | Evidence |
|---|---|---|
| Gemini TTS WAV source | OWNER-REVIEWED / LIVE-VERIFIED | Workflow 50498965582, artifact 17313524800; owner confirmed WAV validity. |
| Real WAV imported into Remotion timeline | CI-VERIFIED | Run 50515586449, exact source SHA 87f6808ad9f6d3aad8fd849bc0274292026e635d; source/composed WAV SHA-256 identical, cue begins at 0 ms / frame 0. |
| Visual Remotion scene + CADAS narration MP4 | CI-VERIFIED / TECHNICAL LIVE-VERIFIED | Artifact 17320358621; H.264 1920×1080 30fps, 6 s + AAC mono 24kHz, 6 s. FFprobe PASS; extracted second-2 frame visually inspected with correct place-value title/columns/digits. |
| Audio/video duration and stream QA | PASS | Both streams start at zero; exact 6.000s; A/V tolerance 0.033375s; decoded RMS 4820.47; video frame extracted. |
| Full multi-scene/multi-cue lesson | IN PROGRESS | The successful run proves one scene/cue only. Full lesson coverage and human video sign-off remain open. |
| RV-05 durable worker | BLOCKED BY AW-01 | No changes to worker lifecycle; no second queue. |
| RV-06 / RV-07 validation and QA gates | NOT STARTED | Stay after worker prerequisites in roadmap order. |
| RV-08 learner HTML cue linkage | NOT STARTED | Follow RV-05/06/07 as specified by roadmap. |

**Evidence clarification:** The earlier audio-only MP4 was a codec/mux smoke test. Run 50515586449 is a distinct genuine Remotion render with a visible deterministic place-value scene and the owner's already reviewed spoken WAV. RV-04's single-scene integration slice is verified; the parent workstream remains open pending full multi-cue lesson acceptance.


## CI recovery — 20 December 2026

- Current recovery base: `dbc069edd8d17c852258f0b581ea716972dcb57b` on canonical `main`.
- Reproduced blocker from CI run #1606 / run `50530600604`: unit tests and dependency audit passed; TypeScript failed at `src/server/audio/cadas-generator.ts` because `node:crypto` declarations were unavailable. Browser build failed on the same typecheck error; the isolated `video-render` job passed all stages, including MP4 render and audio/video verification.
- Corrective change: added `@types/node@^22.10.2` to root devDependencies and synchronized root `package-lock.json`, including the pinned `undici-types@6.20.0` dependency. No application runtime code or production data was changed.
- Commits: package manifest `f13d185a3ef512676a52073863a948e5e5a17c43`; lockfile `dbc069edd8d17c852258f0b581ea716972dcb57b`.
- Exact-head CI run #1608 / run `50564738236` was created for the lockfile commit. At documentation time it was still pending; do not mark the fix CI-VERIFIED until all applicable jobs finish successfully.
- No branch was created, no PR was opened, no force-push/rebase/reset was performed, and no Vercel deployment, paid provider call, worker activation, or production storage/database write occurred.


---

## Authoritative reconciliation — 20 December 2026

This addendum supersedes stale status rows above where they conflict. Historical evidence is retained for traceability.

### Current main / CI evidence

- Last inspected main SHA before this reconciliation: `b1524a68fc4658532b3082b1c1ff49fd0a4c63d3`.
- CI #1609: [GitHub Actions run](https://github.com/koenbroto25/edu3d-studio/actions/runs/50564769185).
- `validate` and `browser-e2e` both **FAILED at Install dependencies**. Logs identify `npm ci` ERESOLVE because root `@types/node@22.10.2` is below Vite 7.3.8's peer requirement `^20.19.0 || >=22.12.0`.
- `video-render` was still in progress at the last inspection; no overall workflow pass may be claimed.
- Corrective action: update `@types/node` to a compatible version (minimum 22.12.0), regenerate lockfile normally, and rerun CI without `--force` or `--legacy-peer-deps`.

### Roadmap-aligned gate status

| Gate | Status | Required exit evidence |
|---|---|---|
| P0 BASELINE | **BLOCKED** | npm ci, unit/integration tests, typecheck, build, browser E2E, renderer and security gates pass on one exact SHA. |
| P0 CONTRACT | **NOT ACCEPTED** | Complete manifest producer/consumer/revision/authorization map; compatibility tests; no parallel manifest/queue. |
| P1 STORY | **OPEN** | Blueprint contract, pedagogical validation, teacher review evidence. |
| P1 VISUAL | **OPEN** | Reusable asset/character identity and provenance acceptance. |
| P1 MEDIA | **PARTIAL** | One-scene/one-cue integration exists; complete representative multi-scene/multi-cue lesson not accepted. |
| P1 LINKAGE | **OPEN** | Same manifest revision and shared cue/checkpoint IDs; tested pause, HTML handoff, feedback/remediation and resume. |
| P1 QA | **OPEN** | Pre-production, pre-render, post-render, learner QA and teacher sign-off gates. |
| P2 AW-01 | **BLOCKED / NOT ACCEPTED** | Worker identity, lease/fencing, CAS, dispatcher, heartbeat, expiry/recovery, cancellation and competing-worker/crash tests. |
| P2 RV-05 | **BLOCKED BY AW-01** | Remotion worker acceptance through existing orchestrator; revision-bound idempotency, retries, private artifact integrity. |

### Execution constraints

- Complete P0 BASELINE, then P0 CONTRACT before broad P1 implementation.
- P1 work must use the existing canonical ProjectManifest, existing Remotion renderer, and existing job orchestrator. Do not add a parallel manifest, queue, lease store, or voice runtime.
- P2 RV-05 cannot be marked started for production integration until AW-01 is accepted.
- Teacher approval remains mandatory. No paid provider calls, production writes, worker activation, publishing, or Vercel deployment without explicit approval.
- Main only; no branch creation, force-push, or history rewrite.



## Follow-up implementation — 20 December 2026

- Current code head before this documentation update: `b63a336d75f33f96343bff86c6a07e1c44eed733`.
- P0 dependency correction: `@types/node` is now `^22.13.4`; lockfile pins 22.13.4, satisfying Vite 7.3.8's peer range. CI #1613 was cancelled by a newer push; CI #1615 on the code head was pending at inspection. **Not CI-VERIFIED yet.**
- P0 project CAS correction: `api/projects.ts` now binds the project PATCH conditional write to the ETag from the exact GET body snapshot; no separate HEAD ETag is used in that update path. **Implemented, but handler-level race test and exact-head CI remain outstanding.**
- P0 CONTRACT source map is recorded in `docs/ARCHITECTURE.md`; contract is **NOT ACCEPTED** until student-safe HTML/video consumer tests and checkpoint execution contract are demonstrated.
- P2 AW-01 remains **NOT ACCEPTED**: worker-scoped authentication, persisted lease/fencing, dispatcher, heartbeat, expiry/recovery, cancellation fencing, crash/restart, competing-worker and artifact idempotency acceptance remain open. RV-05 remains blocked by AW-01.
- No runtime worker was activated, no production Blob/Neon mutation, no paid provider call, no Vercel deployment, and no branch was created.


## End-of-session audit — 20 December 2026 (CI #1617)

Audit target: canonical `main`, SHA `01e9767c12574f622053fd1cb69897ea300d6829`; GitHub Actions run `50565765347` / CI #1617.

### Exact-head verification observed

| Job / gate | Result at audit time | Evidence / boundary |
|---|---|---|
| `validate` | **SUCCESS** | Dependency security gate, API helper tests, TypeScript typecheck, and application build all completed successfully. |
| `browser-e2e` | **SUCCESS** | Chromium install, application build, and browser smoke tests completed successfully. |
| `video-render` | **IN PROGRESS** | Renderer unit tests, typecheck, build validation, canonical-manifest MP4 render, frame snapshots, FFmpeg install, and RV-03 metadata verification completed successfully. RV-04 audio acceptance MP4 render was still running; A/V verification and evidence upload were pending. Overall CI is not yet green. |

### Gate reconciliation

| Gate | Status | Remaining acceptance evidence |
|---|---|---|
| P0 BASELINE | **PARTIAL / CI IN PROGRESS** | Wait for all `video-render` steps and overall run conclusion on this exact SHA. |
| P0 CONTRACT | **PARTIAL / NOT ACCEPTED** | Canonical manifest consumer map exists; learner projection and video-projection tests cover answer-key stripping. Project PATCH uses body+ETag from one GET snapshot, but there is no project-handler deterministic race test; revision-history orphan behavior also needs a failure-path test. HTML checkpoint execution and cross-consumer revision binding remain unproven. |
| P1 STORY | **OPEN** | Source dossier and learning blueprint normalization exist; source/academic verification and teacher review evidence are not complete. |
| P1 VISUAL | **OPEN** | Typed deterministic scene elements exist; reusable visual identity, asset provenance, and representative teacher-approved scene acceptance remain open. |
| P1 MEDIA | **PARTIAL** | Canonical-manifest Remotion rendering and one-scene/cue narration acceptance exist; complete representative multi-scene/multi-cue lesson acceptance remains open. |
| P1 LINKAGE | **OPEN** | Video props carry cue/checkpoint IDs and learner-safe text, but player pause, HTML handoff, answer feedback, remediation, and resume are not implemented/accepted as one learner flow. |
| P1 QA | **OPEN** | Technical checks exist; end-to-end pedagogical QA, learner acceptance, and teacher sign-off remain required. |
| P2 AW-01 | **NOT ACCEPTED** | Existing job API still uses general admin/service authorization and workflow v1; pure lease transitions are not persisted or integrated. Worker-scoped identity, persisted lease/fencing, dispatcher, heartbeat, expiry/recovery, cancellation fencing, crash/restart and competing-worker acceptance remain outstanding. |
| P2 RV-05 | **BLOCKED BY AW-01** | Remotion-to-orchestrator durable worker integration, revision-bound idempotency, bounded retries, private artifact integrity, and cancellation acceptance remain outstanding. |

### Execution decision and safety boundary

- Do not mark P0–P2 finalized from partial CI or source-level coverage. The current run's two primary jobs passed, but the renderer job was still active at audit time.
- Next implementation order remains: (1) complete exact-head CI; (2) add project-handler CAS/revision-history failure tests and close learner HTML/video checkpoint contract; (3) implement P1 learner checkpoint lifecycle and representative multi-scene lesson; (4) implement AW-01 worker auth + persisted fencing lifecycle; (5) implement RV-05 only after AW-01 acceptance.
- Main only. No branch creation, PR, force push, history rewrite, Vercel deployment, production storage/database mutation, paid provider call, worker activation, or publishing was performed.
- This is the authoritative current status for the end of this session; historical rows above are retained as evidence and superseded where they conflict.


### CI #1617 final completion correction — 20 December 2026

A final poll after the initial audit confirmed run `50565765347` on SHA `01e9767c12574f622053fd1cb69897ea300d6829` completed with overall conclusion **SUCCESS** at 2026-12-20T01:41:55Z. This supersedes the earlier observation that `video-render` was still in progress.

The three jobs completed successfully: `validate`, `browser-e2e`, and `video-render`. The video job completed RV-04 audio acceptance render, A/V stream verification, and evidence upload. This closes P0 BASELINE CI verification for SHA `01e9767c`; it does **not** close P0 CONTRACT's project-handler failure-path tests/checkpoint execution, nor P1 learner-flow/teacher-acceptance work, nor P2 AW-01/RV-05 worker integration.

The documentation-only follow-up commit now at main is `835e393a306e06a464acd9e5d7d6d73279c4ee67`; its own exact-head CI run must be checked independently. Do not transfer the #1617 pass to a later SHA.


---

## P0 FINALIZATION — authoritative closeout, 20 December 2026

This section supersedes earlier P0 pending/blocked statements in the historical entries above. Historical entries remain for audit traceability and must not be read as current status.

### Exact main baseline and CI evidence

- Canonical branch: `main`; code baseline: `f2b035b8beba2f1448066ebf0afc567fb811ac45`.
- GitHub Actions CI #1630 / run `50568460650`: **SUCCESS** on that exact SHA: https://github.com/koenbroto25/edu3d-studio/actions/runs/50568460650.
- `validate`: **SUCCESS** — dependency security gate, API helper tests, TypeScript typecheck and production build passed. API/helper test suite: **161 passed, 0 failed, 0 skipped**.
- `browser-e2e`: **SUCCESS** — Playwright Chromium: **10 passed, 2 skipped, 0 failed**. The two skips remain explicitly outside the accepted browser evidence; they are not counted as passes.
- `video-render`: **SUCCESS** — renderer unit tests, renderer typecheck/build validation, canonical-manifest MP4 render, first/middle/last frame snapshots, RV-03 MP4 metadata verification, RV-04 audio acceptance MP4 render, audio/video stream verification, and evidence upload all passed.
- Dependency security gate: **PASS** in both applicable validate and video-render paths.
- Build note: Vite reports a 951.31 kB minified main JS chunk (261.71 kB gzip), above its 500 kB advisory threshold. Build succeeds; bundle splitting/performance remains a follow-up and the warning must not be suppressed by raising the threshold.
- Existing Zod PURE-annotation and Node.js 20 action deprecation warnings are non-blocking warnings, not test failures.

### P0 disposition

| Gate | Current status | Accepted scope |
|---|---|---|
| P0 BASELINE | **CI-VERIFIED / PASS** | Exact-head validate, dependency security, 161 unit/API tests, typecheck, build, browser E2E (10 pass / 2 skip), and complete renderer acceptance workflow. |
| P0 CONTRACT | **ACCEPTED — contract/interface baseline** | Canonical ProjectManifest persistence/revision contract, snapshot-bound project CAS, revision-history integrity behavior, shared project/revision/checkpoint identity across HTML/video projections, and learner-safe data projection are implemented and covered by tests. |
| P0 DOCUMENTATION | **SYNCHRONIZED** | This matrix, ROADMAP and ARCHITECTURE carry this same disposition and explicit scope boundary. |

### Contract evidence and implementation boundaries

- Project PATCH uses the body and ETag from the same Blob snapshot for conditional update; the conditional write is not paired with a separately fetched HEAD ETag.
- The previous committed manifest snapshot is persisted before the current pointer CAS. If history persistence fails, the current write is not attempted. A failed CAS may leave the prior snapshot as a valid history entry.
- Revision history treats the current manifest as authoritative, excludes future/orphan revisions, prefers the current snapshot for the same revision, deduplicates identical older snapshots, and fails closed on conflicting older snapshots.
- Project creation persists the current manifest without manufacturing a prior revision; history reads include the current authoritative snapshot.
- HTML and video projection carry the same canonical `projectId` and `manifestRevision`.
- Learner HTML and video use the student-safe learning projection. Teacher answer keys and explanations are not included in learner-facing output.
- Activity/question checkpoint identifiers are preserved in learner HTML/video contract metadata and validated as non-empty and unique.
- Deterministic tests cover project CAS concurrency, history-write failure, revision-history reconciliation, multi-cue identity propagation, learner-safe output, checkpoint identity/uniqueness, and HTML checkpoint anchors.

**Explicit non-claim:** P0 accepts the data/identity/interface contract only. It does not claim a completed learner runtime lifecycle. Actual player pause, HTML handoff, answer submission/feedback, remediation, and resume remain P1 LINKAGE acceptance work. HTML checkpoint anchors are identifiers, not a claim that the interactive handoff state machine is implemented.

### Remaining work — not part of P0 closeout

- P1 STORY, VISUAL, MEDIA, LINKAGE and QA remain open or partial as described in the roadmap. Full multi-scene/multi-cue pedagogical acceptance and teacher sign-off remain required.
- P2 AW-01 durable worker lifecycle remains not accepted: worker-scoped identity, persisted lease/fencing, dispatcher, heartbeat, expiry/recovery, cancellation fencing, crash/restart and competing-worker acceptance remain outstanding.
- P2 RV-05 remains blocked by AW-01.
- P3/P4 live-provider, physical-device, OAuth/publishing, production storage/auth and release gates remain separate acceptance work.
- The two skipped E2E tests and the large main-bundle advisory remain visible follow-ups; neither is silently reclassified as passed.

### Execution controls

- Work remains on `main` only. No branch creation, PR creation, force-push or history rewrite.
- No Vercel deployment, production database/storage mutation, paid provider call, worker activation, or external publishing was performed or authorized by this closeout.
- CI verification is not live-provider verification, production acceptance, or release approval.


---

## Exact-head reconciliation — 20 December 2026 (CI #1631)

This addendum is the latest repository-state note and supersedes any older statement that describes the current main head or current CI as pending. Historical rows and earlier CI evidence remain unchanged for traceability.

- Audited canonical branch: `main`.
- Exact audited HEAD: `79fb4186421fda3b8ecdd7a7ed8a003cf1bbf6b8`.
- GitHub Actions CI #1631 / run `50569135920`: **SUCCESS on that exact SHA**. All three jobs completed successfully: `validate`, `browser-e2e`, and `video-render`.
- `validate`: dependency security gate, API helper tests, TypeScript typecheck and application build — SUCCESS.
- `browser-e2e`: Chromium installation, application build and browser smoke tests — SUCCESS. This run-level result does not erase the separately documented two skipped E2E cases in the earlier P0 acceptance evidence.
- `video-render`: renderer unit tests, typecheck/build, canonical-manifest MP4 render, frame snapshots, RV-03 metadata, RV-04 audio acceptance render, A/V stream verification and evidence upload — SUCCESS.

### Current disposition

| Gate | Current status | Evidence boundary |
|---|---|---|
| P0 BASELINE | **CI-VERIFIED / PASS** | P0 acceptance baseline is recorded at `f2b035b8beba2f1448066ebf0afc567fb811ac45` / CI #1630; current repository head `79fb418...` independently passes CI #1631. |
| P0 CONTRACT | **ACCEPTED — data/identity/interface contract only** | Acceptance scope and deterministic test coverage are recorded in the P0 FINALIZATION section above. Learner runtime pause/handoff/answer/feedback/remediation/resume is explicitly excluded. |
| P1 STORY | **OPEN** | Pedagogical correctness, complete story-quality contract and teacher approval remain outstanding. |
| P1 VISUAL | **OPEN** | Reusable visual identity, provenance and teacher-approved scene acceptance remain outstanding. |
| P1 MEDIA | **PARTIAL** | One-scene/one-cue real narration + Remotion slice is verified; representative full multi-scene/multi-cue lesson and human sign-off remain open. |
| P1 LINKAGE | **OPEN** | Runtime pause → HTML handoff → learner response → feedback/remediation → resume is not accepted end-to-end. |
| P1 QA | **OPEN** | Automated technical checks do not replace pedagogical review and teacher sign-off. |
| P2 AW-01 | **NOT ACCEPTED** | Worker identity, persistent lease/fencing, dispatcher, heartbeat, recovery, cancellation and crash/competing-worker acceptance remain outstanding. |
| P2 RV-05 | **BLOCKED BY AW-01** | No Remotion durable-worker integration before AW-01 acceptance. |

**Important SHA rule:** CI #1631 proves only SHA `79fb418...`. This documentation update creates a new commit; its CI must be checked independently. Do not transfer #1631's SUCCESS to the documentation commit.

**Safety boundary:** no branch/PR creation, Vercel deployment, worker activation, paid provider request, production Blob/Neon mutation, external publishing or history rewrite was performed or authorized by this documentation reconciliation.


---

## Exact-head documentation CI confirmation — 20 December 2026 (CI #1635)

- Canonical `main` SHA: `37d8c77bbe916e763609cdb9c73e19803fd47839`.
- GitHub Actions CI #1635 / run `50576732921`: **SUCCESS** on this exact SHA.
- `validate`, `browser-e2e`, and `video-render`: all completed successfully.
- Validation included dependency security gate, API helper tests, TypeScript typecheck, and application build.
- Browser E2E included Chromium installation, application build, and browser smoke tests.
- Video render included renderer tests/typecheck/build, canonical-manifest MP4 render, frame snapshots, RV-03 metadata, RV-04 audio render, A/V stream verification, and evidence upload.
- This verifies the documentation commit only at the CI level; it does not promote P1/P2 workstreams to accepted or prove live provider/storage/worker operation.

### Current gate status after this run

| Gate | Status | Next acceptance evidence |
|---|---|---|
| P0 BASELINE | **CI-VERIFIED / PASS** | Latest exact-head CI #1635 passed; retain two previously documented E2E skips as open follow-ups. |
| P0 CONTRACT | **ACCEPTED — data/identity/interface only** | No further P0 scope expansion without new audit evidence. |
| P1 STORY | **OPEN** | Versioned learning/story quality contract, source traceability, representative fixture, academic and teacher review. |
| P1 VISUAL | **OPEN** | Reusable identity, asset provenance, scene conventions, representative visual snapshots and teacher approval. |
| P1 MEDIA | **PARTIAL** | Full representative multi-scene/multi-cue lesson, narration/caption sync, media integrity and human sign-off. |
| P1 LINKAGE | **OPEN** | Tested pause → HTML handoff → answer/feedback/remediation → persisted progress → resume lifecycle. |
| P1 QA | **OPEN** | Integrated curriculum, learner, accessibility/mobile, media, and teacher acceptance. |
| P2 AW-01 | **NOT ACCEPTED** | Worker identity/auth, persisted lease/fencing, dispatcher/heartbeat/recovery, cancellation, idempotency, crash/restart and competing-worker acceptance. |
| P2 RV-05 | **BLOCKED BY AW-01** | Existing Remotion adapter integration only after AW-01 acceptance. |
| P3 PILOT | **NOT STARTED / NOT ACCEPTED** | One end-to-end teacher-approved lesson and learner trial on one manifest revision. |



---

## Exact-head documentation CI confirmation — 20 December 2026

- Canonical branch: `main`.
- Exact documentation commit: `37d8c77bbe916e763609cdb9c73e19803fd47839`.
- GitHub Actions CI #1635 / run `50576732921`: **SUCCESS** on this exact SHA.
- Jobs: `validate`, `browser-e2e`, and `video-render` — all completed successfully.
- `validate`: dependency security gate, API helper tests, TypeScript typecheck, and application build — SUCCESS.
- `browser-e2e`: Chromium installation, application build, and browser smoke tests — SUCCESS.
- `video-render`: renderer unit tests, typecheck/build, canonical-manifest MP4 render, first/middle/last frame snapshots, RV-03 metadata verification, RV-04 audio acceptance render, A/V stream verification, and evidence upload — SUCCESS.
- This is exact-head CI evidence. It does not establish live provider/storage acceptance, production worker operation, physical-device GPU acceptance, deployment, or release readiness.
- Historical CI #1631 on `79fb418...` remains valid only for that earlier SHA; CI #1635 independently verifies this documentation commit.

## Forward execution plan — authoritative after CI #1635

1. **P1 STORY — learning blueprint acceptance.** Audit the existing generator/normalization path and define a versioned, testable lesson-quality contract: objective-to-story progression, concept teaching, student decisions, practice, resolution, source traceability, age suitability, and teacher review. Build one representative curriculum-grounded fixture; do not add a parallel lesson manifest.
2. **P1 VISUAL — reusable visual system.** Extend existing manifest/scene/asset contracts with character and visual identity, asset provenance, scene conventions, safe areas, and representative snapshot tests. Keep Canva, Three.js, and Remotion in their established roles.
3. **P1 MEDIA — complete lesson render.** Expand the verified one-scene/one-cue slice into one representative multi-scene/multi-cue lesson using the canonical manifest and existing Remotion renderer. Verify exact text/numbers, narration/caption timing, transitions, MP4 streams/metadata, frame evidence, checksums, and human teacher/video review.
4. **P1 LINKAGE — learner runtime lifecycle.** Implement and test the complete shared-ID/revision flow: video pause, HTML handoff, learner answer, validation/feedback, hint/remediation, persisted progress, and resume at the correct scene/cue. Checkpoint IDs/anchors alone do not satisfy this gate.
5. **P1 QA — integrated acceptance.** Run content/curriculum, learner-safe export, accessibility/mobile, media integrity, and end-to-end learner-flow gates; record teacher sign-off. Keep all skips and warnings visible.
6. **P2 AW-01 — durable worker acceptance.** In a separate dependency-controlled workstream, close worker-only authentication, persisted lease/fencing, atomic CAS mutation, bounded dispatcher/heartbeat, expiry/recovery, cancellation, idempotency, crash/restart, and competing-worker tests. No runtime activation until all tests pass and the owner approves the runtime.
7. **P2 RV-05 — render worker integration.** Only after AW-01 is accepted, connect Remotion to the existing orchestrator; do not add another queue, lease store, or renderer.
8. **P3 PILOT — release candidate.** Produce one teacher-approved lesson from one immutable manifest revision through story, assets, MP4, learner HTML, and learner trial. Release only after all required gates pass on one immutable SHA with artifacts and human acceptance.

**Immediate next task:** P1 STORY source/contract audit, followed by a concrete acceptance fixture and tests. Do not begin broad implementation before mapping the current generator, manifest, HTML export, renderer, and teacher/student data boundaries.

## Execution controls

- `main` only; no branches or PRs.
- No Vercel deployment, production Neon/Blob mutation, paid provider calls, worker activation, YouTube/external publishing, or history rewriting without explicit owner authorization.
- Keep the evidence ladder strict: IMPLEMENTED is not TESTED; CI-VERIFIED is not LIVE-VERIFIED; neither alone is ACCEPTED or RELEASED.


---

## P1 STORY execution update — 20 December 2026

| Story slice | Status | Current evidence / remaining gate |
|---|---|---|
| STORY-01 contract + fixture | `IMPLEMENTED` | `docs/qa/P1-STORY-ACCEPTANCE.md`; deterministic fixture test added |
| STORY-02 source/curriculum integrity | `IN_PROGRESS` | Structured source refs and canonical text-source persistence added; exact-head tests and broader curriculum evidence remain |
| STORY-03 pedagogical/story validation | `IMPLEMENTED` | `src/domain/learning-story-quality.ts`; exact-head CI pending |
| STORY-04 generator integration | `IMPLEMENTED` | Existing authenticated endpoint normalizes and validates; no live provider call |
| STORY-05 manifest/authoring integration | `IMPLEMENTED` | Source text and learning experience retained in local draft; manifest checks source IDs and learning snapshot consistency |
| STORY-06 regression/acceptance | `IN_PROGRESS` | Initial fixture tests added; unknown-source/mismatch tests and exact-head CI still required |
| P1 STORY overall | **`IN_PROGRESS / NOT ACCEPTED`** | Human academic/teacher review is mandatory; no release approval inferred |

Latest documentation commit at this update: `aa16336de0e87ae5c9c6acf6b4c0df24e9e2788a`. Earlier CI #1660 does not cover this commit or later implementation changes. Re-run and inspect CI against the final exact main SHA before promoting any status to CI-VERIFIED.

See `docs/qa/P1-STORY-EXECUTION-LOG.md` for the implementation log and explicit scope boundaries. P1 VISUAL, MEDIA, LINKAGE, QA, P2 AW-01, and P2 RV-05 statuses are unchanged.


---

## P1 STORY exact-head CI verification — 20 December 2026

Implementation SHA `d2c892ebbb77d21332d2f63bceae833ebb294f06` passed Edu3D CI #1665 / run `50581187311`: validate 169 passed / 0 failed / 0 skipped; browser E2E 10 passed / 2 skipped; renderer 14 passed / 0 failed / 0 skipped. RV-03 and RV-04 render/metadata/audio-video checks passed.

P1 STORY is **CI-VERIFIED / HUMAN ACADEMIC-TEACHER ACCEPTANCE OPEN**. Two skipped browser tests and existing build/runner warnings remain follow-ups. See `docs/qa/P1-STORY-EXECUTION-LOG.md`.


---

## Current authoritative status reconciliation — 20 December 2026 (CI #1668)

This section supersedes older status snapshots in this file where they conflict. Historical evidence remains intact.

### Exact-head baseline

- Pre-update main SHA: `2c20a4ba3ef66dd38991e8cae9b7ba82630e9a4c`.
- Edu3D CI #1668 / run `50607678120`: **SUCCESS on that exact SHA**.
- Jobs: `validate`, `browser-e2e`, and `video-render` — all completed successfully.
- CI run: https://github.com/koenbroto25/edu3d-studio/actions/runs/50607678120.
- P1 STORY implementation SHA `d2c892ebbb77d21332d2f63bceae833ebb294f06` passed CI #1665 / run `50581187311`: validate 169/169, browser E2E 10 passed / 2 skipped, renderer 14/14. The two skips remain open follow-ups.

### Current workstream ledger

| Workstream | Current status | Required next evidence |
|---|---|---|
| P0 BASELINE | **CI-VERIFIED** | Preserve exact-head CI evidence; resolve or explicitly disposition skipped browser tests and non-blocking warnings. |
| P0 CONTRACT | **ACCEPTED — DATA/IDENTITY ONLY** | No claim of learner runtime lifecycle; pause/handoff/answer/feedback/remediation/resume remains P1 LINKAGE. |
| P1 STORY | **CI-VERIFIED / HUMAN ACCEPTANCE OPEN** | Teacher/academic review of source dossier, curriculum/factual correctness, objective coverage, story, practice/assessment, age suitability, and learner-safe projection. |
| P1 VISUAL | **OPEN** | Visual/asset contract, reusable identity, provenance, scene conventions, snapshots, and human review. |
| P1 MEDIA | **PARTIAL** | Representative multi-scene/multi-cue lesson, synchronized narration/captions, media integrity, checksums, and human acceptance. |
| P1 LINKAGE | **OPEN** | E2E pause → HTML handoff → answer → feedback/hints/remediation → persisted progress → resume. |
| P1 QA | **OPEN** | Integrated content, curriculum, learner-safety, accessibility/mobile, media, and teacher acceptance. |
| P2 AW-01 | **NOT ACCEPTED** | Worker auth, lease/fencing, CAS, dispatcher/heartbeat, recovery, cancellation, idempotency, crash/restart, and competing-worker acceptance. |
| P2 RV-05 | **BLOCKED BY AW-01** | Existing orchestrator/Remotion integration only after AW-01 acceptance. |
| P3 PILOT | **NOT STARTED** | One teacher-approved end-to-end lesson and learner trial on one immutable manifest revision. |

### Immediate next package

**Next: HTML student preview and persistence verification for G04-M01.** Load the built-in seed, verify its lesson pages render, check learner-safe answer-key projection, save/reopen the canonical manifest with all seven source links, and connect the O1/O2/O3 placeholders to the existing video cue/checkpoint contract. If corrections change code, add regression tests and rerun CI on the exact final SHA.

### Execution controls

- `main` only; no branch or PR creation.
- No Vercel deployment, worker activation, production Neon/Blob mutation, paid provider call, or external publishing without explicit owner authorization.
- Keep CI-VERIFIED separate from LIVE-VERIFIED, ACCEPTED, and RELEASED.


---

## Authoritative P1 STORY and CI reconciliation — 20 December 2026

This addendum supersedes older status rows and snapshots above where they conflict. Historical records remain for audit traceability.

### Current baseline and CI evidence

- Latest pre-addendum `main` SHA: `8735e598ce87b56877baa3893529b4f8a310901a` (roadmap/review-gate documentation update).
- CI #1668 / run `50607678120` passed on exact code/documentation baseline `2c20a4ba3ef66dd38991e8cae9b7ba82630e9a4c`: `validate`, `browser-e2e`, and `video-render` all succeeded.
- Roadmap documentation commit `a604e774b48a9c3d9799cca525bd2c5fb6f83e4c` was verified by CI #1669 / run `50608780148`; all three jobs succeeded.
- Status-matrix documentation commit `04f0467b74a46862a59606fb388c9120c47b4b5e` was verified by CI #1670 / run `50608788301`; all three jobs succeeded.
- STORY fixture correction commit `80c0d3cd311b54d5c6fadebf81e2285c7b2c6143` triggered CI #1671 / run `50614320957`. At the time of this update, the run was `IN_PROGRESS`; do not promote this correction to CI-VERIFIED until all jobs and logs are checked.
- Documentation-only commits do not inherit CI status from a prior SHA. The exact code SHA above remains the code under test; verify the final workflow conclusion before any status promotion.

### P1 STORY and G04 source integration

A deterministic fixture correction aligned the generic STORY test with its requirement for at least two ordered lessons. The first concrete curriculum package is now the CADAS G04-M01 source seed in `src/data/g04-m01-learning.ts`; the UI loader lives in `src/components/HtmlStudioPanel.tsx`. It covers three ordered lessons and canonical O1/O2/O3 sessions and links seven original CADAS source documents. The load action does not call Gemini.

The seed is editable and saved through the canonical Project Manifest. The content scope is limited to whole numbers through 10.000, place value, composition/decomposition, comparison/order and contextual estimation. M02–M04 competencies are not pulled into M01. This is content preparation, not a rendered media package.

### Current authoritative workstream status

| Workstream | Status | Next required evidence |
|---|---|---|
| P0 BASELINE | `CI-VERIFIED` on exact CI #1668 SHA | Keep exact-SHA discipline; inspect any new code run before promotion. |
| P0 CONTRACT | `ACCEPTED — DATA/IDENTITY ONLY` | Runtime pause/handoff/answer/feedback/remediation/resume remains outside this acceptance. |
| P1 STORY | `CI-VERIFIED / HUMAN ACCEPTANCE OPEN` for prior implementation; fixture correction awaits CI #1671 | Complete teacher/academic review against a real source-backed lesson and exact manifest revision. Synthetic fixture is not an academic review target. |
| P1 VISUAL | `OPEN` | Define and test reusable visual identity, asset provenance, scene conventions, safe areas, and snapshots after STORY review gate is resolved. |
| P1 MEDIA | `PARTIAL` | Representative multi-scene/multi-cue full lesson and human media review. Existing renderer CI is not full lesson acceptance. |
| P1 LINKAGE | `OPEN` | E2E pause → HTML handoff → answer → feedback/hints/remediation → persisted progress → resume. |
| P1 QA | `OPEN` | Integrated content, learner-safety, accessibility/mobile, media and teacher acceptance. |
| P2 AW-01 | `NOT ACCEPTED` | Worker identity/auth, leases/fencing, CAS, dispatcher/heartbeat, recovery, cancellation, idempotency and crash/competing-worker acceptance. |
| P2 RV-05 | `BLOCKED BY AW-01` | Integrate Remotion with the existing orchestrator only after AW-01 acceptance. |
| P3 PILOT | `NOT STARTED` | One source-backed, teacher-approved end-to-end lesson and learner trial on one immutable manifest revision. |

### Immediate next action

1. Inspect the latest CI run on the combined G04 integration SHA; fix any failures.
2. Verify the loaded G04-M01 student HTML preview and answer-key stripping.
3. Verify save/reopen round-trip and all seven source references.
4. Add stable video cue/checkpoint IDs to the existing manifest contract; do not claim video playback without actual media.

### Execution controls

- `main` only; no branches or PRs.
- No Vercel deployment, worker activation, production Neon/Blob mutation, paid provider calls, or external publishing without explicit owner authorization.
- CI success does not equal LIVE-VERIFIED, ACCEPTED, or RELEASED.


---

## CADAS G04-M01 built-in content integration — 20 December 2026

### Implementation

- Added `src/data/g04-m01-learning.ts`: source-backed G04-M01 learning seed with three lessons, Fase B objectives, sourceDossier references, Kota Numeria theme/Nara guide, three video plans, three canonical online delivery IDs (M01-C1-O1/O2/O3), hints, feedback and teacher-side assessment data.
- Added a built-in **Muat materi CADAS G04-M01 — Bilangan cacah sampai 10.000** action to `src/components/HtmlStudioPanel.tsx`. This loads the local seed into the existing learning experience state, creates lesson pages, sets the three storyboard outlines and makes the package editable without a Gemini call.
- Saving uses the existing Project Manifest and preserves all seven CADAS source links via `ProjectManifest.sources`; it does not create a parallel lesson manifest.
- Added contract coverage for G04-M01 source IDs, scope, three lessons, three delivery sessions and manifest source resolution in `src/domain/learning-story-quality.test.mjs`.

### Scope preserved from CADAS

- G04-M01 is Mathematics Regular Grade 4 / Fase B: whole numbers through 10.000, reading/writing, zero placeholders, place value, composition/decomposition, comparison/order, contextual estimation.
- Do not add addition/subtraction, multiplication/division, factors or multiples to M01; those map to later G04 chapters.
- Exactly 10.000 is represented with five place-value positions; it is not described as a four-digit number.
- Nearest-hundred rounding is contextual CADAS estimation, not a formal core-mastery gate.
- The built-in seed is content and storyboard preparation. It does not claim Charon audio, final MP4, caption synchronization, or completed media QA.

### Verification and status

- Code commits: `48f7ba9ccc6f8cc70c9e97d44223d315ba9b29f5` (G04 data seed), `539488fbe06f6e327071af76de1f589a95b9476c` (G04 contract test restoration), `448abd563f50753d4a12b19fd103a30d333f934e` (HTML Studio loader and manifest source preservation).
- CI #1684 / run `50615462815` was queued/pending at the time of this update; inspect all jobs on the exact final code SHA before promoting to CI-VERIFIED.
- P1 STORY status: **IMPLEMENTED; exact-head CI PENDING; media and end-to-end student-flow acceptance remain open**.

### Next action

1. Inspect CI #1684 and correct any failures without weakening tests.
2. Extend the existing HTML renderer to make the imported three-lesson seed an effective student learning experience, with the learner-safe projection and answer-key isolation intact.
3. Connect O1/O2/O3 video placeholders to stable cue/checkpoint IDs in the existing manifest; do not claim actual video playback until real media assets exist.
4. Continue with P1 VISUAL/MEDIA/LINKAGE after the seed is proven through the actual student HTML preview and saved-project round trip.


## Current G04 integration verification — 20 December 2026

CI #1684 on the earlier loader SHA was cancelled when a subsequent commit triggered a newer run. CI #1688 / run `50615553908` is the latest verification run for the current documentation+integration head; it was pending at inspection. The code status remains IMPLEMENTED / CI-PENDING until all jobs finish.

The temporary manual STORY review packet and references to it have been removed. The app workflow is intended to allow a teacher to load, edit, preview and save G04-M01 directly; do not make a new review form a prerequisite to using the content seed.


## G04-M01 learner HTML integration — 20 December 2026

### New implementation

- `src/services/html-renderer.ts` now renders the learning experience's three session records as student-facing session cards: O1/O2/O3, video outline, guided activity, independent practice, transfer task, staged hints (collapsible), feedback (collapsible), and evidence notes.
- The renderer reads the same `ProjectManifest.learningExperience` used by the editor. It escapes all text and retains the existing `projectLearningForStudent()` projection for questions/assessment, so teacher `correctAnswer` and `explanation` fields are not serialized into student HTML.
- `src/services/html-renderer.test.mjs` adds a G04-M01 regression test for canonical session IDs, lesson/session content, hints/feedback, and answer-key non-disclosure.
- `src/components/HtmlStudioPanel.tsx` loads the local G04 seed without Gemini and relies on the existing manifest/preview builder to create lesson pages once; it does not duplicate lesson pages.

### Exact-head verification

- Latest code SHA: `1b8753509d80dacae34e1b5ea7003518593368bd`.
- CI #1694 / run `50615766929` had been queued/pending at inspection; no job result was available yet. The exact-head result is **NOT VERIFIED** until all three jobs complete.
- CI #1692 on previous SHA `02f1dbfb06a8dec1fedbbb28104e179a7e97656f` was cancelled when a subsequent push arrived; it is not evidence of pass/fail for the final SHA.

### Current status and next step

G04-M01 is **IMPLEMENTED IN SOURCE; EXACT-HEAD CI PENDING**. The student HTML can show learning session content and staged help, but O1/O2/O3 still display video outlines rather than playable video because no final media artifacts have been produced/attached. Next work after CI: bind stable scene/cue/checkpoint IDs into the current manifest/video-production contract and verify save/reopen using the existing project API. Keep the user workflow direct: load, edit, preview, save, export.

Do not create a second queue, player runtime, content manifest, or manual approval form for this task.


## Full CADAS G04 (M01–M09) built-in course integration — 20 December 2026

The prior M01-only addendum is expanded: the first-class built-in course catalog now covers all nine CADAS Grade 4 Mathematics chapters, using the existing LearningExperience and Project Manifest contracts. Code is in `src/data/g04-course.ts`; the HTML Studio selector in `src/components/HtmlStudioPanel.tsx` loads a selected G04 chapter directly, creates lesson pages through the existing page builder, prepares O1/O2/O3 storyboards, and saves the chapter's three CADAS source links in the canonical manifest. No Gemini request is required to load a chapter.

### Catalog and canonical scope

| Code | Academic title | Student theme | Online | Manual | Key boundary |
|---|---|---|---:|---:|---|
| G04-M01 | Bilangan cacah sampai 10.000 | Operasi Arsip Rahasia: Kota Numeria | 3 | 1 | 10.000 uses five place-value positions; estimation rounding is contextual. |
| G04-M02 | Penjumlahan dan pengurangan sampai 1.000 | Misi Gudang Numeria | 6 | 2 | Compensation is a candidate strategy, not a certified shortcut. |
| G04-M03 | Perkalian dan pembagian sampai 100 | Pabrik Paket Numeria | 6 | 2 | Keep the limit at 100; distinguish partitive/quotitive division and interpret remainder. |
| G04-M04 | Faktor, kelipatan, pola, nilai belum diketahui | Festival Pola dan Mesin Kelipatan | 3 | 1 | No formal prime factorization, KPK/FPB, powers, algebra or negative numbers. |
| G04-M05 | Pecahan awal, desimal, persen | Studio Rasa Numeria | 6 | 2 | Same whole; same denominator; concrete equivalent fractions and selected decimal/percent links; no unlike-denominator algorithm. |
| G04-M06 | Pengukuran baku dan estimasi | Ekspedisi Kota Presisi | 3 | 1 | cm/m, g/kg; concrete area/volume only; no formal area/perimeter formulas. |
| G04-M07 | Geometri datar dan ruang awal | Studio Desain Numeria | 3 | 1 | Solids are Phase A visual retrieval only; excludes formal 3D properties and held Q07. |
| G04-M08 | Data dan representasi | Detektif Data Numeria | 3 | 1 | Tables, pictographs, one-unit bar chart; no average/median/mode or unsupported inference. |
| G04-M09 | Pemecahan masalah terpadu | Misi Besar Numeria | 3 | 1 | Integrates at least two previously taught domains; adds no new competency. |
| **Total** |  |  | **36** | **12** | **48 allocated sessions** |

Each chapter has three structured lesson units, source links to raw-materials/references/thematic-concept dossiers, objective-linked examples/activities/assessments, a student theme/guide, and the canonical O1/O2/O3 session plan. Chapters that CADAS labels as draft from mapping remain editable working material, rather than being mislabeled as official or final textbook content. The application does not make loading or editing depend on a manual sign-off form.

### Verification scope

- Course catalog tests assert all nine chapter IDs, three lessons per chapter, chapter boundaries, source links, and the 36 online + 12 manual session allocation.
- Learner HTML renderer renders the shared delivery plan and staged hints/feedback from the same Project Manifest. Teacher answers remain outside the learner projection.
- Session outlines are not playable MP4s. Actual audio/video files, subtitle sync, and final media artifacts remain separate media-production work.
- The code implementation has a new CI run pending after the complete M01–M09 catalog and tests were added. Do not promote to CI-VERIFIED until validate, browser-e2e, and video-render jobs on the latest exact SHA complete successfully.

### Next step

Inspect the exact-head CI, correct any failure, then test the UI flow for each selected chapter: load → lesson preview → save/reopen manifest → export learner HTML. After that, refine chapter-level question interaction and O1/O2/O3 media/checkpoint linking using the existing renderer and manifest, not a parallel player/content system.


## Full CADAS G04 chapter-player contract reconciliation — 20 December 2026

The source master plan and \`g04-shared/G04-HTML-VIDEO-PLAYER.md\` define the target as 9 chapter-level HTML players with 36 separately addressable student online sessions (O1/O2/O3) and 12 manual teacher clinics excluded from student HTML.

### Current Edu3D implementation status

| Capability | Current status | Boundary |
|---|---|---|
| G04 M01–M09 content catalog and chapter selector | IMPLEMENTED | Existing LearningExperience shape; editable via HTML Studio; source links mapped to Project Manifest. |
| 9 chapter scopes/themes/guides and lesson units | IMPLEMENTED | Includes three lesson units per chapter; chapter guardrails preserved. M02–M09 dossiers remain editable working material, not asserted as final official content. |
| Canonical allocation 36 online + 12 manual | IMPLEMENTED | Delivery plans contain O1/O2/O3 cycle IDs and manual-clinic IDs. Tests assert all expected allocations. |
| Generic HTML session rendering | IMPLEMENTED | Shows video outline, guided/independent/transfer, hints, feedback and evidence from manifest. Not a separate chapter player container. |
| Exclude teacher clinics and answer data from student HTML | TEST ADDED | Latest CI pending; do not mark test-verified until exact-head run passes. |
| Nine chapter-level player outputs | NOT IMPLEMENTED | Need one \`outputs/student-html/index.html\` equivalent per chapter/container or agreed Edu3D package path. |
| Canonical guided HTML, independent item and transfer IDs | PARTIAL / NOT IMPLEMENTED | Need exact source IDs from the student delivery map, not just O1/O2/O3 session IDs. |
| Real MP4 playback, exact video asset paths, caption/transcript | NOT IMPLEMENTED | Only video outlines exist; no playable media implied. |
| Learner response capture, progressive reveal, per-session progress save/resume/reset | NOT IMPLEMENTED | Current session cards are static content/detail blocks. |
| Full source-sync backtest, nine-player accessibility and browser matrix | NOT IMPLEMENTED | New chapter catalog tests are structural only. |

### Exact-head CI

- Latest code/test SHA before this documentation addendum: \`f527c8320864cb44a8d5a9d9a185c4465ac08f44\`.
- CI #1712 / run \`50616739561\` had been queued/pending with no job records at the time of inspection. Do not call the G04 integration CI-verified.
- The new status/roadmap documentation commits trigger another workflow; verify the final exact head before status promotion.

### Next implementation sequence

1. Confirm current \`main\` SHA and exact-head CI for the catalog and learner-render tests. Correct any failures without weakening assertions.
2. Import canonical IDs and student-safe prompts/hints/feedback from the single CADAS delivery map; synchronize with each chapter's raw-materials/theme source. Avoid retyping paraphrased prompts when canonical session data is available.
3. Generate nine chapter-level HTML player outputs; only online O1/O2/O3 sessions render in student output.
4. Add exact MP4 slots/assets, progress handling, learner response capture, hints/feedback and resume/reset behavior to the existing renderer/player architecture. Do not create a second player runtime if the current system can be extended.
5. Backtest 9 outputs/36 sessions, source synchronization, teacher-data isolation, browser/mobile/accessibility and exact output provenance.

**Overall G04 status: CONTENT CATALOG IMPLEMENTED / CHAPTER-PLAYER CONTRACT PARTIAL / NOT RELEASE-READY.**


## Finalization marathon baseline — parallel workstreams — 20 December 2026

This section is the operational status companion to the latest \`docs/ROADMAP.md\` "FINALIZATION MARATHON PLAN". It supersedes older immediate-next-task sequencing where they conflict.

### Exact-head CI blocker

- CI #1715 / run \`50616830204\`, SHA \`9769bbd93920e415562ec58808ed2494f9359acf\`: **FAILURE**.
- \`validate\`: failed in API helper tests; \`browser-e2e\`: failed at application build; \`video-render\`: passed.
- Root causes from job logs:
  1. G04 source/lesson types in \`src/data/g04-course.ts\`: hint arrays inferred as \`string[]\` instead of fixed three-stage tuples; activity type widened to \`string\`.
  2. \`src/components/HtmlStudioPanel.tsx\`: stale \`G04_M01_SOURCE_RECORDS\` reference after the component import switched to the full G04 catalog.
  3. \`src/domain/learning-story-quality.test.mjs\`: Node loader cannot resolve extensionless import \`../data/g04-m01-learning\`.
  4. Browser build shares the TypeScript blockers above; do not triage it as an unrelated E2E-only issue.
- Required correction: use chapter-owned source records for the selected chapter, preserve strict tuple/union types, and resolve the test import using the repository-supported loader convention. Do not suppress or weaken checks.
- Current status: **W0 CI STABILIZATION — BLOCKED / FAILING** until exact-head CI passes.

### Parallel workstream status

| Lane | Status | Required closure evidence |
|---|---|---|
| W0 CI stabilization | BLOCKED / FAILING | Fix CI #1715 root causes; validate + browser-e2e + video-render green on exact SHA. |
| W1 G04 source/session integrity | PARTIAL | Reconcile all 9 chapters to canonical CADAS sources and student delivery map; prove all 36 online IDs and source links. |
| W2 shared UX/product journeys | OPEN | Role-based authoring, project context, save/reopen, responsive and error/loading/empty states verified. |
| W3 G04 chapter player | PARTIAL | 9 chapter HTML containers, 36 addressable online sessions and complete learner runtime behavior. |
| W4 visual/Three.js/asset system | PARTIAL FOUNDATIONS | Reusable visual contract, asset provenance, scene snapshots and representative human-reviewed sequence. |
| W5 complete media | PARTIAL | Reproducible multi-scene/multi-cue lesson with audio/video/caption and human review evidence. |
| W6 integrated QA/security/accessibility | IN PROGRESS | Acceptance matrix, source/manifest/privacy/browser/device/security regression; resolve skips. |
| W7 AW-01 worker lifecycle | NOT ACCEPTED | Lease/fencing/CAS/recovery/cancellation/idempotency and security tests; worker stays inactive. |
| W8 RV-05 render-worker integration | BLOCKED BY W7 | Controlled non-production integration after AW-01 acceptance. |
| W9 pilot/release | NOT STARTED | Teacher-accepted immutable lesson, controlled learner trial, explicit owner authorization. |

### Parallel execution control

- W1, W2, W4, W5, W6 and W7 can progress concurrently after W0 is green, provided they have non-overlapping file ownership and frozen interfaces.
- W3 can build the player shell while W1 reconciles source data, but must not invent canonical session IDs.
- W8 implementation cannot begin until W7 is accepted.
- Shared contracts, manifest, renderer/orchestrator, workflow and lockfiles have one active writer. Integrate commits serially on \`main\`; no simultaneous edits to the same file.
- No Vercel deployment, worker activation, production Neon/Blob mutation, paid provider call or external publication is authorized.

**Overall application status: IN PROGRESS / NOT RELEASE-READY.** The next gate is W0 CI repair, followed by the parallel workstream plan in the roadmap.


## 20 December 2026 — W0 exact-head verification / W1–W7 increment

W0 is **CI-VERIFIED** on `ee0b53fd48816c19892b4e07e0b98a33bdc7969c`, CI #1724 / run `50619141332`: validate, browser-e2e and video-render PASS.

| Lane | Implemented increment | Remaining acceptance gap |
|---|---|---|
| W1 | Canonical G04 crosswalk; 36 online IDs, 12 manual IDs and video/guided/independent/transfer identifiers. | Academic/source owner and teacher approval; exact MP4 availability. |
| W2 | Active project context and accessible busy/save/error states. | Full Admin/teacher journeys, switching, save/reopen and responsive review. |
| W3 | Three response fields, progressive hints, explicit completion, browser-local persistence/resume/reset. | Learner identity sync, teacher analytics, MP4 playback and 9/9 packaged outputs. |
| W4 | Mesh/line/points/sprite resource cleanup and nested texture disposal. | Visual grammar, multi-device review and human acceptance. |
| W5 | Render request/result contract validation. | Full multi-scene/cue render, captions, audio QA and immutable artifact review. |
| W6 | Crosswalk, learner export, media and lifecycle regressions. | Full accessibility, mobile/device, security/performance matrix and skipped-test disposition. |
| W7 | Pure lease model verifies holder identity on heartbeat/completion. | Worker-scoped auth, durable CAS lease, recovery, crash/restart, idempotency and runtime owner decision; worker stays inactive. |

**Overall:** W0 verified; W1–W7 increment awaits exact-head CI. No lane is fully accepted or release-ready.


---

# W1 / W2 / W3 / W5 / W7 — marathon status checkpoint
**20 December 2026**

This checkpoint supersedes earlier lane summaries where they conflict. Code was integrated directly on `main`; no branch or PR was created.

| Lane | Current implementation status | Automated evidence | Remaining gate |
|---|---|---|---|
| W1 — source/session integrity | **IMPLEMENTED / SOURCE REVIEW OPEN** | Canonical 36 online + 12 manual IDs; confidence test now matches catalog (M01/M02 crosswalk-verified, M03–M09 draft-from-mapping). | Academic/source owner and teacher approval; source evidence and prompt review. |
| W2 — project context/UX | **IMPLEMENTED / HUMAN UX ACCEPTANCE OPEN** | Source context and records restore from manifest; local draft includes source records and chapter code; new project clears context; ambiguous source matches fail closed; preview uses the same manifest builder as save/export. | Full Admin/teacher role journeys, real save/reopen round-trip, responsive/mobile and accessibility review. |
| W3 — G04 learner players | **IMPLEMENTED / PLAYER ACCEPTANCE OPEN** | Nine chapter-scoped player files in ZIP; 36 online sessions; clinics excluded; student-safe projection; local response/progress save-resume-reset. | Real MP4/cue linkage, learner account sync, teacher analytics, full device/accessibility and academic acceptance. |
| W5 — media adapter/render | **PARTIAL / MEDIA ACCEPTANCE OPEN** | Project/revision/idempotency binding, cue uniqueness and MP4 artifact validation. CI #1772 rendered/uploaded acceptance MP4 and RV-04 audio evidence. | Connect adapter to orchestrator after W7; captions/subtitle sync, private artifact lifecycle and human media review. |
| W7 — worker lifecycle | **PARTIAL / NOT OPERATIONALLY ACCEPTED** | Worker identity/fencing model, heartbeat, checkpoint, cancellation, expiry/reclaim; injected CAS/auth runtime boundary and concurrency/recovery tests. | Concrete durable CAS store, real worker/operator auth, route/dispatcher, crash/restart and idempotency security acceptance. Worker remains inactive. |

## Exact-head CI ledger

- CI #1763 / run `50639398172`, SHA `b29a2f3bec57fe98a0c98ad84a6bbeea10d98a05`: validate PASS, browser-e2e PASS, video-render PASS.
- CI #1772 / run `50639752489`, SHA `a4337b1ebc0ae86e092cfeeb4444131de3793ceb`: validate PASS, browser-e2e PASS, video-render PASS. RV-04 audio acceptance: PASS; 75-second audio/video duration with 0.033375-second tolerance; acceptance artifact uploaded.
- Latest code checkpoint SHA: `b23306c1e3573383ae67e0f4d149e38cecee46d1`. CI #1773 / run `50639996019` was still running when this checkpoint was prepared. Status must remain **CI-PENDING** until all three jobs finish on this exact SHA.
- Do not infer exact-head CI status from an earlier SHA. CI is not a substitute for human, academic, media, security, live or release acceptance.

## Finalization order

1. **Exact-head CI:** complete #1773 and correct any failure without weakening checks.
2. **Parallel source and UX acceptance:** W1 chapter/source/ID review and W2 Admin/teacher new/load/edit/preview/save/reopen/export journeys; test generic source IDs, ambiguous source records, loading/error/empty/busy and mobile states.
3. **Player acceptance:** 9/9 chapter outputs, 36/36 online sessions, 12 clinics excluded, answer-key isolation, local progress, keyboard/screen-reader/mobile/offline checks.
4. **Media vertical slice:** immutable manifest revision → scenes/cues/audio → MP4/checksum/private artifact → caption timing/frame review → human acceptance.
5. **Worker lifecycle:** concrete atomic durable CAS + server-verified worker/operator identity → claim race/fencing/heartbeat/checkpoint/cancel/recovery/retry/idempotency/crash tests. Keep worker disabled until explicit authorization.
6. **Controlled pilot:** teacher acceptance, privacy-minimized learner trial, defect closure, exact-head CI and explicit release decision.

## Concurrency rules and hard stops

- W1, W2, W3, W5 and W7 can progress concurrently only with non-overlapping file ownership and frozen interfaces. One active writer for shared manifest/renderer/orchestrator/component/workflow files.
- W3 consumes W1 canonical IDs; W5 production integration waits for W7 acceptance.
- No branch/PR, Vercel deployment, worker activation, production Neon/Blob mutation, paid provider calls or external publishing without explicit authorization.
- Overall product remains **IN PROGRESS / NOT RELEASE-READY**. Implementation is not the same as human acceptance or release authorization.


### Post-checkpoint exact-head result — 20 December 2026

CI #1773 / run `50639996019` passed validate, browser-e2e and video-render on exact code SHA `b23306c1e3573383ae67e0f4d149e38cecee46d1`. This code SHA is **CI-VERIFIED**. The documentation update that follows this checkpoint has its own CI run and must not inherit this code-SHA result by assumption. Human/source/UX/media/worker acceptance remains open.


---

# Finalization Marathon 2 — synchronized status and acceptance gates
**20 December 2026**

This checkpoint supersedes the previous execution estimates where they conflict.

## New code and documentation increments

| Lane | Increment | Current status | Remaining acceptance |
|---|---|---|---|
| W1 | 36 online / 12 manual canonical map and explicit confidence labels retained. | **SOURCE REVIEW OPEN** | Teacher/source-owner review of all nine chapters; M03–M09 remain draft. |
| W2 | Project open/new context restoration; edited text source now survives reopen; regression test added. | **IMPLEMENTED / HUMAN UX OPEN** | Admin/teacher E2E, generic/multi-source/ambiguous contexts, mobile and accessibility. |
| W3 | ZIP exports nine chapter-scoped learner players for 36 online sessions; teacher clinics/answer keys excluded. | **IMPLEMENTED / PLAYER ACCEPTANCE OPEN** | Human learner safety/accessibility and device/offline checks; no account sync/analytics yet. |
| W5 | Project/revision-bound adapter, idempotency key, cue identity validation and MP4 artifact validation. | **PARTIAL / PRODUCTION INTEGRATION BLOCKED** | Real orchestrator integration after W7 durable lifecycle; private artifact, caption/audio sync and human media review. |
| W7 | Pure lease model and injected runtime boundary; storage read validates task identity and version token. | **MODEL IMPLEMENTED / DURABLE INTEGRATION OPEN** | Extend existing canonical job Blob record/CAS, server-verified auth, real concurrent writes, crash/restart and idempotency. Worker stays inactive. |

### Code evidence for this checkpoint

- W2 source restoration: `00614045ce66e468821b7f0929597014cf1b8caa`; regression test: `fef18bc9f2e8563270bab8c290ed3d2ff50ff2a9`.
- W7 record validation: `d3c050887326f0979e7d4b0bf15bcbf369ec7198`; regression test: `aec63100d2edde2f41da8fd33b28e07b34dd642e`.
- AW-01 implementation boundary and next gate: `81eeb3a3781725ff4a860c9b390cb840b0212f11`.
- CI #1773 / run `50639996019` passed all three jobs on SHA `b23306c1e3573383ae67e0f4d149e38cecee46d1`; that is an earlier code checkpoint, not evidence for the new W2/W7 commits.
- CI #1780 and #1782 were cancelled as later pushes superseded them. CI #1778 had validate/browser-e2e pass while video-render was still running at last inspection.
- The final integrated docs/code head must pass its own exact-head CI. Current newer code is **NOT YET CI-VERIFIED** until then.

## Active finalization order

1. **Exact-head CI:** validate, browser-e2e and video-render must all pass on the same current SHA; inspect logs and artifacts for any failure.
2. **W1 + W2 parallel acceptance:** source review of nine chapters and full Admin/teacher create/edit/preview/save/reopen/export flow. Keep M03–M09 as drafts until approved.
3. **W3 player acceptance:** 9/9 ZIP paths, 36/36 online sessions, 12 manual clinics excluded, answer-key isolation, local progress, mobile, keyboard, screen-reader and offline tests.
4. **W5 media vertical slice:** immutable manifest revision, scene/cue inventory, MP4 checksum/metadata, audio/video duration, captions and frame evidence; production orchestration waits for W7.
5. **W7 durable lifecycle:** extend the existing job record and ETag CAS (no second queue); server-derived worker identity, fencing, expiry, heartbeat, checkpoint, cancellation, recovery, retry, idempotency and private-store crash/race tests. Keep worker disabled.
6. **Controlled pilot:** one teacher-approved lesson through authoring → export → learner player → media → quality checks; privacy-minimized test accounts; all blockers closed; explicit release decision.

## Parallelization rules

- W1 source review, W2 journey review, W3 package checks, W5 isolated rendering and W7 model/security design can progress concurrently.
- W3 consumes W1 canonical IDs. W5 production integration waits for W7 durable acceptance.
- Shared component/manifest/renderer/orchestrator/workflow files have one active writer; integrate sequentially on main.
- No branch/PR, Vercel deployment, worker/scheduler activation, production Blob/Neon mutation, paid provider call or external publishing without explicit authorization.

## Release gate

**NOT RELEASE-READY.** Human source approval, human UX/player/media acceptance, W7 durable integration and exact-head CI are still open. A green CI alone does not authorize production deployment, worker activation or publishing.


---

# Finalization Marathon 3 — evidence and blockers
**20 December 2026**

## Exact-head CI before this batch

CI #1784 / run 50641465501 passed validate, browser-e2e, and video-render on SHA b15f4559e08934a5b67e6e1826abe675c9f2fbb2. CI #1783 / run 50641301588 also passed all three jobs on SHA 81eeb3a3781725ff4a860c9b390cb840b0212f11. These results do not verify the changes recorded below.

## New increments

| Lane | Evidence added | Status after this batch |
|---|---|---|
| W1 | All nine external G04 chapter directories and 27 linked source files enumerated; per-file Git blob SHAs recorded in CADAS source audit. | **PROVENANCE CHECK PASS / ACADEMIC REVIEW OPEN** |
| W2 | Preview now refreshes when source records change; safe single-source edits persist; edited multi-source combined text fails closed instead of silently losing edits. | **SOURCE INTEGRITY HARDENED / MULTI-SOURCE EDITOR + HUMAN UX OPEN** |
| W7 | Blob CAS adapter writes lease state into existing job workflow task in edu3d/jobs/{jobId}.json; deterministic fake-Blob tests cover ETag race and stale writer. | **CANONICAL ADAPTER IMPLEMENTED / LIVE BLOB + AUTH + ROUTE INTEGRATION OPEN** |
| W3 | Existing 9-player ZIP generator and 36-session mapping retained. | **AUTOMATED TESTS PRESENT / HUMAN ACCESSIBILITY & DEVICE ACCEPTANCE OPEN** |
| W5 | Existing project/revision-bound adapter and Remotion acceptance render retained. | **ISOLATED RENDER EVIDENCE / PRODUCTION ORCHESTRATION OPEN** |

### W7 implementation boundary

The new adapter does not create a second queue or Blob object and does not change production storage in this batch. It is not connected to api/jobs.ts, no production worker/operator identity provider is configured, and no worker or dispatcher is enabled. Live private Blob concurrency/crash/restart acceptance remains required.

### Current blockers

1. Human source/academic review of nine chapters.
2. Full Admin/teacher UX acceptance and a proper per-source multi-source editor.
3. Student accessibility/device/offline acceptance.
4. Real teacher-approved multi-cue G04 MP4 with captions/audio sync review.
5. Live private Blob CAS acceptance and server-verified worker/operator auth.
6. W5 integration with existing orchestrator only after W7 is accepted.
7. New exact-head CI for the integrated code/docs SHA.

**Overall: IMPLEMENTATION IN PROGRESS / NOT RELEASE-READY.**


---

# Finalization Marathon 4 — source guardrails and retry lifecycle
**20 December 2026**

| Area | New evidence | Remaining gate |
|---|---|---|
| W1 | Nine reference dossiers reviewed; detailed chapter-level source findings recorded; automated tests enforce M03/M05/M06/M07/M09 boundaries. | Teacher/source-owner item-level review and written resolution of scope/terminology decisions. |
| W2 | Preview dependency and multi-source fail-closed protection added in previous checkpoint. | Per-source editing UX, full Admin/teacher E2E and mobile/accessibility acceptance. |
| W3 | Nine player exports and learner-safe answer-key projection remain covered by tests. | Human accessibility, offline and device acceptance. |
| W5 | Remotion canonical render and audio acceptance pipeline retained. | Teacher-reviewed G04 multi-cue MP4 and production orchestrator integration after W7. |
| W7 | Canonical job Blob ETag adapter, fail/retry transition, fencing, checkpoint persistence and runtime reconstruction tests added. | Live private Blob race/crash/restart, production worker/operator identity, API route integration. |

CI #1787 / run 50643074147: validate PASS on SHA 2e8c801fe65d2dbe44ad8eb97f0267c81899c96e; browser-e2e and video-render were still running at this checkpoint. The next integrated head must pass all three jobs.

**Release status remains NOT RELEASE-READY.** No human approval or production worker activation is implied by source tests or a fake Blob adapter.


---

# Finalization Marathon 5 — current evidence matrix
**20 December 2026**

| Workstream | New hardening in current batch | Status |
|---|---|---|
| W1 | Nine source dossiers inventoried; chapter academic boundaries recorded and guarded by tests. | Provenance and automated scope guards improved; human academic/source-owner sign-off open. |
| W2 | Manifest source restore, preview dependency, safe single-source persistence, multi-source fail-closed behavior and empty-source rejection. | Source integrity hardened; per-source editor and Admin/teacher E2E open. |
| W3 | Nine chapter exports, 36 online sessions, 12 teacher clinics excluded, learner answer-key projection and local progress tests. | Automated core coverage present; accessibility/device/offline and human acceptance open. |
| W5 | Project/revision-bound render adapter, strict private/HTTPS MP4 URI validation; isolated Remotion visual/audio CI. | Isolated adapter/render acceptance; private artifact publication, job integration and teacher-reviewed G04 media open. |
| W7 | ETag CAS adapter, worker fencing, checkpoint, bounded retry, runtime restart and expired-lease recovery tests. | Fake-store acceptance improved; live private Blob, production identity, API authorization and integration open. |

## Exact-head CI status

- CI #1787 / 50643074147, SHA 2e8c801fe65d2dbe44ad8eb97f0267c81899c96e: all three jobs PASS.
- CI #1788/#1789 failed the academic-boundary assertion due to an over-escaped regex. Corrected in fb009c61fb8c1da5f59c0b0931b154683700df3c.
- CI #1791 / 50643886091, code SHA 866de39c02e64fbd6f66336c758ab12363b2615f: browser-e2e running; validate and video-render queued at checkpoint. Not yet a green exact-head result.
- This documentation update creates a new SHA; verify that SHA separately.

## Finalization gates

1. Exact-head CI green.
2. Human review and sign-off for all nine source/academic dossiers.
3. Per-source editor and complete Admin/teacher UX acceptance.
4. Learner player keyboard, screen-reader, mobile, offline and device acceptance.
5. Teacher-reviewed G04 multi-cue MP4 with narration/caption/audio quality approval.
6. Live private Blob CAS race, crash/restart and recovery tests; production worker/operator identity and route authorization.
7. Controlled end-to-end pilot and documented release approval.

**Release state: NOT RELEASE-READY.** No production mutation, worker activation or deployment is authorized by these implementation/test changes.


---

# Finalization Marathon 6 — CI root-cause corrections
**20 December 2026**

## Corrections after CI #1791
CI #1791 exposed two root causes in the latest hardening increment:
1. The MP4 URI guard had an over-escaped regular-expression literal that TypeScript rejected. It has been replaced with a clear scheme-prefix check followed by URL parsing and host/credential/fragment/extension validation.
2. The expired-lease restart test initially referred to a task ID that was not present in its canonical workflow fixture. The fixture assertion now consistently targets the existing render task.

No production API route, worker activation, live Blob write, or data migration was introduced by these corrections.

## Latest exact-head gate
- Code head: ce8c86ba66cba0ed8f68aaf74973670e87c79221.
- CI #1794 / run 50644431864 was queued at this checkpoint; no jobs had started yet.
- CI #1791 remains in progress only because its RV-04 audio acceptance render is still running. Its validate and browser-e2e jobs failed on the two issues corrected above. Its result must not be used as evidence for the corrected head.
- CI #1787 remains the last fully green exact-head run: all three jobs passed on SHA 2e8c801fe65d2dbe44ad8eb97f0267c81899c96e.

The next step is to let CI run against the corrected head, inspect all three jobs and fix any further root cause. This document checkpoint itself will also need exact-head CI.

**Release state remains IN PROGRESS / NOT RELEASE-READY.**


## 21 December 2026 — Finalization Marathon 7

- Code fix on `main`: `30e26fcc07adfb7e04752cb5c7d24adaf5aebce9`. G04 preview now renders the canonical lesson list (title, content, objectives, activities); the failing E2E expectation was retained.
- CI #1850: validate PASS, video-render PASS (including RV-04), browser-e2e 10 PASS / 2 SKIP / 1 FAIL because lesson content was not rendered. Root cause fixed in the code commit above.
- CI #1851: validate PASS (241/241 API/helper tests; 0 vulnerabilities; typecheck/build PASS). Browser E2E and video-render were in progress when this checkpoint was written. The next documentation commit creates a new exact head and must pass all three jobs before CI-VERIFIED can be claimed.
- W1: nine chapter source dossiers catalogued; M01–M02 crosswalk-verified, M03–M09 remain draft-from-mapping; teacher/source-owner approval open.
- W2: project context and G04 lesson preview improved; per-source editor, full Admin/teacher journeys, mobile/accessibility acceptance open.
- W3: nine player outputs / 36 online sessions / 12 manual clinics excluded; local progress retained. Accessibility, offline/device, account sync and teacher analytics acceptance/integration open.
- W4/W5: source provenance and isolated Remotion/RV-04 audio-video CI evidence exist; actual teacher-approved media, captions/sync and visual acceptance open.
- W7: worker/operator route and canonical Blob CAS implementation exist; live disposable Blob, production identity, crash/restart, dispatcher and idempotency acceptance open. Worker flags remain OFF.
- W8 waits for W7. W9 pilot not started.

**Release status: NOT RELEASE-READY.** Main only; no branches/PRs, Vercel deploy, production storage mutation, paid provider calls, worker activation or external publishing.


## 21 December 2026 — Marathon 8 correction

CI #1851 / run `50726929076` confirmed validate PASS (241/241 API/helper tests, 0 vulnerabilities, typecheck/build PASS). Browser E2E then exposed a second test-only assumption: G04-M03 contains six online sessions, not three. The player output was correct; the test count was wrong. Commit `ee52d916ba36e3e1fb1397de4cb3810193b551cd` changes the assertion to derive the expected count from the canonical chapter delivery plan filtered to online mode. The 36-online / 12-manual exclusion checks remain unchanged. Video-render was still processing RV-04 audio at that checkpoint. The latest integrated code/docs head must receive its own all-green three-job CI run.

All human acceptance gates remain open as listed in Marathon 7. **Release status: NOT RELEASE-READY; worker disabled.**


## 21 December 2026 — Marathon 9

- CI #1855 / run `50727351617`, SHA `3074e2d8df2ee115d14cc1ad9b40a75fd51fecae`: validate PASS (241 API/helper tests, dependency gate, typecheck, build); video-render PASS (RV-03 and RV-04); browser E2E 10 PASS / 2 SKIP / 1 FAIL.
- Browser failure was a test assumption, not player failure: the exported ZIP is generated from `buildManifest()`, which intentionally creates the next revision (`revision + 1`). The player snapshot correctly reported revision 2 after a persisted revision 1. The progress namespace must use the exported snapshot revision.
- Commit `e0633b3a3c3d1de3d9b97c2d00878fb08c96a990` changes E2E to read the revision from exported root index, assert the G04-M03 player carries the same value, and verify the running player/local progress key uses it. No product code changed in this correction.
- Final combined code+docs head requires all three CI jobs to pass. A code-only run triggered before the documentation update is not the final acceptance run.
- W1 teacher approval open; W2 per-source editor and full Admin/teacher journeys open; W3 accessibility/mobile/offline acceptance open; W4 asset review open; W5 teacher media/caption/sync approval open; W7 live private Blob/worker acceptance open and flags OFF; W8 waits for W7; W9 pilot not started.

**Release state: NOT RELEASE-READY.** Main only; no branches/PRs, Vercel deploy, production mutation, paid calls, worker activation or external publication.


## 21 December 2026 — Marathon 10

- CI #1855: validate and video-render PASS; browser 10 PASS / 2 SKIP / 1 FAIL due hard-coded exported revision expectation.
- CI #1856: validate PASS; browser failed on a double-escaped numeric revision regex; video-render remained in RV-04 audio rendering at the last check.
- Code commit `ea9f2e757c82f14031d82b28cbc740db56060697` fixes the matcher using `[0-9]+`. It also includes prior E2E coverage for export-root/player revision consistency, local progress namespace, progressive hint persistence after reload and session reset.
- CI #1859 was queued on the corrected code. The next docs commit creates the final combined code+docs head; require a fresh run on that head before marking W0 complete.
- W1 teacher/source approval remains open; W2 per-source editing and Admin/teacher journey review open; W3 real device/accessibility/offline acceptance open; W4 asset approval open; W5 teacher media/caption/sync approval open; W7 live private Blob/worker acceptance open with flags OFF; W8 waits for W7; W9 pilot not started.

**Release state: NOT RELEASE-READY.** No branch creation, Vercel deployment, production storage mutation, paid provider calls, worker activation or external publishing.


## 21 December 2026 — Finalization Marathon 11

- W0 exact combined-head CI #1860 / run \`50731139710\`: validate, browser-e2e and video-render all PASS. RV-03 metadata and RV-04 audio/video verification completed.
- W2 implementation: per-source editor added for text, URL and file references; editable fields are source name, text content or URI/location, usage rights and attribution. Source ID and kind remain stable.
- Domain updater rejects unknown source IDs and prevents identity/kind mutation. Tests cover independent multi-source text edits and metadata edits.
- W1 teacher/source-owner sign-off remains open; W2 full Admin/teacher journey and accessibility acceptance remain open; W3 device/offline acceptance remains open; W4/W5 human asset/media approvals remain open; W7 live private Blob acceptance remains open and worker flags OFF; W8 waits for W7; W9 pilot not started.

**Release status: NOT RELEASE-READY.**


## 21 December 2026 — Finalization Marathon 11 follow-up

- Source editor preserves the learning source summary when a project contains only URL/file references and their metadata is edited.
- G04 E2E now edits a source name and URI, saves, changes project context, reopens the original project and verifies persistence.
- Exact-head CI must pass after this follow-up. Human Admin/teacher, device and accessibility acceptance remain open.

**Release status: NOT RELEASE-READY.**


## 21 December 2026 — Finalization Marathon 11 correction

- CI #1861 found an invalid escaped template literal in the source-edit helper; validate reported TypeScript syntax errors and the domain test module failed to load. Corrected to ordinary string concatenation.
- The corrected source helper, source-summary preservation and source metadata save/reopen browser E2E require a fresh exact-head CI run. Previous green CI #1860 applies only to its earlier SHA.

**Release status: NOT RELEASE-READY.**


## 21 December 2026 — Finalization Marathon 12: source audit findings

- Read-only review of \`chapter.json\` and \`references.md\` for all nine G04 chapters at the pinned CADAS source commit.
- All nine chapter manifests remain \`HOLD_ACADEMIC_BACKTEST_AND_EXTERNAL_AUDIT\`.
- M02 and M03 explicitly record that a separate chapter spec was not found in the pinned source. M03 also records CP wording discrepancy (100 vs 1,000); current implementation remains capped at 100 pending written academic decision.
- M05 interpretation, M06 terminology, M07 vocabulary, M04 shortcut, M08 visual/item audit and M09 transfer/rubric remain review items.
- W1 source metadata/crosswalk audit advanced; item-level academic backtest, teacher/source-owner sign-off and release approval remain OPEN.

**Release status: NOT RELEASE-READY.**


## 21 December 2026 — Finalization Marathon 13

- W3 browser regression extended: keyboard Enter toggles learner hint disclosure; progress status exposes \`aria-live="polite"\`.
- Learner export explicitly asserts M07 HOLD item \`G04-M07-Q07\` and its held proposition are absent from student HTML.
- W1 raw-materials review completed across M01–M09; chapter-specific risks (M01 rounding convention, M02 compensation, M03 remainder/boundary, M04 factor cases, M05 denominator rules, M06 measurement tolerance, M07 held item, M08 legend interpretation, M09 rubric reliability) are documented in the roadmap.
- All chapters remain HOLD pending item-level academic backtest and reviewer approval. W2/W3 human acceptance and W7 live private Blob acceptance remain open.

**Release status: NOT RELEASE-READY.**


## 21 December 2026 — Exact-head CI reconciliation (Marathon 14)

- Verified GitHub Actions run #1865 / run ID `50733282147` against exact commit `60229846ff60c8865d1b496dd139c0434f3d905b` on `main`.
- All three jobs completed successfully on that same SHA: `validate` PASS (dependency security gate, API helper tests, typecheck, build); `browser-e2e` PASS; `video-render` PASS (renderer tests/typecheck/build, canonical acceptance MP4, frame snapshots, RV-03 metadata, RV-04 audio/video stream verification, evidence upload).
- This supersedes the earlier Marathon 13 checkpoint wording that video-render was still running. W0 is now **EXACT-HEAD CI VERIFIED** for SHA `60229846ff60c8865d1b496dd139c0434f3d905b`.
- The documentation update itself creates a newer commit; do not transfer this CI result to that newer SHA. Verify a fresh exact-head run if the documentation commit triggers CI.
- W1 academic approval, W2 full Admin/teacher UX and human acceptance, W3 real screen-reader/device/offline acceptance, W4 asset approval, W5 teacher media approval, W7 live private Blob acceptance, W8 integration, and W9 pilot remain open as previously defined. All nine chapters remain HOLD. Worker/operator flags remain OFF.

**Release status: NOT RELEASE-READY.** Main only; no branch/PR, Vercel deployment, production data/storage mutation, worker activation or external publication.


## FINALIZATION MARATHON 19 — live execution ledger (21 December 2026)

**Starting main SHA:** `d1387710c3aed0e5b04f01e86a15e2e4386d0170`  
**Exact-head CI:** #1889 / run `50804004179`, status `pending`; initial job listing was empty. No PASS claimed.  
**Last completed 3/3 baseline:** #1876 on `ddd3516610535e9284207a6526e3af506c3b0b27` (historical baseline only; predates Marathon 18).

| Lane | State now | Required automated evidence to close | Constraint |
|---|---|---|---|
| W0 | PENDING | All three required jobs PASS on the final exact `main` SHA. | A pending run or prior SHA is not a pass. |
| W1 | NOT RUN IN THIS CHECKPOINT | Nine chapter item/source/objective reports; schema/range/scope/coverage lint; answer-key isolation; unsupported facts marked UNVERIFIED. | Do not silently infer curricular facts. |
| W2 | PARTIAL / FULL MATRIX NOT RUN | Admin/teacher scripted create-edit-preview-save-switch-reopen-export; failure/recovery; keyboard/focus; axe/accessibility tree; responsive viewports. | Browser emulation is not physical-device certification. |
| W3 | PARTIAL / FULL MATRIX NOT RUN | Nine package checks; 36 online sessions; 12 manual clinics excluded; answer-key/HOLD exclusion; progress isolation; browser-engine, touch, viewport, offline and accessibility checks. | Emulated conditions must be labelled SIMULATED. |
| W4 | FIX IMPLEMENTED / CI PENDING | Nested texture regression plus lifecycle, GLTF race/error, context restore and viewport suite. | No physical GPU claim. |
| W5 | PRIOR PIPELINE BASELINE / CURRENT RERUN REQUIRED | Deterministic render, cue/caption/checkpoint parity, stream metadata, frame evidence, rubric lint. | No human lesson approval claim. |
| W6 | INTEGRATION PENDING | Consolidated security/privacy, export, recovery and exact-head CI evidence. | Shared-file integration serialized. |
| W7 | FOUNDATION IMPLEMENTED / LOCAL SIMULATION REQUIRED | Blob/CAS emulator, competing workers, ETag race, fencing, restart/reclaim, cancel/retry/idempotency. | Flags OFF; no real private Blob or credentials. |
| W8 | BLOCKED ON W7 | Existing orchestrator integration tests after W7 simulation and exact-head CI. | No second queue/store; no worker activation. |
| W9 | NOT RUN | Reproducible technical scorecard, severity/security/privacy checks, immutable evidence bundle. | Scorecard is not deployment authorization. |

### Marathon 19 execution order

- **Parallel audit:** W1 content, W2 authoring, W3 learner, W4 WebGL, W5 media, W7 worker each produce a report tied to the same starting SHA.
- **Serialized fixes:** one writer per shared file; integrate on `main` only. Do not create branches or PRs.
- **Consolidated verification:** W1–W7 suites → exact-head 3-job CI → W8 → W9.
- **Evidence labels:** `AUTOMATED-PASS`, `AUTOMATED-FAIL`, `SIMULATED-PASS`, `UNVERIFIED-SOURCE`, `NOT-RUN`. Never use external `APPROVED` language.

**Current decision: NOT RELEASE-READY.** No exact-head green CI or complete W1–W9 evidence bundle is available at this checkpoint. No Vercel deploy, production Neon/Blob write, paid provider call, worker activation or external publishing.


## MARATHON 20 — W1 automated audit and CI evidence (21 December 2026)

- **New test:** `src/domain/g04-academic-audit.test.mjs`, commit `8b340a28be3b17f5e6d6b7897d375f5425606653`. It audits all nine chapter records for structural blockers, source ID/reference integrity, explicit uncertainty, pending release gates, objective-linked session sequence and staged hints.
- **Declared source confidence:** 2/9 `crosswalk-verified` (M01, M02); 7/9 `draft-from-mapping` (M03–M09). These labels do not mean the source files were independently fetched or validated. Draft chapters remain draft.
- **CI #1891 / run `50804560377`: SUCCESS 3/3** on parent SHA `9ee6947f3e86465510a13d5be1e94dd076b421b2`. Validate, browser-e2e and video-render all passed. This run does not include the new audit test.
- **Current test commit:** `8b340a28be3b17f5e6d6b7897d375f5425606653`; its exact-head CI result must be recorded separately.

| W1 item | State |
|---|---|
| Nine-chapter catalog and online/manual allocation | Existing automated tests cover 9 chapters, 36 online sessions and 12 manual clinics. |
| Source-confidence classification | 2 verified / 7 draft, explicitly asserted by existing tests. |
| Structural quality and reference audit | New all-nine-chapter automated test committed; CI pending. |
| Independent source-content/crosswalk correctness | NOT ESTABLISHED by automation; unresolved claims remain UNVERIFIED/draft. |

**No promotion of draft content.** Structural PASS is not academic/source-content approval.


## MARATHON 20 — W1 audit correction and CI follow-up (21 December 2026)

- W1 all-nine-chapter structural test passed on run #1892, but a second test initially failed because it assumed G04-M01 session objectives must exactly equal top-level objectives. The canonical model resolves each session through its linked video and lesson objective mapping.
- Corrected that assertion in `src/domain/g04-academic-audit.test.mjs`, commit `662d814e6f339f98652e22393e28c46547ddc4e3`; it now checks linked video existence, video/session objective equality and lesson-map resolution.
- Run #1891: **SUCCESS 3/3** on parent `9ee6947f3e86465510a13d5be1e94dd076b421b2` (validate, browser-e2e, video-render). This does not include the new audit test.
- Run #1892: `validate` failed on the initial audit assertion (245/246 tests); not a product-code failure and not a passing run. The earlier audit test did pass.
- Run #1895 / `50805572895`: queued for corrected SHA `662d814e6f339f98652e22393e28c46547ddc4e3`; exact-head result pending.

| Lane | Updated disposition |
|---|---|
| W0 | Parent SHA #1891 green 3/3; corrected latest SHA #1895 pending. |
| W1 | All-nine structural audit added; initial test assumption corrected; current exact-head CI pending. Source confidence remains 2/9 crosswalk-verified, 7/9 draft-from-mapping. |
| W2 | Browser E2E job passed on #1891; complete authoring UX/accessibility/responsive matrix remains incomplete. |
| W3 | Existing player export checks remain; full accessibility/offline/browser matrix not evidenced. |
| W4 | Nested texture fix and lifecycle tests exist; physical GPU testing is not claimed. |
| W5 | Render and media checks passed on #1891; new exact-head rerun pending. |
| W7/W8/W9 | Local worker simulation, orchestrator integration and scorecard remain open. |

**Decision remains NOT RELEASE-READY.**


## CURRENT EXECUTION DASHBOARD — Marathon 21 (22 December 2026)

**Last diagnostic main SHA:** `132c47a1c5f4a47c17e22905ed7a695242d89633`.  
**CI #1902 / run `50806462360`: FAILURE overall (2/3 required jobs PASS).**

| Job | Result | Verified evidence |
|---|---|---|
| validate | PASS | Dependency security gate, API helper tests, typecheck and build; 246/246 tests. |
| browser-e2e | FAIL | 11 passed, 1 failed, 2 skipped. Keyboard focus and accessible visible-button names passed. The 375px overflow test found `#g04-chapter-select` at x=30..399 (369px width), document width 399px. |
| video-render | PASS | Remotion unit tests/typecheck/build; canonical acceptance MP4; frame snapshots; RV-03 metadata; RV-04 audio/video stream verification; evidence upload. |

**W2 remediation in progress:** CSS constrains the G04 chapter selector's form row and select to the available width with `minmax(0,1fr)`, `width:100%`, `min-width:0`, and `max-width:100%`. The E2E overflow assertion remains strict. Exact-main CI after this change is pending and must be inspected before W2 advances.

| Lane | Current disposition | Next objective evidence |
|---|---|---|
| W0 CI | AUTOMATED-FAIL on diagnostic SHA | All three jobs PASS on exact latest main SHA. |
| W1 content | AUTOMATED-PASS structural audit | Deepen item-level source/learning-objective coverage; source confidence still 2/9 crosswalk-verified and 7/9 draft-from-mapping. No remote-source verification claimed. |
| W2 authoring UX | AUTOMATED-FAIL, targeted fix committed/pending CI | 375px and broader responsive viewport E2E PASS; keyboard and accessible button-name checks retained; expand save/reopen/failure journey and axe/accessibility-tree coverage. |
| W3 learner | PARTIAL | Browser-engine, offline/network, touch emulation, progress isolation and accessibility matrix. |
| W4 visual/3D | PARTIAL | Expanded injected context-loss/restore, disposal, late asset completion and shader/texture lifecycle tests. No physical GPU claim. |
| W5 media | AUTOMATED-PASS on diagnostic SHA | Preserve exact-head render evidence after final code fix. |
| W6 integrated QA | PARTIAL | Exact-head green CI plus privacy/security/offline/recovery aggregation. |
| W7 worker | SIMULATED-PASS coverage; flags OFF | Complete local competing-worker/fencing/reclaim/idempotency matrix; no live Blob claim. |
| W8 RV-05 | NOT CLOSED | Integrate through existing orchestrator after W7 local simulation and exact-head CI. |
| W9 scorecard | NOT RUN | Run only after W1–W8 evidence is consolidated and no critical/high defects remain. |

**No-go controls:** no branch/PR, Vercel deploy, production Neon/Blob write, paid provider call, worker activation or external publishing. **Release posture: NOT RELEASE-READY.**

## MARATHON 22 — parallel lane checkpoint (22 December 2026)

**Exact tested main SHA:** `fb6c2f945b1d7b4c68bbea3200c7a09f2b62838f`. **CI #1903 / run `50864225785`: SUCCESS 3/3.**

| Job | Result | Scope |
|---|---|---|
| validate | PASS | Dependency security, API/domain/service/audio tests, typecheck and build. |
| browser-e2e | PASS | Editor/workspace smoke, G04 save/reopen/export/learner journey, 375px overflow, keyboard focus and accessible visible-button names. |
| video-render | PASS | Renderer tests/typecheck/build, canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video acceptance. |

| Lane | State | Remaining work |
|---|---|---|
| W0 | **AUTOMATED-PASS** | Exact SHA above only; rerun after each later code integration. |
| W1 | Structural pass / content partial | 2/9 source-confidence crosswalk verified; 7/9 draft-from-mapping. Item-level source and objective audit remains. |
| W2 | Responsive smoke pass / matrix partial | Save/reopen/failure recovery and deeper accessibility-tree/axe matrix. |
| W3 | Player/export baseline pass / matrix partial | Nine players, 36 online sessions, answer-key exclusion, progress, hints/reset and offline/no-external-request coverage; expand failure/quota/isolation matrix. |
| W4 | Synthetic lifecycle baseline / matrix partial | Nested/shared resource disposal and context restoration covered. Late GLTF completion/unmount and physical GPU remain open/unverified. |
| W5 | **AUTOMATED-PASS** | Exact #1903 media evidence; rerun after renderer/manifest changes. |
| W6 | Integrated CI pass / aggregate partial | Consolidate privacy/security/recovery and all lane evidence on final SHA. |
| W7 | Simulated baseline / acceptance partial | CAS/lease/worker race/retry/cancel/recovery tests; artifact-side-effect idempotency trace remains. Flags OFF. |
| W8 | NOT CLOSED | RV-05 existing-orchestrator integration; depends on W7. |
| W9 | Evaluator implemented / NOT RUN | Requires completed W1-W8 evidence and zero critical/high defects. |

Added W9 guardrail: `src/domain/release-readiness-scorecard.mjs`, test file, and `npm run scorecard:release`. It rejects CI from a different SHA, missing W1-W8 evidence, missing immutable references, or unresolved critical/high defects. The evaluator test awaits CI.

**Decision: NOT RELEASE-READY.** No Vercel deployment, production Neon/Blob write, paid provider call, worker activation or external publishing.
- W2 additional E2E: simulated private-storage 503 journey verifies accessible error feedback, no phantom project, and retry-ready save control; test committed, CI pending.


## MARATHON 23 — parallel finalization batch (22 December 2026)

| Lane | New evidence / change | State after batch | Remaining gate |
|---|---|---|---|
| W0 | CI #1905 run `50867365789`, SHA `ac8ac387323b858452bd6e7c2735da55b6c43499`, all 3 jobs success | AUTOMATED-PASS on exact SHA | Re-run after this batch code commit |
| W1 | Nine-chapter structural/source inventory retained | PARTIAL | 2/9 crosswalk verified; M03-M09 draft-from-mapping; item-level source-content audit remains |
| W2 | 375px overflow + simulated save HTTP 503 recovery passed in #1905 | AUTOMATED-PASS for covered cases | Expand viewport, axe/accessibility-tree and complete authoring journeys |
| W3 | Added learner progress revision isolation and blocked-localStorage fallback E2E | TEST ADDED | CI exact-head pending; touch, assistive technology and real-device offline remain |
| W4 | Added GLTF abort-on-unmount and late-parse disposal helper/tests | TEST ADDED | CI exact-head pending; physical GPU/device remains unverified |
| W5 | Canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification passed in #1905 | AUTOMATED-PASS on exact SHA | Re-run after subsequent media/manifest changes |
| W6 | Three required CI jobs green on #1905 | PARTIAL | Aggregate final-head security, privacy, recovery and lane evidence |
| W7 | Duplicate completion test passed in #1905; lease/CAS/race/recovery tests remain deterministic fakes | SIMULATED-PASS only | Live private Blob and approved runtime remain unverified; flags OFF |
| W8 | Added source→render dependent DAG through worker route on canonical fake job record | TEST ADDED | CI pending; no live Blob, autonomous dispatcher, or full RV-05 acceptance |
| W9 | Added executable evidence-file CLI and separate CLI tests | IMPLEMENTED | Actual scorecard remains NOT-READY until W1-W8 exact-head evidence is complete |

### Finalization execution plan — dependency-aware parallel lanes

1. **Parallel evidence lanes:** W1 source/objective trace; W2 accessibility/viewport and save/reopen; W3 progress/network/storage isolation; W4 GLTF lifecycle/WebGL restore; W5 media render and stream validation; W7 lease/CAS/retry/cancel/idempotency. Work against one immutable main snapshot; avoid concurrent edits to shared files.
2. **Serialized integration:** integrate coherent file groups to `main` only after source/test review; no branch or PR. Re-run CI after each coherent integration checkpoint.
3. **W8 after W7:** verify worker route uses only the existing canonical job JSON/ETag CAS and dependency DAG. Do not add a second queue or activate a dispatcher. Live private-Blob acceptance remains separately unverified.
4. **W6 aggregation:** collect exact SHA, job results, test counts, artifact references, digests, and explicit simulated/live labels. Record skips and unavailable physical-device evidence.
5. **W9 last:** supply consolidated evidence JSON to `npm run scorecard:release -- <file>` only after W1-W8 are evaluated. Nonzero exit or NOT-READY means release remains blocked.
6. **Release boundary:** no deployment, production mutation, paid provider call, worker activation or external publishing in this plan.

**Decision: PARTIAL / NOT RELEASE-READY.**

## CI correction checkpoint — Marathon 23 batch 2

| CI #1906 / SHA `240bb948a5e05f5e788ff915efa7048fc0822a93` | Result |
|---|---|
| browser-e2e | PASS — 13/13 |
| validate | FAIL — 256/257; single failure is Node loader unable to resolve extensionless `threejs-resource-lifecycle` import from new GLTF lifecycle module |
| video-render | RUNNING at last check |

Correction prepared: explicit `.ts` import, abort/active guard after response-body read, and regression test for unmount during body download. New exact-head CI required. W3 E2E coverage passes; W4 remains pending. **NOT RELEASE-READY.**

## W2 responsive matrix expansion — 22 December 2026

- Added 360×800, 768×1024 and 1440×900 checks to `e2e/editor-smoke.spec.ts`; existing 375px, keyboard focus and visible-button accessible-name checks remain unchanged.
- **State: TEST ADDED / CI PENDING.** W2 remains partial until the exact-head browser job passes and deeper axe/accessibility-tree and authoring journey coverage is complete.
## Marathon 23 — CI evidence reconciliation (22 December 2026)

| Lane | Latest evidence | Status | Remaining gate |
|---|---|---|---|
| W0 | #1907 SUCCESS 3/3 on `eba0d20f56576e108c1b8ec2719a9665df2c64b7`; #1908 validate/browser PASS on `49a86c6f41954b978a9cfa98ba5cb2c8e380ff7f`, video running | PARTIAL on latest head | Finish #1908 video-render |
| W1 | Source inventory and structural audit; M01/M02 crosswalk-verified, M03-M09 draft-from-mapping | PARTIAL | Item-level source/objective/answer/content audit; do not promote draft content |
| W2 | #1908 browser 13/13 PASS, including 360/375/768/1440 viewport matrix, keyboard and accessible button names; simulated 503 save recovery passed earlier | AUTOMATED-PASS for covered cases | axe/accessibility-tree and complete authoring journey |
| W3 | Revision isolation and blocked-localStorage fallback passed browser E2E | AUTOMATED-PASS for covered cases | Touch, assistive technology, real-device/offline acceptance and account sync |
| W4 | GLTF abort, late-parse disposal, body-read/unmount race; 259/259 validate passed #1907 | AUTOMATED-PASS for synthetic cases | Physical GPU/device and real GLB failure matrix |
| W5 | #1907 canonical MP4, snapshots, RV-03 metadata, RV-04 audio/video PASS; artifact digest recorded in roadmap | AUTOMATED-PASS on #1907 SHA | Re-run on latest head #1908 |
| W6 | #1907 all CI jobs PASS; #1908 validate/browser PASS | PARTIAL on latest head | Latest video-render and final evidence aggregation |
| W7 | Fake Blob CAS/lease/race/retry/cancel/duplicate-completion tests pass | SIMULATED-PASS | Live private Blob, real artifact idempotency, runtime identity; flags OFF |
| W8 | Existing route source→render DAG and canonical job revision/progress integration pass on fake storage | SIMULATED-PASS | Live RV-05, runtime trigger/dispatcher acceptance remains open |
| W9 | CLI + incomplete-evidence exit tests pass | IMPLEMENTED / NOT RUN against complete release evidence | W1-W8 complete, exact-head evidence and zero critical/high defects |

Latest main SHA: `49a86c6f41954b978a9cfa98ba5cb2c8e380ff7f`. **NOT RELEASE-READY** until exact-head CI is green and W1/W7/W8 acceptance gaps are resolved.

## CURRENT EXECUTION DASHBOARD — Marathon 24 (22 December 2026)

**Code head before this documentation sync:** `d782d4e00f84a748fa97fbf1c4626b1678b2a2f9`.  
**Last completed exact-head CI:** #1909 / run `50883725207`, SUCCESS 3/3 on `9a561185d4915722ae77d059837592e877111ef8`.  
**Latest code head:** requires a new exact-head run; #1909 does not validate the later W1/W9 additions.

| Lane | Current disposition | Evidence / remaining work |
|---|---|---|
| W0 CI | BASELINE GREEN; FINAL HEAD PENDING | #1909 passed validate/browser/video 3/3 on exact SHA; final docs head needs its own run. |
| W1 content | IMPLEMENTED / CI PENDING | Versioned report 1.1.0; source dossiers pinned to `cadas-video-production@0a1061ee`; M01–M03 crosswalk verified, M04–M09 source-mapped only; all nine item-level contents remain DRAFT-ITEM-LEVEL-UNVERIFIED. |
| W2 authoring UX | AUTOMATED-PASS FOR COVERED CASES | Responsive 360/375/768/1440, keyboard focus, visible button names, save-failure recovery. Full axe/accessibility-tree and Admin/teacher end-to-end journeys remain. |
| W3 learner | AUTOMATED-PASS FOR COVERED CASES | Revision-isolated progress, blocked-localStorage fallback, learner-safe export and answer-key stripping. Expanded browser-engine/touch/accessibility matrix remains. |
| W4 visual/3D | AUTOMATED-PASS FOR SYNTHETIC CASES | GLTF abort/late parse/body-read race, resource disposal and WebGL restore injection. Broader asset failure/repeated lifecycle matrix remains; no physical GPU claim. |
| W5 media | AUTOMATED-PASS ON #1909 SHA | Canonical MP4, snapshots, RV-03 metadata and RV-04 stream checks; rerun after latest changes, finish caption/checkpoint parity. |
| W6 integrated QA | PARTIAL | #1909 integrated CI green on exact SHA; final-head integrated CI and evidence aggregation remain. |
| W7 durable worker | SIMULATED-PASS | In-memory Blob/CAS race, lease/fencing/restart/reclaim/cancel/retry/duplicate-completion coverage. No live storage or production activation. |
| W8 RV-05 | SIMULATED-PASS / PARTIAL | Existing source→render DAG on canonical fake job record. No autonomous dispatcher or production worker activation. |
| W9 scorecard | IMPLEMENTED / NOT RUN | CLI rehashes actual evidence bytes and checks metadata/head/lane; complete W1–W8 immutable evidence bundle is not yet assembled. |

### W1 source confidence
- 3/9 crosswalk verified: M01, M02, M03.
- 6/9 source-mapped only: M04–M09.
- 9/9 item-level content remains draft/unverified.
- The M03 status correction is limited to its official textbook/curriculum crosswalk; it is not academic item approval.

### W9 integrity contract
The scorecard builder can return only `STRUCTURE-VALID`. The CLI returns `TECHNICAL-READY` only after it reads the CI and W1–W8 evidence files, recomputes SHA-256, rejects unsafe paths, and matches each artifact's schema, head SHA, lane/status and HTTPS reference. No real complete evidence bundle has been submitted to the CLI.

### CI history and corrections
- #1909 / run `50883725207`: SUCCESS 3/3 on `9a561185d4915722ae77d059837592e877111ef8`; artifact `rv-03-remotion-acceptance` ID `17473896468`, SHA-256 `f90ee2fc02edbc2d6cdd12b7e17589f56727bb150f291ce287da846eaa8502ee`.
- #1923 / run `50934716177` on older SHA `ffd9f700ed756e3fedc117d59443855dbeb328dc`: browser E2E passed; validate failed the new W1 objective-equivalence assertions because M01's video and session objective strings differed. The comparator now checks shared learning concepts; M03 crosswalk metadata and the report were also reconciled. Do not count #1923 as green.
- Latest code SHA `d782d4e00f84a748fa97fbf1c4626b1678b2a2f9` requires fresh exact-head CI. The final documentation commit also requires exact-head CI.

**Release decision: PARTIAL / NOT RELEASE-READY.** Worker/operator flags OFF; no branch/PR, deployment, production storage mutation, paid provider request or external publishing.


## W1 correction — exact-head CI #1934 (22 December 2026)

- CI #1934 / run `50935544972` on documentation SHA `db929b32713b51fa188a2ed0487bf938b5dc178a` exposed one stale test expectation: `g04-session-delivery-map.test.mjs` still expected M03 to be `draft-from-mapping`, while the pinned references dossier supports `crosswalk-verified` for the crosswalk only.
- Validate result: 266 passed, 1 failed. The failure was the stale M03 status assertion, not a content or source-reference failure. The assertion was corrected in code commit `c8c434529404f8ce7bf4981ee23adb816a01c61e`; M04–M09 remain draft-from-mapping.
- Browser E2E and video-render for #1934 were still running at this checkpoint. They apply to the pre-correction docs SHA and cannot verify `c8c4345`.
- Latest code SHA `c8c434529404f8ce7bf4981ee23adb816a01c61e` requires fresh exact-head CI after this documentation update. No lane is promoted based on #1934.


## CURRENT EXECUTION DASHBOARD — Marathon 35 W1 finalization candidate (22 December 2026)

**Implementation:** thematic plan and deterministic assessment baseline added on `main`.  
**New commits:** test `0c5c5d914b1d30173dd48612b4b805c906a36620`; thematic plan `ae78256aa28b857ae65e4ba41c4e99839decb41e`.  
**Exact-head CI:** NOT YET VERIFIED for the consolidated W1 documentation state; run/poll required after this dashboard update.

| W1 component | Evidence / status |
|---|---|
| Thematic plan | Added course-level Kota Numeria story bible, nine chapter missions, guide/learner-role map, continuity rules, concept progression and M09 integration boundary in `docs/G04-W1-THEMATIC-PLAN.md`. |
| Coverage | 9 chapters; 27 lessons; 36 online sessions; 12 teacher clinics; 29 assessment items, encoded as expected regression counts. |
| Objective traceability | New test asserts thematic mechanics, lesson objectives and online-session objectives belong to each chapter's objective set; each online session links to a video plan and has three staged hints. |
| Assessment backtest | New test locks all 29 existing answer keys and independently recomputes representative arithmetic, remainder, conversion, fraction/percent and integrative calculations. This is regression validation, not a general-purpose proof checker. |
| Source authority | Official JDIH Permendikdasmen No.12/2025 supports broad mathematics domains. Exact Fase B item/page traceability is not inferred from that standard alone. |
| Unverified source scope | M04–M09 remain `UNVERIFIED-SOURCE-CROSSWALK`; do not silently promote mapping-only chapters. M01–M03 crosswalk labels remain limited to the dossiers' recorded mapping, not item-by-item official certification. |
| Answer-key privacy | Existing G04 quality report continues to assert student projection has no `correctAnswer`/explanation leakage; full suite must re-run. |
| Human approval | Not a gate. This follows the 21 December no-external-approval policy. |
| W1 disposition | **AUTOMATED-PASS CANDIDATE / exact-head CI pending.** Mark W1 GREEN only after all required CI jobs pass on the final main SHA. Preserve source limitations in the report. |

**Unchanged global posture:** PARTIAL / NOT RELEASE-READY. No branch/PR, Vercel deploy, production Neon/Blob write, worker activation, paid provider call or external publishing.


## CURRENT EXECUTION DASHBOARD — Marathon 37 (22 December 2026)

**Corrected code head:** `22033c945d714087e6fb3b992f4388cbbcc11232` on `main`.  
**Exact-head code CI:** #1973 / run `51039790809` pending/queued at this checkpoint.  
**Latest documentation sync:** roadmap and master plan now record the M01 traceability corrections; this status-matrix update completes the documentation sync. Exact-head CI for the final documentation SHA remains required.

### W1 correction ledger

| Finding | Correction | Verification state |
|---|---|---|
| M01 thematic mechanics used shortened objective labels | Mechanics now reference canonical chapter outcomes | Implemented; exact-head CI pending |
| M01 Lesson 2 objective omitted the final scope phrase | Lesson objective aligned to canonical chapter objective | Implemented; exact-head CI pending |
| M01 online O1–O3 and clinic objectives did not map exactly | Delivery objectives aligned to chapter outcomes | Implemented; exact-head CI pending |
| M01 video/session objective comparator reported two mismatches | Video O1/O2 and session O2 aligned to canonical outcomes; O3 already aligned | Implemented; exact-head CI pending |

The strict objective membership and video/session comparator checks remain enabled. No test was weakened. Existing learning activities were preserved. CI #1969 browser E2E passed, but validate failed on the M01 mismatches; its video-render job was still active at last inspection. #1969 is not a green run. #1970–#1972 were superseded/cancelled. #1973 is the current code acceptance run.

### Current W0–W9 state

| Lane | Status | Remaining acceptance |
|---|---|---|
| W0 | PENDING exact-head CI | All three required jobs on final documentation SHA |
| W1 | AUTOMATED-PASS CANDIDATE | #1973 validate/browser/video all green; preserve 3/9 crosswalk and 6/9 mapped-only limits; all nine item-level contents remain unverified |
| W2 | PARTIAL — covered browser cases pass | Complete Admin/teacher journeys, deeper axe/accessibility-tree, save/reopen and recovery |
| W3 | PARTIAL — covered learner-safety cases pass | Browser-engine, offline/network, touch, accessibility, privacy and progress-isolation matrix |
| W4 | PARTIAL — synthetic lifecycle cases | Exact-head execution and broader browser lifecycle evidence; no physical GPU claim |
| W5 | PARTIAL — automated render baseline | Exact-head render/stream evidence and cue/caption/checkpoint parity |
| W6 | PARTIAL | Immutable evidence aggregation on one exact SHA with sizes and recomputed digests |
| W7 | SIMULATED-PASS / PARTIAL | Exact-head execution of 35 local test cases; no live worker or storage claim |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 evidence after W7; flags OFF |
| W9 | NOT RUN / NOT READY | Complete W1–W8 evidence bundle and release scorecard |

**Release posture: PARTIAL / NOT RELEASE-READY.** No Vercel deploy, production Neon/Blob mutation, live worker/queue, paid provider, OAuth publication or external publishing. No feature branches or PRs; all changes are on `main`.


## CURRENT EXECUTION DASHBOARD — Marathon 38 (22 December 2026)

**Corrected code head:** `4d85e00d4aa1fba43db41a30eb5ed3061067278a`.  
**Exact-head CI:** pending for the final documentation SHA; corrected code has not yet completed all three CI jobs.

### W1 story-world consistency correction

- #1976 validate identified M02 premise missing the shared-world name Numeria.
- M02 fixed in `6bc6ac4a3b2d266227a214028913a2471ac1fa98`; M04 and M08 fixed in `4d85e00d4aa1fba43db41a30eb5ed3061067278a`.
- Source scan confirms all nine chapter premise declarations now name Numeria. The test remains strict.
- #1976 is not green: validate failed before the correction; browser and video jobs were still active. #1977/#1978 were superseded/cancelled before corrected-head acceptance.
- W1 remains AUTOMATED-PASS CANDIDATE until the final exact-head CI and content-quality report pass.

| Lane | Current status | Remaining acceptance |
|---|---|---|
| W0 | PENDING | All three jobs green on final exact main SHA |
| W1 | AUTOMATED-PASS CANDIDATE | Exact-head test suite; 9/9 structural report passes; preserve 3/9 crosswalk, 6/9 mapped-only and 9/9 item-level-unverified boundaries |
| W2 | PARTIAL | Full Admin/teacher journeys, axe/accessibility-tree, save/reopen/recovery |
| W3 | PARTIAL | Browser-engine, offline/network, touch, accessibility, privacy and progress-isolation matrix |
| W4 | PARTIAL — synthetic lifecycle | Exact-head execution and browser lifecycle evidence; no physical GPU claim |
| W5 | PARTIAL — automated render baseline | Exact-head render/stream and cue/caption/checkpoint parity |
| W6 | PARTIAL | Immutable exact-SHA evidence aggregation and digest verification |
| W7 | SIMULATED-PASS / PARTIAL | Exact-head execution of 35 local tests; no live worker/storage claim |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 evidence after W7; flags OFF |
| W9 | NOT RUN / NOT READY | Complete W1–W8 evidence and release scorecard |

**Release posture: PARTIAL / NOT RELEASE-READY.** No Vercel deploy, production Neon/Blob mutation, live worker/queue, paid provider, OAuth publication or external publishing. Main only; no feature branches or PRs.


## CURRENT EXECUTION DASHBOARD — Marathon 39 (22 December 2026)

**CI acceptance SHA:** `086d71d5fc2ce2e327fe01f41ff01ddd8aa9ff55`  
**CI #1981 / run `51040744345`: SUCCESS 3/3** on the exact SHA.

| Job | Result | Evidence |
|---|---|---|
| validate | PASS | 271 passed, 0 failed, 0 skipped; TS/build pass |
| browser-e2e | PASS | 13 passed, 2 skipped |
| video-render | PASS | RV-03 render + metadata + frame snapshots; RV-04 stream/duration verification |

G04: all nine chapter structural audit, session-objective/staged-hint, deterministic quality report, source dossier/objective/session/answer-key gate, and Numeria continuity checks passed. RV-03 is 75.000000s / 512,421 bytes. RV-04 audio/video are both 75s with 0.033375s tolerance.

Artifacts:
- RV-03 bundle `17540017261`, 3,119,932 bytes, SHA-256 `a234b87bb9b6b5020aa12a9dcc34c942d68e680be189d1f7696667b9d5e7523f`.
- Render lock bundle `17540006249`, 31,502 bytes, SHA-256 `08239a1e229687a924cff266136030e383cef5a14618ac84e81f18405eb82197`.

**Open performance blocker:** SceneCanvas 579.95 kB; Vite warns above 500 kB. App entry 248.09 kB, HTML panel 166.92 kB, GLTFLoader 44.87 kB. Do not raise the warning limit to claim success.

| Lane | Status | Remaining acceptance |
|---|---|---|
| W0 | GREEN — CI #1981 exact SHA | Re-run on any new final freeze SHA |
| W1 | AUTOMATED STRUCTURAL PASS | Human/source crosswalk; 3/9 dossier verified, 6/9 mapped-only, 9/9 item-level content unverified |
| W2 | PARTIAL | Full Admin/teacher journeys, accessibility-tree/axe, keyboard/focus, save/reopen/recovery |
| W3 | PARTIAL | Offline/network, browser-engine, touch, privacy, learner-progress isolation |
| W4 | PARTIAL — synthetic lifecycle | Browser/device lifecycle and physical GPU acceptance |
| W5 | PARTIAL — automated media pass | Independent visual QA and cue/caption/checkpoint parity |
| W6 | PARTIAL | Consolidated immutable evidence manifest |
| W7 | SIMULATED-PASS / PARTIAL | No production worker or external storage acceptance |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 evidence |
| W9 | NOT RUN / NOT READY | Complete W1–W8 evidence and release scorecard |

**Release decision: NO-GO / NOT RELEASE-READY.** Next marathons: M40 performance; M41 W2/W3; M42 W4/W5; M43 W6 plus bounded W7/W8 evidence; M44 W9 scorecard.

No Vercel deploy, production Neon/Blob mutation, live worker/queue, paid provider, OAuth publication or external publishing. Main only; no branches or PRs.


## CURRENT EXECUTION DASHBOARD — Marathon 40 (22 December 2026)

**Code SHA:** `69255420a985c13291ada67cb4c837e2e6048abc` (`main`).  
**CI #1985 / run `51042531071`: SUCCESS 3/3** (validate, browser-e2e, video-render).  
**Release posture: NO-GO / NOT RELEASE-READY.**

### Verified M40 results

- Rollup chunk isolation implemented. Build output: SceneCanvas 8.60 kB; three-addons 66.89 kB; three-core 549.03 kB / gzip 140.52 kB; app entry 248.15 kB; HTML panel 166.92 kB.
- Three.js core still exceeds 500 kB; Vite large-chunk warning remains. M40 performance work is PARTIAL; no warning-limit increase is accepted as a fix.
- CI #1985 validate, browser smoke and video-render jobs all succeeded. Render job completed canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification.
- Artifact RV-03 ID `17541231489`, 3,119,932 bytes, SHA-256 `66748c3bc596bbed564f903081195de65586f68fbb96724bf36cb0cb4c6b22fa`; lock artifact ID `17541196486`, 31,502 bytes, SHA-256 `87a2aba6d7759f0908e34436b37e3efe86bf01ab4c58963c00a6195a966a67a5`.

| Lane | Status | Required closeout |
|---|---|---|
| W0 | GREEN on code SHA | Exact-head CI after docs sync / freeze |
| W1 | AUTOMATED STRUCTURAL PASS | Preserve 3/9 crosswalk, 6/9 mapped-only, 9/9 item-level-unverified limits |
| W2 | PARTIAL | Admin/teacher journeys, axe/accessibility-tree, keyboard/focus, save/reopen/recovery |
| W3 | PARTIAL | Browser-engine, offline/network, touch, privacy and learner-progress isolation |
| W4 | PARTIAL — synthetic | Broader injected WebGL/GLTF lifecycle coverage; no physical GPU claim |
| W5 | AUTOMATED RENDER/STREAM PASS | Cue/caption/checkpoint parity and evidence manifest |
| W6 | PARTIAL | Immutable W1–W8 evidence aggregation and digest verification |
| W7 | SIMULATED-PASS / PARTIAL | Local CAS/worker simulation only; no live storage or worker claim |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 against fake storage; production flags OFF |
| W9 | NOT RUN / NOT READY | Complete W1–W8 evidence and release scorecard |

### Next marathon sequence

- M41: W2 complete authoring UX journeys and accessibility automation.
- M42: W3 learner safety matrix plus W4 WebGL/GLTF lifecycle regression expansion.
- M43: W5 media parity and W6 immutable evidence aggregation.
- M44: W7 local Blob/CAS and worker-process race/recovery simulations, then bounded W8 RV-05.
- M45: W9 scorecard, exact-head freeze and GO/NO-GO.

Parallelize independent audit/test work; serialize shared-file integration directly to `main`. No branches/PRs, Vercel deployment, production Neon/Blob writes, live workers/queues, paid providers or external publishing. Simulated results must remain explicitly labelled.


## MARATHON 41–45 IMPLEMENTATION DELTA — 22 December 2026

**Latest code head:** `8adcbe2f3541cbeb2d59d39812bb59781c62b7ab`.  
**CI #1992 / run `51045884732`: PENDING** at documentation time. The new code/test work is not accepted until this exact head's validate, browser-e2e and video-render jobs pass.

- **M41:** Added private project save/new/open/source-restoration browser journey and a visible form-control accessible-name check alongside keyboard and responsive viewport coverage. Await exact-head CI.
- **M42:** Existing tests cover learner-safe export without answer keys/explanations, offline practice with zero external requests, portable offline 3D package, GLB import and WebGL restore attempt. Chromium software-WebGL restoration can skip; physical devices and other engines are not verified.
- **M43:** Added canonical RV-03 cue/render mapping parity test (unique cue/sequence IDs, scene reference, timestamps, durations, elements and 75s total). Existing tests cover narration/checkpoint projection, learner-safe text, grading-key exclusion and audio timeline constraints.
- **M44:** Existing fake-storage tests cover ETag CAS races, lease restart/fencing, checkpoint resume, dependency/max-concurrency, cancellation/recovery, bounded retries and duplicate completion. Simulation only.
- **M45:** Existing release scorecard CLI rehashes artifact bytes and validates exact-head CI, lane-specific states, metadata, safe paths and zero critical/high defects.

| Gate | Current state |
|---|---|
| M41 | Implemented; exact-head CI pending |
| M42 | Automated Chromium coverage; partial for cross-engine/physical hardware |
| M43 | Parity assertion added; exact-head CI/render evidence pending |
| M44 | Simulation tests present; no live storage/worker evidence |
| M45 | Implemented but blocked by incomplete W1 and consolidated W1–W8 evidence |

W1 remains 3/9 dossier crosswalk-verified, 6/9 source-mapped only and 9/9 item-level content unverified. W2–W8 evidence is not yet a complete immutable exact-head bundle. **Overall NO-GO / NOT RELEASE-READY.** Production boundaries remain unchanged: no Vercel, Neon/Blob writes, live workers/queues, paid providers or external publication.



## EXACT-HEAD STATUS — 22 December 2026

**Main SHA:** `9b1d9b0b57563d6d083f942ec5367f996befe40d`  
**CI #1994 / run `51048678846`: PASS 3/3.**

| Gate | Latest verified state | Notes |
|---|---|---|
| validate | PASS | Dependency/security gate, API helper tests, TypeScript typecheck and build passed |
| browser-e2e | PASS | 14 passed, 2 skipped; save/new/reopen/source restoration and accessible-name checks included |
| video-render | PASS | RV-03 render/metadata/frames and RV-04 75s audio/video verification passed |
| M40 bundle | PARTIAL | three-core 549.03 kB still triggers Vite's >500 kB warning |
| W1 | PARTIAL | 3/9 crosswalk-verified; 6/9 source-mapped only; 9/9 item-level content unverified |
| W2 | PARTIAL | Latest Chromium test flow passes; wider Admin/teacher recovery and accessibility audit outstanding |
| W3–W4 | PARTIAL | Two skips; no physical GPU/device or cross-engine proof |
| W5 | AUTOMATED PASS | Cue/render parity and render stream checks pass |
| W6 | PARTIAL | Full immutable W1–W8 evidence bundle not assembled |
| W7–W8 | SIMULATION ONLY | Fake storage/worker tests; no production activation |
| W9 | BLOCKED / NOT RUN | W1–W8 evidence prerequisites incomplete |

Artifacts from run #1994: RV-03 ID `17543355805` (3,119,932 bytes; ZIP SHA-256 `dca1e29215ef6bd82dfcc502985930de37c415a9c54ba6b896af8da050c49b1f`); render-lock ID `17543540623` (31,502 bytes; ZIP SHA-256 `5a9b7cc9b932a5b98166e3ccb7ff1ed6d3b43f2505d67a11e1c6f36fc0e57c8d`). RV-04: 75s audio + 75s video, 15 audio cues.

**Release: NO-GO / NOT RELEASE-READY.** Do not interpret green CI as full UAT or deployment approval. Production boundaries remain: no Vercel deployment, production Neon/Blob writes, live workers/queues, paid providers or external publishing.


---

## CURRENT EXECUTION DASHBOARD — Marathon 46 (22 December 2026)

**Exact code SHA:** `6aa055bf1513dc0220e01494a7c35697fb0ae0e9` on `main`.  
**CI #2025 / run `51058163879`: SUCCESS 4/4 jobs.**  
**Release scorecard:** `TECHNICAL-READY`, `unresolvedCount: 0`, no scorecard errors.

| Job / lane | Verified result | Boundary / remaining work |
|---|---|---|
| W0 / validate | PASS; 274 tests, 0 failures; dependency security, typecheck and build pass | New documentation commit requires its own exact-head CI |
| W0 / browser-e2e | PASS; 17 passed, 0 failed, 0 skipped | Chromium run only; no cross-engine certification inferred |
| W0 / video-render | PASS; Remotion checks, RV-03 render/frames/metadata and RV-04 audio/video stream verification | Automated render evidence, not independent visual sign-off |
| W1 | AUTOMATED STRUCTURAL PASS; answer-key isolation PASS | 3/9 dossier crosswalk-verified; 6/9 source-mapped only; 9/9 item-level content not independently verified; report review signals remain |
| W2 | Chromium editor save/new/reopen/source restoration and failure-recovery journeys PASS in the 17-test suite | Accessibility-tree/axe and broader cross-engine coverage remain bounded |
| W3 | Learner-safe export, answer-key separation and offline/browser assertions included in CI | Physical device, assistive-technology and full cross-engine claims remain unverified |
| W4 | Synthetic WebGL context restoration and resource lifecycle assertions included in CI | No physical GPU/device certification; synthetic skips/limits must remain disclosed |
| W5 | RV-03/RV-04 automated media and stream acceptance PASS | No independent human/visual approval claim |
| W6 | Immutable W1–W8 evidence bundle generated; SHA-256 digests recomputed and verified | Bundle is exact-head evidence, not proof of live service operation |
| W7 | Local deterministic Blob/CAS and worker simulations represented in evidence | No live private Blob, autonomous production worker, or production activation |
| W8 | Bounded simulated RV-05/orchestrator evidence represented in evidence | Production feature flags remain OFF |
| W9 | PASS — `TECHNICAL-READY` | Technical scorecard only; deployment remains separately disabled |

### Exact-head evidence and artifacts

- CI run: https://github.com/koenbroto25/edu3d-studio/actions/runs/51058163879
- Release evidence artifact ID: `17548250585`; 9,628 bytes; ZIP SHA-256 `cfcdd758b303c568e95df49aa42a3504d2a3e8076d81988b1e4b46179a80e9f2`.
- RV-03 artifact ID: `17547940439`; 3,119,932 bytes; ZIP SHA-256 `5e023223dd8c25a37468ecdd8fa1b24e0f3117fdc36899f228082b6dc5bad03b`.
- Validate evidence artifact ID: `17547845643`; 15,404 bytes; ZIP SHA-256 `7ca6613456277e07c5fa4e115fecac8f6784f46f43375e9d609e4f22a0131e55`.

### Three.js chunk optimization

- `three-core`: 221.41 kB; `three-renderer`: 351.55 kB; `three-addons`: 66.93 kB; `SceneCanvas`: 8.68 kB.
- No emitted chunk exceeds the unchanged 500 kB warning threshold.
- **OPEN:** Rollup still reports `three-renderer -> three-core -> three-renderer`. The chunk-size blocker is closed for this build, but circular dependency/chunk warning cleanup is not closed. Do not increase the warning limit or claim a warning-free build.

### Finalization decision

**Technical scorecard: READY on SHA `6aa055bf1513dc0220e01494a7c35697fb0ae0e9`.**  
**Repository release/deployment: NOT AUTHORIZED / NOT DEPLOYED.**

No Vercel deployment, production Neon/Blob mutation, live worker/queue activation, paid provider call, OAuth publication, or external publishing was performed. W7/W8 remain simulation-only. W1 retains its source-verification limitations. The subsequent roadmap/status documentation commits must trigger and pass exact-head CI before the documentation freeze is considered verified.

### Next execution

1. Re-run all four CI jobs on the final documentation SHA.
2. Investigate the Three.js circular chunk warning using the current emitted dependency graph; preserve the 500 kB warning threshold and current chunk-size improvements.
3. If the circular warning can be removed without bundle regression, integrate the smallest safe change on `main`, then re-run exact-head CI and W9.
4. Keep production deployment, database/storage writes, live worker activation and external publishing disabled.


## FINALIZATION RECONCILIATION — 22 December 2026

This section is the authoritative current disposition and supersedes older release-posture statements above it.

### Verified repository state
- `main` documentation HEAD before this reconciliation: `bf4fac98e2618cb0a3d3f17d8098b02b293da253`.
- Latest code/evidence SHA: `6aa055bf1513dc0220e01494a7c35697fb0ae0e9`; CI #2025 / run `51058163879` passed all 4 jobs: validate (274/274), Chromium E2E (17/17), video-render, and W9 scorecard.
- W9 result `TECHNICAL-READY` applies only to the exact code SHA above. It is not a blanket production release approval.
- W1's machine report still records 3/9 chapter dossiers crosswalk-verified, 6/9 source-mapped only, and 9/9 item-level content claims not independently verified. Preserve those confidence labels; do not publish unverified claims as confirmed curriculum content.
- Build output remains below the unchanged 500 kB chunk warning threshold, but Rollup emits `Circular chunk: three-renderer -> three-core -> three-renderer`. This warning is OPEN. No warning threshold was raised.

### CI evidence gap
The two documentation commits `9de6e6410b9328ec24181d2604e6a03295a6d144` and `bf4fac98e2618cb0a3d3f17d8098b02b293da253` do not have an associated push or pull-request workflow run visible through the GitHub Actions run lookup. Therefore the exact documentation HEAD is not yet CI-verified. This reconciliation is submitted through a pull request specifically so the repository's pull-request CI can validate the final documentation snapshot.

### Vercel preparation — no deployment triggered
Existing Vercel project `edu3d-studio` is `prj_GsC3AqqLsm9ophsMMwCQnBS9gaFv` in team `apphubsite`. Project settings have been aligned with repository CI:
- Framework: Vite.
- Node.js: `22.x` (matches GitHub Actions).
- Install command: `npm ci`.
- Build command: `npm run build`.
- Output directory: `dist`.
- Repository root is the project root (Vite config and package manifest are at repository root).
- Deployment Protection SSO remains enabled; it has not been weakened.
- Existing Vercel deployment history shows previous canceled attempts; no current production deployment was confirmed.
- Vercel project lookup by repository returns no Git-linked project association. The existing project can still be deployed from an explicit GitHub source SHA using Vercel's deployment API, but automatic Git push integration must not be assumed.

### Release / deployment gate
**Current decision: HOLD — NOT FINAL / NO PRODUCTION DEPLOYMENT.**

Required before a deployment:
1. Pass all four CI jobs on the exact final main SHA, including the documentation reconciliation.
2. Resolve the Three.js circular-chunk warning, or explicitly accept it as a documented non-blocking warning only after dependency graph review and a passing exact-head bundle comparison. Never raise the 500 kB threshold to hide it.
3. Keep W1's unverified academic content clearly labelled and excluded from any claim of full curriculum verification.
4. Create a Vercel Preview deployment from the exact CI-passing SHA, inspect build logs, then validate sign-in, protected APIs, asset upload/read, and core editor journeys without exposing secrets.
5. Only after Preview acceptance, stage/approve Production deployment. Do not silently promote a Preview build to Production.

No Vercel deployment, production Neon/Blob mutation, live worker activation, paid provider call, OAuth publication, or external publication was performed in this reconciliation.


## CURRENT EXECUTION DASHBOARD — Marathon 49 (23 December 2026)

**Exact code SHA:** `d6a2803a26157d2c06e3e8a7899f854a4d44e4a4`  
**CI #2045 / run `51227035901`: SUCCESS 4/4** (`validate`, `browser-e2e`, `video-render`, `release_scorecard`).  
**W9:** `TECHNICAL-READY`, `unresolvedCount: 0`, errors 0, automated critical/high findings 0.

### Verified results

- Unit: 274/274 passed, 0 skipped.
- Browser: 17/17 passed, 0 skipped (Chromium).
- W1 content report v1.1.0: 9/9 structural pass; 31/31 source references resolved; 9/9 answer-key isolation pass; 27 lessons; 29 assessment items; 36 online sessions. Source confidence remains 3/9 crosswalk-verified, 6/9 source-mapped only; 9/9 item-level content claims unverified.
- W2: Admin save/new/reopen and transient save-failure recovery; keyboard reachability and narrow viewport containment passed.
- W3: learner-safe offline export, answer-key isolation, project reopen and revision-scoped progress passed using browser simulation.
- W4: synthetic WebGL context-loss/restore, nested texture restoration, resource disposal and Chromium software-WebGL tests passed.
- W5: deterministic Remotion render, frame snapshots, RV-03 metadata and RV-04 audio/video streams passed.
- W6: immutable W1–W8 evidence bundle and SHA-256 verification passed.
- W7: local fake Blob/CAS, ETag contention, lease fencing/recovery and bounded retry simulations passed; production workers remain disabled.
- W8: bounded dependency-gated RV-05 DAG simulation with retry and terminal idempotency passed on fake storage.
- W9: technical scorecard PASS; no unresolved automated findings.

### Evidence references

- CI: https://github.com/koenbroto25/edu3d-studio/actions/runs/51227035901
- Release evidence artifact: `17618716878` — SHA-256 `ec16615bb4d2e35a77d09a487369bba9d0a14e3c772b8e147e9535970ef0b452`.
- W1/validate artifact: `17619125173` — SHA-256 `4529ea3d3022eae026f7cd0b84da1b1eebb0d1abf7297f313c2759b700287296`.
- Browser artifact: `17619195328` — SHA-256 `42c098f947c68a27a538ad31fe0be7a6b8c7ba6f72ede80f628f040cb3dc97b1`.
- RV-03/RV-04 artifact: `17619245286` — SHA-256 `fc6309bee3ad0870372bcb0bc3fff1341c069225b3c85492f3992cb758a1fdd0`.

### Current policy and boundaries

The 21 December **NO EXTERNAL APPROVAL DEPENDENCIES** policy supersedes older rows requiring teacher/reviewer sign-off, physical devices, private-Blob credentials, authenticated Preview UAT or product-owner pilot approval as technical prerequisites. These are not active blockers. Simulated results remain labelled as simulated; item-level source correctness is not inferred from structural lint. W7/W8 do not imply live storage or production workers.

Existing Vercel Preview is SSO-protected and was built from source SHA `963194dd18eb16c4f6153be4c50a4e43fde80459`; it is not asserted to be the current exact `main` SHA. No Production deployment/promotion or production mutation was performed.

### Remaining work (non-blocking quality backlog)

1. Improve deterministic item-level source verification; preserve `UNVERIFIED-SOURCE` for claims without a direct match.
2. Add supported non-Chromium browser coverage where practical; keep device emulation clearly labelled.
3. Maintain W7/W8 flags OFF unless a separately authorized live-runtime phase is undertaken.
4. Review the non-blocking GitHub Actions Node 20 deprecation and third-party Rollup annotation notices.
5. Re-run exact-head CI after the documentation update; this docs SHA must be independently verified.

**Disposition:** automated W0–W9 technical scorecard PASS on code SHA `d6a2803a26157d2c06e3e8a7899f854a4d44e4a4`. The documented limitations are not concealed and are not external-approval blockers.


## MARATHON 50 — CURRENT EXACT-MAIN ACCEPTANCE (23 December 2026)

**Current main SHA:** `0b06b0302ca1f081d6171d9a61a4431ef42763e2`  
**CI #2046:** [SUCCESS](https://github.com/koenbroto25/edu3d-studio/actions/runs/51244135766) — all four jobs PASS.  
**CI #2045:** [SUCCESS](https://github.com/koenbroto25/edu3d-studio/actions/runs/51244125907) — all four jobs PASS on preceding docs commit.  
**W9 scorecard on current exact SHA:** `TECHNICAL-READY`, `unresolvedCount: 0`, `errors: []`.

### Exact-head evidence summary

- Unit: **274 passed, 0 failed**.
- Chromium E2E: **17 passed, 0 failed**.
- Dependency audit: **0 vulnerabilities**.
- Typecheck and application build PASS.
- Three.js chunks: runtime 490.90 kB; math 74.55 kB; loaders 7.60 kB; addons 66.97 kB. No circular-chunk warning; no chunk above 500 kB.
- Remotion renderer tests, typecheck, build, acceptance render, snapshots, RV-03 metadata and RV-04 audio/video stream verification PASS. RV-04 audio/video duration both 75 seconds.
- Release evidence bundle regenerated and all CI/W1–W8 evidence digests recomputed.

### W1 exact report

`edu3d-g04-content-quality` v1.1.0, deterministic:
- 9/9 chapters structural PASS; 0 structural failures.
- 31/31 source references resolved; 9 pinned source documents.
- 9/9 answer-key isolation PASS.
- 27 lessons; 29 assessment items; 36 online sessions; 12 teacher-clinic sessions.
- 3/9 chapter dossiers crosswalk-verified; 6/9 source-mapped only.
- 9/9 chapters remain draft / item-level academic content unverified.
- 21 assessment-alignment review signals remain visible. Do not suppress these or treat them as academic verification.

### Evidence artifacts (CI #2046)

| Artifact | ID | SHA-256 |
|---|---:|---|
| release-readiness-evidence | 17624424432 | `83f7c7046226a790db1aee06fd2ae75f24a1cd06655c3f86e11ce33c0f023ce4` |
| validate-evidence | 17625534525 | `5a62738dea22fbfa841213e2aaa905bb7370465c5d9490ad2ec191b0b87339b0` |
| browser-evidence | 17625167876 | `8e69a11c2c83fa96d9c34580c1164025d50d2fefcbb0a9e45a278b4ad36c7678` |
| rv-03-remotion-acceptance | 17626286490 | `6c99d90a0c6172aaab9d652144591cba7d0c6988ae42a535ccf2fc71f9c234c0` |
| video-render-package-lock | 17626407362 | `b8e8810cc784707520fd9bd8f44a044fe29a94da0ee2b1cf32062141238a81ff` |

### Policy and release boundary

The 21 December **NO EXTERNAL APPROVAL DEPENDENCIES** policy supersedes older manual-UAT / reviewer / physical-device / private-Blob credential requirements as technical gates. W7/W8 remain simulated only. Existing Vercel Preview remains SSO-protected and was not redeployed from this main SHA. No Production deployment or production mutation occurred.

### Remaining quality backlog (not CI blockers)

1. Item-level W1 source verification; retain `UNVERIFIED` until supported.
2. Non-Chromium browser coverage where supported.
3. Keep live W7/W8 worker/storage flags OFF absent a separate runtime authorization.
4. Review Node 20 action deprecation and upstream `punycode` / `url.parse()` warnings.

**Current disposition:** W0–W9 automated technical acceptance PASS on exact main SHA above. Academic content limits remain explicit. Production deployment is separate and has not been performed.


---

## CURRENT AUTHORITATIVE DASHBOARD — CI #2063 (23 December 2026)

**Canonical branch:** `main`  
**Exact code + documentation SHA tested:** `5ac28e0882da67e4590b0c22cc62821d8435a96d`  
**CI:** [#2063 / run 51287683441](https://github.com/koenbroto25/edu3d-studio/actions/runs/51287683441) — terminal SUCCESS, 4/4 jobs PASS.

| Lane / job | Exact result | Remaining boundary |
|---|---|---|
| W0 validate | PASS; 274 unit tests, 0 failed/skipped; dependency audit 0 vulnerabilities; typecheck/build passed | New documentation HEAD must be retested |
| W2/W3 browser | PASS; 17 browser tests, 0 failed/skipped | Chromium automation only; no cross-engine/physical-device/human screen-reader certification |
| W4 Three.js | Synthetic lifecycle/context-restoration coverage included in automated validation | Synthetic tests are not physical GPU/device acceptance |
| W5 media | RV-03 render/snapshots and RV-04 audio/video stream verification PASS | Automated render proof, not human pedagogical/media approval |
| W6 evidence | Immutable exact-head W1–W8 evidence bundle generated; SHA-256 checks verified | Artifact retention is time-limited |
| W7/W8 worker | Deterministic simulation evidence included | Production worker/storage flags remain OFF; no live runtime acceptance claimed |
| W9 release | PASS — `TECHNICAL-READY`, unresolved 0, errors 0 | Technical scorecard only; deployment remains separate |

### W1 report — exact CI #2063

- 9/9 chapters structural PASS; 0 structural failures.
- 8/9 section-level crosswalks verified; 1/9 source-mapped-only (M09).
- 9/9 chapters remain item-content-unverified.
- 31/31 source references resolved; 9/9 answer-key isolation checks pass.
- M03 CP-versus-essential-material scope discrepancy remains; working ceiling 100.
- M07 Q07 remains HOLD and excluded from learner assets/scoring.
- 21 alignment review signals remain open.

### Release evidence artifacts

| Artifact | ID | SHA-256 |
|---|---:|---|
| release-readiness-evidence | `17644006121` | `9cf34e40c6bdfbbb616da55cd6321a4be5f030018f3724860d632a0ac21437e9` |
| validate-evidence | `17641584220` | `ca668912fa134fbdea9b3463d92933ddbe5ed909e631079b4f50a8cb00dd2d74` |
| browser-evidence | `17642603498` | `237c3d9c3efb0d85e8db07b4843909fd7a6de66d3e6689cc4b21b1b7226896d2` |
| RV-03/RV-04 acceptance | `17642438680` | `d1d883e0c701d4e0d5a80553c0649d4e3ce1944f423ea1ba990ad6336373a543` |
| video-render package lock | `17642193933` | `76eee34de9de0c5f06adc7e807e990646597f1a604c6afbe13821225fd9fd632` |

**Current disposition:** `TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`. No Vercel deployment, production data/storage mutation, live worker activation, paid provider call, OAuth publication or external publishing occurred. The next docs commit requires a fresh exact-head CI run.


## MARATHON 67 — Product-first status matrix (23 December 2026)

**Baseline main SHA:** 8e5974eaa32ed3f254f8bcf2bf15bb3bddf5ea12; CI #2066 / run 51342870874 SUCCESS, 4/4 jobs.

| Track | Current status | Release interpretation |
|---|---|---|
| Engineering automation | PASS on baseline exact SHA | CI #2066 validates that commit only; rerun after this documentation commit |
| Product workflows and user-facing acceptance | ACCEPTANCE PENDING | Assess independently against Admin/role/content/review/project/learner/3D/media journeys; only actual product gaps remain blockers |
| Human content review lifecycle | PRODUCT REQUIREMENT | Must function, including status controls, comments, revision, approval, audit and publication guard |
| G04 academic/content review | CONTINUOUS REVIEW | M03/M09/Q07, 21 signals and item-level verification are post-product backlog, not product blockers |
| Deployment | NOT DEPLOYED | Separate explicit authorization; no deployment is implied |

## PRODUCT-FIRST RELEASE POLICY — 23 December 2026

**Authority:** this policy is the current product-release decision and supersedes older roadmap, status, acceptance, and release-report wording that treats unfinished academic-content review as a product-release blocker.

### Decision

Edu3D Studio is finalized as a product independently of whether every lesson, question, answer key, or curriculum crosswalk has already received final human academic approval. The immediate objective is to finish the application and its operational workflows first. Initial curriculum/material records are pilot or working content used to exercise the application; they are not represented as a complete, fully approved student curriculum.

### Two independent completion tracks

1. **Product completion (release track):** application capabilities, role-based workflows, authentication/authorization, project and workspace lifecycle, content authoring and revision, human review/approval, publication controls, learner-safe delivery, 3D/media workflows, reliability, security, accessibility, and exact-head engineering evidence. Product gates are judged against observable product acceptance criteria.
2. **Content assurance (continuous operations track):** source crosswalks, curriculum interpretation, item-level correctness, distractor quality, answer keys, lesson completeness, and human academic sign-off. These may continue after product completion and may receive new items indefinitely.

### Release-gate rules

- M03 scope reconciliation, M09 integration mapping, M07 Q07 review, the 21 alignment review signals, and item-level review of the nine G04 chapters are CONTENT BACKLOG, not product-release blockers.
- Preserve their honest content states (DRAFT, REVIEW_REQUIRED, HOLD, UNVERIFIED, or equivalent). Do not silently promote unreviewed content to approved.
- A content record that is not approved must not be published to learners where approval is required. The application must enforce and visibly communicate this state.
- The human-review lifecycle itself is a product requirement: draft/submission, reviewer assignment or queue, comments, requested changes, resubmission, approval/rejection, version history, audit trail, and controlled publication/unpublication must work according to the product's role model.
- A new or revised content item needing review after launch does not reopen product finalization. It remains an ordinary content-operations task.
- A defect in the application's review, permission, versioning, audit, or publication controls remains a product defect and can block product acceptance. A factual or pedagogical defect confined to an individual content item does not.
- Do not mark academic content as verified merely to obtain a green release scorecard. Product readiness and content approval must be reported separately.

### Required product acceptance

The product track must demonstrate end-to-end workflows for Admin and other supported roles: sign-in and access control; user/role/workspace management; project creation, save, reopen and recovery; content create/edit/version/review/approval; source and asset management; learner-safe publication and access; HTML/3D/video creation and export; progress/data isolation where applicable; error handling; and security/privacy controls. Automated CI is necessary evidence, not a substitute for product workflows that have not actually been exercised.

### Reporting vocabulary

Report three independent statuses:
- PRODUCT: IN_PROGRESS, ACCEPTANCE_PENDING, or FINAL based only on product criteria.
- CONTENT: CONTINUOUS_REVIEW with per-item approval states; never use this to downgrade a finalized product.
- DEPLOYMENT: NOT_DEPLOYED until a separately authorized deployment is actually completed and verified.

A technical CI scorecard such as TECHNICAL-READY is engineering evidence, not by itself a declaration that the complete product has passed every user-facing acceptance journey. Conversely, incomplete content review is not evidence that the product is unfinished.

### Execution priority

1. Close product-critical implementation and acceptance gaps.
2. Verify the review/approval/publication lifecycle and prevent unapproved material from reaching learners.
3. Run regression and exact-HEAD CI on the final documentation/code SHA.
4. Update roadmap, status matrix, master implementation plan, release report, architecture and QA contracts consistently.
5. Continue M03/M09/Q07 and other academic reviews as post-product content operations.

No deployment, production data/storage mutation, live worker activation, paid provider call, OAuth publication, or external publishing is authorized by this policy. Deployment remains a separate explicit decision.

## PRODUCT-FIRST ACCEPTANCE AUDIT — 23 December 2026 (authoritative latest)

**Audited SHA:** `0163187a09b92532346ec9477e35794f5633d958`. CI #2068 / run `51347629957` completed SUCCESS, 4/4 jobs PASS (validate, browser-e2e, video-render, release_scorecard). The canonical `main` ref was verified at this SHA before the audit.

**Disposition changes:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`. Do not call the product FINAL based on CI alone.

The source audit found product blockers: (PFA-01) no end-to-end human review lifecycle; (PFA-02) G04 learner-player export is generated without an approved-state publication guard; (PFA-03) authorization principal currently supports admin/service rather than a complete author/reviewer/teacher/learner role model; (PFA-04) no demonstrated Admin user/membership/reviewer provisioning journey; (PFA-05) private project/revision API exists but the primary workspace does not demonstrate the full cross-role create/save/reopen/recovery lifecycle; (PFA-06) learner delivery is static-export/local-progress centric with no demonstrated authenticated learner assignment/progress service; (PFA-07) full portable 3D and real-device acceptance remains incomplete.

These are application/workflow defects and therefore product blockers. M03/M09/Q07, 21 alignment signals and item-level G04 academic review remain continuous content operations and are not release gates. G04 pilot material must not be represented as approved. The full evidence and closure criteria are in `docs/qa/PRODUCT_FIRST_ACCEPTANCE_AUDIT_2026-12-23.md`.

**Immediate next execution:** implement PFA-01–PFA-04 (authorization, review state machine, audit trail and deny-by-default publication control), then integrate project/learner/3D acceptance. No deployment or production mutation was performed or authorized.


## Parallel implementation checkpoint — 23 December 2026

**Source SHA at checkpoint:** `22ff043e3240a03b73fb7e4df56f77a03fcaf96c` (CI #2070 was started for this SHA; see Actions run evidence). The pure domain review lifecycle now has automated transition tests. G04 learner packages are explicitly preview-only in the browser and visibly labelled unapproved; there is no client-side “published” escape hatch. These are partial closures only: PFA-01 still needs authenticated persistence/UI, reviewer identity and durable audit; PFA-02 still needs server-owned approval state and a protected publication endpoint. Do not call either complete.

**Next parallel lanes:** (A) authenticated review API and membership role model, (B) Admin workflow UI and workspace provisioning, (C) project lifecycle and revision/recovery acceptance, (D) learner access/progress scope decision, (E) Three.js portability/device acceptance. No production data migration or deployment in this checkpoint.


## Product-first parallel checkpoint — 23 December 2026

**Source SHA:** `48739abfd727cca85e5f503c02e7d84f75a8c6a3`. Implemented: content-review domain state machine/tests; G04 browser export restricted to explicit, visibly marked preview; project revision restore as a new revision with ownership preservation and ETag conflict protection; UI restore action and E2E coverage. CI for this SHA and subsequent documentation-only updates must be verified independently.

**Neon schema discovery:** current membership role constraint permits owner/admin/editor/viewer/student, not reviewer. The reviewer-role + content_reviews schema migration was prepared, applied only to a temporary test branch, verified by catalog query, then discarded. No production schema/data mutation. The SQL is retained under `db/migrations/` for later controlled rollout.

**Remaining parallel lanes:** authenticated review persistence/queue and role-aware access; Admin membership provisioning; learner delivery scope and progress controls; full restore conflict/isolation acceptance; portable 3D offline package and physical device acceptance. M03/M09/Q07 and item-level academic review remain continuous content operations.

## MARATHON 68 — exact-head status reconciliation and next implementation wave (23 December 2026)

**Pre-work HEAD:** `d56a65312e36635f42a32ef1c8b942361c0ea990` (main; verified before edits).
**Exact-head CI:** [#2078 / run 51368895276](https://github.com/koenbroto25/edu3d-studio/actions/runs/51368895276) — terminal SUCCESS, all four jobs PASS on the pre-work HEAD.
**Jobs:** validate PASS; browser-e2e PASS; video-render PASS; release_scorecard PASS. Prior exact-code test counts remain 282 unit/helper, 18 browser E2E and 15 renderer tests from code SHA `4a69d51e90316c009d190e081b37e1b56d5d2860`. The newer `d56a653...` commit is documentation-only.
**Branch controls:** main only; branch protection verified disabled.
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.

### Pre-work alignment and scope

Read current `AGENTS.md`, `docs/PRODUCT-FIRST-RELEASE-POLICY.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/MASTER_IMPLEMENTATION_PLAN.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/API_INVENTORY.md`, `docs/qa/PRODUCT_FIRST_ACCEPTANCE_AUDIT_2026-12-23.md` and `docs/qa/MARATHON-EXECUTION-LOG-2026-12-23.md`. The active policy says content-item academic sign-off is continuous assurance, but the product's human review lifecycle, permission model, approval/publication guard and safe learner delivery remain product requirements.

This checkpoint only reconciles documentation and acceptance sequencing. It does not claim new product code or close PFA gaps. No branch/PR, deployment, production DB/storage mutation, production migration, live worker activation, paid provider call, OAuth publication or external publishing was performed.

### Exact product work remaining

| Priority | Workstream | Observable implementation/acceptance required | Status |
|---|---|---|---|
| 1 | PFA-03 identity and capability boundary | Verify server-side Neon Auth JWT/JWKS; map active membership to explicit owner/admin/author/reviewer/learner capabilities; deny unknown/suspended users; enforce every project/asset/job/AI/review/publication route; cross-workspace IDOR and self-approval tests. Never trust client-supplied user/workspace/role. | OPEN |
| 2 | PFA-04 Admin provisioning | Admin-only invite/bootstrap, membership activation, role assignment/change, suspension/reactivation, workspace membership management and audit events; test unauthorized Admin actions and lifecycle edge cases. | OPEN |
| 3 | PFA-01 durable human review | Persist review aggregate and immutable event history; submit/queue/assign/comment/request-changes/resubmit/approve/reject; reviewer cannot approve own submission; version/revision binding; authenticated reviewer queue and author status UI. | DOMAIN LOGIC ONLY; API/UI/PERSISTENCE OPEN |
| 4 | PFA-02 publication safety | Server-owned publication record tied to exact approved content revision; deny-by-default package generation/access; approve-only learner package, unpublish/revoke and stale-revision invalidation tests. Client preview remains visibly preview-only. | PARTIAL; SERVER GUARD OPEN |
| 5 | PFA-06 learner delivery decision | Freeze supported contract: authenticated course/assignment/progress delivery, or explicitly static/offline export. Then enforce learner scope, attempt isolation, revoke, answer-key exclusion and progress behavior. | OPEN — CONTRACT DECISION + IMPLEMENTATION |
| 6 | PFA-07 portable 3D | Deterministic dependency/asset closure, checksums/provenance, fresh-context offline reopen, asset-missing failure paths, responsive/touch/browser matrix. Label emulation/synthetic coverage; do not claim physical-device acceptance from CI. | PARTIAL |
| 7 | W9 final acceptance | Run focused PFA suites, full four-job CI, reconcile artifact checksums and run W9 on final documentation/code SHA. Do not infer product acceptance from `TECHNICAL-READY`. | BLOCKED BY 1–6 |

### Integration order and parallel execution lanes

- Lane A (identity/security): define the server principal and capability registry first; then apply route-level guards and workspace scoping. This is the shared dependency and must be integrated before enabling non-admin roles.
- Lane B (Admin lifecycle): build provisioning and membership audit against Lane A's frozen principal contract.
- Lane C (review lifecycle): connect existing domain state machine to authenticated persistence, revision binding, queue and audit history using the same capability contract.
- Lane D (publication): implement server-side approved-revision check and revocation; consume review aggregate, never browser-supplied approval flags.
- Lane E (learner): choose static/offline vs authenticated delivery; build delivery and privacy tests only after publication contract is stable.
- Lane F (3D portability): independent asset-closure/offline-package work can proceed against frozen manifest/asset contracts; integrate after packaging tests are stable.
- Integration controller: serialize shared-file and shared-contract changes on main, run focused tests after each merge, then full CI; on failure diagnose logs and fix root cause before rerunning. Do not cancel active evidence jobs merely to reduce queue time.

### Current acceptance facts and limits

- W5 revision recovery guard is CI-verified at code SHA `4a69d51...`; revision restore rejects a snapshot from another workspace and preserves current owner/workspace metadata.
- CI #2078 proves that the pre-work documentation HEAD `d56a653...` is technically green across four jobs. The automated scorecard's zero unresolved findings do not represent the missing end-user journeys above.
- The current authorization API inventory still describes an admin/service principal in a single configured workspace. Existing Neon membership schema or a tested temporary migration is not proof that application requests authenticate and authorize multi-role users.
- The content-review state machine exists as domain logic, but durable authenticated persistence and queue/UI integration remain absent.
- Client G04 rendering remains preview-only. The server-owned publication state/guard has not been accepted.
- Learner delivery scope has not been finalized. The Three.js coverage is synthetic; portable offline package acceptance remains open.

### Next implementation gate

Start with PFA-03, not UI: inspect the current auth/JWKS and membership adapters, freeze principal/capability types, add pure authorization matrix tests, then guard every existing API route. Add end-to-end API tests proving unauthenticated, suspended, wrong-role, wrong-workspace and self-approval requests are denied. Only after these pass, implement Admin provisioning, durable review, and publication as dependent slices. No Neon production migration is authorized; any schema migration must be reviewed and validated in a disposable non-production environment first.

**Honest status after this checkpoint:** W0 exact-head pre-work CI PASS; W5 CI-VERIFIED; W1/W2/W3/W4/W6/W7 product acceptance remains OPEN/PARTIAL per the matrix above; W9 pre-work technical scorecard PASS but final post-documentation scorecard must be rerun. Product remains ACCEPTANCE_PENDING.



## Authoritative status update — Marathon 71 (24 December 2026)

**Verified main HEAD:** `6430b8b8dfe8494cf27414d27078d60623ace1c0`  
**CI #2116:** [run 51442852991](https://github.com/koenbroto25/edu3d-studio/actions/runs/51442852991) — SUCCESS, 4/4 jobs on exact HEAD.  
**Production schema:** both December 23/24 migrations applied to Neon project `edu3d-studio`, branch `main`, database `edu3d`; DB smoke PASS, test rows cleaned.  
**Current disposition:** PRODUCT=ACCEPTANCE_PENDING; CONTENT=CONTINUOUS_REVIEW; DEPLOYMENT=NOT_DEPLOYED.

| Gate | Current status | Evidence / remaining condition |
|---|---|---|
| PFA-01 schema | PASS | Production migration and catalog/smoke evidence recorded |
| PFA-02 membership audit | DB PASS / workflow PENDING | Need authenticated API/browser lifecycle evidence |
| PFA-03 content review | DB PASS / workflow PENDING | Need full submit/assign/change/resubmit/approve/reject/publish/unpublish lifecycle evidence |
| PFA-04 RLS enforcement | OPEN / HARDENING_PENDING | RLS flags on, PUBLIC revoked, but no policies; runtime roles reported BYPASSRLS; dedicated non-bypass role + transaction context + policy + negative DB tests not done |
| PFA-05 revision restore | IMPLEMENTED / ACCEPTANCE_PENDING | Need two-workspace authenticated restore and stale/concurrent revision tests |
| PFA-06 offline package | IMPLEMENTED / ACCEPTANCE_PENDING | Need fresh browser context offline reopen, answer-key exclusion and asset checksum verification |
| PFA-07 portable WebGL | PARTIAL / ACCEPTANCE_PENDING | Synthetic context test exists; touch/responsive automation and physical GPU/browser evidence pending |
| CI/W9 | PASS at starting HEAD | #2116 4/4; any new commit needs new exact-head CI |

### Security implementation gate

The runtime database path currently uses `neon(databaseUrl)` in review, admin membership and published-package APIs. The next code change must provide a common transaction-scoped DB context using only verified Principal fields; RLS policies must fail closed when context is absent. Create a dedicated least-privilege non-BYPASSRLS application role, separate from schema owner. Do not alter existing owner/service role attributes in place. FORCE RLS only after all affected API paths and SQL queries execute in the context wrapper and negative tests prove no cross-workspace access. No such DB or code change is claimed complete in this update.

Older rows below that say migrations were unapplied or production schema unchanged are historical snapshots, not current status.



## Marathon 72 — isolated PFA-04 RLS prototype (24 December 2026)

A Neon disposable branch `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`) was created from Production main. On that isolated branch only, a dedicated `edu3d_app` NO-BYPASSRLS role, workspace-scoped policies, FORCE RLS and least-privilege grants were prototyped for `content_reviews` and `workspace_membership_events`. Positive and negative checks passed: no-context deny-by-default, author own-row access, cross-workspace deny, unassigned-reviewer deny, Admin access, Admin-only audit insert/read, reviewer audit deny, and no UPDATE/DELETE privileges for audit events. Test rows were cleaned.

The corresponding source migration is `db/migrations/20261224_002_rls_enforcement.sql`. Evidence: `docs/qa/PFA-04-ISOLATED-RLS-VERIFICATION-2026-12-24.md`.

**Corrected PFA-04 status:** isolated policy prototype PASS; application transaction-context integration OPEN; Production RLS migration NOT APPLIED. The API still calls `neon(databaseUrl)` without a shared transaction-local verified Principal context, so `edu3d_app` is not yet safe to use as the production runtime. The existing `edu3d_authz_reader` / Neon Auth membership lookup must be preserved. No Production database or credential changes were made. No deployment was performed.

**Next blocking implementation:** build a transaction-bound Pool/client helper that begins a transaction, sets `app.user_id`, `app.workspace_id`, and `app.role` only from the already-verified Principal, runs all protected SQL on the same client, commits/rolls back, and releases the client. Convert review, membership and published-package routes and test context isolation, rollback, and API lifecycle before applying the role/policy migration to Production. Also add column/state-transition protection for review approval/publication fields.


## Marathon 73 — PFA-04 transaction-context foundation (24 December 2026)

| Component | Status | Evidence / blocker |
|---|---|---|
| Dedicated Principal transaction helper | IMPLEMENTED; unit tests added | `api/_lib/principal-db.ts`, `api/_lib/principal-db.test.mjs`; commits `673faf2`, `24b5c42` |
| Helper unit tests | PASS in CI #2127 API helper test step | Typecheck/build and other CI jobs were still running at last poll |
| Review API conversion | OPEN | Existing route not yet wired to the dedicated pool |
| Published-package conversion | OPEN | Existing route not yet wired to the dedicated pool |
| Membership + audit atomic transaction | OPEN | Must not split membership mutation from audit or grant broad cross-workspace access |
| Dedicated runtime credential | NOT PROVISIONED / NOT VERIFIED | `EDU3D_APP_DATABASE_URL` must authenticate as a non-BYPASSRLS runtime principal |
| Production RLS migration | NOT APPLIED | Keep gated until all protected routes and isolated integration tests pass |
| Deployment / physical device acceptance | NOT DEPLOYED / PENDING | Outside current source-only checkpoint |

Full checkpoint: `docs/qa/PFA-04-TRANSACTION-CONTEXT-2026-12-24.md`. PFA-04 remains PARTIAL and NOT LIVE-VERIFIED.


## Marathon 74 — PFA-04 integration status (24 December 2026; supersedes Marathon 73 checkpoint)

| Component | Status | Evidence / gate |
|---|---|---|
| Principal transaction helper | IMPLEMENTED | Direct login role check; transaction-local verified context; commit/rollback/release; owner/BYPASSRLS rejected |
| Review API | INTEGRATED | GET/POST use helper; advisory + row locks; assigned reviewer access preserved |
| Published-package API | INTEGRATED | Approval/revision verification uses helper before ZIP generation |
| Admin membership API | INTEGRATED | Membership change + audit insert in same transaction; advisory + row locks; audit failure rolls back |
| Neon Auth membership lookup | INTEGRATED SOURCE | Dedicated `EDU3D_AUTHZ_DATABASE_URL`; self-row RLS for `edu3d_authz_reader` |
| Migrations 002/003 | PASS — DISPOSABLE BRANCH | Exact source applied; role flags and privilege matrix verified; no Production apply |
| Role/workspace integration matrix | PASS — DISPOSABLE BRANCH | Admin, Author, Reviewer, cross-workspace, missing context, deny paths and rollback tested |
| Test fixture cleanup | PASS | Baseline restored: 1 workspace, 1 membership, 2 auth users, 0 reviews, 0 audit events |
| Production runtime URLs | BLOCKED / NOT PROVISIONED | `EDU3D_APP_DATABASE_URL` and `EDU3D_AUTHZ_DATABASE_URL` still require controlled secret provisioning |
| Production migrations 002/003 | NOT APPLIED | Requires separately authorized release step |
| Exact-head CI + W1–W8/W9 | PENDING FINAL DOC SHA | Must verify all four jobs on one SHA |
| Physical-device WebGL/touch + offline fresh-context | PENDING | Separate product acceptance evidence |
| Deployment | NOT AUTHORIZED / NOT PERFORMED | Remains disabled |

Evidence: `docs/qa/PFA-04-RLS-INTEGRATION-2026-12-24.md`; reusable test: `db/tests/pfa04_rls_integration.sql`. PFA-04 is source/disposable-branch PASS, not Production-live verified.



## Wave C — Production acceptance & product closure checkpoint (24 December 2026)

**Canonical source:** `main @ 43d4588e3250bf4e24a01277d94a9e52d26ca454`. All work in this checkpoint remains on `main`; no additional branch was created or used.

### Exact-head engineering evidence

- GitHub Actions [CI #2195](https://github.com/koenbroto25/edu3d-studio/actions/runs/51578237831) completed **SUCCESS, 4/4 jobs** on this exact SHA: `validate`, `browser-e2e`, `video-render`, and `release_scorecard` (W9).
- Validate evidence: **302 unit tests passed, 0 failed, 0 skipped**; dependency security gate, TypeScript check, and build passed.
- Browser evidence: **22 browser tests passed, 0 failed, 0 skipped**.
- Video evidence: **50 render/frame evidence files**; RV-03 MP4 metadata and RV-04 audio/video streams verified.
- Release evidence artifact: [release-readiness-evidence.zip](https://github.com/koenbroto25/edu3d-studio/actions/runs/51578237831) (artifact ID `17764354223`; SHA-256 `ea43d356aa9d0c52ab5368558ea4b4984629577dac56411fce72f1326b9c8dfb`). W9 passed; automated critical/high defect count is zero. This does not mean all possible defects are absent.

### Wave C lane disposition

| Lane | Result | Evidence / remaining boundary |
|---|---|---|
| C0 candidate lock | PASS | `main` and CI exact-head SHA agree: `43d4588e3250bf4e24a01277d94a9e52d26ca454`. |
| C1 deployment identity | PASS | Vercel Production deployment `dpl_DhZLfsYi5Mn95wcopUpvFkWnL1p9` is `READY`, alias `edu3d-studio.vercel.app`, source `main @ 43d4588e3250bf4e24a01277d94a9e52d26ca454`. This proves deployment readiness, not a successful live browser/API smoke on this pass. Public root/API endpoints were inaccessible to the available web inspection path; runtime logs/events were not available in this pass. |
| C2 live role journeys | OPEN — external acceptance | No authorized Admin/Author/Reviewer/Learner test identities were provided. CI Admin fixture coverage is not a substitute for all real Production role journeys or an authorized learner download. |
| C3 UX/accessibility | PARTIAL PASS | W2: 22 Chromium browser tests; Admin private revision save/reopen and recovery; keyboard reachability and narrow viewport containment. No human screen-reader certification, complete role-by-role review, or full desktop/tablet/mobile usability sign-off is claimed. |
| C4 content quality (W1) | PARTIAL PASS | 9/9 chapters structurally pass; 8 crosswalks verified; 1 source-mapped only; answer-key isolation 9/9. Item-level content in all 9 chapters remains unverified. |
| C5 runtime/security | PARTIAL PASS | Production RLS acceptance is documented in `docs/qa/PRODUCTION-RLS-ACCEPTANCE-2026-12-24.md`; exact-head CI and fail-closed API tests pass. This pass did not perform authenticated live role/API journeys or inspect protected Vercel runtime configuration/logs. No Production DB mutation or migration was performed. |
| C6 offline/3D/workers | PARTIAL PASS | W3 privacy/offline and W4 software WebGL/context lifecycle pass in browser automation. W7 is simulated with fake Blob/CAS and workers remain disabled; W8 is bounded DAG simulation with fake storage. Physical Android/iOS GPU testing and Production worker execution remain open. |
| C7 evidence/release | PASS (engineering) | W1–W8 exact-head bundle and W9 scorecard pass on `43d4588e3250bf4e24a01277d94a9e52d26ca454`; all four CI jobs pass. Product sign-off remains blocked by external acceptance items above. |

### W1–W8 qualifications

- W1: automated structural/source checks pass with the content limitations above.
- W2: Chromium automation only; no human assistive-technology certification.
- W3: learner privacy and offline behavior browser-simulated.
- W4: software WebGL and synthetic context-loss/restore events; no physical GPU claim.
- W5: media QA pass; 50 evidence files and RV-03/RV-04 verification.
- W6: evidence aggregation pass on exact SHA.
- W7: simulated worker/lease/CAS behavior; Production workers disabled.
- W8: bounded orchestration simulation on fake storage.
- W9: release scorecard job passed on exact SHA.

### Wave C exit decision

**Engineering CI and deployment readiness: PASS. Product final acceptance: OPEN.** Do not label the entire Wave C or product as 100% complete while live role journeys, full human accessibility review, item-level content verification, and physical-device WebGL remain unverified. The available runtime inspection path could not independently establish live endpoint health for this exact deployment; do not infer a live-smoke PASS from Vercel READY alone.

### Required closeout actions

1. Run an authorized live role acceptance session for Admin, Author, Reviewer and Learner, including one approved learner package download and positive/negative workspace access checks.
2. Complete human keyboard/screen-reader review and role-specific UX review across desktop, tablet and mobile; record findings and retest.
3. Review all 9 chapters and assessment items against their source documents; resolve the one source-mapped-only crosswalk and all 9 unverified item-content flags.
4. Test GLB/WebGL and context restoration on actual Android and iOS hardware. Keep Production workers disabled until separately authorized operational acceptance.
5. Re-run a public live smoke against the exact deployed SHA using a reachable browser/runtime inspection path; inspect console/network and API behavior. Then update this record with verifiable request evidence.
6. After any source change, wait for all four CI jobs and W1–W9 on the new exact `main` SHA; repair failures and repeat focused plus full regression.

**Safety/operation boundary:** no Neon Production schema/data/credential changes, no migrations, no worker activation, no branch creation, and no manual deployment were performed in this checkpoint. Vercel's connected Git integration produced the READY deployment for the exact SHA.
