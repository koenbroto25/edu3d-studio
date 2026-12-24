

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


## FINALIZATION MARATHON — authoritative checkpoint 24 December 2026 (after Admin auth fix)

**Canonical repository:** `koenbroto25/edu3d-studio` · **only execution branch:** `main`  
**Verified main HEAD before this documentation update:** `a0527ec7590ea8a201ec45033a86905eb0f5f43c`  
**Commit:** `fix(auth): parse bearer authorization header correctly`. The session endpoint now strips the Bearer scheme using the correct whitespace expression; this fixes the malformed-header parsing regression at source level.  
**Exact-head CI #2185:** [run 51537153162](https://github.com/koenbroto25/edu3d-studio/actions/runs/51537153162) — completed SUCCESS, 4/4 jobs on `a0527ec7590ea8a201ec45033a86905eb0f5f43c`: validate, browser-e2e, video-render, release_scorecard/W9. This confirms code CI only; it does not establish live Admin sign-in acceptance.

### Vercel deployment hold

- User screenshot of Project Settings → Git shows the repository picker with a **Connect** action for `edu3d-studio`, not a connected-repository card. Treat Git integration as disconnected for this project as observed in the screenshot; Git-triggered automatic deployments are therefore paused.
- Do not click Connect, trigger a deployment, or modify Vercel deployment settings during the 24-hour quota recovery hold.
- Existing Production deployment remains the previously verified READY deployment `dpl_5EpzP8V5az8TAQXhdZuqMiLBqFAG`, sourced from SHA `6b75c88da67873e2c8342885d6b1eaeb5b8cc29c`. It does **not** contain the new auth fix.
- After the hold and explicit go-ahead, reconnect the same repository and deploy the exact reviewed `main` SHA; then verify Admin sign-in with an authorized test account. Do not create another project or branch.

### Finalization audit — evidence-based disposition

| Workstream | Current disposition | Remaining proof / action |
|---|---|---|
| Auth header parsing | SOURCE FIX + exact-head CI PASS | Live Admin sign-in after deployment with authorized account |
| W1–W9 engineering evidence | CI #2185 PASS, 4/4 | Re-run on final documentation SHA after this update |
| PFA-01 review lifecycle | Implementation and schema source exist | Authenticated DB/API/browser transition acceptance on authorized runtime |
| PFA-02 publication gate | Server-side approval + exact revision guard implemented | Authorized approved-package allow test; stale/unpublished deny tests against live configured runtime |
| PFA-03 role/capability | Role/capability guards and fail-closed paths implemented | Full role × route × workspace matrix using authorized identities |
| PFA-04 RLS | Isolated branch integration evidence PASS; app transaction helper integrated in review, membership and package routes | Production role credentials and migrations 002/003 are NOT applied; no Production tenant-isolation claim until activated and verified |
| PFA-05 revision recovery | Restore-as-new-revision implementation exists | Final exact-head cross-workspace, stale revision and concurrent conflict acceptance |
| PFA-06 learner delivery | Static/offline approved package scope implemented | Fresh-context download/reopen offline; explicitly not an authenticated LMS; downloaded copies cannot be remotely revoked |
| PFA-07 3D/WebGL | Portable scene/GLB packaging and automated synthetic checks exist | Fresh-context offline reopen, responsive/touch checks and physical Android/iOS GPU acceptance |
| Video | CI video-render gate PASS including render and stream metadata checks | Product workflow acceptance with authorized project/user remains distinct |
| Production deployment | HOLD; Git integration disconnected by user action | Wait 24 hours for quota recovery; reconnect/deploy only after explicit go-ahead |

### Parallel execution order from this checkpoint

1. **Source-only lane:** complete focused automated tests for auth parsing, route capability matrix, review state transitions, membership audit rollback, publication revision binding, revision restore and offline package integrity. Keep all source changes on `main` only.
2. **Evidence lane:** rerun the full four-job CI and W1–W8/W9 after every integrated change; inspect failures, repair root cause, rerun focused tests, then rerun the full exact-head suite. Never report a previous SHA's evidence as current.
3. **UX/browser lane:** add or complete role-based Admin/Author/Reviewer/Learner browser journeys where test fixtures can safely exercise them; clearly label fixture-backed acceptance versus live-account acceptance.
4. **RLS lane:** preserve the proven isolated-branch evidence; prepare a deployment checklist for runtime URLs and migrations 002/003. No Production credentials, SQL or grants are changed in this phase.
5. **Offline/3D lane:** close deterministic fresh-context offline tests and responsive/touch automation. Keep physical-device evidence external and explicitly open.
6. **Closeout lane:** synchronize roadmap, master plan, QA evidence and release report to the same final SHA, then run exact-head CI/W9.
7. **Post-hold lane:** after explicit authorization only, reconnect Git integration, deploy one reviewed SHA and perform live role acceptance.

### Repository hygiene finding

The branch listing currently exposes 32 branches including `main`. This marathon did not create, switch to, or use any non-`main` branch. Legacy branches are recorded as a hygiene finding; do not delete them without a separately approved cleanup because deletion is destructive and may remove historical work. All new work remains restricted to `main`.

### Release disposition (do not overstate)

- `SOURCE_CI=PASS` on `a0527ec7590ea8a201ec45033a86905eb0f5f43c`.
- `PRODUCT=ACCEPTANCE_PENDING`.
- `RLS_PRODUCTION=NOT_ACTIVATED` (isolated integration evidence is not Production evidence).
- `DEPLOYMENT=HOLD`; existing Production is on older SHA `6b75c88da67873e2c8342885d6b1eaeb5b8cc29c`.
- `CONTENT=CONTINUOUS_REVIEW`; item-level content review remains separate from product readiness.

No Neon Production migration, runtime credential mutation, Blob mutation, Vercel deployment, paid provider call, worker activation or external publication was performed by this checkpoint.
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


## Marathon 67 — exact-head verification and next execution sequence (23 December 2026)

**Canonical branch:** `main`  
**Verified code SHA:** `4a69d51e90316c009d190e081b37e1b56d5d2860`  
**CI:** [#2077 / run 51367622064](https://github.com/koenbroto25/edu3d-studio/actions/runs/51367622064) — terminal SUCCESS, 4/4 required jobs.  
**Automated evidence:** validate 282/282 unit/helper tests, typecheck and build PASS; browser E2E 18/18 PASS; renderer tests 15/15 PASS; RV-03/RV-04 render and stream verification PASS; W9 `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`.  
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.  
**Safety boundary:** no production migration, production data/storage mutation, deployment, live worker activation, paid provider call or external publishing was performed.

**Completed in this checkpoint:** fixed the project restore validation syntax defect found by CI #2075; added workspace-consistency enforcement to revision restoration; added a cross-workspace snapshot regression test; corrected the ownership-preservation fixture to represent a same-workspace owner change. CI #2077 verified the resulting exact SHA.

**Required next work, not yet closed:**
1. PFA-01: authenticated review persistence, reviewer assignment/queue, comments, resubmission, approval/rejection and audit history.
2. PFA-02: server-owned approval state and deny-by-default learner publication endpoint; preserve G04 preview-only export.
3. PFA-03: explicit role/capability model and route-level guards before admitting author/reviewer/learner principals to any API.
4. PFA-04: Admin membership provisioning for verified users, with role boundaries and audit trail.
5. PFA-06: settle static/offline learner delivery versus authenticated learner workspace and implement the corresponding progress/access boundary.
6. PFA-07: portable package asset closure/checksum and fresh-context offline reopen tests.

Do not apply the reviewer-role SQL migration to production in this phase. Current Neon membership schema was inspected read-only; the migration remains source-only and requires separate controlled authorization. Do not claim product FINAL based only on CI/W9.
# Edu3D Studio — Master Implementation Plan

**Baseline:** `main`  
**Last reconciled:** 22 December 2026  
**Current decision:** **PARTIAL / NOT RELEASE-READY**  
**Execution policy:** integrate directly to `main`; no feature branches or pull requests. No Vercel deployment, production Neon/Blob mutation, live worker activation, paid-provider calls, or external publishing during this finalization program.

## Authoritative closeout update — 23 December 2026

The current exact-main technical evidence supersedes the historical W0–W9 baseline below. CI #2065 passed all four jobs on `dcaf7231b6f8edd4ef5cb62f776b2d9a00dbf518`; W9 returned `TECHNICAL-READY`, unresolvedCount 0, errors []. The resulting state is technical-ready only. W1 remains content-assurance-partial: 9/9 chapters item-level unverified, M03 scope conflict retained at 100, M09 draft integration mapping, M07 Q07 HOLD/excluded, and 21 alignment review signals open. W2/W3 evidence is Chromium automation, W4 synthetic/headless, and W7/W8 deterministic simulation; production worker/storage flags remain OFF. Deployment and production mutations remain unauthorized and unperformed.

Any documentation commit after this evidence must receive a fresh exact-head four-job CI. Historical workstream baselines below are retained as audit history, not current statuses.

This is the single execution plan for the W0–W9 finalization program. `docs/ROADMAP.md` remains the dated execution log; this document defines scope, dependencies, acceptance gates, parallel workstreams, and release decision rules.

## 1. Product and architecture invariants

1. A Project is the unit of work; pages, learning content, scenes, assets, storyboard, renders, and publication packages belong to it.
2. The versioned Project Manifest is the canonical source consumed by HTML, 3D, and video pipelines.
3. AI output is a proposal, not an approval. Validation, provenance, user review, and explicit release intent remain mandatory.
4. Provider adapters isolate AI, TTS, image, storage, render, Canva, and YouTube integrations. Provider availability must be shown honestly.
5. Secrets remain server-side; never expose keys, OAuth tokens, signing secrets, or privileged credentials in Vite bundles, browser storage, public HTML, or logs.
6. Keep verification claims distinct: implemented, unit/CI verified, browser verified, live-provider verified, and deployed.
7. Evidence is immutable and tied to the exact commit SHA and workflow/job that produced it.
8. A green CI run does not prove live storage, AI-provider, OAuth, worker, or deployment acceptance.

## 2. Workstream register (W0–W9)

| Lane | Scope | Verified baseline | Remaining acceptance gate |
|---|---|---|---|
| W0 — Build/CI integrity | dependency gate, tests, typecheck, build, exact-head CI | CI #1940 passed 3/3 on `cbf5836...`; #1941 is running on `881ae06...` with validate and browser jobs successful at last poll, video render still active | all required jobs SUCCESS on one final SHA; archive job logs and artifact digests; rerun after every subsequent commit |
| W1 — Learning/content correctness | source provenance, objectives, item schemas, answer keys, worked examples, scope | structural report: 9 chapters, 36 online sessions, 12 teacher-clinic sessions; 3/9 crosswalk-verified, 6/9 source-mapped-only | item-level source and pedagogical review; keep all chapters DRAFT-ITEM-LEVEL-UNVERIFIED until each item passes |
| W2 — UX/browser/accessibility | Admin and teacher journeys, project context, save/reopen, failure recovery, keyboard/focus, accessibility | 13 browser E2E tests passed on #1940; #1941 browser job successful at last poll | full role-based journeys, axe/accessibility-tree evidence, keyboard/focus and recovery matrix |
| W3 — privacy/offline/responsive | learner data isolation, offline/network failure, export safety, touch and viewport behavior | existing privacy/safety tests pass | cross-browser/touch/offline matrix; prove progress isolation and safe failure behavior |
| W4 — 3D/runtime lifecycle | GLTF fixtures, WebGL context loss/restore, repeated mount/unmount, resource cleanup | synthetic lifecycle tests pass | fixture-driven failure/recovery and repeated lifecycle/resource-leak assertions; do not claim physical GPU coverage |
| W5 — video/render quality | canonical manifest render, frame snapshots, RV-03 metadata, RV-04 audio/video, cue/caption parity | #1940 render and RV-04 stream verification passed; reported audio/video duration 75s each; #1941 render still running at last poll | exact-head artifact verification, independent visual review, cue/caption/checkpoint parity |
| W6 — evidence aggregation | normalize lane evidence, hashes, source SHA, test command, workflow/job identity | partial aggregation only | reject missing, stale-SHA, duplicate, malformed, unsafe-path, or unverifiable evidence |
| W7 — worker correctness (local simulation) | deterministic CAS/ETag races, fencing, concurrency, retry/reclaim, cancellation, idempotency | simulated/in-memory baseline only | deterministic competing-process tests and restart/reclaim evidence; no production worker or queue |
| W8 — bounded orchestration (RV-05) | exercise existing canonical job/orchestrator after W7 | simulated/partial | bounded local orchestration test only after W7 passes; flags OFF; no live dispatch/provider |
| W9 — release scorecard | immutable evidence bundle, exact-head CI, defect gate, CLI verification | scorecard code exists; complete bundle not yet assembled/run | execute `npm run scorecard:release -- <release-evidence.json>`; only verified complete evidence and zero critical/high defects may yield TECHNICAL-READY |

## 3. Dependency graph and parallel execution

```text
Wave A (parallel independent work)
  W1 content/source ─┐
  W2 UX/accessibility ├──> Wave B: W6 evidence aggregation ──┐
  W3 privacy/offline ┤                                      │
  W4 3D lifecycle ───┤                                      ├──> W9 scorecard
  W5 video parity ───┤                                      │
  W7 local concurrency┘──> W8 bounded RV-05 ───────────────┘

W0 exact-head CI runs after each integrated candidate and again at final freeze.
Shared-file integration is serialized on main; independent audits/tests may proceed in parallel.
```

### Wave A — independent lanes

Run W1, W2, W3, W4, W5, and W7 as independent audits/test tasks where their files do not overlap. Each lane must emit:
- exact source commit SHA;
- commands and environment class (unit, browser, synthetic, local emulator);
- pass/fail totals and skipped cases;
- evidence file(s), byte size, and SHA-256;
- unresolved defects and explicit NOT-VERIFIED claims.

Do not fabricate parallel execution when a lane has not actually run. If two tasks touch a shared file, serialize the write and rerun affected tests immediately.

### Integration — main only

1. Confirm the current `main` head before every write.
2. Integrate one shared-file change at a time, directly on `main`.
3. Run focused tests for the touched lane immediately.
4. Run typecheck/build and full CI for the integrated candidate.
5. Never reuse an artifact from a different SHA as evidence for the candidate SHA.

### Wave B — W6 and W8

W6 accepts only evidence that identifies the exact candidate SHA, lane, command, job, status, artifact path, and digest. Reject stale or unverifiable material. W8 may begin only after W7's deterministic local tests pass; use the existing canonical orchestrator with bounded test data and all worker/operator flags OFF.

### Wave C — W9

1. Freeze the candidate `main` SHA.
2. Require `validate`, `browser-e2e`, and `video-render` SUCCESS on that same SHA.
3. Collect W1–W8 evidence and CI artifacts; recompute SHA-256 from actual bytes.
4. Assemble the schema-conformant release evidence JSON with safe relative paths.
5. Run `npm run scorecard:release -- <release-evidence.json>`.
6. Remediate every NOT-READY result; repeat affected lane tests and exact-head CI.
7. Record the scorecard output, final SHA, artifact digests, and unresolved limitations.

## 4. Marathon execution schedule

| Marathon | Work | Exit criterion |
|---|---|---|
| 28 | Reconcile #1941 exact-head CI; inspect render/browser logs and artifact publication | all three jobs complete and artifact metadata recorded, or a specific failure diagnosed |
| 29 | Parallel W1/W2/W3 audits | item-level status report; accessibility/role journey and privacy/offline evidence |
| 30 | Parallel W4/W5/W7 audits | lifecycle, video parity, and deterministic concurrency evidence |
| 31 | Integrate lane fixes; W6 evidence manifest; bounded W8 only after W7 gate | focused tests pass; evidence manifest rejects stale/missing material |
| 32 | Freeze final SHA; full CI; W9 CLI scorecard; defect remediation loop | TECHNICAL-READY only if all evidence and zero-critical/high gates pass |

This schedule is dependency-aware, not a promise that all lanes can be safely merged simultaneously. Parallelize analysis and isolated tests; serialize shared repository writes.

## 5. Current CI checkpoint

- Last fully green baseline: CI #1940 / run `50937059676`, SHA `cbf5836090271367bfb2366808fcaa8ea64893c7`, 3/3 jobs SUCCESS.
- Artifacts on #1940:
  - `rv-03-remotion-acceptance`, ID `17495783930`, SHA-256 `f208e6e8353130ddef73ab32454bb2cdcbe81de19d34737051a6300849db8213`.
  - `video-render-package-lock`, ID `17496479013`, SHA-256 `0e47a101e353e98de334ad6a9e430d848831488528a7e3a5da157d793b48b39d`.
- Roadmap commit `881ae064c2417ec68f355b5602d484d3d0be8702` triggered CI #1941 / run `50939676888`. At last poll: validate SUCCESS; browser-e2e SUCCESS; video-render IN_PROGRESS at canonical acceptance MP4 rendering; no artifacts published yet.
- Warnings observed: Node `punycode` and `url.parse()` deprecations, plus GitHub Actions Node 20 runtime deprecation. Track separately; no broad untested dependency/action upgrade.

## 6. Non-negotiable safety and release controls

- No new branches, no pull requests; work directly on `main`.
- No Vercel deployment or production promotion.
- No production Neon/Blob writes or destructive data changes.
- No live worker, queue consumer, paid AI/TTS/provider call, OAuth publication, or external publishing.
- No claim of live verification based only on mocks, synthetic fixtures, or CI.
- Do not promote learning content to verified while item-level source and correctness review is incomplete.
- TECHNICAL-READY is a technical evidence decision, not deployment authorization.

## 7. Final acceptance definition

The project is **TECHNICAL-READY** only when W0–W9 are closed with exact-SHA evidence, all three required CI jobs pass on the same final SHA, W1 content has item-level sign-off, W6 has complete validated evidence, W7/W8 have deterministic bounded acceptance, W9 CLI returns the required ready result, and there are zero unresolved critical/high defects.

Until then the truthful status remains **PARTIAL / NOT RELEASE-READY**. Deployment remains a separate explicit owner decision after technical acceptance.


## 8. Latest reconciliation — Marathon 28 (22 December 2026)

- CI #1941 / run `50939676888` on `881ae064c2417ec68f355b5602d484d3d0be8702`: **SUCCESS 3/3**; browser 13 passed / 2 skipped; render and artifacts complete.
- CI #1942 / run `50939991774` on `9bd5b3eff675eff4c2e1a0185b009679dd7133a4`: **SUCCESS 3/3**; validate 267 passed / 0 failed; browser 13 passed / 2 skipped; RV-04 audio/video both 75 seconds.
- #1942 artifacts: RV-03 ID `17497816521`, SHA-256 `83437caecea21d8d32e50ae97c496ea20d1a332ce34400c922147c41143c899d`; render lockfile ID `17497013079`, SHA-256 `6b0bd31f0f9f758ee9cfd2df9c5e0281e855cc1e8de755f601d6c296b800a6cb`.
- Browser skips are reported as skips, not passes. Current browser suite does not by itself close accessibility or complete role journey gates.
- Newly tracked performance issue: Vite main chunk approximately 1,070.26 kB minified / 294.75 kB gzip. Profile and introduce route/feature-level lazy loading only where validated; do not raise warning threshold to conceal the issue.
- Maintenance backlog: Node `punycode`/ `url.parse()`, GitHub Actions Node 20 runtime, Rollup annotation warnings. Address separately with pinned dependency/action changes and exact-head regression.
- Latest roadmap commit: `13233ca73c95c841f811df4aa3f465dbd591f1d8`. This documentation commit requires its own exact-head CI run; prior #1942 evidence is not transferable to this SHA.
- Decision remains **PARTIAL / NOT RELEASE-READY**. W1 item-level review, expanded W2–W5/W7, W6 evidence aggregation, W8 bounded RV-05, and W9 actual CLI scorecard remain open.


## 9. W9 lane-specific acceptance contract

The scorecard must not accept a generic `AUTOMATED-PASS` or `SIMULATED-PASS` label as closure for every lane. It enforces the following lane-specific states:

| Lane | Required state |
|---|---|
| W1 | `ACADEMIC-ITEM-REVIEW-PASS` |
| W2 | `ACCESSIBILITY-UX-PASS` |
| W3 | `PRIVACY-OFFLINE-PASS` |
| W4 | `RUNTIME-LIFECYCLE-PASS` |
| W5 | `MEDIA-QA-PASS` |
| W6 | `EVIDENCE-AGGREGATED` |
| W7 | `SIMULATED-PASS` |
| W8 | `BOUNDED-ORCHESTRATION-PASS` |

The scorecard policy was hardened in Marathon 29 after identifying that the prior generic status allowlist could permit a simulation or structural check to be represented as closure for an unrelated lane. Domain tests reject generic W1 status and simulated-only W8 status; CLI fixtures now use lane-specific metadata.

A status label and matching digest are not a reviewer signature. W1 evidence must identify the pinned source basis, item inventory reviewed, reviewer, and decision. W2 and W5 evidence must include relevant accessibility/visual QA findings. Synthetic test fixtures validate the scorecard implementation only and must never be submitted as actual release evidence.


## 10. Exact-head reconciliation — Marathon 30 (22 December 2026)

The earlier CI checkpoint table above is historical. The latest verified exact-head checkpoint superseding it is:

- **SHA:** `cea1ececc29ae080e88f7bb4cff9529445b0e552` on `main`.
- **CI #1949 / run `50941496658`: SUCCESS 3/3** — `validate`, `browser-e2e`, and `video-render`.
- Validate: **268 API/helper tests passed, 0 failed, 0 skipped**; TypeScript typecheck and production build succeeded.
- Browser E2E: job SUCCESS; **2 skipped**. Keep skipped cases explicit; browser success does not mean all accessibility and role-journey acceptance is complete.
- Video render: renderer unit tests, typecheck/build, canonical MP4, frame snapshots, RV-03 metadata, and RV-04 stream verification succeeded. ffprobe reports **75s video and 75s audio** (0.033375s tolerance).
- Exact-SHA artifacts:
  - RV-03 artifact ID `17498062391`, 3,119,932 bytes, SHA-256 `b748bc76ae269f6088098043d9c119cda8aabb208d537e11bdb8788d1dc7d5cb`.
  - Render lockfile artifact ID `17498416648`, 31,502 bytes, SHA-256 `d0048ac6e6bf69f1d3c3f8b0845f4291cccd66460f3bd86c42021a726f034ebd`.
- Build performance warning remains: main JS chunk **1,070.26 kB minified / 294.75 kB gzip**, above the 500 kB warning threshold. Profile and code-split with regression coverage; do not silence the warning.
- Maintenance warnings remain: Node `punycode`, Zod/Rollup annotation positions, and GitHub Actions Node 20 runtime deprecation.

### Current lane decision
W0 is green on the SHA above. W1 remains item-level unverified; W2 browser evidence is partial with 2 skips; W3 and W4 need expanded privacy/offline and runtime lifecycle evidence; W5 still needs independent visual and cue/caption/checkpoint QA; W6 evidence aggregation is incomplete; W7 is simulation-only and needs deterministic concurrency tests; W8 is gated on W7; W9 scorecard CLI has not been run against a real immutable W1–W8 evidence bundle. Overall remains **PARTIAL / NOT RELEASE-READY**.

### Marathon 31–35 execution order
1. Parallelize independent W1/W2/W3/W4/W5/W7 audits and evidence collection; do not claim a lane ran unless its actual command and outputs are recorded.
2. Profile and reduce the main bundle using safe route/feature lazy-loading; separately review pinned Actions/dependency maintenance warnings.
3. Integrate on `main` only, serialize shared-file writes, run focused tests immediately, then exact-head CI.
4. Aggregate evidence in W6; only start bounded W8 after W7 deterministic acceptance. Keep all worker flags OFF.
5. Freeze one final SHA, verify all artifact bytes/digests, run `npm run scorecard:release -- <release-evidence.json>`, and require zero critical/high defects plus all lane-specific evidence before TECHNICAL-READY.

No branch/PR, Vercel deploy, production Neon/Blob mutation, live worker activation, paid-provider use, OAuth publication, or external publishing is authorized by this plan. TECHNICAL-READY remains separate from deployment approval.



## 11. Exact-head reconciliation — Marathon 31 (22 December 2026)

The earlier CI checkpoint and schedule entries above are historical. The latest verified code candidate is:

- **Current code SHA:** `ff40c528a60e47a0d4bc3ca97a141a2751050cd7` on `main`.
- **CI #1952 / run `50985420209`: SUCCESS 3/3** on that exact SHA.
  - `validate`: **268 passed, 0 failed, 0 skipped**; TypeScript typecheck and production build passed.
  - `browser-e2e`: **13 passed, 2 skipped**. Skipped tests are not passes and remain an open acceptance item until resolved or justified.
  - `video-render`: SUCCESS; canonical render, RV-03 metadata, and RV-04 stream verification passed.
- RV-04 ffprobe: **75 seconds video and 75 seconds audio**.
- Artifacts bound to the exact code SHA:
  - RV-03 artifact ID `17515723598`, 3,119,932 bytes, SHA-256 `bcb7bfc2e89b534197c54aae421f676a5de08af234ab1cb58f0645163ecb3a93`.
  - Video-render lockfile ID `17516940817`, 31,502 bytes, SHA-256 `4108ca7dd58645c2d179ffdda809c88ad3e9618d8d778c74111c1d0cb348824c`.

### Performance change and measured result

Commit `ff40c528...` lazy-loads `SceneCanvas`, `SceneStudioPanel`, and `HtmlStudioPanel` from `src/App.tsx`, with Suspense fallbacks at the editor boundaries.

| Output chunk | Minified | Gzip |
|---|---:|---:|
| Initial app entry | 248.07 kB | 77.33 kB |
| HTML studio panel | 166.56 kB | 47.69 kB |
| 3D SceneCanvas | 623.15 kB | 161.61 kB |
| Scene studio panel | 7.41 kB | 2.44 kB |
| Project manifest | 22.28 kB | 6.47 kB |

The former monolithic app chunk was approximately 1,070.26 kB / 294.75 kB gzip. The initial entry is now smaller, but the 3D canvas chunk still exceeds Vite's 500 kB warning. Further profiling and safe 3D dependency splitting remain required; do not raise the warning threshold to hide the issue.

Non-blocking maintenance warnings still include Node `punycode` and `url.parse()` deprecations and GitHub Actions Node 20 runtime deprecation notices. Address these in a separate pinned maintenance task with focused tests.

### Updated W0–W9 acceptance register

| Lane | Disposition after #1952 | Required next action |
|---|---|---|
| W0 | **GREEN on `ff40c528...`; #1952 3/3** | Exact-head CI after every subsequent commit; final freeze on one SHA. |
| W1 | OPEN — item-level content not academically signed off | Inventory and review every learning item against pinned source, objective, answer key and pedagogy; record reviewer and decision. |
| W2 | PARTIAL — browser 13 PASS / 2 SKIP | Resolve/justify skips; full Admin/teacher journeys, accessibility tree/axe, keyboard/focus, context switch, save/reopen and recovery. |
| W3 | PARTIAL | Offline/network-failure, privacy, learner-progress isolation, touch and viewport matrix. |
| W4 | PARTIAL — synthetic lifecycle only | Fixture-driven runtime failure/recovery, repeated mount/unmount, GPU cleanup and context restoration. |
| W5 | PARTIAL — automated render/stream verified | Independent visual review and cue/caption/checkpoint parity. |
| W6 | PARTIAL | Immutable evidence aggregation with exact SHA, command, workflow/job, status, path, size and recomputed digest. |
| W7 | PARTIAL — local simulation only | Deterministic competing-process CAS/fencing/retry/reclaim/idempotency tests. |
| W8 | BLOCKED BY W7 | Bounded RV-05 only after W7 passes; flags OFF, no live worker. |
| W9 | NOT RUN / NOT READY | Actual immutable W1–W8 evidence bundle and release scorecard CLI; no synthetic fixture substitution. |

### Marathon 32–36 — dependency-aware parallel plan

1. **W1 academic/content:** inventory all learning items, pin source references, verify objective alignment, answer keys and pedagogy, and record reviewer decisions. Keep unreviewed content explicitly draft/unverified.
2. **W2 UX/accessibility + W3 privacy/offline:** run independent Admin/teacher journeys, keyboard/focus and accessibility checks alongside offline/network failure, learner isolation, touch and viewport tests. Preserve exact skipped-case reporting.
3. **W4 runtime + W5 media:** expand fixture-driven WebGL/resource lifecycle and recovery checks; perform independent frame/video review and cue/caption/checkpoint parity checks.
4. **W7 worker correctness:** deterministic local CAS/fencing/concurrency/retry/reclaim/idempotency tests only. No production queue or worker.
5. **Performance and maintenance:** profile and further split the 623.15 kB SceneCanvas chunk; review pinned Actions/dependency deprecations separately. Do not suppress warnings or perform broad untested upgrades.
6. **Integration:** parallelize isolated audits and test development; serialize shared-file writes on `main`; verify current head before each write; run focused tests followed by exact-head CI.
7. **W6 then W8:** aggregate actual lane evidence with exact SHA and digests; W8 starts only after W7 deterministic acceptance and remains bounded with flags OFF.
8. **W9 final freeze:** freeze one candidate SHA, require all three CI jobs SUCCESS on that SHA, verify artifact bytes/digests, assemble the real evidence JSON, run `npm run scorecard:release -- <release-evidence.json>`, fix every NOT-READY result and repeat affected tests.
9. **Release decision:** remain **PARTIAL / NOT RELEASE-READY** until every W0–W9 gate is backed by its required evidence and there are zero unresolved critical/high defects. CI green is not deployment authorization.

### Execution and safety constraints

Continue direct-to-`main` only; no feature branches or PRs. No Vercel deployment, production Neon/Blob mutation, live worker/queue activation, paid-provider call, OAuth publication or external publishing. Do not represent synthetic, browser-only or CI evidence as live-provider or human-review acceptance.



## 12. Exact-head and lane inventory update — Marathon 32 (22 December 2026)

### Latest code candidate
- `97f414fffbcb83008306b121a921e05a7e2a247d` on `main` defers `three/addons/loaders/GLTFLoader.js` to an on-demand dynamic import when a scene contains a GLB node.
- The import path checks whether the renderer is still active and the asset request has not been aborted before invoking the loader. Import failures are surfaced in the scene status UI.
- Exact-head CI #1955 / run `50986644241` was queued behind earlier run #1953 at the time of this update. Its outcome and measured bundle output must be verified before accepting the optimization.
- Prior measured baseline remains #1952 on `ff40c528...`: app entry 248.07 kB / 77.33 kB gzip; HTML panel 166.56 kB / 47.69 kB gzip; SceneCanvas 623.15 kB / 161.61 kB gzip. No claim is made yet that the new dynamic import reduced the 3D chunk or resolved the 500 kB warning.

### W4 and W7 source-level test inventory

The following are repository test-source counts, not yet a substitute for exact-head CI or device/provider acceptance:

| Lane | Test files inspected | Test cases | Coverage represented |
|---|---|---:|---|
| W4 | `gltf-asset-lifecycle.test.mjs`, `threejs-resource-lifecycle.test.mjs`, `webgl-context-restore.test.mjs` | **15** | GLTF abort/unmount and late-parse disposal; nested/shared geometry/material/texture cleanup; WebGL loss/restore cycles and GPU bookkeeping reset. |
| W7 | `job-blob-lease-store.test.mjs`, `job-lease-runtime.test.mjs`, `job-worker.test.mjs`, `job-orchestrator.test.mjs` | **35** | Competing ETag/CAS writers, worker identity, fencing generations, expired lease reclaim after restart, checkpoint persistence, bounded retry, dependency DAG, concurrency bounds and duplicate completion rejection. |

Disposition refinement:
- W4: **SYNTHETIC LIFECYCLE COVERAGE IMPLEMENTED; PARTIAL acceptance**. Exact-head CI execution and browser/device-level QA remain. Unit doubles do not prove physical GPU or broad device behavior.
- W7: **LOCAL/SYNTHETIC WORKER COVERAGE IMPLEMENTED; PARTIAL acceptance pending exact-head CI and evidence aggregation**. The test set addresses the required CAS/fencing/retry/reclaim/idempotency cases, but does not authorize or verify a live production worker. Worker flags remain OFF.
- Test inventory counts should be rechecked if files change. Do not count test declarations as passing executions; only CI logs on the candidate SHA establish that.

### Marathon 33–37 — next dependency-aware parallel plan

1. **W1 academic review:** create a per-item review ledger with source pin, objective mapping, expected answer, reviewer and explicit decision. Item-level sign-off is not automatable; retain DRAFT-ITEM-LEVEL-UNVERIFIED until a reviewer has actually accepted it.
2. **W2 UX/accessibility + W3 privacy/offline:** expand Admin/teacher journeys, accessibility tree, keyboard/focus, context switch, save/reopen, recovery, offline/network failure, learner-progress isolation, touch and viewport. Record exact pass/fail/skip.
3. **W4 lifecycle:** run the existing 15 tests in exact-head CI and add browser-level context loss/restore, repeated mount/unmount and resource cleanup where gaps remain. Do not claim physical GPU coverage from mocks.
4. **W5 media:** independent human visual inspection of canonical video/frames plus cue/caption/checkpoint parity. Automated RV-03/RV-04 does not close independent media QA.
5. **W7 worker:** run the existing 35 tests in exact-head CI; add multi-runtime/process stress only for an uncovered race. No production worker, queue or provider activation.
6. **Performance:** inspect #1955 build logs and compare actual output with #1952 baseline. Keep the 500 kB warning visible until the offending chunk is genuinely reduced.
7. **W6/W8/W9:** aggregate exact-SHA evidence; W8 only after W7's test/evidence gate; freeze a single SHA, verify artifact bytes and digests, run the real release scorecard, and resolve all NOT-READY findings.
8. **Integration:** parallelize isolated audit/test work, serialize writes to shared files on `main`, verify head before each write, and run focused plus exact-head CI.
9. **Release boundary:** overall status remains **PARTIAL / NOT RELEASE-READY**. Human academic review, accessibility/device QA, independent media QA, complete evidence aggregation and W8/W9 remain open.

No feature branches or PRs; no Vercel deployment, production Neon/Blob writes, live worker/queue, paid-provider invocation, OAuth publication or external publishing.



## 13. Marathon 33 — TypeScript regression and correction

- Dynamic GLTF loader candidate `97f414fffbcb83008306b121a921e05a7e2a247d` was caught by exact-head CI #1955 / run `50986644241`: `validate` failed TypeScript at `SceneCanvas.tsx(148,15)` because `node.assetId` narrowing was not retained inside a deferred `.then()` callback.
- Corrective commit: `c84b51d30db6ec298742d506beeaa67fd3e4d97e`. It captures the already-checked `node.assetId` into a local constant before the dynamic import and passes that string into `loadGltfAsset`. No unsafe assertion was added.
- This is a verified defect discovery and code correction, not yet a verified passing build. Exact-head CI for `c84b51d...` must pass all 3 jobs before the change is accepted.
- The W4 inventory count is **15 test cases** (GLTF lifecycle 3, resource lifecycle 4, WebGL context restoration 8). The W7 inventory count is **35 test cases** (blob lease store 9, lease runtime 8, worker route 13, orchestrator 5). Counts are source inventory only; exact-head CI logs are required to claim execution/pass.
- #1953 / run `50986276027` was still at RV-04 audio render when last inspected; validate and browser had passed. #1955's validate failed as described; browser/video jobs were still active at last poll. Earlier #1952 success is tied only to SHA `ff40c528...`.
- Latest main has continued with roadmap/plan reconciliation commits; the latest documentation SHA requires its own exact-head CI. Do not reuse #1952 or partial #1955 results as evidence for a newer SHA.

### Immediate execution order
1. Complete the active render job and inspect RV-04 stream verification plus artifact uploads.
2. Run exact-head CI on the corrected code; verify validate, browser and video-render all succeed on the same SHA.
3. Record actual new chunk sizes and whether the GLTF parser is separated. Keep the 500 kB warning open if any emitted chunk still exceeds threshold.
4. Reconcile both docs to the corrected CI and artifacts; then require exact-head CI on the final documentation commit.
5. Keep overall status **PARTIAL / NOT RELEASE-READY** until W1–W9 acceptance evidence is complete. No deployment, live worker or production mutation is authorized.



## 14. Marathon 34 — completed CI reconciliation and corrected candidate gate

### Completed run
- CI **#1953 / run `50986276027`** completed **SUCCESS 3/3** on roadmap commit `32d92af7052fd3979638db0ba6c52f02e2a770ac`.
- `validate`: **268 passed, 0 failed, 0 skipped**; typecheck and build succeeded.
- `browser-e2e`: **13 passed, 2 skipped**.
- `video-render`: SUCCESS; RV-03 canonical render, first/middle/last snapshots, RV-04 render and stream verification succeeded.
- RV-04: **75 seconds video + 75 seconds audio**, tolerance 0.033375 seconds.
- Artifacts bound to the #1953 head SHA:
  - RV-03 ID `17517750012`, 3,119,932 bytes, SHA-256 `6cc95382edc06c3307beab8c16b181d55d08ac822847899e204108ddb2e50970`.
  - Render lockfile ID `17516044682`, 31,502 bytes, SHA-256 `d7108e048fe92be61179668fff9c309e505b08c5d6b52f25b2d919c67c8cb44f`.
- #1953 is exact-head evidence for its roadmap SHA only; it must not be reused for later code/documentation commits.

### Failed candidate and correction
- CI #1955 / run `50986644241` on `97f414ff...` detected TypeScript error `TS2322` at `SceneCanvas.tsx(148,15)`: optional `node.assetId` was not narrowed inside the dynamic-import callback. The browser build failed for the same candidate. This is not a passing run.
- Corrected in `c84b51d30db6ec298742d506beeaa67fd3e4d97e` by assigning the already-guarded `node.assetId` to a local constant before the promise callback. No unsafe type assertion was used.
- A passing exact-head CI for the corrected code plus current docs remains mandatory. The latest docs SHA at the time of this reconciliation was `dbe35d357c3bab918eb4910b5bf717c268e3b795`, with CI #1960 / run `50987101298` queued. This new documentation commit supersedes that candidate and requires a fresh exact-head run.

### Performance and lane status
- Last successful measured bundle remains #1953: entry 248.07 kB / 77.33 kB gzip; HTML panel 166.56 kB / 47.69 kB gzip; SceneCanvas 623.15 kB / 161.61 kB gzip. The GLTF parser dynamic import has not yet been measured in a successful build; keep the 500 kB warning open.
- W4 test-source inventory: **15** cases (GLTF 3, resource disposal 4, WebGL restore 8); synthetic/unit coverage only until browser/device evidence exists.
- W7 test-source inventory: **35** cases (blob lease store 9, lease runtime 8, worker route 13, orchestrator 5); local/synthetic coverage only until exact-head CI evidence is captured. No live worker is authorized.
- W1 still requires human item-level academic sign-off; W2/W3 expanded accessibility/privacy/offline matrix remains open; W5 needs independent visual and cue/caption/checkpoint review; W6 evidence aggregation is incomplete; W8 remains gated by W7; W9 has not been run against a real immutable evidence bundle.
- Overall decision remains **PARTIAL / NOT RELEASE-READY**.

### Next execution order
1. Complete the exact-head CI for the corrected code and both latest documents; inspect validate/browser/video jobs, test counts, new chunk sizes and artifact digests.
2. If the GLTF chunk split is measurable and all three jobs pass, retain it; if not, profile before making another split.
3. Execute W1/W2/W3/W4/W5/W7 independent audits and tests in parallel; serialize shared-file changes on main.
4. Aggregate W6 evidence; allow bounded W8 only after W7 passes; run W9 scorecard only with genuine exact-SHA evidence.
5. Keep all deployment and production actions outside this finalization scope: no Vercel, no production Neon/Blob mutation, no live worker, no paid provider, no OAuth publication or external publishing.


## 15. Marathon 36 — W1 M01 traceability fixes and finalization checkpoint (22 December 2026)

**Current main before this plan sync:** `001be36645a013a7dd76959e20c94144fae3d067`.  
**W1 code corrections:** `5310e43a05c631765de9118853e523d406b828df`, `7647a06431d89c6e3ce8a80f9b3601cad79e467e`, `001be36645a013a7dd76959e20c94144fae3d067`.  
**CI #1969 / run `51039026001`:** queued/pending on the current code head at the time of the roadmap checkpoint; no job results were available.

### Defect and correction record

- #1966 exposed an exact-objective mismatch in M01 thematic mechanics (270/271 API helper tests passed). The mechanics labels were aligned to canonical chapter objectives; assertions were retained.
- #1967 exposed a second mismatch in M01 Lesson 2 objective wording. The lesson objective was aligned to the full canonical objective string.
- The M01 online delivery objective labels O1–O3 were also reconciled to the corresponding canonical chapter outcomes. No new scope was introduced.
- #1967 browser E2E passed, but validate failed on the Lesson 2 mismatch. The video-render job was still active at the last inspection. Neither #1966 nor #1967 is a green exact-head acceptance run.
- #1968 was superseded/cancelled. #1969 is the required current-head run; re-check all jobs and artifacts before promoting W0/W1.

### W1 evidence and limits

- Deterministic inventory and regression checks: 9 chapters, 27 lessons, 36 online sessions, 12 teacher clinics, 29 assessment answer-key baselines.
- Representative arithmetic is independently recomputed. This is not a general-purpose proof checker and does not certify every wording/source claim.
- M01–M03 crosswalk status is limited to the recorded dossier mapping. M04–M09 remain `UNVERIFIED-SOURCE-CROSSWALK`.
- W1 is **AUTOMATED-PASS CANDIDATE / CI PENDING** until exact-head validate, browser and video jobs pass on the final main SHA.

### Current workstream disposition

| Lane | Status | Closeout evidence |
|---|---|---|
| W0 | PENDING | All required CI jobs green on final exact main SHA. |
| W1 | AUTOMATED-PASS CANDIDATE | Exact-head CI; preserve unverified source boundaries. |
| W2 | PARTIAL | Full Admin/teacher journey and deeper accessibility evidence. |
| W3 | PARTIAL | Offline/network, touch, browser-engine, privacy and progress-isolation matrix. |
| W4 | PARTIAL — synthetic lifecycle coverage | Exact-head test execution and browser lifecycle evidence; no physical GPU claim. |
| W5 | PARTIAL — automated render baseline | Exact-head media checks and cue/caption/checkpoint parity. |
| W6 | PARTIAL | Immutable evidence bundle with exact SHA, job, artifact size and recomputed digest. |
| W7 | SIMULATED-PASS / PARTIAL | Exact-head execution of 35 local tests; no live worker/storage claim. |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 evidence after W7; flags OFF. |
| W9 | NOT RUN / NOT READY | Complete W1–W8 immutable evidence bundle and release scorecard. |

**Release posture remains PARTIAL / NOT RELEASE-READY.** No deployment, production storage mutation, live worker, paid provider, OAuth publication or external publishing is authorized. No branches/PRs; work remains on `main`.


## 16. Marathon 37 — M01 video/session objective reconciliation (22 December 2026)

**Corrected code head:** `22033c945d714087e6fb3b992f4388cbbcc11232`.  
**Code CI #1973 / run `51039790809`:** pending/queued at this checkpoint.  
**Final documentation SHA:** this sync commit; its exact-head CI must be checked separately.

- CI #1969 found M01 O2 session-objective mismatch and two video/session objective comparator mismatches. The deterministic content-quality report consequently showed only 8/9 structural passes.
- Fixes landed on main: `5b9078e8e342c10072fa1fdbfff5e519a86ac1be` aligns O3/clinic; `22033c945d714087e6fb3b992f4388cbbcc11232` aligns video O1/O2 and delivery O2 to canonical outcomes.
- M01 lesson/session/video objective traceability assertions remain strict. No assertion was weakened. Existing lesson and session activities were preserved.
- #1969 browser E2E passed; validate failed on the objective mismatches. Video-render was still running at the last inspection. #1969 is not a green acceptance run.
- #1970–#1972 were superseded/cancelled. #1973 is the required exact-head code run. Check validate (including all G04 content-quality tests, typecheck/build and measured chunks), browser E2E and video-render/artifact evidence.
- W1 stays **AUTOMATED-PASS CANDIDATE / CI PENDING** until #1973 succeeds. Source limitations remain 3/9 dossier crosswalk-verified, 6/9 source-mapped only, and 9/9 item-level content unverified.
- Product status remains **PARTIAL / NOT RELEASE-READY**. W2/W3/W4/W5/W6/W7/W8/W9 are not promoted by these M01 corrections. No deployment or production mutation is authorized.


## 17. Marathon 38 — shared story-world consistency and current code head (22 December 2026)

**Current corrected code head:** `4d85e00d4aa1fba43db41a30eb5ed3061067278a`.  
**Exact-head CI:** pending for the final documentation SHA; no corrected-head CI pass is claimed.

- #1976 / run `51040182833` exposed a W1 test failure because M02's thematic premise did not contain the required Kota Numeria story-world reference.
- Main corrections: `6bc6ac4a3b2d266227a214028913a2471ac1fa98` updates M02; `4d85e00d4aa1fba43db41a30eb5ed3061067278a` updates M04 and M08.
- A repository source scan confirms all nine chapter premise declarations now explicitly contain Numeria. The story-world test remains enabled and unchanged.
- #1976 validate failed before these corrections; browser and video-render were still active. #1977 was superseded; #1978 was queued then superseded by documentation updates. None is acceptance evidence for the corrected code.
- W1 remains **AUTOMATED-PASS CANDIDATE / CI PENDING**. The final exact-head CI must pass all three jobs and the G04 report must return 9/9 structural passes before W1 advances.
- Source boundary unchanged: 3/9 dossier crosswalk-verified, 6/9 source-mapped only, and 9/9 item-level contents unverified.
- W0 pending; W2/W3/W4/W5/W6/W7/W8/W9 remain partial/not run. Product remains **PARTIAL / NOT RELEASE-READY**. No deployment, production storage mutation, live worker, paid provider or external publication.


## 18. Marathon 39 — exact-head CI acceptance and release gates (22 December 2026)

**Accepted code/documentation SHA before this plan sync:** `086d71d5fc2ce2e327fe01f41ff01ddd8aa9ff55`.  
**CI #1981 / run `51040744345`: SUCCESS 3/3** on that exact SHA.

### CI acceptance record

- validate: 271/271 tests passed, zero failed, zero skipped; TypeScript and production build succeeded.
- browser-e2e: 13 passed, 2 skipped.
- video-render: successful RV-03 render/metadata, frame snapshots, RV-04 audio/video stream and duration verification.
- G04 tests: nine-chapter structural audit passed; online session objective linkage and staged hints passed; deterministic nine-chapter quality report passed; source dossier/objective/session/learner-safe answer-key gate passed; nine-chapter Numeria story continuity passed.
- RV-03 MP4: 75.000000 seconds, 512,421 bytes.
- RV-04: 75 seconds video and 75 seconds audio, tolerance 0.033375 seconds.
- Artifact ID `17540017261`: 3,119,932 bytes, SHA-256 `a234b87bb9b6b5020aa12a9dcc34c942d68e680be189d1f7696667b9d5e7523f`.
- Artifact ID `17540006249`: 31,502 bytes, SHA-256 `08239a1e229687a924cff266136030e383cef5a14618ac84e81f18405eb82197`.

### Performance result — open blocker

The exact-head production build reports app entry 248.09 kB, HTML panel 166.92 kB, GLTFLoader 44.87 kB and SceneCanvas 579.95 kB. Vite still warns about a chunk larger than 500 kB. The GLTF loader is split into its own chunk, but SceneCanvas remains above the threshold. Do not mark performance complete or suppress the warning by raising the limit.

### W0–W9 release disposition

- W0: GREEN for CI #1981 exact SHA.
- W1: automated structural pass. Source verification remains incomplete: 3/9 dossier crosswalk-verified, 6/9 source-mapped only, 9/9 item-level contents unverified.
- W2/W3: PARTIAL; complete role journeys, accessibility, keyboard/focus, save/reopen, offline/network, touch, privacy and learner-progress isolation.
- W4: PARTIAL; synthetic lifecycle tests do not constitute physical GPU/browser fleet acceptance.
- W5: PARTIAL; automated render and stream acceptance passed, but independent visual and cue/caption/checkpoint parity review remains.
- W6: PARTIAL; immutable consolidated evidence manifest not yet complete.
- W7: simulated-pass only; no production worker or external storage acceptance.
- W8: simulated/partial; bounded RV-05 acceptance remains.
- W9: NOT RUN; release scorecard requires complete immutable W1–W8 evidence.

**Overall release decision: NO-GO / NOT RELEASE-READY.** CI green must not be conflated with product sign-off.

### Finalization marathons

- M40: optimize SceneCanvas chunk below 500 kB with measured bundle comparison and full regression.
- M41: complete W2/W3 UX, accessibility, offline and privacy acceptance.
- M42: complete W4/W5 browser/device lifecycle and media parity acceptance.
- M43: consolidate W1–W8 immutable evidence; maintain non-production worker/storage boundaries.
- M44: execute W9 scorecard and issue final go/no-go.

No Vercel deployment, production Neon/Blob mutation, live worker, paid provider, OAuth publication or external publishing. No feature branches or PRs; use `main` only.


## MARATHON 40–45 — Execution baseline and finalization contract (22 December 2026)

**Current verified code SHA:** `69255420a985c13291ada67cb4c837e2e6048abc` on `main`.  
**Exact-head CI #1985 / run `51042531071`: SUCCESS 3/3.**  
**Release decision:** PARTIAL / NOT RELEASE-READY.

### M40 result — Three.js chunk isolation

Rollup now emits separate `three-core` and `three-addons` chunks. Verified build sizes: SceneCanvas 8.60 kB; three-addons 66.89 kB; three-core 549.03 kB (gzip 140.52 kB); main app entry 248.15 kB; HTML panel 166.92 kB. Vite still warns because the Three.js core chunk exceeds 500 kB. This workstream is PARTIAL, not closed. Do not increase the warning threshold as a substitute for optimization.

CI #1985 validate, browser-e2e and video-render all passed on the exact code SHA. Artifact records:
- RV-03: ID `17541231489`, 3,119,932 bytes, SHA-256 `66748c3bc596bbed564f903081195de65586f68fbb96724bf36cb0cb4c6b22fa`.
- Render lock: ID `17541196486`, 31,502 bytes, SHA-256 `87a2aba6d7759f0908e34436b37e3efe86bf01ab4c58963c00a6195a966a67a5`.

### Execution sequence

| Marathon | Workstream | Required outputs / acceptance |
|---|---|---|
| M41 | W2 authoring UX | Complete Admin/teacher scripted journeys; create/edit/source management/save/reopen/error/recovery; axe/accessibility-tree; keyboard/focus; responsive matrix |
| M42 | W3 learner + W4 3D | Browser-engine and touch/viewport emulation; offline/network failure; progress isolation and answer-key privacy; GLTF/WebGL failure, abort, restore and resource lifecycle |
| M43 | W5 media + W6 evidence | Manifest-to-cue/caption/checkpoint parity; canonical render/frames/metadata/audio-video checks; immutable evidence manifest with exact SHA, test counts, artifact IDs, sizes and verified digests |
| M44 | W7 worker simulation + W8 RV-05 | Local Blob/CAS emulator, ETag race, fencing, restart/reclaim, retry/cancel/idempotency; bounded RV-05 against fake storage only |
| M45 | W9 scorecard + freeze | Complete W1–W8 evidence; exact-head CI; no critical/high defects; evidence rehash; explicit limitations; technical GO/NO-GO |

### Parallel execution rules

- Parallel work is allowed for independent audits and tests across W2/W3/W4/W5/W7.
- Changes to shared renderer, manifest, orchestrator, tests or roadmap are integrated serially to `main`.
- W8 is dependency-blocked until W7 simulation passes. W9 is dependency-blocked until W1–W8 evidence is complete.
- Every integration commit requires exact-head CI; final documentation commit also requires exact-head CI.
- W1 must preserve the existing confidence boundary: 3/9 source dossiers crosswalk-verified, 6/9 source-mapped only, and 9/9 item-level content not verified. Automated structural pass must not be described as academic certification.
- Simulated browser/device/GPU/storage/worker behavior must be labelled simulated. No external approval is required under the 21 December policy, but no evidence may be fabricated.

### Non-negotiable safety boundary

No branch/PR; no Vercel deploy; no production Neon or Blob mutation; no live worker/queue activation; no paid provider calls; no OAuth publication or external publishing. Production feature flags remain OFF. A technical scorecard pass does not authorize deployment.

**Next immediate action:** complete M41/M42 coverage, then consolidate M43, run bounded M44, and only then evaluate W9. Do not declare finalization complete until the final documentation SHA itself has all required CI jobs green and the scorecard returns technical readiness.


## MARATHON 41–45 — Execution audit and acceptance delta (22 December 2026)

Latest implementation head: `8adcbe2f3541cbeb2d59d39812bb59781c62b7ab`. Exact-head CI #1992 / `51045884732` was pending when this record was prepared. Do not treat this commit as CI-accepted until all required jobs complete successfully.

### Implemented in this pass

1. M41 adds a Playwright workflow that saves a private project revision, creates a new project, reopens the saved project and verifies source restoration. The narrow-viewport keyboard test now also asserts that visible form controls have an associated label or ARIA name.
2. M42 reuses existing end-to-end coverage for learner answer-key stripping, offline HTML practice, no external network requests, offline ZIP/3D viewer, GLB import and WebGL restoration. Physical device and multi-browser evidence remain out of scope for current CI.
3. M43 adds exact RV-03 cue-to-render-scene parity checks for unique cue IDs and sequence indexes, scene identity, timestamps, durations, visual element equality and the 75-second total. Existing domain tests cover narration, learner-safe checkpoints, answer-key removal and audio cue timing.
4. M44's existing API tests cover conditional ETag writes, competing CAS, restart/reclaim, fencing generations, checkpoint persistence, dependency/max-concurrency constraints, operator cancellation/recovery, bounded retry and duplicate completion. These remain fake-storage/runtime simulations.
5. M45's existing CLI recomputes SHA-256 from artifact bytes and rejects unsafe paths, changed bytes, wrong-head metadata, missing lane evidence, unsuccessful exact-head CI and unresolved critical/high defects.

### Remaining closeout gates

- M41 cannot close until the new exact-head browser run passes and Admin/teacher error/recovery journeys are reviewed.
- M42 remains partial until cross-engine and physical-device/GPU evidence exists; software WebGL is not physical hardware acceptance.
- M43 remains partial until the new test passes and canonical RV-03/RV-04 evidence plus digest records are aggregated.
- M44 may be accepted as simulated only; no live worker or production Blob test is authorized in this release boundary.
- M45 is blocked by incomplete W1 academic source crosswalk and incomplete consolidated W1–W8 evidence. Current W1 boundary is 3/9 dossier crosswalk-verified, 6/9 source-mapped only and 9/9 item-level content unverified.

No branch/PR, Vercel deployment, production Neon/Blob mutation, live worker/queue, paid provider, OAuth publication or external publishing. Feature flags remain OFF. Final release decision remains **NO-GO**.



## MARATHON 41–45 — CI RETEST RECORD (22 December 2026)

**Code SHA:** `9b1d9b0b57563d6d083f942ec5367f996befe40d` (`main`).  
**Exact-head CI #1994 / run `51048678846`: PASS 3/3** (validate, browser-e2e, video-render).

- CI #1993 exposed an E2E test-selector defect: duplicate matching title elements. The test was corrected to target the saved project title's `strong` element. No application code changed in this correction.
- Browser E2E: **14 passed, 2 skipped**. The skips remain open limitations.
- Build: SceneCanvas 8.60 kB; three-addons 66.89 kB; main entry 248.15 kB; HTML panel 166.92 kB; three-core 549.03 kB / gzip 140.52 kB. Large-chunk warning persists; M40 not closed.
- RV-03 artifact ID `17543355805`, 3,119,932 bytes, uploaded ZIP SHA-256 `dca1e29215ef6bd82dfcc502985930de37c415a9c54ba6b896af8da050c49b1f`.
- Render-lock artifact ID `17543540623`, 31,502 bytes, uploaded ZIP SHA-256 `5a9b7cc9b932a5b98166e3ccb7ff1ed6d3b43f2505d67a11e1c6f36fc0e57c8d`.
- RV-04: 75-second video and 75-second muxed audio; 15 cues; audio track SHA-256 `031ac546b9adad2e168b11ef0880c31c5aa1e44d231a578b4d3bdc5840bc1d9c`.

M41's added save/new/reopen/source restoration E2E and accessibility-name assertion are now CI-accepted in Chromium, but broader Admin/teacher recovery and accessibility coverage remain. M42 remains partial due to two skips and absent physical-device/cross-engine proof. M43 automated render/parity checks pass. M44 remains fake-storage/worker simulation only; no production worker or Blob evidence. M45 remains blocked: W1 is still 3/9 crosswalk-verified, 6/9 source-mapped only and 9/9 item-level unverified; W1–W8 have not been consolidated into a complete immutable exact-head bundle.

**Overall decision: NO-GO / NOT RELEASE-READY.** CI success does not close academic, physical hardware, production operations or release scorecard gates. No Vercel deploy, production Neon/Blob mutation, live workers/queues, paid provider calls or external publication.


## MARATHON 67 — Master plan reprioritization: product first (23 December 2026)

The prior phase sequencing and any old NO-GO wording that depends on M03/M09/Q07 or W1 item-level academic verification is superseded for product-release decisions. Retain old entries as historical evidence only.

**Execution order:**
1. P0 — Product workflow audit and completion: Admin, authentication, authorization, user/role/workspace, project lifecycle, persistence/recovery, authoring, source/asset management.
2. P0 — Human review and controlled publishing: draft → submit → review → revision → approve/reject → publish/unpublish, with permissions, version history, audit events and learner-safe output guards.
3. P0 — End-to-end product acceptance across supported roles and core journeys; close real functional/security/privacy defects.
4. P1 — 3D, HTML, video, export, rendering, performance, accessibility and browser regression acceptance.
5. P1 — W0–W9 evidence consolidation, exact-head CI and release decision. W1 content-quality reporting remains visible but academic review statuses do not gate the product scorecard.
6. Post-product operations — M03/M09/Q07, 21 alignment signals, nine-chapter item-level review, and future materials; continue human review without reopening product status.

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

## MARATHON 68 — next implementation gate (23 December 2026)

Pre-work documentation HEAD: `d56a65312e36635f42a32ef1c8b942361c0ea990`; CI #2078 / run 51368895276 terminal SUCCESS 4/4 (validate, browser-e2e, video-render, release_scorecard). This verifies the pre-work SHA only; this addendum advances documentation and requires a new exact-head CI.

### Work package sequence

1. **PFA-03 — verified identity/capabilities first.** Inspect Neon Auth JWT/JWKS integration and membership lookup. Define server-derived principal claims, active/suspended membership semantics, workspace scope and an explicit capability registry. Deny by default. Apply guards to projects, revisions, assets, jobs, AI, review and publication endpoints. Add route/method matrix tests for anonymous, invalid token, suspended membership, wrong role, wrong workspace, client-forged owner/workspace, IDOR and self-approval.
2. **PFA-04 — Admin lifecycle.** Add Admin-only invite/bootstrap, member activation, role assignment/change, suspension/reactivation, workspace membership controls and immutable audit events. Test least-privilege and separation of duties.
3. **PFA-01 — durable review.** Persist the already-tested state machine; bind every review to content/project revision; implement assignment queue, comments, change requests, resubmission, approve/reject and immutable actor/time/version audit. Connect author and reviewer UI only after API authorization is covered.
4. **PFA-02 — server publication guard.** Publish only the exact approved revision; deny by default; reject unapproved/stale revision, revoke on unpublish, invalidate learner access and verify no client can set an approval flag. Retain preview label for G04 preview.
5. **PFA-06 — learner delivery.** Decide and record authenticated course/assignment/progress delivery vs static/offline export; implement learner data isolation, answer-key exclusion, access revocation and progress semantics consistent with that scope.
6. **PFA-07 — portable 3D/offline.** Close package dependencies/assets with provenance and checksums, test fresh browser context with network disabled, missing asset recovery, responsive/touch and browser coverage. Clearly distinguish emulated evidence from physical-device evidence.
7. **W9 — final product gate.** Focused tests, full four-job CI, artifact digest verification, final W9 and same-SHA roadmap/status/release/audit alignment. `TECHNICAL-READY` alone does not close product acceptance.

### Parallel work constraints

Identity/capability contract is the shared prerequisite. Admin provisioning, durable review, publication and learner delivery may be developed in parallel only after that contract and schema ownership are frozen. Three.js offline packaging is an independent lane against frozen manifest/asset contracts. Integration and writes to shared files remain serialized on canonical main; no alternate branch/PR. CI failures require log inspection, root-cause repair, focused retest and full exact-head CI. Do not cancel active evidence workflows solely to reduce queue time.

No production migration, live Neon/Blob mutation, deployment, worker activation, paid provider call or external publication is authorized. Any database change requires disposable non-production validation and explicit separate approval before production.



## Authoritative update — Marathon 71 (24 December 2026)

This update supersedes older status statements below when they conflict with current verified state.

- Repository `main` was verified at `6430b8b8dfe8494cf27414d27078d60623ace1c0`.
- CI #2116 / run `51442852991` completed SUCCESS, 4/4 jobs, on that exact SHA: validate, browser-e2e, video-render, release_scorecard/W9.
- Neon Production branch `main`, database `edu3d`: both `20261223_001_content_review.sql` and `20261224_001_membership_audit.sql` were applied on 24 December 2026. Executed SQL SHA-256 values: `1c87b3fdbda95259e735c97cc7afb079252f6c55a761c82781e905f9212530d0` and `c861b9158879528656ea68f9d2c01eba47c58ae87ededf0ed030eec97e496b6d`. DB smoke passed; both table test counts returned to zero.
- RLS enabled and PUBLIC revoked is not equivalent to effective tenant isolation: no policies are defined, and current runtime roles `edu3d_owner`/`neon_service` reportedly BYPASSRLS. API route filters remain application enforcement only. PFA-04 = OPEN/HARDENING_PENDING.
- PFA-05 = IMPLEMENTED/PENDING authenticated cross-workspace restore regression. PFA-06 = IMPLEMENTED/PENDING fresh-context offline package E2E. PFA-07 = AUTOMATED SYNTHETIC CHECKS PARTIAL; physical device, touch and fresh-context acceptance pending.
- PRODUCT = ACCEPTANCE_PENDING; CONTENT = CONTINUOUS_REVIEW; DEPLOYMENT = NOT_DEPLOYED.

### PFA-04 security implementation contract

Use a dedicated non-owner `edu3d_app` runtime role with no BYPASSRLS and no elevated role attributes. Keep migration owner separate. Use one transaction-scoped wrapper for every protected DB query; after `resolvePrincipal` validates JWT and active membership, populate transaction-local `app.user_id`, `app.workspace_id`, and mapped `app.role` from that verified Principal only. RLS policies fail closed with missing context; force RLS only after all affected API paths have converted to the transaction wrapper and a migration owner retains controlled administrative access. Reviewer access must additionally require assignment; Author access must remain owner-limited; membership audit reads and writes are Admin-only and append-only to runtime. Deny cross-workspace, cross-user, role-escalation, unassigned-reviewer, no-context, pooled-connection context-leak and direct-API query tests. Do not remove BYPASSRLS from existing owner/service roles in place.

**Execution boundary:** this repository connector cannot provision Neon roles or run SQL. No role/policy DDL or Production DB change was made in this task. Implement application transaction wrapper and test harness before authorizing the DB migration. Production enforcement remains unverified and open.

### Remaining parallel acceptance lanes

1. **DB isolation lane:** runtime role inventory/grants; transaction-context wrapper; RLS policy migration; catalog + negative DB tests on non-production; staged canary before Production change.
2. **API workflow lane:** Admin membership provision/change/suspend/reactivate/revoke + audit; Author submit/resubmit; Reviewer assignment queue/request changes/approve/reject; Admin publish/unpublish; exact revision invalidation; no stale approval.
3. **Revision lane:** two-workspace restore regression, conflicting snapshot rejection, ownership/workspace preservation, stale expected revision and concurrent CAS behavior.
4. **Offline lane:** approved ZIP download, clean-context reopen offline, answer-key exclusion, GLB/checksum, no network dependencies, clear static-copy revocation limitation.
5. **WebGL lane:** viewport/touch automated tests, context recovery synthetic test, real physical GPU/browser verification separately evidenced.
6. **Closeout lane:** reconcile roadmap/status/master plan/release report/QA log, then four-job CI + W9 on exact final SHA.

No deployment, production Blob mutation, worker activation, paid provider call, OAuth publication or external publishing is authorized/performed.



## Marathon 72 — isolated PFA-04 RLS prototype (24 December 2026)

A Neon disposable branch `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`) was created from Production main. On that isolated branch only, a dedicated `edu3d_app` NO-BYPASSRLS role, workspace-scoped policies, FORCE RLS and least-privilege grants were prototyped for `content_reviews` and `workspace_membership_events`. Positive and negative checks passed: no-context deny-by-default, author own-row access, cross-workspace deny, unassigned-reviewer deny, Admin access, Admin-only audit insert/read, reviewer audit deny, and no UPDATE/DELETE privileges for audit events. Test rows were cleaned.

The corresponding source migration is `db/migrations/20261224_002_rls_enforcement.sql`. Evidence: `docs/qa/PFA-04-ISOLATED-RLS-VERIFICATION-2026-12-24.md`.

**Corrected PFA-04 status:** isolated policy prototype PASS; application transaction-context integration OPEN; Production RLS migration NOT APPLIED. The API still calls `neon(databaseUrl)` without a shared transaction-local verified Principal context, so `edu3d_app` is not yet safe to use as the production runtime. The existing `edu3d_authz_reader` / Neon Auth membership lookup must be preserved. No Production database or credential changes were made. No deployment was performed.

**Next blocking implementation:** build a transaction-bound Pool/client helper that begins a transaction, sets `app.user_id`, `app.workspace_id`, and `app.role` only from the already-verified Principal, runs all protected SQL on the same client, commits/rolls back, and releases the client. Convert review, membership and published-package routes and test context isolation, rollback, and API lifecycle before applying the role/policy migration to Production. Also add column/state-transition protection for review approval/publication fields.


## MARATHON 73 — PFA-04 transaction-context foundation (24 December 2026)

The shared helper and tests are committed on `main`: `api/_lib/principal-db.ts` and `api/_lib/principal-db.test.mjs`. The helper requires `EDU3D_APP_DATABASE_URL`, rejects service/bootstrap principals, sets verified Principal identity/workspace/role with transaction-local settings, parameterizes interpolations, and handles commit/rollback/release. See `docs/qa/PFA-04-TRANSACTION-CONTEXT-2026-12-24.md`.

This is a foundation only, not completed integration. Review and published-package routes remain on the old connection path; membership + audit atomic enforcement remains open; no dedicated runtime credential has been provisioned; Production RLS migration remains unapplied. CI #2127's API helper tests passed; other jobs were still running at last poll. PFA-04 is PARTIAL / NOT LIVE-VERIFIED. No deployment or Production database mutation.


## MARATHON 74 — PFA-04 integrated API/RLS verification (24 December 2026)

The shared Principal transaction helper is now integrated into `api/reviews.ts`, `api/published-package.ts`, and `api/admin/memberships.ts`. Membership changes and their audit records are separate statements within one transaction, protected by advisory and row locks; the rollback test proves an audit constraint failure restores the previous membership state. Neon Auth membership lookup uses a separate `edu3d_authz_reader` login and transaction-local user context.

Migrations 002/003 were applied from exact source to disposable Neon branch `br-noisy-forest-bigg704g`; both app roles are LOGIN, non-SUPERUSER and non-BYPASSRLS. Role/workspace positive and negative tests passed, and test fixtures were cleaned. Evidence: `docs/qa/PFA-04-RLS-INTEGRATION-2026-12-24.md` and `db/tests/pfa04_rls_integration.sql`.

Production activation remains blocked: dedicated runtime URLs are not provisioned/verified, migrations 002/003 are not applied to Production, and deployment remains disabled. Final four-job CI and W1–W8/W9 must pass on one exact documentation HEAD; device/offline acceptance remains separate.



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
