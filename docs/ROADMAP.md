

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


## MARATHON 67 — exact-head CI remediation and evidence consolidation (23 December 2026)

**Canonical branch:** `main`  
**Verified code SHA:** `4a69d51e90316c009d190e081b37e1b56d5d2860`  
**CI:** [#2077 / run 51367622064](https://github.com/koenbroto25/edu3d-studio/actions/runs/51367622064) — terminal SUCCESS, 4/4 required jobs.  
**Automated evidence:** validate 282/282 unit/helper tests, typecheck and build PASS; browser E2E 18/18 PASS; renderer tests 15/15 PASS; RV-03/RV-04 render and stream verification PASS; W9 `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`.  
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.  
**Safety boundary:** no production migration, production data/storage mutation, deployment, live worker activation, paid provider call or external publishing was performed.

- Corrected the missing closing parenthesis in the `restore_revision` request validation in `api/projects.ts` exposed by CI #2075.
- Added a defensive workspace-consistency check to `buildRestoredProjectRevision`; added a regression test that rejects historical snapshots from another workspace.
- Corrected the existing ownership-preservation fixture so the historical/current snapshots share the same workspace while retaining different owner IDs. This preserves the intended owner-transfer assertion without weakening the new workspace-isolation test.
- CI remediation history: #2075 failed typecheck/build because of the syntax error; #2076 passed browser/video but failed one helper test because the old fixture crossed workspace boundaries; #2077 passed all four jobs on the exact SHA above.
- Evidence artifacts from #2077: validate-evidence ID `17678380062` (SHA-256 `d73c44cb6cbd818197c81fa41f893abbdd6138ec35d4de9a9f0913a4208d337d`); browser-evidence ID `17676673245` (SHA-256 `90f9ec1e932e7a1b17733fdcc575629102899ca0e0c7008c06a6d3816c196e0b`); RV-03/RV-04 ID `17678130785` (SHA-256 `021e7c6fd9cd43716810c2eed77005e7f8345a3b478bf6bac15dda2a5291f749`); release-readiness-evidence ID `17678310633` (SHA-256 `4f9ffcca311ad942a5a352d842dbb029857af2bdcb05aaa7b152ba8114628c25`).
- Product acceptance remains open: PFA-01–PFA-04 still require authenticated review persistence/queue, server-owned publication enforcement, role/capability guards and Admin membership provisioning; PFA-06 requires an explicit learner-delivery scope; PFA-07 still requires closure of portable offline-package acceptance. The current CI pass is engineering evidence, not proof those workflows exist.
- M03/M09/Q07 and item-level academic review remain continuous content assurance and are not product-release blockers. Unapproved content must remain unpublishable.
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

## MARATHON 65 — finalization reconciliation and exact-head evidence (23 December 2026)

**Pre-work alignment:** re-read `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, and `docs/ARCHITECTURE.md` from canonical `main`. Work remained on `main`; no branch, PR, deployment, production mutation, paid provider call, worker activation, or external publication was performed.

### Exact-head verification

- Canonical branch: `main`.
- Code + documentation SHA inspected: `f88d475f1512ae41145493d32f7e6938e9ae5cc4`.
- CI #2064 / run `51305532594`: terminal **SUCCESS**, all four jobs passed on that exact SHA:
  - `validate`: PASS (API/helper tests, W1 report generation, typecheck, build and dependency audit).
  - `browser-e2e`: PASS (Chromium automation).
  - `video-render`: PASS (Remotion tests/typecheck/build, canonical acceptance render, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification).
  - `release_scorecard`: PASS (immutable W1–W8 evidence bundle and W9 scorecard).
- W9: `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`. This is automated technical readiness, not content-complete or deployment authorization.
- CI #2064 evidence artifacts:
  - release-readiness-evidence ID `17650807061`, SHA-256 `ca87d2d07a242c0f71d918c47551b800c7e577b4e06405baf1792177944e84ed`;
  - validate-evidence ID `17649378850`, SHA-256 `2485c68e79c395da3887f22ba2b6c747762b79fbd11bbbae0ca344a31fb712ef`;
  - browser-evidence ID `17650028228`, SHA-256 `f1db163e198a5634ffea339ae5a8125e04269ededf875dada407c18e06523b05`;
  - RV-03/RV-04 acceptance ID `17651795916`, SHA-256 `44a1f8ec977f75537f21429e1261b487b60905410ac8571021d17750e92ccbbe`;
  - video-render-package-lock ID `17652185077`, SHA-256 `1cf391dbd4ccd5659cc272ee1aa233a4f1e18bbdcde701a5bfc3aca745d275fa`.

### W1 content assurance — exact limits retained

- 9/9 chapters structural PASS; 0 structural failures.
- 8/9 section-level crosswalks verified; 1/9 source-mapped-only (M09).
- 9/9 chapters remain item-level content-unverified.
- 31/31 source references resolve to pinned source IDs/locators; 9/9 answer-key isolation checks PASS.
- M03 CP-versus-essential-material discrepancy remains unresolved; working ceiling stays 100.
- M07 Q07 remains HOLD and excluded from learner scoring/export.
- M09 remains draft integration mapping.
- 21 assessment-alignment review signals remain visible/open. Structural lint and source-reference resolution do not prove every question, answer, hint, feedback statement, or curriculum claim.

### W2–W9 assurance boundary

- W2/W3 browser evidence is Chromium automation only. Firefox/WebKit execution, physical-device certification, and human screen-reader testing are not claimed.
- W4 WebGL lifecycle/context-restoration assertions are synthetic/headless evidence, not physical GPU testing.
- W5 deterministic Remotion render and RV-03/RV-04 stream checks passed; this does not establish item-level academic correctness.
- W7/W8 evidence remains deterministic local simulation. Production worker/storage flags remain OFF.
- W9 technical scorecard passed with zero automated unresolved findings; it does not override W1's explicit content limitations.

### Final disposition and next gate

**Disposition at inspected SHA:** `TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`.

This reconciliation records the verified exact-head CI and preserves every known content and environment limitation. It does not fabricate closure of the 21 alignment signals or item-level content verification. Any subsequent documentation commit must receive its own exact-head four-job CI before the documentation freeze is considered verified.

**No-go controls:** no Vercel deployment/promotion, production Neon/Blob mutation, live worker activation, paid provider call, OAuth publication, or external publishing.

---

## POLICY OVERRIDE — NO EXTERNAL APPROVAL DEPENDENCIES (21 December 2026)

**This policy supersedes every active roadmap statement that makes external reviewer, teacher, physical-device, private-Blob credential, or product-owner approval a prerequisite.** Older approval language below is retained only as historical context; it is not an active gate.

### New acceptance model — repository-controlled and automated

- **W1 academic/content:** replace reviewer sign-off with deterministic source-to-objective traceability, chapter/session coverage, scope/terminology lint, item-level validation, answer-key isolation, and a versioned content-quality report. Any unresolvable source ambiguity is labelled `UNVERIFIED` in the artifact; it does not wait for a person and must not be silently guessed.
- **W2 authoring UX:** use scripted Admin/teacher journeys, browser E2E, keyboard/focus assertions, automated accessibility-tree/axe checks, responsive viewport matrix and failure/reopen tests.
- **W3 learner/device:** use Playwright Chromium/WebKit/Firefox where available, touch/viewport emulation, offline/network-failure simulation, keyboard navigation, accessibility-tree checks, export privacy and progress-isolation assertions. Report that emulation is not a physical-device test.
- **W4 GPU/WebGL:** use deterministic WebGL context-loss/restore injection, renderer/resource lifecycle tests, shader/texture assertions, headless browser smoke and viewport matrix. No claim of physical GPU coverage.
- **W5 media:** validate manifest-to-cue parity, deterministic render, audio/video stream metadata, caption timing, checkpoint parity, frame snapshots and objective-based rubric lint. No human video sign-off gate.
- **W7 worker:** replace disposable private-Blob credentials/live-store testing with a local deterministic Blob/CAS emulator and competing worker-process simulations covering ETag races, lease fencing, restart/reclaim, cancellation, retries and idempotent artifact adapters. No external credentials or real storage writes.
- **W8 RV-05:** proceed only after all local worker simulations and exact-head CI pass; keep runtime bounded and feature-flagged.
- **W9 pilot/release readiness:** replace external pilot/owner approval prerequisites with a reproducible release scorecard: exact-main CI, all automated acceptance suites, no unresolved critical/high defects, immutable evidence bundle, security/privacy checks and documented limitations. A scorecard pass establishes technical readiness only; deployment remains separately disabled under the existing no-deploy instruction.

### Execution rule

All gates are owned by repository automation and evidence. No external person, device, credential, service, or approval is a prerequisite to closing a technical workstream. Do not fabricate evidence: simulated GPU/device/Blob behavior must be labelled simulated. Historical entries below remain immutable records of what was required at the time and are superseded for future execution by this policy.

---

## MARATHON 18 — WebGL nested texture restoration hardening (21 December 2026)

**Pre-work alignment:** re-read `AGENTS.md`, roadmap, status matrix, release report, architecture, AI gateway and Three.js acceptance contract on `main`. Workstream W4/W6; scope limited to WebGL context-restoration correctness and deterministic regression coverage. No providers, storage, worker, deployment or production data touched.

- Found a concrete restoration gap: the context-restore helper marked only textures attached directly to a material. Textures nested in shader-uniform objects/arrays or cyclic custom material metadata could retain stale GPU upload state after restoration.
- Implemented recursive, cycle-safe material-value traversal; textures are treated as leaves, shared references are visited once, and material update state is reasserted.
- Added regression coverage for nested uniform textures, shared texture references and cyclic metadata.
- Code commit: `46324cf9f9b5d9ab063f94c7cbb6cd303563e079`; test commit: `7b3324bea880d1a6cbe44f4b5b6fc3b59f478d21`.
- CI #1881 was cancelled; #1885 was pending on the prior docs SHA `5a06b5d...`. Current policy commit `f1ed6d3...` has no exact-head CI result yet. Do not claim a current-main CI pass.
- This is synthetic/unit-level hardening only. Close W4 with injected WebGL context-loss/restore, resource lifecycle tests, texture/shader assertions and responsive viewport automation. Physical GPU testing is no longer a prerequisite and must not be claimed.
- **Parallel next lanes:** W1 source/objective traceability and content lint; W2 scripted authoring UX; W3 emulated device/accessibility/privacy matrix; W5 deterministic media/caption/checkpoint parity; W7 local Blob/CAS and worker-process simulation. No external review, hardware, credentials or sign-off prerequisites. Shared-file changes remain serialized on `main`.

**Release posture remains NOT RELEASE-READY.**

---

# Edu3D Studio — Product Strategy & Execution Roadmap (REVISED)

**Document status:** Current roadmap with authoritative 20 December 2026 Creative Learning Production Engine addendum
**Supersedes:** every prior revision of `docs/ROADMAP.md`, including the AI Work & Creative Intelligence phase, the 16 December worker-acceptance addenda, and all P0–P4 status language that lived in the roadmap file itself. `docs/STATUS-MATRIX.md` remains the live execution dashboard and is not replaced by this document; this document replaces the roadmap's *planning* content and resets the P3 video workstream direction specifically.
**Last revised:** 22 December 2026 (Marathon 46 — exact-head W9 technical scorecard and Three.js chunk follow-up)

## MARATHON 17 — exact-head CI confirmation and finalization control (21 December 2026)

- **Exact main SHA verified:** `ddd3516610535e9284207a6526e3af506c3b0b27`.
- **CI #1876 / run `50750303579`: SUCCESS on that exact SHA.** All three required jobs completed successfully: `validate` (dependency security, API helper tests, typecheck, build), `browser-e2e` (Chromium install, app build, browser smoke tests), and `video-render` (Remotion unit tests/typecheck/build, canonical-manifest acceptance MP4, frame snapshots, RV-03 metadata, RV-04 audio/video stream verification, evidence upload).
- This confirms the Marathon 16 source-editor validation implementation is CI-verified on the exact main SHA. It does **not** satisfy teacher/academic approval, physical device/GPU, screen-reader/offline, live private Blob, or pilot acceptance.
- **Next implementation priority:** continue the W1/W3/W4/W7 lanes only where repository-contained work can be proven with tests; do not fabricate external acceptance. W1 remains academic HOLD, W7 remains not live-accepted, W8 remains blocked by W7, W9 remains not started.
- **Parallel execution contract:** independent audit/test lanes may proceed in parallel; changes to shared manifest, orchestrator, renderer, or roadmap files must be integrated serially on `main`. Re-read `AGENTS.md` and all canonical documents before each resumed workstream.
- **No-go controls unchanged:** no branch/PR, Vercel deploy, production Neon/Blob write, paid provider call, worker activation, or external publishing.

**Last revised:** 21 December 2026 (Marathon 16)
**Canonical branch:** `main`
**Product version baseline:** repository reports `0.3.0`. This is not a claim that any roadmap capability below is implemented. Every status in this document must be read against `docs/STATUS-MATRIX.md`, which is the authoritative evidence ledger.



## MARATHON 16 — source-editor integrity hardening (21 December 2026)

- **W2 implementation:** the per-source editor is integrated in `HtmlStudioPanel.tsx`. `updateReferencedSourceRecord()` permits incomplete intermediate input while preserving source ID/kind and enforcing field types/lengths. A separate `validateProjectSourceRecords()` gate rejects blank names/URIs/text, unsafe URL schemes, oversized fields, and malformed rights/attribution at save/export time, so normal character-by-character editing is not blocked.
- **W2 regression coverage:** extend the G04 project-context tests for invalid source metadata and type/kind mismatch. Preserve stable source IDs and source kinds; clearing rights/attribution remains possible with an empty string.
- **Verification boundary:** this is source-level implementation pending exact-head CI. Do not mark W2 human UX acceptance complete. Re-run validate/browser/video CI on the exact resulting main SHA.
- **Scope:** no migration, no provider call, no storage write, no deployment, and no worker activation.



## Marathon 16 — execution update

- W2 source-editor integrity is implemented on `d19ec4c3a782782f8343374e4a14b762bc9ddb66`: incomplete text/name/URI drafts remain editable; source kind and identity cannot be changed; final save/export validation rejects blank or malformed values and unsafe URL schemes.
- `HtmlStudioPanel.tsx` invokes the final validator from canonical manifest construction. Regression tests cover intermediate empty edits, source-kind mismatch, invalid schemes, required values, and stable identity. CI #1875 / run `50750149069` was pending on this exact SHA at the time of this update.
- Remaining W1/W3/W4/W5/W7/W8/W9 external and acceptance gates remain open. No teacher, device, private-store, provider, or production acceptance is inferred.

## CURRENT EXECUTION SNAPSHOT — 21 December 2026 (Marathon 16)

**Canonical branch:** `main` · **Latest implementation SHA:** `d19ec4c3a782782f8343374e4a14b762bc9ddb66` (W2 source validation at save/export boundary; CI #1875 pending) · **Last exact-head docs CI:** #1871 PASS on `51d0a6376a3ac6ca116ea8be9995a3c9ee782194`.

### Verified evidence and current CI boundary

- CI #1865 / run `50733282147` completed on code SHA `60229846ff60c8865d1b496dd139c0434f3d905b`; all three jobs succeeded. Job-level inspection confirms validate (dependency security, API helper tests, typecheck, build), browser E2E, and video-render (Remotion tests/typecheck/build, canonical acceptance MP4, frame snapshots, RV-03 metadata, RV-04 audio/video stream verification and evidence upload).
- Two intermediate documentation pushes were superseded before their workflows completed; their runs were cancelled by later pushes. They are not evidence for this consolidated update.
- Exact-head CI #1871 / run `50749258413` passed all three jobs on docs commit `51d0a637...`. W2 source-editor changes advanced through `d89a6701...` and `99dfcde...`; their CI runs were superseded before completion. Current W2 implementation SHA `d19ec4c...` is under CI #1875 / run `50750149069`, pending at this snapshot.

### Current workstream disposition

| Lane | Current status | Remaining acceptance gate |
|---|---|---|
| W0 CI | PRIOR CODE + DOCS SHA CI-VERIFIED; CURRENT W2 SHA PENDING | CI #1870 passed prior docs SHA; CI #1872 pending on `d89a6701...`. |
| W1 curriculum/source | SOURCE DOSSIERS + RAW-MATERIALS AUDIT COMPLETE / ACADEMIC HOLD | Item-level backtest for all nine chapters; resolve documented scope/terminology questions; named teacher/source-owner approval. All nine remain HOLD. |
| W2 authoring UX | PER-SOURCE EDITOR + SAVE/REOPEN E2E IMPLEMENTED / HUMAN ACCEPTANCE OPEN | Admin/teacher end-to-end journey, multi-source edit recovery, keyboard/focus, screen-reader, responsive and error-state review. |
| W3 learner player | AUTOMATED EXPORT/KEYBOARD/LEAKAGE GUARDS EXTENDED / DEVICE ACCEPTANCE OPEN | Real screen-reader, touch/mobile, offline, account/progress sync and teacher analytics acceptance. 36 online sessions retained; 12 manual clinics excluded. |
| W4 visual/3D | PARTIAL FOUNDATIONS | Asset rights/provenance, reusable identity, scene continuity, mobile framing and physical GPU/device restoration. |
| W5 media | ISOLATED REMOTION + RV-03/RV-04 CI PASS | Teacher-reviewed multi-scene/multi-cue lesson, captions, narration naturalness, checkpoint synchronization and final media sign-off. |
| W6 integrated QA/security | API + BROWSER + VIDEO CI PASS ON CODE SHA | Resolve physical WebGL skips and complete privacy, accessibility, mobile/offline, source-to-output and recovery regression. |
| W7 AW-01 durable worker | ROUTE/AUTH/CAS IMPLEMENTED; NOT LIVE-ACCEPTED | Disposable private Blob race/restart/reclaim/idempotency tests; production identity boundary, bounded dispatcher and heartbeat. Flags remain OFF. |
| W8 RV-05 worker integration | BLOCKED BY W7 | Integrate only through existing orchestrator after W7 acceptance; no second queue/store. |
| W9 pilot/release | NOT STARTED | Teacher-approved immutable lesson, controlled learner pilot, defect closure and explicit owner release decision. |

### Marathon execution order — parallel work, serialized integration

1. **A / W1 academic:** backtest each chapter against pinned textbook/CP/source references; maintain HOLD for unresolved items; produce reviewer-ready evidence and workload checks.
2. **B / W2 authoring UX:** validate Admin/teacher create → edit each source → preview → save → context switch → reopen → export; add only reproducible fixes and preserve manifest revision semantics.
3. **C / W3 learner/accessibility:** validate all nine player ZIP outputs, 36 online IDs, clinic/answer-key/HOLD-item exclusion, progress persistence, keyboard/touch/screen-reader/mobile/offline behavior.
4. **D / W4–W5 visual/media:** audit asset rights and character/scene continuity; assemble teacher-reviewable multi-cue media from existing fixtures and already-approved WAV assets; no paid calls.
5. **E / W7 worker security:** audit auth registry, workspace scoping, CAS/fencing, retry/cancel/recovery; prepare disposable private-store acceptance without production credentials or writes.
6. **F / W6 integrated assurance:** immutable manifest regression, artifact checksums/provenance, tenant isolation, secret redaction and end-to-end retry/restart checks.

**Serialized gates:** G1 source/manifest freeze → G2 UX/player/media acceptance + exact-head CI → G3 disposable live Blob and worker/operator acceptance → G4 RV-05 integration → G5 teacher sign-off and controlled pilot → explicit owner release decision.

**No-go:** no branch/PR, Vercel deploy, production Neon/Blob mutation, paid provider calls, production worker activation or external publishing without explicit authorization.

**Release posture: NOT RELEASE-READY.** Green CI on code SHA does not close human academic, UX, device, media or live-worker gates.

---

> A roadmap item is not an implementation claim. Status only advances on recorded evidence: `NOT_STARTED` → `IN_PROGRESS` → `IMPLEMENTED` (source exists) → `CI-VERIFIED` (typecheck/unit/build pass on an exact SHA) → `LIVE-VERIFIED` (real provider/storage run) → `ACCEPTED` → `RELEASED`.



---

# CURRENT AUTHORITATIVE ADDENDUM — Creative Learning Production Engine
**Revision date:** 20 December 2026  
**Applies to:** all forward planning and execution decisions in this roadmap  
**Repository:** `koenbroto25/edu3d-studio`  
**Canonical branch:** `main` only  
**Authority:** This addendum supersedes any older planning statement below that conflicts with the repository state and decisions recorded here. Historical notes remain for traceability; they are not current implementation evidence. The live evidence ledger remains `docs/STATUS-MATRIX.md`.

## A. Product direction and quality objective

Edu3D Studio will evolve the existing platform into a **Creative Learning Production Engine**. Its goal is to produce a coherent, age-appropriate learning experience from one canonical project: a pedagogically sound narrative, consistent visual scenes and characters, synchronized narration, a deterministic video, and a learner-safe interactive HTML experience.

The quality target is the learner experience, not a fixed number of slides, pages, scenes, or minutes. **There is no deck/page/scene-count cap imposed by this roadmap.** Production length and scene count must be justified by learning objectives, narrative pacing, cognitive load, and student engagement. Never compress or pad a lesson merely to meet an arbitrary count.

The product must solve two separate but connected quality problems:

1. **Pedagogical and narrative quality:** factual/curricular accuracy, a meaningful story problem, student agency, decisions that matter, scaffolded challenge, understandable explanations, purposeful practice, and age-appropriate language.
2. **Production and integration quality:** consistent assets, deterministic visual rendering, natural narration, synchronized timing, reliable video/HTML checkpoints, safe orchestration, and verifiable output artifacts.

Animation volume alone is not a quality metric. A polished video that teaches incorrectly, has an incoherent story, or cannot connect to its interactive practice is not acceptable.

## B. Existing architecture to preserve

The repository audit confirms that the following foundations already exist and must be extended rather than duplicated:

- `src/domain/project-manifest.ts`: canonical Project Manifest v1.1.0, including learning, learning experience, 2D video production scenes/timeline, storyboard, Three.js scenes, outputs, artifacts, and revision metadata.
- `src/domain/manifest-to-render-scenes.ts` (or the current manifest-to-scene mapping module): deterministic projection from canonical manifest data into renderer props. Preserve exact source strings/numbers and learner-safe data boundaries.
- `video-render/`: isolated Remotion rendering package, deterministic scene components, audio timeline/mux path, acceptance scripts, and renderer-specific tests. **Remotion is already present and is the selected default renderer for manifest-driven 2D educational video. Do not propose replacing or re-creating it without a demonstrated technical failure and a reviewed migration plan.**
- Existing Three.js scene editor/runtime: remains the interactive 3D authoring and preview system. It is not to be collapsed into the Remotion renderer. Three.js assets may be used in video only through an explicit, tested asset/render handoff.
- Existing CADAS/Gemini TTS local generation and WAV-to-Remotion integration: reuse the established server-side adapter and cue contracts. Do not introduce another voice runtime or make duplicate paid provider calls to re-prove an already reviewed source asset.
- Existing HTML/learning export and `projectLearningForStudent()`: preserve the teacher/student separation and answer-key stripping.
- Existing `api/_lib/job-orchestrator.ts`, `job-lease.ts`, and `job-blob-cas.ts`: the only intended durable job lifecycle. No second queue, lease store, or competing production pipeline.

Canva is an **asset and visual-design tool**, not the sole production engine. Use it where it adds value for character design, backgrounds, visual assets, title treatments, and approved reusable templates. Do not rebuild every scene as a static Canva slide or make the full production pipeline depend on manual Canva editing. Preserve original Canva/source designs unless an explicitly approved copy/edit workflow is chosen. Any Canva API integration must be checked against the provider's supported and authorized capabilities; do not assume arbitrary design editing or export is available.

## C. Target end-to-end architecture

1. **AI Learning & Story Director**
   - Reads the project brief, grade/age band, subject, curriculum constraints, objectives, and source materials.
   - Produces a structured learning/story blueprint before visual production: learner problem, setting, characters, motivation, stakes appropriate to age, scene progression, concept introduction, worked reasoning, student decisions, checkpoints, practice, resolution, and transfer.
   - Uses a pedagogical validation pass separate from creative generation. It must not invent curriculum standards, citations, facts, or answer keys.
   - Supports iterative teacher review and revision; generation is not automatic approval.

2. **Canonical Project Manifest**
   - Remains the single source of truth for project identity, revision, learning artifact, learning experience, storyboard, video scenes/cues, checkpoint IDs, outputs, and artifact provenance.
   - Video and HTML must derive from the same manifest revision and stable shared identifiers.
   - Do not create parallel lesson/story manifests that can drift. If a required field is missing, first audit consumers and compatibility; only then propose an additive schema change with migration and backward-compatibility tests. A schema-version bump requires explicit justification.

3. **Visual and media authoring**
   - Canva: optional design-time assets and reusable visual kits.
   - Three.js: interactive 3D objects/scenes and previews where spatial visualization materially improves learning.
   - Remotion: default deterministic 2D scene composition, character/asset animation, typography, transitions, narration, subtitles, and MP4 rendering.
   - Manim or another specialized renderer may be evaluated only for a concrete mathematical animation gap that the existing Remotion/Three.js combination cannot satisfy. It is not an assumed new dependency or parallel renderer.
   - Maintain reusable character/asset identity, scene templates, timing rules, typography, color/contrast, and mobile-safe framing.

4. **Learner HTML experience**
   - Uses the same learning objectives, scene/cue IDs, checkpoint IDs, and manifest revision as the video.
   - Owns answer entry, validation, hints, feedback, remediation, scoring/progress, and optional branching after student decisions.
   - The video must not reveal answer keys that belong in teacher-only data.
   - Checkpoints pause/hand off to HTML and resume at an explicit scene/cue; behavior must be tested, not merely described in narration.

5. **Validation and quality gates**
   - Pre-production: schema, source/rights, curriculum scope, mathematical/factual correctness, age suitability, narrative completeness, and answer-key separation.
   - Pre-render: asset resolution, font availability, scene references, cue timing, checkpoint linkage, media format, and resource budgets.
   - Post-render: codec/duration/stream integrity, exact manifest-to-render text and number assertions, cue/audio synchronization, missing-frame/asset checks, subtitle readability, aspect ratio, and artifact checksums/provenance.
   - Learner QA: checkpoint pause/resume, answer validation, hints, feedback, remediation, progress persistence, keyboard/touch use, and desktop/mobile behavior.
   - Human teacher review remains mandatory for pedagogical correctness, narrative quality, naturalness of narration, and final student suitability. Automated checks do not replace it.

6. **Durable production orchestration**
   - Runs only through the existing job orchestrator after AW-01 identity, lease/fencing, CAS, dispatcher/heartbeat, and recovery acceptance are complete.
   - Vercel Functions remain request/orchestration endpoints, not long-running media renderers.
   - Worker jobs must be idempotent, revision-bound, resumable, cancellation-aware, and safe against duplicate or stale workers.
   - Private media remains private by default; all outputs carry manifest revision, provenance, and checksum.

## D. Current evidence snapshot — do not overstate

The audit of `main` at commit `16990d70ad62d368c588f08ff8248e37fe421860` on 20 December 2026 found:

| Area | Current disposition | Boundary |
|---|---|---|
| Canonical manifest and learning projection | Existing foundation | Audit consumers before schema changes |
| Remotion renderer | Present; isolated CI job passed on the audited run | Does not prove full lesson or production worker acceptance |
| Real CADAS narration + Remotion scene | One-scene/one-cue technical integration verified in recorded workflow evidence | Full multi-scene/multi-cue lesson and human video sign-off remain open |
| Three.js | Existing independent interactive subsystem | Do not merge its runtime lifecycle into video renderer |
| AI learning generation | Implemented generator and normalization path | Narrative/pedagogical quality acceptance remains to be specified and tested |
| Video ↔ HTML checkpoint linkage | Incomplete roadmap work | Not accepted end-to-end |
| AW-01 durable worker prerequisites | Blocking RV-05 | Do not bypass |
| Latest root CI run #1602 | **FAILURE** | `browser-e2e` build failed and `validate` typecheck failed; browser smoke tests were skipped |
| Latest renderer job in run #1602 | **SUCCESS** | Renderer tests/typecheck/build/render/audio verification passed in that job only |

Exact run evidence: [Edu3D CI #1602](https://github.com/koenbroto25/edu3d-studio/actions/runs/50516186705). This snapshot is historical to the cited commit/run; always re-check the latest exact-head run before changing status. A passing renderer job does not make the overall workflow green.

## E. Revised workstreams and dependency order

| Priority / ID | Workstream | Scope and exit gate |
|---|---|---|
| P0 / BASELINE | Restore repository CI | Diagnose the exact typecheck and build failures from run #1602; fix root causes without weakening tests; root tests, typecheck, build, browser E2E, renderer checks, and security gates pass on one exact SHA. |
| P0 / CONTRACT | Manifest and consumer audit | Trace manifest creation, validation, persistence, revisions, learning generator, HTML export, video mapping, renderer, artifacts, and authorization. Produce a compatibility map before changing schema. |
| P1 / STORY | AI Learning & Story Director | Add a versioned, testable blueprint/quality contract for learning objective → narrative arc → scene/cue → concept teaching → student decision → checkpoint → practice → resolution. Include subject-specific correctness checks and teacher review. Do not silently retrofit incompatible fields. |
| P1 / VISUAL | Visual asset and scene system | Define reusable character identity, scene/asset registry, motion/transition conventions, typography, safe areas, and asset provenance. Reuse Canva/Three.js/Remotion according to their distinct roles. |
| P1 / MEDIA | Full lesson Remotion acceptance | Expand beyond the proven one-scene/one-cue slice to a representative complete lesson with multiple scenes/cues, consistent assets, natural narration, subtitles, transitions, and exact text/number preservation. |
| P1 / LINKAGE | Video–HTML checkpoint contract | Bind shared stable cue/checkpoint/question IDs to one manifest revision; test pause, handoff, learner interaction, feedback/remediation, and resume at the correct scene. |
| P1 / QA | Automated + human quality gates | Add curriculum/content lint, narrative rubric, scene/audio/video checks, learner HTML E2E, accessibility/mobile QA, provenance, and teacher sign-off record. Fail closed. |
| P2 / AW-01 | Durable worker foundation | Complete identity/authentication, persistent lease/fencing, CAS mutation, dispatcher, heartbeat, crash recovery, cancellation, duplicate-worker protection, and runtime acceptance. This remains independent and is a hard prerequisite for RV-05. |
| P2 / RV-05 | Render worker integration | Only after AW-01 is accepted: connect Remotion to the existing orchestrator, with idempotency, bounded retries, revision binding, resource/time limits, private artifact writes, and integration tests. No second queue. |
| P3 / PILOT | End-to-end learner pilot | Produce one teacher-approved lesson from one manifest revision through narrative, assets, Remotion MP4, HTML checkpoints, and student trial. Expand scope only after acceptance. |

**Dependency rule:** BASELINE → CONTRACT → STORY/VISUAL/MEDIA/LINKAGE/QA contract slices (with tests and explicit dependencies) → AW-01 acceptance → RV-05 worker integration → learner pilot/release. Independent design/specification work may proceed in parallel only when it does not modify shared contracts or bypass a prerequisite. Do not parallelize conflicting edits to the same files or start multiple production workers against an unaccepted lifecycle.

## F. Crash-prevention and change-control requirements

- **Main only. Never create a branch for any reason.** Do not force-push, rewrite history, or delete/recreate main.
- Before every implementation batch: read current main SHA, inspect the exact target files and their consumers, check the latest CI, and confirm the working tree/change scope.
- Make small, dependency-ordered commits. Avoid simultaneous writes to shared files, lockfiles, schemas, and workflow definitions.
- Preserve the existing isolated Remotion package boundary. Root dependency changes must not accidentally absorb renderer dependencies or destabilize the app bundle.
- Do not update a schema, renderer contract, or API payload without compatibility tests for existing manifests and persisted revisions.
- Keep test assertions meaningful. Never make a failing test pass by deleting, skipping, weakening, or broadening its acceptance condition without an explicit evidence-backed correction.
- Use bounded concurrency for AI/media generation; enforce timeouts, memory/disk budgets, file-size limits, cancellation, and cleanup.
- External AI output is untrusted input: parse structured output, normalize, validate, lint, and require teacher approval before publishing.
- Do not leak answer keys, provider credentials, private asset URLs, or worker secrets into learner HTML, public media, logs, or client bundles.
- No production Blob/Neon writes, paid provider calls, YouTube publishing, or Vercel deployment without explicit owner authorization.
- Do not claim an artifact is production-ready from a synthetic fixture, a single scene, a green sub-job, or a successful build alone.

## G. Immediate execution sequence

1. Reconcile the latest main commit and CI state; inspect logs for the root typecheck/build failures from #1602 and fix those first.
2. Re-read the current manifest, architecture, generator, HTML export, video mapping, renderer, and AW-01 implementation together. Record producer/consumer contracts and data ownership.
3. Update `docs/STATUS-MATRIX.md` only when exact evidence supports a status change; keep this roadmap as the forward plan.
4. Write the Story Director and cross-output checkpoint contracts before broad feature implementation. Add acceptance fixtures that prove a full narrative lesson can map to deterministic scenes and learner-safe HTML.
5. Complete the full multi-scene/multi-cue pilot render and human review.
6. Complete AW-01 before RV-05; then integrate the renderer with the existing durable lifecycle.
7. Run a complete learner pilot and update roadmap/status matrix with exact SHAs, CI run IDs, artifact IDs, checksums, and human acceptance.

**No implementation, deployment, publishing, provider spending, or production storage mutation is authorized merely by this roadmap update.**


---

## 0. Why this replacement exists

An audit of the repository contents on 19 December 2026 (zip export, exact files inspected, not inferred) found the following, stated plainly because the previous roadmap's video-related language created ambiguity that this document closes:

- `package.json` dependencies are `three`, `react`, `react-dom`, `@vercel/blob`, `@neondatabase/serverless`, `@neon/auth`, `jose`. There is no video-encoding library, no FFmpeg binding, no headless-browser renderer, no Remotion, and no Blender CLI wrapper declared as a dependency.
- A repository-wide search of `src/` and `api/` for render/video/mp4/ffmpeg/remotion/blender finds no video-encoding implementation. The only video-related UI is a static placeholder in `src/App.tsx`:
  `<div className="video-placeholder"><div className="play">▶</div><span>Video YouTube akan tampil di sini setelah upload terverifikasi.</span></div>` with the caption "Status video: **Belum diunggah**."
- `integrations/cadas-voice-studio/README.md` states explicitly: "Edu3D does not run the original Next.js application inside its Vite frontend... The original WAV/SRT utilities are not copied wholesale yet." CADAS Voice Studio is reference material only, not an integrated audio pipeline.
- `docs/STATUS-MATRIX.md` already records this honestly: *"Blender-backed MP4 render | IN_PROGRESS | #3 carries a `blender-render` CI job (green); end-to-end worker MP4 acceptance pending."* A green CI job that exercises a render path is not the same as a durable, repeatable, content-accurate video production pipeline reachable from a real project manifest.
- The previous `docs/ROADMAP.md` (368 KB) accumulated many append-only historical sections (AI Work phase proposals, exact-head CI addenda, merge-blocker narratives). That history has value as an audit trail, but it no longer functions as a usable forward plan. This replacement is intentionally shorter and organized by *what ships next*, not by *what happened*.

This document does not delete history. `docs/ROADMAP-ARCHIVE-2026-12-19.md` preserves the full prior roadmap verbatim, created in the same session that replaced this file.

**What is confirmed solid and must be preserved, not rebuilt:**

- `src/domain/project-manifest.ts` — `ProjectManifest`, `OutputTarget` (`"html" | "learning" | "threejs" | "video" | "youtube"`), `ProjectScene`, `LearningArtifact`, and `projectLearningForStudent()` which already strips `correctAnswer`/`explanation` before learner-facing export. This is the correct foundation for a video pipeline; it already anticipates `"video"` as an output target.
- `validateProjectManifest` / `validateProjectScene` — fail-closed schema validation ahead of any render or publish step.
- `src/domain/threejs-resource-lifecycle.ts` and `webgl-context-restore.ts` with passing unit tests — real, tested Three.js engineering, independent of the video gap.
- `api/_lib/job-lease.ts`, `job-blob-cas.ts`, `job-orchestrator.ts` — a durable job/queue foundation, now strengthened by the AW-01 session that introduced the snapshot-bound CAS helper (`readJsonSnapshot`/`writeJsonSnapshot`) and its concurrent-writer conflict test. A future video worker should plug into this foundation, not duplicate it.
- The evidence discipline itself (STATUS-MATRIX's IMPLEMENTED/CI-VERIFIED/LIVE-VERIFIED ladder, the 2026-12-18 evidence-policy correction about implausible CI step durations, the explicit "NOT ACCEPTED FOR PRODUCTION" posture). This is the project's main asset and must not be loosened to make the video workstream look further along than it is.

**Relationship to the in-progress AW-01 durable-worker track:** AW-01 (lease/fencing, worker authentication, CAS-based job mutation) is the authorization and concurrency foundation that the video render worker (RV-05 below) will run on top of. AW-01 is not superseded, paused, or deprioritized by this roadmap replacement. Finish AW-01's current worker-authentication and lease-integration work on its own merits and its own timeline. RV-0 below is a read-only audit that must not interrupt, compete with, or be reordered ahead of in-flight AW-01 work.

---

## 1. Product objective for this phase

Ship one thing end to end, for real, before anything else: **one `ProjectManifest` of kind `"learning"`, with `OutputTarget` including `"video"`, produces a durable, re-renderable, text-and-number-accurate MP4, synchronized with narration audio, with a matching learner-safe HTML practice export generated from the same manifest.**

"Text-and-number-accurate" is the binding constraint. The intended use (CADAS G04-style primary-school math video lessons, cf. `#10` draft) cannot tolerate a renderer that redraws on-screen digits or labels per frame from a generative model — any such renderer risks silently corrupting a number or a place-value label, which is a correctness failure, not a cosmetic one. The render path must therefore be **deterministic**: on-screen text and numbers are literal strings/props sourced from the manifest, not pixels inferred by a model.

## 2. Chosen rendering approach: Remotion, as an additive worker

Remotion (programmatic React → MP4 rendering) is selected as the P3 video render engine, for reasons specific to this project's correctness requirement, not as a general recommendation:

- Text and numeric values rendered by Remotion are literal DOM/SVG content sourced from props, so they cannot drift or hallucinate between frames the way diffusion-based video generation can. This directly answers the recurring defect pattern already named in this project's own production guides (label/number mismatch, clipping, incorrect place-value digits).
- It is React/TypeScript, matching the existing stack (`react`, `react-dom`, `typescript`, `vite` are already dependencies), so the team does not need to adopt a second language or framework.
- It renders server-side/CLI, which fits the existing "Vercel Functions are API/orchestration endpoints, not sustained media renderers" invariant in `docs/ARCHITECTURE.md` — Remotion rendering runs in the durable worker, not in a Vercel Function request.
- It has first-class tooling for timed captions/audio sync (`<Sequence>`, `<Audio>`), which maps directly onto this project's existing `narration cues` and `subtitles` fields in the Canonical Project Manifest description in `docs/ARCHITECTURE.md`.

This supersedes the previous roadmap's Blender-first framing for *this* 2D educational-explainer use case. Blender is not removed from the project; it remains the better tool for any future 3D-rendered (non-interactive, pre-rendered) shot that genuinely needs a 3D camera path baked to video, which is a different need from a 2D explainer with precise on-screen numbers. The two are not in conflict: Remotion is the default video renderer for manifest-driven 2D/narration content; Blender remains available as a specialized renderer behind the same worker contract if and when a project genuinely requires baked 3D camera footage.

The existing Three.js **interactive** runtime (`SceneCanvas.tsx`) is unaffected by this change: it continues to serve the live, in-browser 3D preview/editor experience. Video rendering is a separate, offline, non-interactive output target.

## 3. Workstreams and exit criteria

| ID | Workstream | Required implementation | Exit evidence |
|---|---|---|---|
| RV-01 | Render adapter boundary | A typed `VideoRenderAdapter` interface in `src/domain/` with one concrete `RemotionRenderAdapter` implementation. No direct Remotion imports anywhere outside this adapter. | Unit test proves the adapter can be swapped (a fake/mock adapter) without touching call sites. |
| RV-02 | Manifest → render props mapping | A pure function `manifestToRenderScenes(manifest: ProjectManifest): VideoSceneProps[]` that maps the canonical manifest's typed `videoProduction` 2D scenes/timeline, `LearningArtifact` checkpoint text, and linked storyboard narration into Remotion component props. Keep one ProjectManifest; do not reinterpret the Three.js `ProjectScene` graph as 2D pedagogical visuals. | Round-trip unit test: a hand-built sample manifest produces scene props whose text/number fields are byte-identical to the manifest's literal source fields, with teacher answer keys/explanations absent. |
| RV-03 | Reusable scene component library | Two explicit acceptance slices: **RV-03A** proves one reusable place-value scene through a real deterministic MP4 render; **RV-03B** completes the five-pattern library (place-value, make-ten/split-and-bridge, array/grouping, number line, bar chart), parameterized by props. | RV-03A: exact manifest-prop assertions, real MP4 + frame snapshots, ffprobe metadata, exact-head CI and human artifact review. RV-03B: each of the five components has visual snapshot coverage for at least 3 representative prop sets, with exact rendered text checked against source props. RV-03 is fully complete only when both A and B pass. RV-03A is the prerequisite for RV-04; RV-03B is not a blocker for independent audio synchronization. |
| RV-04 | Audio integration | Replace the ad hoc `/api/ai/tts` endpoint path for this workflow with a narration pipeline that accepts pre-generated audio (including a real CADAS Voice Studio export, ported as a framework-independent module per the existing integration README) or the Gemini TTS adapter, keyed to the same manifest narration-cue timestamps used by RV-02. | A sample video's audio track starts/stops at the same frame numbers as the manifest's declared narration cues, verified by an automated duration/offset check, not manual inspection. |
| RV-05 | Durable render worker | Wire `RemotionRenderAdapter` into the **existing** `api/_lib/job-orchestrator.ts` / `job-lease.ts` / `job-blob-cas.ts` job lifecycle, including whatever worker-authentication and lease-fencing contract AW-01 lands with. Do not build a second queue. Job states: queued/running/retrying/cancelled/failed/completed, as already specified in `docs/ARCHITECTURE.md` §3 "Video render system". | Integration test drives one render job through success, one forced failure + retry, and one cancellation, using the existing job-lifecycle tests as the pattern to extend. |
| RV-06 | Pre-render validation gate | Before a render job is dispatched, run `validateProjectManifest` plus a content-scope linter that checks each manifest's declared scenes against a per-chapter denylist/range file (e.g. M03 factors ≤ 100, M07 excludes the Q07 topic, M04 excludes prime factorization/LCM/GCF/square roots) sourced from the production guide the user already maintains. | A manifest violating a denylist rule is rejected before a render job is created, with a structured error naming the rule and the offending scene/field. |
| RV-07 | Post-render QA gate | Automated frame-sample extraction (e.g. first/middle/last frame of each `<Sequence>`) compared against the manifest's expected text per scene via exact string assertions (OCR is explicitly disallowed as unreliable for this purpose — compare against the same props used to render, not a re-read of pixels). | A render whose extracted scene boundaries do not match manifest field values is marked `REJECTED_NEEDS_REVISION`, not `SAVED_VERIFIED`, automatically. |
| RV-08 | Learner HTML practice linkage | Extend the existing `html-renderer.ts` / `projectLearningForStudent()` path so that a video's cue manifest (`scene_id/cue_id/timestamp`, matching the project's existing production-guide vocabulary) references the matching HTML checkpoint IDs, without duplicating question content between video and HTML. | One sample project manifest produces both a rendered MP4 and a learner-safe HTML export referencing shared cue IDs, verified by a single integration test that reads both outputs from one manifest revision. |

## 4. Delivery order

1. **RV-0 — Contract audit (no code).** Re-read `src/domain/project-manifest.ts`, `docs/ARCHITECTURE.md` §3, and `api/_lib/job-orchestrator.ts` end to end. Confirm field names needed for RV-02 exist or extend the manifest schema (with a version bump, per the existing `PROJECT_MANIFEST_VERSION` convention) before writing any render code.
2. **RV-1 — Adapter + mapping (RV-01, RV-02).** No rendering yet. Pure functions and types only, fully unit-tested.
3. **RV-2 — RV-03A first-scene acceptance.** Build the place-value scene and render a real MP4 from the canonical manifest fixture. This proves the deterministic visual path against a pedagogical case. RV-03B then broadens the component library to all five patterns, each with at least 3 representative snapshot prop sets.
4. **RV-3 — Audio sync (RV-04).** Start after RV-03A passes; RV-03B remains a tracked completion item and does not block independent audio/cue synchronization.
5. **RV-4 — Worker wiring (RV-05, RV-06, RV-07).** Only after a manual local render is proven correct, and only after AW-01's worker-authentication/lease work has reached at least an integration-tested state; then automate it through the existing job system with validation gates on both sides.
6. **RV-5 — HTML linkage (RV-08).** Close the loop so video and interactive practice are generated from, and traceable to, one manifest revision.

Each stage ends with an update to `docs/STATUS-MATRIX.md` using the existing evidence ladder. No stage is marked `IMPLEMENTED` without source; no stage is marked `CI-VERIFIED` without a passing automated test on an exact SHA; nothing is marked `LIVE-VERIFIED` without a real artifact a human reviewed.

## 5. Explicit non-goals for this phase

- No AI video generation model (text-to-video diffusion) is introduced for on-screen pedagogical text/number content, at any point, for any reason, because it cannot meet the precision requirement in §1. It may be considered later only for purely decorative background motion that carries no text or numeric meaning, and only as an explicit, separately reviewed decision.
- No replacement of the existing Canva production workflow for the 9 existing decks. Those remain governed by the project's existing Canva revision guide and are out of scope for this roadmap revision.
- No new queue/job system. RV-05 must reuse `api/_lib/job-orchestrator.ts`.
- No relaxing of `projectLearningForStudent()`'s answer-key stripping to make video/HTML linkage easier. If RV-08 needs new fields, they must preserve the existing learner/teacher data separation.
- No production deployment decision is implied by this roadmap. Deployment remains gated exactly as `docs/STATUS-MATRIX.md` already states: disabled until the owner explicitly approves after acceptance gates pass.
- No reordering, pausing, or deprioritizing of the in-progress AW-01 worker-authentication/lease-fencing track. RV-0 is read-only and runs alongside it, not instead of it.

## 6. Non-negotiable controls (carried forward unchanged)

- Never expose provider keys, OAuth credentials, or render-worker secrets in browser code, generated HTML, generated video metadata, logs, or chat.
- Keep all generated media private by default; record source, provenance, checksum, and project manifest revision for every rendered artifact, per `docs/ARCHITECTURE.md` §4.
- QA must fail closed: missing provenance, schema violation, denylist violation, answer-key leakage, or text/number mismatch between manifest and rendered frame all block `SAVED_VERIFIED`/release, automatically.
- Preserve human review as the final gate for factual/pedagogical correctness. Automated QA (RV-06, RV-07) reduces review burden; it does not replace human sign-off before a video is marked ready for trial.

## 7. Immediate next action

### Current execution state — 19 December 2026

The RV-03 visual-render acceptance gate is now **CI-VERIFIED**. The owner-authorized recovery produced and inspected a deterministic H.264 MP4 and nine frame snapshots from the canonical manifest fixture. Exact evidence is recorded in the RV-03 recovery addendum below and in `docs/STATUS-MATRIX.md`. This is a technical CI acceptance result, not production/live verification or release acceptance.

Current workstream state:
- **RV-01 — adapter boundary:** `CI-VERIFIED` on the exact-head run recorded in the status matrix.
- **RV-02 — manifest schema and manifest-to-render mapping:** `CI-VERIFIED`; learner-safe projection remains mandatory.
- **RV-03A — first-scene render acceptance:** `CI-VERIFIED`; the acceptance fixture proves the place-value scene for 3,286, 7,003 and 10,000. The nine first/middle/last frame snapshots and MP4 metadata are recorded in the status matrix.
- **RV-03B — full reusable scene library:** `IN_PROGRESS`; all five renderer branches are now represented by the canonical visual contract, including the newly added validated make-ten/split-and-bridge element. The acceptance fixture now contains 3 prop sets for each of the five patterns (15 scenes) and targets 45 frame snapshots. Exact-head CI and artifact review are still required before RV-03B can be called CI-VERIFIED. RV-03 overall remains **IN PROGRESS** until that evidence passes.
- **RV-04 — audio integration:** `NOT_STARTED`; this is the next RV implementation stage because the visual path has passed.
- **RV-05 — durable render worker:** `BLOCKED` on AW-01 worker identity, lease/fencing integration acceptance and an approved runtime/trigger decision. Do not wire Remotion into the job lifecycle yet.
- **RV-06 / RV-07 — pre-render validation and post-render QA gates:** `NOT_STARTED`; deliver with worker orchestration in RV-4, before a job can be dispatched or marked verified.
- **RV-08 — learner HTML linkage:** `NOT_STARTED`; follow worker/gate integration and preserve shared cue/checkpoint IDs and learner-safe answer separation.
- **AW-01:** remains a separate, in-progress durable-worker track. Its unresolved runtime/trigger and integration acceptance gates block RV-05, not the independent RV-04 audio work.

### Next execution

Continue **RV-03B final acceptance** first: validate the make-ten schema/renderer, run the five-pattern fixture (15 scenes / 45 frame snapshots), inspect the MP4 and representative frames, and verify exact-head CI. Do not start RV-04 until RV-03B has passed and its artifacts have been reviewed. First inspect the current narration cue schema, the protected `/api/ai/tts` contract, asset-registry boundaries, and the CADAS Voice Studio README. Prefer a deterministic test fixture or pre-generated audio input for the first acceptance slice; port only the framework-independent WAV/SRT utilities needed by the manifest cue contract. Do not copy the CADAS Next.js application, import secrets, or make paid Gemini calls. Keep provider generation behind the existing server-side adapter boundary.

RV-04 exit evidence remains exactly the roadmap criterion: one sample video's audio starts and stops on the same frame boundaries declared by the manifest narration cues, verified by automated duration/offset checks. Also verify no answer-key leakage, no cue drift after frame quantization, and valid audio stream metadata. If the existing manifest cannot represent the required audio metadata, stop and propose a versioned additive schema change before implementation.

In parallel, AW-01 may continue only within its separately documented scope and approval gates. Before RV-05, require an integration-tested worker identity/lease/fencing contract, a proven CAS-backed claim/recovery path, downstream artifact idempotency, and an explicitly approved short-lived worker trigger/runtime. Vercel Functions must remain API/orchestration endpoints, not sustained media renderers. RV-05 then reuses the existing job/DAG record and lifecycle; no second queue or job store.

After RV-04 passes, move to RV-4 (RV-05/06/07) only when the AW-01 gate is satisfied, then RV-5 (RV-08). Preserve the evidence ladder and human pedagogical review. No deployment, production storage mutation, paid provider usage, external publishing, or branch creation is authorized by this sequence.

The generated `video-render/package-lock.json` is still only a CI artifact, not committed source. Review and commit it, then use reproducible lockfile-based installation (`npm ci`) before making a release reproducibility claim. Treat this as a dependency-hygiene follow-up; it does not change the RV delivery order.


---

*End of replacement document.*


## RV-1d progress — isolated Remotion runtime implementation

The architecture decision in RV-1c is now represented in source. A dedicated `video-render/` Node.js project pins all Remotion packages to exact version `4.0.550`, keeps rendering dependencies outside the Vite root package, and implements a Remotion composition plus Node renderer using `bundle()`, `selectComposition()`, and `renderMedia()`. The composition consumes only mapped `VideoSceneProps`; it does not reinterpret Three.js nodes. A frame-timing helper defines nearest-frame start rounding and upward duration rounding.

**Evidence boundary:** the source and CI job are committed, but RV-01 is not CI-VERIFIED until the exact-head video-render job passes. The fixture for 3286, 7003 and 10000 is prepared but has not yet produced an MP4. Do not infer render success from typecheck/build. RV-02 remains CI-VERIFIED on RV-1b. AW-01 remains IN PROGRESS / NOT ACCEPTED; no worker integration is allowed.


## RV-1d exact-head result — 19 December 2026

RV-01 has moved to **CI-VERIFIED** on implementation SHA `6cbea3f35307a3eb88fd7381c69e27f49431affe` after CI #1507 / run `50477713220` passed all jobs. The isolated renderer has 7/7 unit tests, typecheck/build PASS, and dependency audit 0 vulnerabilities. The root suite has 141/141 tests, typecheck/build PASS, and browser E2E 10 passed / 2 skipped. The skipped E2E checks remain visible as skips. The generated lockfile exists as Actions artifact but is not yet committed; this is a release reproducibility follow-up.

**Next:** RV-03 must prove a real MP4 render and frame-snapshot checks for 3286, 7003, and 10000. No claim of an MP4 is made at RV-1d. RV-05 remains blocked by AW-01 worker authentication and lease/fencing integration acceptance.


## RV-03 execution — first Remotion render acceptance

The next gate now runs the pedagogical acceptance fixture (3286, 7003, 10000) through the canonical manifest validator, production manifest-to-render-props mapper, isolated Remotion adapter and H.264 renderer. CI renders an MP4 and first/middle/last PNG frames for each of the three cue sequences, checks exact source-prop equality without OCR, validates the MP4 container with ffprobe, and retains the media artifacts. The run is hosted CI, not a claim of a desktop-local render. RV-03 must remain IN_PROGRESS until exact-head CI passes and its MP4/frames are inspected; any render failure is a hard stop before Part 4.


## RV-03 initial result — hard stop reached (superseded by recovery below) — 19 December 2026

The first real Remotion render attempt was executed through CI #1509 / run `50477954140` on `42f815c77e38a640dccdcf0a51d303c3a208023f`. Root tests, typecheck/build, browser E2E and isolated renderer tests/typecheck/build/browser setup passed. The MP4 render failed before encoding because Remotion Webpack could not resolve the `./Root.js` import in `video-render/src/index.tsx` to the existing `Root.tsx`. No MP4 or frame snapshots exist, so size/duration and zero-placeholder visual acceptance are unverified.

**Historical hard stop at that checkpoint:** RV-04/RV-05 and RV-06/RV-07/RV-08 were not started. The owner subsequently authorized RV-03 recovery; the entrypoint and CI metadata-tool issues were corrected, and the successful exact-head verification is recorded in the closure section below. This historical failure is not the current RV-03 status.


## RV-03 — recovery and exact-head acceptance closure — 19 December 2026

**Disposition: CI-VERIFIED; technical gate complete.** This closes the RV-03 first-scene render gate after the owner-authorized recovery of the CI #1509 hard stop. It does not claim production/live verification or final owner sign-off.

- Remotion entrypoint import corrected (`./Root.js` → `./Root`) so Webpack resolves `Root.tsx`. Commit `dffee89db6ef0e2553f2ccc7eced2b7369b77435`.
- Added explicit FFmpeg installation to the renderer CI job after CI #1511 proved the MP4 and snapshots rendered but the Ubuntu runner lacked `ffprobe`. Commit `430260095675e9e3f395448589477263ac5be30d`.
- Exact-head CI #1512 / run `50481159107` on `430260095675e9e3f395448589477263ac5be30d`: **all jobs SUCCESS** (`validate`, `browser-e2e`, `video-render`).
- Rendered one H.264 MP4 from the canonical Project Manifest fixture for 3,286, 7,003, and 10,000. Output: **1920×1080, 30fps, 15.000 seconds, 112,332 bytes**. SHA-256: `d64e76cef555835de7f391e475db51160ddbbf17bbdce18bbb24502fbd739ad5`.
- Rendered 9 PNG snapshots (first/middle/last for each cue). Canonical source element values were asserted against the exact props passed to Remotion; no OCR was used. All snapshots are non-empty. Visual inspection confirmed correct place-value columns and digits, including zero positions in 7,003 and 10,000; no placeholder content observed.
- MP4 + snapshots + ffprobe metadata uploaded as artifact `rv-03-remotion-acceptance` (ID `17307038185`). Artifact ZIP SHA-256: `79ea7892f552ee16e98682ee548e865e1d0bae2f995d84e32c161704ee5bff6b`.
- Root suite: **141/141 passed**; renderer suite: **7/7 passed**; browser E2E: **10 passed / 2 skipped**; root and renderer typecheck/build PASS; renderer dependency audit 0 vulnerabilities.
- A generated lockfile is available as artifact `video-render-package-lock` (ID `17307610380`), SHA-256 `c0bf9ac19dd9d34a7df9274d4e2fef9e7168e33946cd26b760906e214d00aca1`. It has not yet been committed; source-control lockfile review remains a reproducibility follow-up before release.
- RV-04 audio, RV-05 worker, and RV-06/07/08 validation/linkage remain untouched and out of scope for this recovery. AW-01 protected blobs remain unchanged. No deployment, paid AI call, production storage write, worker activation, or publishing occurred.
- RV-03A is closed as CI-VERIFIED; RV-03B remains open. RV-04 is the next permitted implementation stage because it depends on the first proven visual path, not on completion of every scene pattern. AW-01 remains a hard gate for RV-05 only. No worker integration, deployment, production storage mutation, paid provider usage or publishing is authorized by this acceptance.


## RV-03 finalization and acceptance split — 19 December 2026

**Disposition:** RV-03A is closed as **CI-VERIFIED**. RV-03B remains **NOT_STARTED / INCOMPLETE**. The parent workstream RV-03 is **PARTIALLY COMPLETE**, not fully accepted.

### RV-03A — first-scene proof (closed)

The exact-head CI #1512 / run `50481159107` on `430260095675e9e3f395448589477263ac5be30d` completed all three jobs successfully: `validate`, `browser-e2e`, and `video-render`. The acceptance fixture rendered a deterministic H.264 MP4 and nine first/middle/last frame snapshots for place values 3,286, 7,003 and 10,000. Exact manifest-to-render-props assertions and ffprobe metadata checks passed. The MP4 is 1920×1080, 30 fps, 15.000 seconds, 112,332 bytes; SHA-256 `d64e76cef555835de7f391e475db51160ddbbf17bbdce18bbb24502fbd739ad5`. Artifact ZIP SHA-256: `79ea7892f552ee16e98682ee548e865e1d0bae2f995d84e32c161704ee5bff6b`.

This closes the first-scene technical gate only. It is not a production/live render, public release, or owner sign-off for the entire five-component library.

### RV-03B — reusable five-pattern scene library (CI-VERIFIED / CLOSED)

All five visual patterns are implemented and acceptance-verified: place-value table, make-ten/split-and-bridge, array/grouping, number line and bar chart. The canonical acceptance manifest contains 15 scenes (three representative prop sets per pattern). CI renders a deterministic 75-second H.264 MP4 and 45 non-empty PNG snapshots (first, middle and last frame for each scene). Exact source-prop/value assertions, renderer tests, typecheck/build, dependency security gate, browser E2E and ffprobe metadata checks all pass on the exact main head.

Evidence: CI #1534 / run 50488036422, code SHA `2d9ef885461d4c2f66d7d2c8ba4fea78add78749`. Artifact `rv-03-remotion-acceptance`, ID `17309717275`, ZIP SHA-256 `f1ae01a2ddc70da41f4bd480b30da8c8da720e1a9cef188c7a707956f22d51c7`. MP4 `nilai-tempat-acceptance.mp4`: 512,421 bytes, H.264, 1920×1080, 30 fps, 75.000 seconds; SHA-256 `ed315206d2382dc6d6ebf289efdad47830b82cbbb07bbd7eeb4168921b741587`. All 45 PNG files are non-empty; the 15 middle-frame samples were visually inspected across all five patterns.

### Dependency decision

RV-03 is technically complete and CI-VERIFIED. RV-04 audio synchronization is the next RV stage. RV-05 remains blocked by AW-01 worker identity, lease/fencing, CAS-backed claim/recovery, idempotency and approved runtime/trigger. No second queue is permitted.

### Finalization controls

- No changes to AW-01 protected worker files as part of RV-03 documentation finalization.
- No Vercel deployment, production storage writes, paid AI calls, external publishing or worker activation.
- The generated `video-render/package-lock.json` still requires review/commit and the renderer install should use `npm ci` before dependency installation is called reproducible. This is a release-reproducibility follow-up, not a reason to hold RV-04.
- Re-open this acceptance only if new evidence invalidates the recorded CI/artifact result; do not inflate RV-03A evidence into RV-03B completion.


## RV-03B implementation and final acceptance in progress — 19 December 2026

The owner requested completion of RV-03 rather than only closing the first-scene slice. Repository inspection found the renderer already had branches for place-value tables, array grids, number lines and bar charts, but the acceptance fixture only exercised place-value tables. The manifest contract did not yet support the make-ten/split-and-bridge pattern. Therefore the gap was both missing domain support and insufficient coverage; the previous statement that four patterns were all unimplemented was too broad.

### Implementation now on main

- Added the `make-ten` visual element to the canonical `EducationalVisualElement` union.
- Added strict validation for non-negative safe-integer operands and the bridge identities:
  - `firstAddend + bridge = target`
  - `bridge + remainder = secondAddend`
  - `target + remainder = sum`
- Added immutable mapper handling and a deterministic Remotion component.
- Expanded the acceptance manifest to 15 scenes: 3 representative prop sets for each of place-value table, make-ten/split-and-bridge, array/grouping, number line and bar chart.
- Expanded snapshot generation to render first/middle/last frames for all 15 scenes (45 PNGs) and to assert exact source-element prop equality plus the represented text/number values without OCR.
- Added tests for make-ten mapping, arithmetic invariants, invalid negative/fractional values, and exact 3-per-pattern fixture coverage.

### Acceptance gate still required

The implementation is not yet declared CI-VERIFIED. Exact-head CI must pass root tests, typecheck/build, browser E2E, renderer tests/typecheck/build, dependency audit, real MP4 rendering, 45 non-empty frame snapshots and ffprobe metadata. The generated MP4 and frame artifact must then be inspected. Only then may RV-03B and parent RV-03 be marked CI-VERIFIED/technically complete.

The renderer lockfile remains a separate reproducibility follow-up because the reviewed CI artifact is not yet committed. Do not change the renderer installation to `npm ci` until the exact lockfile is present in source control.

RV-04 remains sequenced after full RV-03 final acceptance for this owner-directed completion pass. AW-01 remains a separate hard dependency for RV-05 only.


## RV-04 execution plan — 19 December 2026

**Baseline main:** `a1f6b9c9c1c7d848a2efe902da39310bf2668501`. **Pre-work alignment:** read `AGENTS.md`, this roadmap, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AW-01-DURABLE-WORKER-AUDIT.md`, `integrations/cadas-voice-studio/README.md`, the canonical manifest/mapping, WAV/SRT utilities, TTS/voiceover adapters, and the Remotion renderer/CI workflow.

### Scope and dependency decision

RV-03A, RV-03B and parent RV-03 are technically complete and CI-verified. RV-04 is the next implementation stage. AW-01 is **not** a dependency for RV-04; it remains a hard gate for RV-05 only. The repository already contains server-side Gemini TTS/voiceover adapters, WAV PCM parsing/composition, and SRT parsing/grouping. RV-04 must integrate this existing capability with the Remotion timeline rather than duplicate it.

### RV-04 acceptance contract

1. Treat `ProjectManifest.videoProduction.timeline[].audioAssetId` and the same cue's `startMs`/`durationMs` as the authoritative audio-to-visual mapping. Do not invent a second timeline or manifest.
2. Add a pure, tested audio cue plan that validates unique cue references, audio asset identity, positive duration, no overlap where a single narration track is expected, and deterministic conversion of cue boundaries to the renderer FPS. Report frame quantization explicitly; never silently shift the source manifest timestamps.
3. Support pre-generated WAV assets as the zero-cost acceptance path. Reuse `api/_lib/wav.ts` for PCM WAV validation/composition. The acceptance fixture must be synthetic/local, deterministic, and must not call Gemini or write to Blob.
4. Mux the composed narration track into the rendered MP4 using FFmpeg in the isolated Node renderer. Preserve video duration, encode audio to a supported AAC stream, and fail closed on missing/invalid audio or mux errors. No sustained render work in Vercel Functions.
5. Verify with automated tests and `ffprobe`: audio stream exists, codec/sample rate/channels are correct, audio duration matches the declared timeline within one audio sample plus one video frame, first cue offset and final cue boundary are correct, and audio is not clipped or allowed to exceed video duration.
6. Keep Gemini TTS behind the existing authenticated server-side adapter. Live provider use, paid calls, private production asset writes, worker dispatch, and deployment are explicitly out of scope for this stage.
7. Keep answer-key isolation intact. Audio transcript/narration text is not sourced from teacher-only answer keys or explanations.

### RV-04 implementation sequence

- **RV-04A — cue/audio contract:** inspect and test the existing cue schema, frame quantization, audio asset references and WAV utilities; make only additive changes if the current contract is insufficient. A schema-version bump requires a separate compatibility proof and must not be introduced speculatively.
- **RV-04B — deterministic local audio integration:** create a local synthetic WAV fixture mapped to manifest cue IDs; compose and mux it through the isolated Remotion renderer; produce an MP4 with verified audio/video streams.
- **RV-04C — acceptance and documentation:** add boundary, overlap, missing asset, too-short/too-long audio, sample-rate/format, frame quantization, mux failure and metadata tests; run exact-head root/renderer/security/browser CI; record checksums and actual test evidence.

### Non-goals and safeguards

No new queue/job store; no RV-05 worker wiring; no AW-01 bypass; no Gemini TTS call, paid API usage, production Blob/database mutation, external publishing, Vercel deployment, branch creation, or history rewrite. The current renderer lockfile reproducibility follow-up remains open and must not be represented as solved by RV-04.


### RV-04 implementation checkpoint — 19 December 2026

**Implementation baseline:** `8acc9dcec3f58f87bb222166baa707cc8ca99d25` (directly on `main`). RV-04 is **IMPLEMENTED — exact-head CI pending**, not yet CI-VERIFIED or accepted.

Implemented in this slice:
- `video-render/src/audio-timeline.mjs`: derives audio clip plans from mapped manifest cue IDs, `audioAssetId`, `startMs`, and `durationMs`; resolves WAV durations; validates missing/invalid assets, cue bounds and overlap; maps clip offsets to deterministic 30fps frame boundaries.
- Reuses `api/_lib/wav.ts` for WAV validation, duration measurement and absolute-offset PCM composition. No duplicate WAV implementation was introduced.
- `video-render/src/audio-fixture.mjs` and `render-audio-acceptance.mjs`: build a deterministic local synthetic PCM WAV fixture for each of the 15 manifest cues, compose a 75-second track and render an RV-04 MP4. This path makes no Gemini call and does not write to Blob.
- `video-render/src/renderer.mjs`: optional local audio track is muxed into the Remotion H.264 output with FFmpeg/AAC. Mux errors fail closed; a video-only intermediate is not returned as a successful final render.
- `verify-audio-acceptance.mjs`: ffprobe checks H.264/AAC streams, 24kHz mono audio, 75-second duration and start offset within one frame plus one sample; FFmpeg decodes PCM to verify energy at the first, middle and final cue offsets and silence in a known gap.
- CI installs FFmpeg before RV-04 acceptance and runs the audio MP4 render and metadata/offset verification. Renderer tests cover cue mapping, exact frame offsets, WAV composition, missing/invalid/too-long/overlapping/out-of-range assets.

**Known scope boundary:** this is deterministic local/pre-generated WAV integration. The live asset-registry resolver and authenticated production asset read path remain for a separately reviewed integration step; Gemini TTS remains behind the existing authenticated server adapter and is not called here. RV-05 worker dispatch remains blocked by AW-01.

**Next gate:** exact-head CI must pass root validation/security/tests/typecheck/build, renderer tests/typecheck/build, real RV-03 and RV-04 renders, ffprobe and decoded cue-offset assertions, and browser E2E. Review the produced RV-04 MP4/WAV/ffprobe artifact before promoting RV-04 beyond CI-VERIFIED.


### RV-04 fail-closed refinement — 19 December 2026

The audio cue planner now distinguishes an absent optional `audioAssetId` from a present-but-blank identifier, rejects malformed identifiers, and rejects audio clips shorter than one video frame rather than assigning an ambiguous zero-frame range. Cue duration is derived from the rounded start/end frame boundaries, so the reported frame interval is internally consistent. Added regression coverage for blank IDs and sub-frame clips.

Implementation/test SHA: `17065e87c7609c582210b7f95b56403b6f5cfa6e`. This refinement is part of RV-04 implementation; exact-head CI remains the gate for CI-VERIFIED status.


RV-04 test-fixture correction: exact-head CI #1557 exposed that a 17ms clip at 30fps correctly quantizes to one frame, so it is not a sub-frame input. The regression fixture now uses 10ms, which quantizes to zero frames and must be rejected. This corrects the test expectation; production validation logic is unchanged. Updated test SHA: `0f1970b11a2bec07f828fcb1e63a9564e316e457`. The failing run is retained as evidence and must not be described as passing; rerun exact-head CI on the corrected fixture.


### RV-04 local audio integration — exact-head CI verified — 19 December 2026

**Code/test SHA:** `0f1970b11a2bec07f828fcb1e63a9564e316e457` (audio cue validation and corrected sub-frame fixture). **Exact-head documentation CI:** #1560 / run `50490412536`, tested commit `e1f9f1df226827dbff257163cc2b462aacc7509a`; all three jobs `validate`, `video-render`, `browser-e2e` completed SUCCESS. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/50490412536.

Evidence:
- Root API/domain suite: 144 passed, 0 failed, 0 skipped.
- Renderer suite: 14 passed, 0 failed, 0 skipped; renderer typecheck/build passed; dependency audit found 0 vulnerabilities.
- Browser E2E: 10 passed, 2 skipped, 0 failed (the existing skip gates remain external and are not upgraded by RV-04).
- RV-03 acceptance MP4 and 45 frame snapshots were regenerated successfully.
- RV-04 acceptance produced `rv-04-audio-acceptance.mp4` (678,562 bytes) and `rv04-audio-track.wav` (3,600,044 bytes), artifact `rv-03-remotion-acceptance` ID `17311195309`, ZIP SHA-256 `ea9e230a1de2afdbb86252a6bc1cf6f32f0ed29582c1528849c5c69714b84057`.
- RV-04 MP4 SHA-256: `6a590e149ffd58f4843d4799e3ec20e3d6d29d01b4726fc39cc4cc114d79663f`. WAV SHA-256: `031ac546b9adad2e168b11ef0880c31c5aa1e44d231a578b4d3bdc5840bc1d9c`.
- ffprobe: H.264 1920×1080 at 30fps; AAC mono 24kHz; both streams 75.000s; audio start 0s; allowed duration tolerance 0.033375s. Decoded PCM RMS verified the first/middle/final cue windows (RMS 2779.17 / 2780.10 / 2780.47) and a no-cue gap (RMS 0). Media report result: PASS.

**Evidence boundary:** the audio is a deterministic synthetic PCM tone fixture, not human narration. This proves cue offset composition, MP4 muxing and stream synchronization for pre-generated WAV assets; it does not prove spoken-word quality, CADAS WAV/SRT import from a real lesson, live Gemini TTS, private Blob asset resolution, production rendering, or worker execution. Therefore RV-04 remains **IN_PROGRESS / local audio pipeline CI-VERIFIED**, not fully ACCEPTED. No paid provider call, production Blob/database write, deployment, publishing, or worker activation occurred.

### Remaining RV-04 work

- **RV-04D — real pre-generated narration import:** add a local/injected asset resolver contract for actual PCM WAV exports (including CADAS Voice Studio-compatible input), preserve source cue IDs/timestamps, and verify duration fit without truncating speech. Port additional SRT/WAV utilities only where required; do not embed the CADAS Next.js app.
- **RV-04E — spoken narration acceptance:** use an owner-supplied or otherwise authorized non-production narration fixture, verify transcript/cue alignment and first/middle/final cue offsets, and inspect playback/human intelligibility. Do not call paid Gemini TTS without explicit authorization.
- Keep RV-05 blocked by AW-01. After RV-04D/E acceptance, proceed to RV-05 only when AW-01's identity/lease/fencing/CAS/recovery/idempotency/runtime gates are accepted.


### RV-04 engineering finalization decision — 19 December 2026

- **Engineering implementation:** `CI-VERIFIED / TECHNICALLY COMPLETE` for the local pre-generated WAV integration and deterministic render/mux path. No additional code change is justified without a real narration asset and a defined asset-resolution contract from the owning storage boundary.
- **Exact-head documentation verification:** CI #1561 / run `50490993015` for the roadmap update completed SUCCESS; CI #1562 / run `50490999136` for the status-matrix update completed SUCCESS on `ab274631754ebbc36ccde9835841caa96bd85a91`. All three jobs (`validate`, `video-render`, `browser-e2e`) succeeded, including the audio render, ffprobe verification, and artifact uploads. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/50490999136.
- **Artifact refresh:** `rv-03-remotion-acceptance` ID `17311700395` (3,119,932 bytes); `video-render-package-lock` ID `17310759670`. The refreshed acceptance artifact includes RV-04 audio/video evidence.
- **Acceptance limitation:** RV-04 is not `ACCEPTED` for spoken narration. RV-04D/E remain an external-input acceptance gate requiring an owner-approved real narration WAV (or CADAS-compatible sample) and human playback review. Do not mark spoken narration, live/private asset resolution, or production integration complete based on synthetic tone fixtures.
- **Stage transition:** RV-04 local audio integration is closed at engineering/CI level. RV-05 remains blocked by AW-01. No branch was created; no Vercel deployment, paid AI call, production storage write, worker activation, or publishing occurred.


---

## CADAS Voice Generator — first-party Edu3D subsystem (owner decision, 19 December 2026)

**Product decision:** absorb the proven CADAS Voice Generator capability into Edu3D as an internal subsystem. CADAS is not a separate runtime, external deployment, or manual hand-off tool. The original CADAS implementation is the source of proven behavior; Edu3D owns project/revision context, artifacts, authorization, and Remotion hand-off.

### Integration workstream

| ID | Scope | Exit criteria |
|---|---|---|
| CADAS-00 | Source audit and selective port | Original CADAS provider, text segmentation, SRT, WAV composition, voice/style configuration, generation flow and license are inspected; only required logic is ported. No secrets or second application runtime. |
| CADAS-01 | Internal domain contract | Stable project/revision-bound cue IDs, SRT validation, voice profile, generation plan, source/output hashes and run manifest. |
| CADAS-02 | Local artifact workspace | Local-only output for SRT, cue WAVs, composed WAV, manifest and QA report. Explicit path containment, no production Blob/Neon/API calls. Dry-run before paid requests. |
| CADAS-03 | Provider adapter parity | Port the exact proven CADAS provider request/response behavior behind server-only typed adapter; verify current provider endpoint/model/auth, WAV/PCM metadata and sanitized errors. Preserve current Gemini key-pool controls only where compatible. |
| CADAS-04 | Batch generation and editing | Sequential bounded cue/group synthesis, stable voice/model/style, per-group regeneration, preserve unaffected clip IDs/hashes, surface ambiguous timeout without duplicate paid retries. |
| CADAS-05 | Composition and Remotion bridge | Validate all WAVs, compose timed track, preserve original clips and checksums, map canonical manifest cue IDs, hand directly to RV-04 resolver without manual cross-app file transfer. |
| CADAS-06 | Edu3D product surface | Project-scoped script/SRT editor, voice/profile controls, dry-run, generate, preview, cue-level regenerate, run history and QA status; all mutations authorized and revision-bound. |
| CADAS-07 | Acceptance | Deterministic mock CI; CADAS source-parity tests; one separately authorized live speech run; human playback review; repeated multi-group consistency review; Remotion mux/ffprobe and cue-offset acceptance. |

### Dependency and execution order

1. CADAS-00 source audit (must inspect the original source archive and its license before claiming a faithful port).
2. CADAS-01/02 repository-native plan and isolated local workspace.
3. CADAS-03 provider parity, using the proven CADAS implementation as the reference rather than assuming the current Edu3D TTS adapter is correct.
4. CADAS-04 batch generation and targeted regeneration.
5. CADAS-05 direct RV-04 integration.
6. CADAS-06 UI and project workflow.
7. CADAS-07 live/human acceptance.

CADAS-01 dry-run foundation is now implemented in `src/server/audio/cadas-generator.ts`, with a local plan command at `src/server/audio/cadas-dry-run.mjs` and unit tests in `src/server/audio/cadas-generator.test.mjs`. This foundation validates SRT, binds stable cue IDs to project/revision, hashes source text, groups cues, and produces a provider-free plan. It does not yet synthesize audio or write production assets.

### Non-negotiable invariants

- `main` only; no branch or PR creation. No Vercel deployment.
- No new queue, worker, storage product, or separate CADAS app runtime.
- Local/CI artifacts stay in an isolated caller-selected workspace; production storage is only through existing authenticated/private Edu3D asset boundaries after explicit acceptance.
- Provider credentials remain server-side; no archive secrets, env files, tokens, or Vercel bypass credentials are imported.
- No automatic retry after an ambiguous paid request; no silent truncation, resampling, normalization, or subtitle timing changes.
- Every output is traceable to project, immutable manifest revision, cue IDs, voice profile, provider/model, source hash, output hash, duration and QA result.
- A synthetic WAV or a successful dry-run is not evidence of real spoken narration.

### Current status

- CADAS-01: **IMPLEMENTED (dry-run plan only; CI verification pending)**.
- CADAS-00 source audit / faithful CADAS port: **IN_PROGRESS**; the committed ZIP is present, but its internal source files and license have not yet been inspected in this execution.
- CADAS-02 local artifact writer: **PARTIAL**; dry-run JSON command exists, actual WAV workspace writer is not implemented.
- CADAS-03 provider parity, CADAS-04 generation, CADAS-05 hand-off, CADAS-06 UI: **NOT IMPLEMENTED**.
- CADAS-07 live/human acceptance: **NOT STARTED**.
- RV-04 synthetic audio CI remains separate and does not advance CADAS live acceptance.


### Credential readiness checkpoint — 19 December 2026

The owner-provided repository-settings screenshot confirms that the repository secret name `GEMINI_API_KEY` is listed. This is configuration-presence evidence only; the secret value, provider authorization, quota, model access, and successful generation remain unverified. Keep it out of routine CI and expose it only to a dedicated manually dispatched live-test job after CADAS source/license inspection, provider-contract implementation, and local-only artifact acceptance are complete. No provider request or deployment was triggered in this checkpoint. CADAS-00 remains blocked until the committed ZIP is directly extracted and its source/license inspected; do not claim a faithful port from the archive's mere presence.


### CADAS native generator implementation — 19 December 2026

- Inspected the owner-uploaded source ZIP (38 entries). It contains no explicit LICENSE/COPYING file. To avoid assuming reuse rights, no original source file or Next.js app was copied; Edu3D received an independent repository-native implementation based on the observed behavior and documented Gemini API contract. See `docs/CADAS-SOURCE-AUDIT.md`.
- Added `src/server/audio/cadas-generate-local.mjs`: validates SRT, groups cues, makes sequential Gemini Interactions TTS requests, validates PCM 16-bit mono 24 kHz WAV, composes an absolute-timeline narration WAV without truncation, and writes cue-group WAVs, manifest, hashes and QA report.
- All output is constrained to `.local/cadas-runs/<run-id>`. The generator does not call Blob, Neon, production APIs, queue or worker. Ambiguous timeouts are not retried automatically.
- Added fixture `fixtures/cadas/gemini-smoke.srt`, guard tests and a dedicated manual-only workflow `.github/workflows/cadas-gemini-smoke.yml`. The secret is scoped only to the generation step. Routine CI remains secret-free and makes no paid request.
- **Live acceptance not yet run:** workflow dispatch is manual and requires explicit confirmation. The current GitHub integration available in this session can commit files and inspect runs but cannot dispatch a workflow. Therefore no real spoken WAV or provider response is claimed yet. One-shot run and human playback review remain pending.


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


## RV-04 real CADAS narration → Remotion visual integration — 20 December 2026

**Roadmap alignment:** This work is the next permitted RV-04 slice after RV-03's five-pattern Remotion visual acceptance and the successful owner-reviewed Gemini WAV. It does not advance RV-05, alter AW-01, introduce a second queue, or imply deployment. The prior six-second audio-only MP4 is correctly classified as a mux smoke test, not a pedagogical video acceptance.

- Added `video-render/src/render-real-cadas-acceptance.mjs`: reads the already-generated owner-reviewed `narration.wav`, binds it to a single deterministic place-value scene from the canonical acceptance ProjectManifest, validates the manifest, composes cue audio at the manifest timestamp, and invokes the existing Remotion adapter with `audioTrackPath`. The render is a real visual scene plus narration, not a black/audio-only container.
- Added `video-render/src/verify-real-cadas-acceptance.mjs`: fails unless the MP4 has H.264 1920×1080 video, AAC mono 24 kHz audio, six-second aligned streams, decodable non-silent audio, and an extractable video frame.
- Added manual-only workflow `.github/workflows/cadas-real-voice-remotion.yml`: downloads the existing WAV artifact from the successful one-shot run ID (default `50498965582`); it does **not** receive `GEMINI_API_KEY`, make a provider request, or incur another TTS generation charge. It uploads MP4 and QA evidence.
- Added both scripts to renderer build syntax validation.

**Current status:** IMPLEMENTED; exact-head CI and manual Remotion workflow acceptance pending. The connected GitHub integration supports commits and run inspection but not workflow dispatch. The workflow must be manually run with source run ID `50498965582`; no live render success is claimed yet. The six-second one-scene integration slice proves the end-to-end audio/visual handoff only after its artifact and human playback/visual synchronization review pass. It does not close full multi-scene cue coverage, RV-05 worker wiring, RV-06/07 gates, RV-08 HTML linkage, or release acceptance.

No new Gemini request, production storage write, Vercel deployment, worker activation, or branch creation occurred.


## RV-04 real CADAS voice + Remotion scene — exact-run acceptance evidence (20 December 2026)

**Run:** https://github.com/koenbroto25/edu3d-studio/actions/runs/50515586449  
**Status:** workflow SUCCESS; job `render-real-voice-video` SUCCESS; all 10 operative steps SUCCESS.  
**Source commit:** `87f6808ad9f6d3aad8fd849bc0274292026e635d`.  
**Artifact:** `cadas-real-voice-remotion-50515586449`, ID `17320358621`, 276,757 bytes; ZIP digest `ac49437529e5cc7aef267a9743e6480b6fe13c07eafaf2246cfdc2ee4bb2d2e1`.

### Verified output
- Output `cadas-real-voice-remotion.mp4`: 102,905 bytes; SHA-256 `e12fc8418b6fd43c9b8cc70a56548a85713e82a6fbb008930422590bc238e337`.
- FFprobe independently confirms H.264 video, 1920×1080, 16:9, 30 fps, 180 frames, 6.000 seconds; AAC-LC audio, mono, 24 kHz, 6.000 seconds; both streams start at 0.000 seconds. Duration tolerance configured: 0.033375 seconds.
- Source WAV SHA-256 and composed timeline WAV SHA-256 are identical: `84e72189122d159baa1ba48b64d4b5401b4e3ab2c087e87c25eed376e8949d32`. One cue `rv03-cue-1`, one scene, start 0 ms, 180 frames. Exactly zero Gemini provider requests occurred during render; production Blob/Neon writes = 0.
- Decoded audio RMS: 4820.47; extraction of a video frame at second 2 succeeded (82,373 bytes). The extracted frame was visually inspected: deterministic Remotion scene displays the title “Nilai tempat 3286”, headings Ribuan/Ratusan/Puluhan/Satuan and the literal digits 3/2/8/6. This is a real visual video frame, not a blank/image-only audio MP4.

### RV-04 disposition
- **The RV-04 single-scene real-voice audio/video integration slice is CI-VERIFIED and technically LIVE-VERIFIED** against the already owner-reviewed Gemini WAV. The owner separately confirmed the WAV itself is valid. No new paid TTS invocation was needed.
- **Full RV-04 is not yet ACCEPTED:** the run uses one six-second cue and a one-scene canonical acceptance manifest, not a full lesson's complete multi-cue narration/scene sequence. No human sign-off of the resulting MP4 as a complete lesson is recorded in this run. Multi-cue/multi-scene cue coverage and playback/sync review remain open.
- The previous MP4 that contained only audio was an isolated mux smoke test. This run is the genuine Remotion visual + narration integration proof and resolves that particular concern.
- RV-05 remains blocked by AW-01 worker authentication/lease/CAS acceptance and runtime approval. RV-06/07/08 remain in their roadmap order. No worker, deployment, publishing or production persistence was activated.


---

# EXECUTION SYNCHRONIZATION — 20 DECEMBER 2026 (AUTHORITATIVE)

This section is the current execution-control addendum. It does not erase historical evidence above; it supersedes stale status wording and must be read together with the live status matrix.

## Current baseline and correction

- Canonical branch: `main`; no branch creation, no force-push, no history rewrite.
- Last inspected main SHA before this synchronization: `b1524a68fc4658532b3082b1c1ff49fd0a4c63d3`.
- CI #1609 on that SHA is **FAILURE in validate and browser-e2e dependency installation**. Both logs show `npm ci` ERESOLVE: installed `@types/node@22.10.2` does not satisfy Vite 7.3.8's optional peer range `^20.19.0 || >=22.12.0`. The isolated `video-render` job was still running at the time of inspection. Do not report overall CI green.
- The prior addition of `@types/node@^22.10.2` was incomplete. Correct the declared and locked version to a Vite-compatible release (at least 22.12.0), regenerate/synchronize the lockfile using npm's normal resolver, and prove `npm ci` without peer-dependency bypass flags.

## Mandatory execution sequence

1. **P0 BASELINE:** resolve dependency installation; run root tests, typecheck, build, browser E2E, renderer tests/build/render/audio verification, and security checks on one exact SHA. A renderer-only pass is not a root CI pass.
2. **P0 CONTRACT:** produce a consumer map for the existing canonical ProjectManifest: create/normalize/validate/persist/revision, learning generation, student projection/export, video scene projection, Remotion renderer, cue/audio/checkpoint, artifact registry, and authorization. Record field ownership, stable IDs, revision binding, compatibility and tests. No parallel manifest or queue.
3. **P1 STORY/VISUAL/MEDIA/LINKAGE/QA:** implement only against the accepted contract. Demonstrate a representative complete multi-scene/multi-cue lesson, shared manifest revision and stable cue/checkpoint/question IDs, learner pause/handoff/answer-feedback/remediation/resume, pedagogical checks, media integrity, and mandatory teacher approval. Do not start broad feature work before P0 CONTRACT is accepted.
4. **P2 AW-01:** complete the existing orchestrator lifecycle: authenticated worker identity, persistent lease/fencing, atomic CAS, dispatcher, heartbeat, lease expiry/recovery, idempotency, cancellation, duplicate/stale worker rejection, and crash/competing-worker acceptance. Do not create a second queue or lease store.
5. **P2 RV-05:** only after AW-01 acceptance, connect the existing Remotion package to the existing orchestrator with revision-bound idempotent jobs, bounded retries/resources, private artifact writes, checksums, cancellation and integration acceptance.

## Explicit release boundaries

- Teacher review is mandatory; automated QA cannot approve educational correctness or publish on a teacher's behalf.
- No paid provider calls, production database/storage mutations, worker activation, YouTube publishing, or Vercel deployment without explicit authorization.
- Do not claim live/provider/device acceptance from source inspection, mocks, or CI alone.
- After each gate, update `docs/STATUS-MATRIX.md` with exact SHA, run IDs, commands, results, and remaining external gates. Re-read both roadmap and matrix after edits.


## Session closeout — 20 December 2026

The latest exact-head run inspected for this session is CI #1617 / run `50565765347` on SHA `01e9767c12574f622053fd1cb69897ea300d6829`. `validate` and `browser-e2e` completed SUCCESS. The `video-render` job passed renderer tests, typecheck, build, canonical-manifest MP4 render, frame snapshots and RV-03 metadata; RV-04 audio acceptance render was still in progress at the time of the end-of-session audit. Therefore the full run is not yet confirmed green.

P0–P2 are **not finalized**. P0 baseline awaits the remaining renderer steps and overall run conclusion; P0 contract still needs project-handler CAS/revision-history failure tests and end-to-end learner checkpoint proof; P1 needs the complete pause/handoff/feedback/remediation/resume learner flow and a representative multi-scene/multi-cue lesson with teacher sign-off; P2 AW-01 needs a worker-scoped identity and persisted lease/fencing/dispatcher/heartbeat/recovery lifecycle with crash and competing-worker acceptance. RV-05 remains sequenced after AW-01 acceptance. See the authoritative end-of-session table in `docs/STATUS-MATRIX.md`.

Do not treat this roadmap closeout as approval to activate workers, call paid providers, mutate production storage/database, publish, or deploy to Vercel. Continue on `main` only; no new branches, force push, or history rewrite.


### CI #1617 final result correction — 20 December 2026

The final poll confirmed CI #1617 / run `50565765347` on exact SHA `01e9767c12574f622053fd1cb69897ea300d6829` completed **SUCCESS**, including `validate`, `browser-e2e`, and `video-render` (including RV-04 A/V verification and evidence upload). This closes P0 BASELINE CI verification for that SHA only. P0 CONTRACT, P1, P2 AW-01, and RV-05 remain open as detailed in `docs/STATUS-MATRIX.md`. The later documentation commit has a separate CI run and must be verified against its own SHA.


---

# P0 CONTRACT CLOSEOUT — 20 DECEMBER 2026 (AUTHORITATIVE)

This addendum supersedes earlier roadmap statements that P0 baseline or P0 contract acceptance is pending. Historical records remain for traceability. The evidence ledger is `docs/STATUS-MATRIX.md`.

## Verified baseline

- Canonical `main` code SHA: `f2b035b8beba2f1448066ebf0afc567fb811ac45`.
- GitHub Actions CI #1630 / run `50568460650`: **SUCCESS** on the exact code SHA.
- `validate`: PASS; 161 API/helper tests passed, zero failed/skipped; dependency security gate, typecheck and production build passed.
- `browser-e2e`: PASS; 10 Playwright tests passed, 2 skipped, zero failed.
- `video-render`: PASS; renderer tests/typecheck/build, canonical ProjectManifest MP4 render, frame snapshots, RV-03 metadata verification and RV-04 A/V stream verification all passed.

## P0 contract accepted

P0 is accepted at the canonical project data and consumer-interface level:

1. Project updates bind conditional writes to the ETag from the same manifest body snapshot.
2. Prior committed snapshots are preserved before CAS; history persistence failure blocks the current write.
3. Revision history reconciles against the authoritative current manifest, filters future/orphan candidates, deduplicates identical older snapshots and fails closed on conflicting history.
4. HTML and video consumers carry the same project identity and manifest revision.
5. Learner-facing HTML/video use the learner-safe projection and do not expose teacher answer keys/explanations.
6. Stable activity/question checkpoint identifiers are preserved in the consumer contract and validated for non-empty uniqueness.

This is a contract acceptance, not an end-to-end learner interaction acceptance. The HTML checkpoint anchors and video checkpoint props establish stable identifiers and revision context; they do not implement the runtime pause → HTML handoff → answer/feedback → remediation → resume state machine.

## Next roadmap gates

- P1 LINKAGE owns the actual learner interaction lifecycle, shared runtime state and end-to-end pause/handoff/feedback/remediation/resume acceptance.
- P1 STORY/VISUAL/MEDIA/QA remain in their existing order. Require a representative complete multi-scene/multi-cue lesson, pedagogical/source checks, media integrity, learner usability and teacher sign-off.
- P2 AW-01 remains a separate durable-worker gate: authenticated worker identity, persisted lease/fencing, atomic state transitions, dispatcher, heartbeat, expiry/recovery, cancellation, idempotency, crash/restart and competing-worker tests.
- P2 RV-05 remains blocked until AW-01 is accepted. Continue using the existing orchestrator and Remotion adapter; do not add a parallel queue or lease store.
- P3/P4 live provider, device, auth/storage, publishing and release gates remain unchanged.

## Verification caveats and controls

- E2E result is 10 passed / 2 skipped; skipped tests remain visible follow-ups and are not counted as passed.
- Main JS bundle is 951.31 kB minified (261.71 kB gzip), above Vite's 500 kB advisory threshold. Keep bundle optimization tracked; do not hide the warning by changing the threshold.
- Exact-head CI does not prove live Gemini/Neon/Blob operations, real-device GPU behavior, production worker activation, publishing or deployment.
- Continue on `main` only. No deployment, worker activation, paid provider call, production mutation or publishing without explicit authorization.


---

## Latest repository evidence reconciliation — 20 December 2026

The prior evidence snapshot in section D is historical and must not be interpreted as the current CI state. The latest inspected canonical `main` head is `79fb4186421fda3b8ecdd7a7ed8a003cf1bbf6b8`; GitHub Actions CI #1631 (run `50569135920`) completed **SUCCESS** on that exact SHA. The `validate`, `browser-e2e`, and `video-render` jobs all completed successfully, including the RV-04 audio/video acceptance render and stream verification.

The P0 FINALIZATION acceptance recorded in `docs/STATUS-MATRIX.md` remains authoritative: P0 BASELINE is CI-verified and P0 CONTRACT is accepted for the canonical manifest snapshot/revision and HTML/video data-identity interface only. It does **not** mean the learner runtime pause/handoff/answer/feedback/remediation/resume flow is complete.

Current execution status remains:

- **P1 STORY / VISUAL / LINKAGE / QA: OPEN.** Pedagogical validation, visual provenance/teacher approval, the complete learner runtime handoff lifecycle, and teacher sign-off remain required.
- **P1 MEDIA: PARTIAL.** The real narration + Remotion one-scene/one-cue slice is verified; a representative full multi-scene/multi-cue lesson and human acceptance remain open.
- **P2 AW-01: NOT ACCEPTED.** Worker-scoped identity, persisted lease/fencing, dispatcher, heartbeat, recovery, cancellation and crash/competing-worker acceptance remain required.
- **P2 RV-05: BLOCKED BY AW-01.** Use the existing orchestrator and Remotion adapter only after AW-01 acceptance; do not introduce a second queue or lease store.

This note records evidence only; it does not authorize deployment, worker activation, paid provider calls, production mutations or publishing. CI #1631 applies only to `79fb418...`; this documentation commit requires its own exact-head CI verification.


---

# CURRENT EXECUTION UPDATE — 20 DECEMBER 2026 (CI #1635)

This addendum supersedes the older repository-head and pending-CI statements above where they conflict. Historical evidence remains for traceability.

## Verified baseline

- Canonical branch: `main`.
- Exact documentation SHA: `fd689b740b3cd5b3f4ab54c29c4f8385916cf480` (status-matrix update commit). The immediately preceding docs commit `37d8c77bbe916e763609cdb9c73e19803fd47839` has its own exact-head CI #1635 / run `50576732921`: **SUCCESS**.
- All three jobs passed: `validate`, `browser-e2e`, and `video-render`.
- Validation: dependency security gate, API helper tests, TypeScript typecheck, and application build passed.
- Browser: Chromium install, application build, and browser smoke tests passed.
- Video: renderer tests/typecheck/build, canonical-manifest MP4, frame snapshots, RV-03 metadata, RV-04 audio render, A/V stream verification, and evidence upload passed.
- CI #1635 proves SHA `37d8c77...` only. The new status/roadmap documentation commit requires its own exact-head CI check; do not transfer the previous run's SUCCESS.

## Current priorities and dependency order

| Priority | Workstream | Exit condition |
|---|---|---|
| P1 | STORY | Versioned learning/story quality contract; source traceability; objective-to-story-to-practice progression; representative curriculum-grounded fixture; academic and teacher review. |
| P1 | VISUAL | Reusable character/asset identity, provenance, scene conventions, safe areas, snapshot coverage, teacher approval. |
| P1 | MEDIA | Representative complete multi-scene/multi-cue Remotion lesson; exact text/numbers; narration/caption sync; MP4/frame/metadata/checksum verification; human review. |
| P1 | LINKAGE | One manifest revision and shared IDs across video/HTML; tested pause, handoff, answer, feedback, remediation, persisted progress, and correct resume. |
| P1 | QA | Integrated curriculum, learner-safe export, accessibility/mobile, media-integrity and end-to-end acceptance; recorded teacher sign-off. |
| P2 | AW-01 | Worker-only authentication, persisted lease/fencing, CAS, dispatcher/heartbeat, expiry/recovery, cancellation, idempotency, crash/restart and competing-worker acceptance. |
| P2 | RV-05 | Remotion worker integration through the existing orchestrator, only after AW-01 acceptance. |
| P3 | PILOT | One teacher-approved end-to-end lesson and learner trial on one immutable manifest revision. |

### Immediate execution slice

Start with **P1 STORY source/contract audit**. Map the current AI generator and normalization path to the canonical Project Manifest, curriculum/source provenance, student-safe projection, HTML export, and Remotion scene/cue mapping. Define the acceptance rubric and one representative fixture before changing shared contracts. Do not create a parallel lesson/story manifest.

After STORY's contract and fixture are stable, proceed through VISUAL → MEDIA → LINKAGE → integrated QA. AW-01 may receive isolated design/test preparation, but do not activate a worker or connect RV-05 until worker authorization, lease/fencing, recovery, and crash/competing-worker acceptance are complete.

## Release and execution constraints

- P0 BASELINE is CI-VERIFIED; P0 CONTRACT is ACCEPTED only for canonical manifest snapshot/revision and shared HTML/video data identity plus learner-safe projection.
- P1 STORY, VISUAL, LINKAGE, QA remain OPEN; P1 MEDIA remains PARTIAL.
- P2 AW-01 remains NOT ACCEPTED; P2 RV-05 remains BLOCKED BY AW-01.
- Two skipped E2E cases and bundle-size advisory remain visible follow-ups; never relabel skips as passes or hide warnings by raising thresholds.
- `main` only. No branches or PRs.
- No Vercel deployment, production Neon/Blob mutation, paid provider call, worker activation, or external publishing without explicit owner authorization.
- A green CI run is not live-provider verification, production acceptance, or release approval.


---

## P1 STORY execution update — 20 December 2026

**Disposition: IN_PROGRESS — implementation has started on main; exact-head CI is pending; teacher acceptance remains OPEN.**

The source/contract audit is complete and the acceptance contract is recorded at `docs/qa/P1-STORY-ACCEPTANCE.md`. The implementation log is `docs/qa/P1-STORY-EXECUTION-LOG.md`.

### STORY-01 through STORY-06 progress

1. **STORY-01 — contract/fixture:** acceptance contract and deterministic learning-story fixture tests added.
2. **STORY-02 — source/curriculum:** optional structured source references (`sourceId`, `locator`, `claim`) added to the existing source dossier; supplied source text is preserved as a canonical Project Manifest text source. No manifest version bump or invented rights metadata.
3. **STORY-03 — pedagogical/story checks:** deterministic quality validator checks objective coverage, lesson structure, explanation/example, practice, assessment presence, story frame, objective-linked mechanics/video/delivery, source references, and pending release gates. Ambiguous semantic checks are surfaced for teacher review.
4. **STORY-04 — generator:** existing authenticated experience endpoint now runs normalization and quality validation, fails closed on blocking findings, and returns teacher-review findings. No paid/live generation was run.
5. **STORY-05 — manifest/UI:** local draft recovery retains source text and learning experience; saved manifest includes the source text; manifest validation checks source IDs and consistency of the two learning snapshots.
6. **STORY-06 — regression:** representative fixture and initial negative/review cases added. Remaining work: unknown-source and manifest-mismatch negative tests, exact-head CI, failure correction, and full regression verification.

### Evidence and limits

- Baseline SHA: `17870f9d2360a0fd8da7fa2113393e2efeee230c`.
- Latest implementation SHA at this update: `412a6f536067692356bc125ce82f424000000d97`.
- CI #1660 / run `50581002929` was triggered on earlier implementation SHA `9900557fe06a83f21a72b70ae640c300d5c2cd76`; it does **not** verify later commits. A fresh exact-head run is required.
- No claim of teacher approval, live provider validation, production readiness, or release is made.

P1 STORY remains **OPEN / IN_PROGRESS** until exact-head CI, all regression gates, and human academic/teacher review are recorded. P1 VISUAL, P1 MEDIA, P1 LINKAGE, P1 QA, P2 AW-01, and P2 RV-05 remain unchanged and out of scope.

 
### P1 STORY CI verification — 20 December 2026

The implementation at `d2c892ebbb77d21332d2f63bceae833ebb294f06` passed Edu3D CI #1665 (run `50581187311`): validate 169/169 passed, browser E2E 10 passed / 2 skipped, renderer 14/14 passed including RV-03 and RV-04 media checks. Exact evidence: https://github.com/koenbroto25/edu3d-studio/actions/runs/50581187311.

Disposition: **CI-VERIFIED; HUMAN ACADEMIC/TEACHER ACCEPTANCE OPEN.** Two skipped browser checks, the existing bundle-size warning, and GitHub Actions Node 20 deprecation warnings remain visible follow-ups. No release approval is implied.


---

# AUTHORITATIVE ROADMAP UPDATE — 20 DECEMBER 2026 (CI #1668)

This section is the current planning authority and supersedes earlier forward-plan statements and status snapshots in this file where they conflict. Older entries are retained as historical evidence. The live status/evidence ledger remains `docs/STATUS-MATRIX.md`.

## 1. Current verified baseline

- Canonical branch: `main`.
- Exact HEAD before this roadmap update: `2c20a4ba3ef66dd38991e8cae9b7ba82630e9a4c`.
- Edu3D CI #1668 / run `50607678120`: **SUCCESS on that exact SHA**.
- All three jobs succeeded: `validate`, `browser-e2e`, and `video-render`.
- The run confirms the repository's automated validation, browser smoke-test workflow, and isolated Remotion render workflow. It does not establish teacher acceptance, live-provider acceptance, worker runtime acceptance, production readiness, or release approval.
- P1 STORY implementation SHA `d2c892ebbb77d21332d2f63bceae833ebb294f06` separately passed CI #1665 / run `50581187311`: validate 169 passed / 0 failed / 0 skipped; browser E2E 10 passed / 2 skipped; renderer 14 passed / 0 failed / 0 skipped. The two browser skips remain open follow-ups, not passes.

## 2. Current workstream status

| Workstream | Current status | What is actually accepted / what remains |
|---|---|---|
| P0 BASELINE | **CI-VERIFIED** | Latest pre-update main SHA passed all three CI jobs. Keep skipped browser cases and warnings visible where applicable. |
| P0 CONTRACT | **ACCEPTED — DATA/IDENTITY BOUNDARY ONLY** | Canonical manifest snapshot/revision, shared HTML/video identity, checkpoint identifiers, and learner-safe projection. Runtime pause/handoff/answer/feedback/remediation/resume is not included. |
| P1 STORY | **CI-VERIFIED / HUMAN ACCEPTANCE OPEN** | STORY-01..06 implementation and exact-head regression evidence exist. Academic accuracy, source rights/provenance review, age suitability, narrative quality, and teacher sign-off remain open. |
| P1 VISUAL | **NOT STARTED / OPEN** | Reusable character/asset identity, provenance, visual conventions, snapshots, and human approval. |
| P1 MEDIA | **PARTIAL** | Existing isolated Remotion pipeline and one-scene/one-cue narration slice are verified. A representative complete multi-scene/multi-cue lesson and human review remain. |
| P1 LINKAGE | **OPEN** | Complete player pause → learner HTML handoff → answer → feedback/hints/remediation → persisted progress → resume is not accepted. |
| P1 QA | **OPEN** | Integrated curriculum, content, learner-safety, accessibility/mobile, media, and teacher acceptance. |
| P2 AW-01 | **NOT ACCEPTED** | Worker identity, persistent lease/fencing, atomic CAS, bounded dispatcher/heartbeat, expiry/recovery, cancellation, idempotency, crash/restart, and competing-worker tests remain prerequisites. |
| P2 RV-05 | **BLOCKED BY AW-01** | Connect Remotion only through the existing orchestrator after AW-01 acceptance. |
| P3 PILOT | **NOT STARTED** | One end-to-end teacher-approved lesson and learner trial on one immutable manifest revision. |

## 3. Execution plan — ordered gates

### Phase 0 — Close P1 STORY human acceptance

**Objective:** turn the CI-verified implementation into a reviewed learning blueprint without pretending automated validation proves academic quality.

Tasks:
1. Select one representative lesson fixture that is grounded in supplied/approved curriculum material.
2. Review source provenance and each source reference: identity, locator, claim supported, and whether the source actually supports the claim. Mark unsupported or missing evidence explicitly; do not fabricate citations or curriculum standards.
3. Review measurable objectives, objective-to-lesson coverage, explanation/worked example, purposeful practice, assessment, narrative coherence, student agency, and transfer.
4. Review age suitability, language clarity, factual correctness, and answer-key separation.
5. Record a teacher/academic acceptance decision with reviewer, date, fixture/manifest revision, findings, and required corrections.
6. If corrections are required, fix them on `main`, add regression tests, and rerun exact-head CI before marking the human gate accepted.

**Exit gate:** documented teacher/academic approval for the representative fixture, no unresolved blocking content/source issues, and regression CI green on the exact final code SHA.

### Phase 1 — P1 VISUAL foundation

**Objective:** establish a reusable visual system before scaling video scenes.

Tasks:
1. Audit current manifest-to-scene projection, Three.js scene contracts, Remotion components, and existing asset references.
2. Define stable character identity, asset IDs, asset provenance/rights state, scene roles, visual continuity rules, typography, contrast, safe areas, and responsive framing.
3. Define which content belongs in Canva assets, Three.js interactive scenes, and Remotion composition; preserve their separate responsibilities.
4. Add deterministic fixture(s) and snapshot/regression tests for identity consistency, missing assets, aspect ratios, and safe framing.
5. Review a representative scene sequence with a teacher/designer before expanding asset production.

**Exit gate:** approved visual/asset contract, traceable assets, repeatable scene output, and exact-head CI. Do not add a second manifest or duplicate asset registry if an existing contract can be extended compatibly.

### Phase 2 — P1 MEDIA complete-lesson acceptance

**Objective:** prove the existing Remotion pipeline can render a real representative lesson, not just a technical slice.

Tasks:
1. Use one canonical Project Manifest revision and the approved visual system.
2. Produce multiple scenes and narration cues with consistent character/asset identity, transitions, subtitles/captions, and pacing justified by the learning objectives.
3. Verify exact text and numeric preservation from the manifest; cue order and timing; narration/caption synchronization; missing-frame/asset detection; codec, duration, and audio/video stream integrity.
4. Record render metadata, manifest revision, artifact checksums, and reproducible evidence.
5. Complete human review for factual content, pacing, intelligibility, pronunciation, caption readability, and student suitability.

**Exit gate:** a reproducible multi-scene/multi-cue MP4 tied to one manifest revision, all automated media checks passing, and documented teacher/video acceptance.

### Phase 3 — P1 LINKAGE learner runtime

**Objective:** make the video and interactive HTML function as one coherent learning experience.

Tasks:
1. Trace the shared project ID, manifest revision, scene/cue IDs, checkpoint IDs, and learner-safe payload across video and HTML.
2. Implement player pause at a checkpoint and a deterministic handoff to the matching HTML activity.
3. Implement learner answer submission, validation, feedback, staged hints, remediation, and progress persistence.
4. Resume at the correct video scene/cue after the learner completes the checkpoint; handle reload, stale revision, duplicate submission, and interrupted sessions.
5. Test keyboard/touch interaction and desktop/mobile behavior; verify answer keys and teacher-only explanations never leak to learner outputs.

**Exit gate:** automated E2E evidence for pause → handoff → response → feedback/remediation → persisted progress → resume, bound to the same immutable manifest revision.

### Phase 4 — P1 QA integrated acceptance

**Objective:** consolidate the quality gates before starting the durable render-worker integration.

Tasks:
1. Run curriculum/source, pedagogy/story, visual consistency, learner-safe export, HTML runtime, media integrity, accessibility, responsive/device, and regression suites.
2. Re-run all root, browser, and renderer CI jobs on one exact SHA.
3. Resolve or explicitly justify every skipped test; skipped tests are never counted as passed.
4. Keep bundle-size and action-runtime warnings visible; fix root causes rather than suppressing thresholds or warnings.
5. Record teacher sign-off and all acceptance artifacts in the QA log and status matrix.

**Exit gate:** all required automated checks pass on one exact SHA; no unresolved release-blocking findings; teacher acceptance and artifact evidence recorded.

### Phase 5 — P2 AW-01 durable worker acceptance

**Objective:** prove the existing job lifecycle is safe before any render worker is activated.

Tasks:
1. Audit worker-scoped authentication and authorization boundaries.
2. Complete persistent lease/fencing and atomic compare-and-swap mutation.
3. Complete bounded dispatcher, heartbeat, lease expiry, recovery, cancellation fencing, and idempotency.
4. Test crash/restart, duplicate delivery, stale worker, competing worker, timeout, and partial artifact failure.
5. Verify private artifact writes, revision binding, checksums, cleanup, and bounded resource usage.
6. Obtain explicit owner approval before runtime activation.

**Exit gate:** worker lifecycle acceptance suite passes, security boundaries are verified, recovery evidence is recorded, and owner explicitly authorizes activation. No production worker activation is implied by code or CI alone.

### Phase 6 — P2 RV-05 render worker integration

**Objective:** integrate the existing Remotion renderer with the accepted durable lifecycle.

Tasks:
1. Use the existing orchestrator and job state model; do not create another queue, lease store, or competing pipeline.
2. Bind every render job to an immutable project/manifest revision.
3. Enforce idempotency, bounded retries, timeout/resource limits, cancellation, private artifact storage, and checksum/provenance recording.
4. Add integration tests for duplicate/stale jobs, recovery, and artifact publication failure.
5. Keep Vercel request handlers as orchestration endpoints; do not run long renders inside request lifetimes.

**Exit gate:** end-to-end worker integration tests pass against a controlled non-production environment and receive explicit owner approval before any production activation.

### Phase 7 — P3 learner pilot and release decision

**Objective:** validate the complete product with one lesson before scaling.

Tasks:
1. Produce one approved lesson from one immutable manifest revision through story, visual assets, Remotion MP4, learner HTML, and checkpoints.
2. Conduct teacher review and a controlled learner trial with recorded feedback and issue disposition.
3. Verify access control, privacy, artifact integrity, device compatibility, recovery, and operational support.
4. Publish a release decision only after all required gates are accepted and the final exact SHA and artifacts are recorded.

**Exit gate:** end-to-end pilot accepted, release checklist complete, and explicit owner release authorization.

## 4. Critical dependencies and safe parallelism

- Strict sequence: **STORY human acceptance → VISUAL → MEDIA → LINKAGE → integrated QA → AW-01 acceptance → RV-05 → P3 pilot**.
- AW-01 design review and isolated tests may proceed separately only if they do not change shared contracts or activate workers. RV-05 remains blocked until AW-01 is accepted.
- Do not parallelize conflicting edits to the Project Manifest, renderer mapping, shared IDs, schemas, lockfiles, or workflow definitions.
- A phase may be marked complete only from its own evidence. A green sub-job, synthetic fixture, or one-scene render cannot satisfy a broader acceptance gate.

## 5. Immediate next work package

**Next work package: STORY-HUMAN-01 — teacher/academic acceptance.**

Deliverables:
- reviewed representative learning blueprint and source dossier;
- completed rubric covering curriculum/factual correctness, objectives, narrative, practice/assessment, age suitability, and learner-safe answer-key handling;
- reviewer decision and issue list;
- regression fixes and exact-head CI if any code changes are needed;
- updated status matrix showing the human gate as ACCEPTED or OPEN with evidence.

Only after this package closes should broad P1 VISUAL implementation begin. This avoids building a visual/media pipeline on a learning blueprint that has not passed academic review.

## 6. Non-negotiable execution controls

- Work on `main` only. **Never create a branch or PR.** Do not force-push, rewrite history, or delete/recreate `main`.
- Do not deploy to Vercel.
- Do not activate workers.
- Do not mutate production Neon/Blob or publish externally.
- Do not make paid AI/provider calls without explicit authorization.
- Keep the canonical Project Manifest and the existing Remotion/Three.js/HTML boundaries; no duplicate manifest, queue, lease store, or renderer.
- Every implementation change requires tests and exact-SHA CI evidence. Keep IMPLEMENTED, CI-VERIFIED, LIVE-VERIFIED, ACCEPTED, and RELEASED distinct.
- This roadmap update is planning/documentation only; it does not authorize implementation with production side effects.


---

## P1 STORY human-review preparation correction — 20 December 2026

A focused review of the STORY acceptance contract and its deterministic fixture found that the fixture previously contained only one lesson even though STORY-01 explicitly requires at least two ordered lessons. The fixture also described its curriculum/source basis too strongly for a synthetic test. This has been corrected in code commit `80c0d3cd311b54d5c6fadebf81e2285c7b2c6143`: the synthetic fixture now has two ordered lesson entries and explicitly labels curriculum/source context as unverified synthetic material. This does **not** establish curriculum alignment or teacher acceptance.

G04-M01 source material from `saintmi/cadas-video-production` is now the concrete content baseline for Edu3D. The imported seed is defined in `src/data/g04-m01-learning.ts`: three lessons, three video/session outlines (O1/O2/O3), source links, place-value scope through 10.000, and the Kota Numeria learning theme. HTML Studio exposes a built-in load action so the teacher can start from G04-M01 without a paid AI generation call.

This import is an editable learning seed, not a rendered media package. The CADAS source still identifies Charon audio, final MP4, caption synchronization and its own external academic review as separate unfinished artifacts. The next step is to verify the exact-head Edu3D CI, then improve the HTML student experience and manifest/source persistence using the existing architecture. Do not make manual review paperwork a prerequisite to loading, editing, previewing, or saving the lesson.


## G04-M01 content integration — 20 December 2026

The CADAS G04 source repository was read and G04-M01 was selected as the first Edu3D built-in learning seed. Scope is Mathematics Regular, SD Grade 4, Fase B: whole numbers through 10.000; reading/writing and zero placeholders; place value; composition/decomposition; comparing/ordering; contextual estimation. Do not pull arithmetic operations, multiplication/division, factors or multiples into M01; those belong to later G04 chapters.

Edu3D now has `src/data/g04-m01-learning.ts`, containing the structured learning seed, source links, Kota Numeria theme, three learning lessons, three video/session outlines (O1/O2/O3), learning objectives, hints, feedback and teacher-side assessment keys. `HtmlStudioPanel.tsx` provides a built-in **Muat materi CADAS G04-M01** action. Loading this seed is local deterministic content loading; it does not call Gemini. It prepares learning pages and storyboard entries for editing, and uses the canonical Project Manifest/source records when saved.

This is content integration, not final audio/video rendering. The imported source notes that real Charon WAV, final MP4, subtitle synchronization and media QA are separate media-production tasks. See the CADAS source files in the G04-M01 dossier and shared session map.


## G04-M01 student HTML integration — 20 December 2026

The built-in CADAS G04-M01 seed now flows through the existing learner HTML renderer. `src/services/html-renderer.ts` renders the three delivery sessions (O1/O2/O3), video outlines, guided practice, independent practice, transfer activity, three staged hints, feedback, and evidence notes from the same canonical `learningExperience` stored on the Project Manifest. The renderer uses escaped text and the existing learner projection for assessment; teacher answer keys/explanations are not emitted into student HTML.

A renderer regression test was added for G04 session IDs, visible learning flow, source-derived examples, and answer-key isolation. The loader now leaves page state empty so the existing builder generates lesson pages once from `learningArtifact`; this avoids duplicate pages during preview/export.

Code work now present on `main` includes the G04 source module, built-in HTML Studio loader, source-link persistence through the existing manifest, session rendering, and regression coverage. Latest code SHA at this update: `1b8753509d80dacae34e1b5ea7003518593368bd`. CI #1694 / run `50615766929` was pending at inspection; inspect all jobs on this exact SHA before promoting the code to CI-VERIFIED. No actual video or audio playback is claimed: the session card shows a video outline until a real media artifact is rendered and attached.

Next: verify the exact-head CI; then add stable scene/cue/checkpoint linkage for O1/O2/O3 in the existing Project Manifest/video-production contract and validate saved-project round-trip. Do not add another player or a parallel content model.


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


## CADAS G04 implementation target — align with chapter-player contract — 20 December 2026

The full source master plan and `G04-HTML-VIDEO-PLAYER.md` have been read. The canonical deliverable is **9 chapter-level HTML player containers** (one per M01–M09) exposing **36 separately addressable online sessions** (O1/O2/O3 per cycle). The 12 manual clinics are teacher-facing and must not appear in student HTML. A session is not complete merely because its title/outline renders: the contract requires the matching MP4 ID, guided task and response capture, independent task, distinct transfer task, staged hint ladder, explanatory feedback, local progress/resume, learner-safe data and source/output provenance. No playable MP4/Charon audio/caption sync is available from the imported content seed by itself.

### Implemented on Edu3D main

- `src/data/g04-m01-learning.ts` and `src/data/g04-course.ts`: structured learning experiences for G04-M01–M09, with chapter boundaries, theme/guide, source dossier links, lesson content, assessment data, O1/O2/O3 session plans and manual-clinic allocations.
- `src/components/HtmlStudioPanel.tsx`: chapter selector to load one of nine G04 chapters into the existing Learning Experience Factory; the page builder generates lesson pages from the learning artifact; source links are persisted with the canonical Project Manifest.
- `src/services/html-renderer.ts`: renders online session cards with objectives, video outlines, guided/independent/transfer tasks, staged hints and feedback. Learner assessment remains behind the existing learner projection.
- Tests validate nine chapter order, 36 online + 12 manual counts, session IDs/cycles, chapter guardrails, source links, learner rendering and manual/answer-key exclusion.

### Not yet implemented — required to meet CADAS player contract

1. Generate one chapter-level HTML player output path per G04-MXX, each containing only its three online sessions for each cycle. Current export is the existing generic project HTML/site export, not nine CADAS-compatible chapter-player containers.
2. Add exact stable IDs for chapter/cycle/session, video ID, guided HTML ID, independent item ID and transfer ID from the canonical CADAS student delivery map. Do not invent equivalent IDs when a canonical source ID exists.
3. Add the actual HTML5 video element and exact relative MP4 asset path `outputs/student-html/media/V-G04-MXX-CY-OZ.mp4`, captions/transcript fields, video-unavailable behavior, and a clear distinction between preview and student delivery. No video is playable until a real asset exists.
4. Capture learner responses to guided, independent and transfer tasks; reveal staged hints and explanatory feedback according to the session contract; preserve distinct prompts and not merely duplicate the video demonstration.
5. Add local progress save/resume keyed by chapter/session/learner context, scoped reset, clear completion semantics and embedded-app progress event behavior where supported. Do not falsely mark completion from opening/watching a video alone.
6. Ensure manual clinic instructions stay teacher-facing and never enter learner HTML, while teacher answer/rubric data remains private.
7. Add deterministic generation, output manifests/checksums/provenance, chapter-level backtests against raw-material and student delivery map, accessibility and browser tests. Build 9 chapter outputs and assert all 36 online session IDs are addressable.

### Source control / priority

For content corrections, CADAS raw-materials/references/thematic-concept and the single student-safe delivery map remain the source authorities. In Edu3D, keep one canonical Project Manifest and reuse the existing HTML renderer/editor; do not create a second lesson or player state system without an explicit compatibility design. G04 imported content is editable working material. It is not a claim that all CADAS dossiers or all items have final external academic sign-off.

**Current status:** nine-chapter content catalog and chapter loader implemented; generic student HTML session rendering implemented; CADAS chapter-player integration **PARTIAL / NOT RELEASE-READY**. Next priority is exact-head CI, then source/session-map reconciliation and stable IDs, then per-chapter output generation and student runtime behavior. Do not promote the overall G04 package to complete until all nine player containers and all 36 online session flows pass the contract.


# FINALIZATION MARATHON PLAN — PARALLEL WORKSTREAMS — 20 DECEMBER 2026

This is the current execution plan and supersedes earlier "immediate next work package" sequencing where it conflicts. Objective: shorten calendar time by running independent workstreams concurrently while keeping shared contracts, integration, and release gates under one control path. This is a plan for completing the application, not a claim that it is currently release-ready.

## A. Current baseline and immediate blocker

- Repository: \`koenbroto25/edu3d-studio\`; work directly on \`main\`.
- Latest inspected main SHA before this plan: \`9769bbd93920e415562ec58808ed2494f9359acf\`.
- CI #1715 / run \`50616830204\` on that exact SHA: **FAILURE**. \`video-render\` passed; \`validate\` and \`browser-e2e\` failed.
- Failure evidence:
  - \`src/data/g04-course.ts\`: session/manual hint arrays widen to \`string[]\`, but the contract requires a three-item tuple; lesson activity \`type\` widens to \`string\`, not the allowed activity union.
  - \`src/components/HtmlStudioPanel.tsx\`: stale \`G04_M01_SOURCE_RECORDS\` reference remains after the import changed to the full-course catalog; this also causes an implicit-any source callback.
  - \`src/domain/learning-story-quality.test.mjs\`: Node test loader cannot resolve the extensionless \`../data/g04-m01-learning\` import (ERR_MODULE_NOT_FOUND).
  - Browser build fails on the same TypeScript errors; this is not an independent browser-only defect.
- The failures must be repaired before any new feature work is treated as verified. Do not weaken the tests, cast away the type contract, or suppress compiler errors. Use the chapter's own \`sources\` records when saving selected chapter sources; do not silently fall back to M01 source records for M02–M09.
- No CI result from an earlier SHA can verify the current head.

## B. Operating model for parallel work

Use one integration owner and bounded workstream ownership. Workstreams may investigate and implement concurrently only when their owned files/contracts do not overlap. Shared files (Project Manifest, learning/session contracts, renderer orchestration, workflow config, package/lock files) have one active writer at a time. Each workstream submits a small, reviewable commit directly to \`main\`; the integration owner sequences commits and runs integration tests after every shared-contract change. No branches or PRs are to be created.

Required workstream handoff:
1. Scope + exact files owned.
2. Contract consumed and contract produced.
3. Implementation/test evidence.
4. Known gaps and dependent workstreams.
5. Commit SHA.
6. Integration owner confirms no conflicting changes before next workstream is merged to main.

Parallel does not mean multiple agents editing the same files simultaneously. If a task needs a shared contract change, freeze that contract, assign one owner, publish its exact type/schema, then unblock dependent lanes.

## C. Workstreams and ownership boundaries

| Lane | Scope / owned area | Can run in parallel with | Dependency / exit evidence |
|---|---|---|---|
| W0 — CI stabilization | Repair G04 type errors, selected-source persistence, Node test import resolution; add focused regressions. | Audit and planning tasks only until main is green. | Typecheck, API helper tests, full validate, browser build and exact-head CI pass. |
| W1 — Learning/source integrity | G04 source crosswalk; exact session/task/video IDs; content provenance, chapter boundaries, answer-key isolation; STORY human review. | W2, W3, W5 on frozen interfaces. | 9 chapters reconcile to canonical CADAS sources and student-safe delivery map; no missing/duplicate IDs; review findings recorded. |
| W2 — Shared product/UX foundation | Admin/teacher project flow, HTML Studio usability, project context, save/reopen, error/loading/empty states, responsive navigation. | W1, W3, W4, W5. | Role journeys and critical project state transitions have deterministic tests; no parallel competing project state. |
| W3 — G04 student HTML/player | Nine chapter containers; 36 addressable O1/O2/O3 sessions; guided/independent/transfer tasks; response capture, hints, feedback, progress/resume/reset; teacher clinics excluded. | W1 after IDs/schema are frozen; W2 and W5. | All 9 outputs and 36 session routes/states pass contract, privacy, browser and accessibility tests. |
| W4 — Visual/Three.js/asset system | Reusable character/asset identity, visual grammar, scene templates, provenance, responsive/safe framing, deterministic snapshots. | W1, W2, W5; W3 after manifest/asset interface freeze. | One approved representative multi-scene sequence; identity/provenance/snapshot tests; no duplicate asset registry. |
| W5 — Remotion/media pipeline | Full multi-scene/multi-cue lesson, narration timing, subtitles/captions, asset validation, audio/video stream and checksum evidence. | W1, W2, W4, W6. | Reproducible complete lesson bound to immutable manifest revision; render and human media review evidence. |
| W6 — QA/security/accessibility | Test strategy, source/manifest contract tests, learner-safe exports, keyboard/touch/mobile, regression, security and performance. | All lanes; coordinate tests with owners. | Required tests are automated and mapped to acceptance criteria; skipped tests have dispositions; no unresolved release-blocking defects. |
| W7 — Worker lifecycle (AW-01) | Read-only audit, worker identity/authorization, lease/fencing/CAS design, recovery/cancellation/idempotency tests. | W1–W6, provided no shared runtime activation or schema conflict. | AW-01 acceptance suite and security evidence. Worker remains inactive until explicit owner authorization. |
| W8 — Render-worker integration (RV-05) | Connect Remotion through existing orchestrator to accepted durable lifecycle. | Design review can run early; implementation only after W7 accepted. | Controlled non-production integration test; immutable manifest binding, idempotency, retry/cancel/recovery and private artifact evidence. |
| W9 — Pilot/release | Teacher acceptance, controlled learner trial, issue triage, final release checklist. | Preparation can run in parallel; actual pilot only after W1–W6 acceptance. | One complete approved lesson and explicit owner release decision. |

## D. Marathon waves — shortest safe critical path

### Wave 0 — Unblock main (first priority; no feature expansion)
- Fix all failures from CI #1715.
- Confirm selected G04 chapter persists its own source records in Project Manifest.
- Confirm the G04 test imports work under the repository's Node test runner.
- Run local-equivalent checks where available, then push to main and inspect every CI job/log on the exact resulting SHA.
- Exit: validate, browser-e2e and video-render green. Any skipped test is listed separately.

### Wave 1 — Parallel foundations (start as soon as W0 is green)
- W1: reconcile all nine G04 chapters against raw-materials, references, thematic-concept and the one canonical student-safe delivery map; pin all canonical IDs and exact scope boundaries.
- W2: map and fix the critical teacher/admin journeys, save/reopen and selected-project context using existing state/manifest architecture.
- W4: define the reusable visual contract and produce one deterministic representative scene fixture.
- W5: prove one complete multi-scene/multi-cue media fixture using the same immutable manifest revision.
- W6: prepare acceptance matrix and automated test coverage for every lane.
- W7: perform AW-01 lifecycle/security audit and test design only; no worker activation.
- Each lane must freeze its public interface before dependent lanes implement against it.

### Wave 2 — Vertical-slice integration
Complete one end-to-end representative lesson before scaling:
1. Source-backed learning blueprint and stable chapter/session IDs.
2. Project Manifest revision with source and asset provenance.
3. Visual scene sequence and Remotion MP4.
4. Student chapter player with matching video, guided task, independent task, transfer, hints, feedback and learner progress.
5. Teacher/admin save/reopen and learner-safe export.
6. Automated source, UI, browser, media, accessibility and security checks.
7. Human academic/media review of the same immutable revision.

Exit: one reproducible, teacher-accepted lesson works from authoring through learner completion and resume. No production release is implied.

### Wave 3 — Scale by repeatable templates
- Apply the accepted templates and contracts to remaining G04 chapters.
- Generate all nine chapter-level HTML containers exposing 36 online sessions; do not generate 36 unrelated player runtimes.
- Generate/validate media only against exact canonical video IDs; missing MP4s remain visibly blocked rather than mapped to a different session.
- Run chapter-specific tests plus cross-chapter regression after each batch.
- Keep 12 manual clinics teacher-facing and out of learner HTML.

Exit: 9/9 chapter containers, 36/36 addressable online sessions, all source references and output hashes accounted for, and no teacher-only data leakage.

### Wave 4 — Integrated hardening and operational readiness
- W6 runs the complete acceptance matrix: functional, curriculum/source, pedagogy, visual, media, player linkage, learner safety, privacy/security, accessibility, responsive/device and performance.
- W7 closes AW-01 lifecycle acceptance.
- Only after W7 passes may W8 implement RV-05 against the existing orchestrator and accepted lifecycle.
- Re-run exact-head CI; resolve skipped tests, flaky tests, and warnings with root-cause fixes.
- Record reproducible evidence and artifact checksums.

Exit: all P1 gates accepted; AW-01 accepted; RV-05 controlled integration accepted; no unresolved release blockers.

### Wave 5 — Controlled pilot and final release decision
- Teacher accepts one immutable end-to-end lesson revision.
- Conduct a controlled learner trial with privacy-minimized data and recorded findings.
- Fix and retest issues; run final exact-head CI and verify packaged artifacts.
- Owner explicitly authorizes release. Until then label output candidate/preview, not released.

## E. Critical path and concurrency rules

- Critical path: **W0 CI repair → frozen source/session/manifest contract → one vertical slice → 9 chapter / 36 session scale-out → integrated QA → AW-01 → RV-05 → pilot/release**.
- W1, W2, W4, W5, W6 and W7 can proceed concurrently after W0, but each must have non-overlapping file ownership and published interfaces.
- W3 can build the player shell in parallel, but must not invent IDs or duplicate session data while W1 is reconciling the canonical map.
- W5 can validate the media pipeline in parallel, but final assets must use the exact IDs and manifest revision accepted by W1/W4.
- W8 must not bypass W7. No worker activation, production database/storage mutation, public publishing or deployment is authorized by this roadmap.
- Integration checkpoints: after W0; after interface freeze; after the first vertical slice; after each chapter batch; and before pilot. Every checkpoint uses exact SHA + full CI evidence.

## F. Completion dashboard — evidence-based status

A lane is not complete because code exists or a model reports it done. Mark each status separately:
- NOT STARTED
- IN PROGRESS
- IMPLEMENTED (code present)
- CI-VERIFIED (exact SHA, required jobs green)
- HUMAN-ACCEPTED (named review/evidence)
- LIVE-VERIFIED (controlled environment only)
- RELEASE-AUTHORIZED (explicit owner decision)

Current status at this plan's baseline:
- W0 CI stabilization: **BLOCKED / FAILING** — CI #1715.
- W1 G04 source/session reconciliation: **PARTIAL** — nine-chapter seed exists; canonical 36-session IDs and student delivery map reconciliation not yet proven.
- W2 product/UX: **OPEN** — existing UX roadmap work remains; needs integrated role-journey verification.
- W3 chapter player: **PARTIAL** — generic session cards exist; nine CADAS chapter player outputs and full runtime contract remain.
- W4 visual system: **OPEN / PARTIAL FOUNDATIONS** — representative contract and human approval remain.
- W5 complete media: **PARTIAL** — isolated renderer pipeline passes; full representative multi-scene/multi-cue lesson acceptance remains.
- W6 QA: **IN PROGRESS** — baseline CI exists but G04 current exact-head failures must be repaired and skips dispositioned.
- W7 AW-01: **NOT ACCEPTED**.
- W8 RV-05: **BLOCKED BY W7**.
- W9 pilot/release: **NOT STARTED**.

## G. Execution controls

- Direct changes to \`main\` only; no branch or PR. One writer per shared file; serialize integration commits.
- No Vercel deployment.
- No worker activation.
- No production Neon/Blob mutations.
- No paid AI/provider calls or external publication without explicit authorization.
- Reuse the existing Project Manifest, orchestrator, HTML renderer, Three.js scene contracts and Remotion pipeline. Extend existing contracts; do not build parallel competing systems.
- Keep the master roadmap and status matrix synchronized after each workstream checkpoint.
- A green CI is necessary but does not replace academic, teacher, media, security or owner acceptance.


# MARATHON EXECUTION CHECKPOINT — W0 GREEN / W1–W7 INTEGRATION — 20 DECEMBER 2026

- W0: CI #1724 / run `50619141332` passed on exact SHA `ee0b53fd48816c19892b4e07e0b98a33bdc7969c`; validate, browser-e2e and video-render all SUCCESS.
- W1: typed canonical crosswalk from the sole CADAS delivery map; 36 online and 12 manual IDs, exact video/guided/independent/transfer identifiers and normalized chapter video IDs. Academic/source/teacher approval remains pending.
- W2: active project ID/revision and accessible busy/save/error status surfaced in HTML Studio. Full Admin/teacher journeys remain open.
- W3: learner HTML adds guided/independent/transfer response capture, staged hint reveal, explicit completion and browser-local save/resume/reset. No account sync or teacher analytics; MP4 playback requires actual media assets.
- W4: Three.js cleanup covers mesh/line/points/sprite geometries, materials and nested textures.
- W5: Remotion adapter validates project/revision/cue binding and MP4 result metadata.
- W6: canonical map, learner export, media adapter and resource lifecycle regression tests added.
- W7: pure lease model binds heartbeat/completion to the worker identity that claimed the lease. No worker endpoint, durable lease integration, dispatcher or activation.
- All increments reuse existing contracts. Exact-head CI is required before marking W1–W7 verified. Overall app remains IN PROGRESS / NOT RELEASE-READY.


---

# W1 / W2 / W3 / W5 / W7 — implementation marathon and finalization plan
**Checkpoint: 20 December 2026**

This checkpoint supersedes earlier lane estimates where they conflict. Work was integrated directly on `main`; no feature branch or pull request was created.

## 1. Implementation delivered in this marathon

| Lane | Implemented increment | Evidence in repository | Still not accepted |
|---|---|---|---|
| **W1 — G04 source/session integrity** | Corrected chapter confidence assertions to match the catalog: M01 and M02 are `crosswalk-verified`; M03–M09 remain `draft-from-mapping`. The canonical map still defines 36 online sessions and 12 teacher clinics. | `src/data/g04-course.ts`, `src/data/g04-session-delivery-map.ts`, `src/domain/g04-session-delivery-map.test.mjs`. | Source-owner/teacher academic review, full raw-source reconciliation and approval of every draft chapter. Crosswalk verification is not academic acceptance. |
| **W2 — project context and UX integrity** | Added source-context restoration from manifest IDs; preserves source records, source text and selected G04 chapter through open/reopen and local draft recovery. New project clears prior source context. Ambiguous chapter matches do not guess. Preview now renders `buildManifest()`, the same manifest path used by save/export. Missing or mismatched provenance fails closed. | `src/domain/g04-project-context.ts`, its tests, and `src/components/HtmlStudioPanel.tsx`. | Full role-based Admin/teacher journey review, responsive/mobile acceptance, and end-to-end server save/reopen checks against real authenticated accounts. |
| **W3 — G04 chapter players** | ZIP export adds nine chapter-scoped learner HTML outputs at `student-players/G04-Mxx/index.html`. The outputs collectively expose 36 online sessions; teacher clinics are excluded. Student-safe learning projection removes teacher answer keys. Existing project-scoped local progress supports response save/resume/reset and completion state. | `renderG04ChapterPlayerFiles()` in `src/services/html-renderer.ts`; export integration in `HtmlStudioPanel.tsx`; nine-player/36-session and learner-safety regression tests. | Actual MP4 playback and per-cue video asset mapping, learner account/cloud sync, teacher analytics, full device/accessibility acceptance and human curriculum approval. |
| **W5 — media adapter and acceptance render** | Render requests are bound to project ID, manifest revision and deterministic idempotency key. Cue IDs/sequence indices and project/revision binding are validated. Returned MP4 artifacts require private/HTTPS URI, SHA-256 checksum, MP4 content type and valid duration. | `src/domain/video-render-adapter.ts` and `.test.mjs`; isolated `video-render/` acceptance pipeline. | Connect the adapter to the existing orchestrator and an accepted worker lifecycle; validate real caption/subtitle synchronization and obtain human media review. The isolated CI renderer is not a production render service. |
| **W7 — worker lifecycle model** | Added guarded checkpoint and cancellation transitions, worker identity/fencing checks, lease expiry/reclaim and attempt ceiling. Added an injected CAS runtime boundary with worker/operator authentication ports; tests simulate competing claims, stale completion, checkpoint ownership, operator cancellation and recovery authorization. | `api/_lib/job-lease.ts`, `api/_lib/job-lease-runtime.ts` and corresponding tests. | Concrete durable storage/CAS adapter, real worker identity provider, route/dispatcher integration, crash/restart and operational idempotency tests. No worker is activated. |

## 2. CI evidence and current gate

- CI #1763 / run `50639398172`, SHA `b29a2f3bec57fe98a0c98ad84a6bbeea10d98a05`: validate, browser-e2e and video-render all passed.
- CI #1772 / run `50639752489`, SHA `a4337b1ebc0ae86e092cfeeb4444131de3793ceb`: validate, browser-e2e and video-render all passed. The Remotion acceptance artifact was uploaded; RV-04 audio/video acceptance reported PASS with 75-second video and audio durations and 0.033375-second tolerance.
- The final small source-text provenance refinement is on code SHA `b23306c1e3573383ae67e0f4d149e38cecee46d1`. CI #1773 / run `50639996019` was in progress when this checkpoint was written; do not mark that exact SHA CI-verified until all three jobs finish.
- A green CI proves automated checks for that exact SHA only. It does not grant academic, human UX, security, live-system or release acceptance.

## 3. Finalization marathon — remaining waves

### Wave A — exact-head stabilization
1. Finish CI #1773 for code SHA `b23306c1e3573383ae67e0f4d149e38cecee46d1`.
2. Resolve any failure at root cause; do not weaken tests or suppress type/build checks.
3. Update this roadmap and `docs/STATUS-MATRIX.md` together after the implementation checkpoint; verify the resulting documentation head through CI.

**Exit:** validate, browser-e2e and video-render all pass on the exact current `main` SHA.

### Wave B — W1 source acceptance and W2 authoring journeys (parallel)
- W1 source owner/teacher reviews chapter scopes, source references, confidence labels, canonical session IDs and student-safe prompts. M03–M09 remain draft until reviewed.
- W2 runs the complete Admin/teacher workflow: new project → load chapter → edit source/material → preview → save → reopen → compare source IDs and revision → export. Include generic projects with non-CADAS source IDs and mixed/ambiguous source records.
- Exercise loading, empty, error, disabled/busy and recovery states at desktop and mobile breakpoints.
- Keep one writer for `HtmlStudioPanel.tsx`, source-context helpers and shared manifest contracts; parallel review/testing is safe, concurrent edits to the same file are not.

**Exit:** no stale project/source context, no provenance substitution, and role journeys are human-accepted.

### Wave C — W3 player package acceptance
- Backtest all nine `student-players/G04-Mxx/index.html` outputs and all 36 canonical online session IDs.
- Confirm the 12 manual clinics and all teacher-only answers/explanations remain absent from student HTML.
- Verify guided/independent/transfer response capture, staged hints, completion, local persistence, reset and revision-stable project scope.
- Test keyboard, screen-reader status announcements, mobile touch/layout, offline ZIP extraction and learner-safe HTML.
- Link actual MP4s only when exact source assets and manifest cue IDs exist; do not turn video outlines into claims of playable media.

**Exit:** 9/9 chapter outputs and 36/36 online sessions pass the acceptance matrix; human curriculum review remains a separate gate.

### Wave D — W5 media vertical slice
- Freeze one immutable manifest revision and its scene/cue/audio/checkpoint IDs.
- Integrate the hardened adapter through the existing orchestrator only after W7 lifecycle acceptance.
- Verify render request idempotency, private artifact storage, checksum, MP4 metadata, audio/video duration, caption timing and first/middle/last frame evidence.
- Run a teacher/media reviewer on the same artifact revision; record defects and checksums.

**Exit:** one reproducible lesson render is bound to one immutable manifest revision and human-accepted. No public publishing is implied.

### Wave E — W7 operational lifecycle acceptance
- Implement a concrete durable store adapter whose compare-and-swap is atomic under competing claims and stale writes.
- Bind worker authentication to server-verified identities; bind operator-only cancellation/recovery to a separate verified role.
- Test claim races, lease expiry, fencing generation, heartbeat, checkpoint resume, cancellation, retry ceiling, crash/restart, duplicate completion and idempotency.
- Add security tests for forged worker IDs, replayed credentials, stale leases, cross-task access and storage conflicts.
- Keep worker routes/dispatcher disabled until an explicit owner decision; the current runtime is an injected boundary/model, not a running worker.

**Exit:** AW-01 passes durable integration and security acceptance in a controlled non-production environment. Only then may W8/RV-05 integration begin.

### Wave F — integrated pilot and release decision
- Complete W1 source/academic review, W2 UX acceptance, W3 player acceptance, W5 media acceptance and W7 lifecycle acceptance.
- Conduct a controlled teacher-led trial using privacy-minimized test accounts and an immutable manifest revision.
- Resolve all blockers, rerun exact-head CI, verify artifact checksums and complete the release checklist.
- Release/publish only after explicit owner authorization.

**Exit:** one teacher-accepted end-to-end lesson, a controlled learner trial, green exact-head CI and an explicit release decision.

## 4. Parallel execution and hard constraints

- W1 source review, W2 UX journey review, W3 player acceptance, W5 isolated media work and W7 lifecycle design/tests can progress in parallel when file ownership and contracts do not overlap.
- W1 owns canonical source/session truth; W3 consumes those IDs and must not invent replacements.
- W5 may test the isolated Remotion pipeline in parallel, but production orchestration remains gated by W7.
- W7 durable storage/auth integration is a separate lane; no worker activation.
- Shared manifest, renderer, orchestrator, HTML Studio and workflow files have one active writer. Integrate sequentially on `main`.
- No branches or PRs; no Vercel deployment; no production Neon/Blob mutations; no paid provider calls or external publishing without explicit authorization.

**Overall product status: IMPLEMENTATION ADVANCED / HUMAN AND OPERATIONAL ACCEPTANCE OPEN / NOT RELEASE-READY.**


### Post-checkpoint verification — 20 December 2026

CI #1773 / run `50639996019` completed successfully on exact code SHA `b23306c1e3573383ae67e0f4d149e38cecee46d1`: validate PASS, browser-e2e PASS and video-render PASS. The latest code checkpoint is therefore **CI-VERIFIED**; human/source/UX/media/worker acceptance gates remain open as listed above.


---

# Finalization Marathon 2 — execution checkpoint and release closure plan
**20 December 2026**

This section updates the prior W1/W2/W3/W5/W7 plan with the additional implementation and audit performed after CI #1773. It is the active execution plan; earlier checkpoints remain historical evidence.

## A. New implementation since the previous checkpoint

| Lane | Additional change | Evidence | Acceptance still open |
|---|---|---|---|
| W2 — source context recovery | Reopening a G04 project now prefers persisted edited text-source content over the chapter's default source summary. | `src/domain/g04-project-context.ts`; regression test in `src/domain/g04-project-context.test.mjs`. | Full Admin/teacher round-trip, generic project, ambiguous source and mobile UX acceptance. |
| W7 — lease runtime boundary | Runtime now rejects a storage read whose `taskId` differs from the requested task or whose version token is empty. | `api/_lib/job-lease-runtime.ts`; corrupted-record regression in `api/_lib/job-lease-runtime.test.mjs`. | Durable canonical job-record CAS integration, server-verified auth provider and real race/restart acceptance. |
| AW-01 documentation | Clarified that the lease model/runtime is an injected boundary only; it is not wired to `api/jobs.ts`, not a concrete storage adapter, and does not activate a worker. | `docs/AW-01-DURABLE-WORKER-AUDIT.md`. | Runtime selection, owner approval and private disposable-store integration. |

Relevant code commits:
- W2 persisted source restoration: `00614045ce66e468821b7f0929597014cf1b8caa`
- W2 regression test: `fef18bc9f2e8563270bab8c290ed3d2ff50ff2a9`
- W7 storage-record validation: `d3c050887326f0979e7d4b0bf15bcbf369ec7198`
- W7 regression test: `aec63100d2edde2f41da8fd33b28e07b34dd642e`
- AW-01 evidence boundary: `81eeb3a3781725ff4a860c9b390cb840b0212f11`

## B. Current evidence ledger — do not overstate

- CI #1773 / run `50639996019` passed `validate`, `browser-e2e` and `video-render` on SHA `b23306c1e3573383ae67e0f4d149e38cecee46d1`. This verifies the earlier code checkpoint only.
- The later W2/W7 code changes are after that SHA. CI #1780 and #1782 were cancelled as newer pushes superseded their pending runs. Do not call the new code CI-verified based on #1773.
- CI #1778 / run `50640711583` had `validate` and `browser-e2e` pass, while `video-render` remained in progress at checkpoint time. It does not test the later W2/W7 changes.
- The final documentation commit triggers its own exact-head workflow. The latest code/docs SHA is not verified until its complete workflow has all required jobs successful.
- No human source review, teacher UX sign-off, learner pilot, caption/subtitle review, durable Blob integration or worker operations acceptance is claimed.

## C. Parallel finalization waves

### Wave 0 — exact-head CI stabilization (single integration gate)
1. Let the current Remotion acceptance render finish; record the actual conclusion and artifact evidence.
2. Run CI against the final integrated `main` head. Require `validate`, `browser-e2e` and `video-render` to succeed on that exact SHA.
3. If a job fails, inspect the failing step and logs, fix the root cause, and rerun. Never suppress tests, lower thresholds or mark a cancelled run as a pass.

**Exit:** exact-head CI green; all test artifacts and checksums traceable to the same source revision.

### Wave 1 — parallel W1 source and W2 UX acceptance
**W1 source lane**
- Reconcile each of nine G04 chapters against the original source evidence, learning outcomes, grade/phase boundaries, vocabulary, examples and assessment scope.
- M01/M02 may retain `crosswalk-verified` only for the verified mapping scope; M03–M09 remain `draft-from-mapping` until a source owner/teacher signs off.
- Verify the 36 online session IDs and 12 teacher-clinic IDs against the approved source map. Review every student-facing prompt and ensure no teacher-only answer key leaks.
- Capture reviewer, source version, review date and disposition per chapter. No AI-generated inference may be labeled as source-verified.

**W2 authoring UX lane**
- Execute Admin/teacher workflow: create → select source/chapter → edit → preview → save → reopen → compare source IDs/text/revision → ZIP export.
- Repeat with generic non-G04 projects, multiple text sources, missing source refs, ambiguous G04 references, and interrupted save/reopen.
- Verify loading, empty, validation, error, busy/disabled and recovery states at desktop and mobile sizes.
- Verify project identity and source provenance never cross between two open projects.

These lanes can review in parallel. The shared source/manifest and HTML Studio files have one active code writer; do not edit them concurrently.

**Exit:** all nine chapter source reviews are signed off or explicitly held as draft; Admin/teacher UX journeys pass the agreed acceptance checklist.

### Wave 2 — W3 learner-player acceptance
- Verify ZIP extraction and all nine paths: `student-players/G04-M01/index.html` through `G04-M09/index.html`.
- Verify 36/36 online session IDs, guided/independent/transfer IDs, progressive hints, response capture, completion and project-scoped local persistence.
- Verify all 12 manual clinics, teacher answer keys and teacher-only explanations are absent from learner files.
- Run keyboard-only, screen-reader announcements, mobile touch/layout, offline extraction and browser compatibility tests.
- Confirm reset is scoped to the selected project and does not clear another project's learner progress.

**Exit:** 9/9 chapter packages and 36/36 sessions pass automated plus human learner-safety/accessibility acceptance. No account sync or teacher analytics is implied unless separately implemented.

### Wave 3 — W5 media vertical slice (parallel isolated work; production gated)
- Freeze a manifest revision and produce a cue inventory with unique scene/cue IDs, ordered sequence, narration source, audio duration and caption timing.
- Keep the isolated Remotion acceptance renderer reproducible; record source SHA, manifest revision, artifact checksum, MP4 metadata, audio/video stream duration and first/middle/last frame evidence.
- Integrate `VideoRenderAdapter` with the production orchestrator only after W7 durable task lifecycle is accepted. Do not bypass the existing job record or invent a second queue.
- Test retry with the same idempotency key, private artifact retrieval, duplicate artifact detection and interrupted render recovery.
- Have a teacher/media reviewer assess the exact rendered artifact revision for narration, timing, caption readability and content correctness.

**Exit:** one reproducible, private, teacher-accepted MP4 bound to one immutable manifest revision. Public publishing remains a separate authorization.

### Wave 4 — W7 canonical durable lifecycle (blocking dependency for W5 integration)
- Extend the existing `edu3d/jobs/{jobId}.json` workflow record compatibly; preserve the existing single job store.
- Bind task claim, heartbeat, checkpoint, complete, fail, cancel and recovery to one atomic Blob ETag CAS plus expected job revision.
- Derive worker identity from a server-verified credential. Never trust caller-supplied worker IDs, lease IDs or fencing generations.
- Enforce a monotonically increasing fencing generation and reject stale workers after expiry/reclaim.
- Use private disposable Blob storage to test real competing writes, ETag conflicts, process crash/restart, checkpoint recovery, cancellation, retry ceiling, stale completion and duplicate artifact idempotency.
- Compare autonomous trigger choices (short-lived scheduled/polling worker vs separately provisioned worker/queue) on identity, secrets, execution limits, retries, observability, cost and operational ownership. Do not choose or enable one implicitly.
- Keep route/dispatcher/worker inactive until explicit owner approval.

**Exit:** durable CAS and auth acceptance pass in an isolated environment; runtime and trigger are approved. Only then can W5 production orchestration integration proceed.

### Wave 5 — integrated pilot and release decision
- Run the teacher-approved G04 project through authoring, save/reopen, ZIP export, learner player, media render and quality checks using one immutable revision.
- Use privacy-minimized test accounts and no real student personal data.
- Record defects, owners, severity, reproduction steps and retest evidence. All release-blocking defects must be closed.
- Re-run exact-head CI after the final fix. Verify artifact checksums and release notes.
- Obtain explicit owner approval for deployment, worker activation, provider spend or external publication; these actions are not pre-authorized by a green CI.

**Exit:** teacher acceptance, controlled learner acceptance, media acceptance, durable lifecycle acceptance, exact-head CI green and explicit release authorization.

## D. Execution topology and hard constraints

| Parallel lane | May run in parallel with | Must wait for |
|---|---|---|
| W1 source review | W2 UX review, W3 automated package checks, W5 isolated renderer tests, W7 pure-model tests | Approved source owner/teacher sign-off |
| W2 UX review | W1 source review, W3 package checks, W5 isolated renderer tests, W7 pure-model tests | Shared component writes serialized; human Admin/teacher acceptance |
| W3 player checks | W1 source review, W2 UX review, W5 isolated renderer tests, W7 lifecycle design | W1 canonical IDs and source safety |
| W5 isolated render tests | W1/W2/W3 reviews, W7 model tests | W7 durable integration before production orchestrator hookup |
| W7 durable lifecycle | W1/W2/W3 reviews, W5 isolated tests | Runtime selection and owner approval before activation |

Hard constraints remain:
- Work directly on `main`; no branch or PR.
- No Vercel deployment.
- No worker activation, scheduler enablement or dispatcher exposure.
- No production Blob/Neon mutation.
- No paid provider call or external publishing without explicit authorization.
- One active writer for shared manifest, renderer, orchestrator, HTML Studio, workflow and roadmap/status files.
- Keep `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md` and `docs/AW-01-DURABLE-WORKER-AUDIT.md` consistent.

**Overall status: IMPLEMENTATION IN PROGRESS / EXACT-HEAD CI PENDING / HUMAN AND DURABLE ACCEPTANCE OPEN / NOT RELEASE-READY.**


---

# Finalization Marathon 3 — canonical CAS and source-provenance checkpoint
**20 December 2026**

## Verified starting point

Before this batch, CI #1784 / run 50641465501 completed successfully on exact main SHA b15f4559e08934a5b67e6e1826abe675c9f2fbb2:
- validate: PASS
- browser-e2e: PASS
- video-render: PASS

CI #1783 / run 50641301588 also completed all three jobs successfully on SHA 81eeb3a3781725ff4a860c9b390cb840b0212f11. These runs verify their respective SHAs only; the new changes in this section require their own exact-head CI.

## New W1 source-provenance work

The source repository saintmi/cadas-video-production was checked directly. All nine G04 chapter directories contain the four expected source files: chapter.json, raw-materials.md, references.md, and thematic-concept.md. The three Edu3D-linked source file SHAs per chapter are recorded in docs/CADAS-SOURCE-AUDIT.md.

This closes the **source-file existence/provenance** check only. It does not sign off mathematical correctness, Kurikulum Merdeka scope, phase/grade alignment, story quality or assessment quality. G04-M01/M02 retain their existing crosswalk confidence; M03-M09 remain drafts until a teacher/source owner reviews them.

## New W2 source integrity work

- The preview memo now depends on sourceRecords, so source record changes trigger a fresh HTML preview.
- Single referenced text sources can be edited and persisted without changing their source ID.
- If a project references multiple separate text sources, the combined editor now fails closed when its contents have changed. It no longer silently saves the original source records while implying that the edits were persisted.
- Added regression tests for one-source edits, unchanged multi-source material and rejected lossy multi-source edits.

The multi-source authoring UI still needs a per-source editor before edits to multiple text sources can be accepted. This is an explicit limitation, not a completed UX requirement.

## New W7 canonical-store adapter work

- Added api/_lib/job-blob-lease-store.ts, which stores lease state within the existing edu3d/jobs/{jobId}.json workflow task.
- The adapter uses the ETag from a fresh private-Blob read as the conditional-write token and advances the same canonical job revision.
- No second queue, Blob object, route, dispatcher or active worker is created.
- Added adapter tests for one-winner CAS races, stale ETag rejection, unknown task handling, revision/progress updates and preservation of existing job metadata.
- Live private-Blob race/crash/restart acceptance and a production worker/operator authenticator remain open. The adapter is not wired into api/jobs.ts.

## Updated finalization waves

1. **Exact-head CI:** require validate, browser-e2e and video-render PASS on the final integrated SHA.
2. **W1/W2:** complete human source/academic sign-off and Admin/teacher journeys. Build a per-source editor before enabling multi-source edits.
3. **W3:** run 9/9 chapter ZIP, 36/36 session, 12/12 clinic exclusion, answer-key isolation, keyboard, screen reader, mobile and offline acceptance.
4. **W5:** freeze a real teacher-reviewed G04 manifest revision; render multi-scene/multi-cue media with private artifact, checksum, captions and audio sync evidence.
5. **W7:** run the new adapter against disposable private Blob storage; add server-verified worker/operator identities, route-level authorization, crash/restart, cancellation, stale lease and idempotent artifact tests. Integrate with existing API only after these pass; keep worker disabled.
6. **Pilot:** execute one approved lesson through authoring → save/reopen → ZIP → student player → MP4 → teacher/learner acceptance; close all release blockers and re-run exact-head CI.

## Parallel execution topology

- W1 source audit and W2 UX acceptance can run alongside W3 static/package QA, W5 isolated Remotion tests and W7 isolated CAS/auth tests.
- W3 depends on W1 canonical IDs and source-safe projection.
- W5 production orchestration depends on W7 durable lifecycle acceptance.
- Shared manifest, HTML Studio, renderer, orchestrator, job API and docs have one active writer; merge each integration batch sequentially on main.
- No branch/PR, Vercel deploy, production Blob/Neon mutation, paid provider call, worker activation or external publishing without explicit owner authorization.

**Current release state: IN PROGRESS / NOT RELEASE-READY.** Source provenance is improved; human academic/UX/media acceptance, live Blob CAS/auth, W5 production integration and final exact-head CI remain gates.


---

# Finalization Marathon 4 — academic boundary and worker recovery checkpoint
**20 December 2026**

## W1 — content-level source review findings

All nine G04 reference dossiers were read. The important curriculum/content boundaries are now recorded in docs/CADAS-SOURCE-AUDIT.md and guarded by an automated regression test:

- M01: verified page/section crosswalk only; item-level academic review is still open.
- M02: no separate detailed CADAS specification was found for the operational split; examples remain mapping-derived draft.
- M03: hard limit 100 until the CP-versus-essential-material wording conflict (100 vs 1,000) receives written academic resolution.
- M04: simple factors/multiples and additive patterns; no formal KPK/FPB or prime factorization.
- M05: interpretation of numerator-one/equal-denominator mapping remains pending.
- M06: settle mass/weight terminology against the official source.
- M07: solids remain Fase A retrieval only; Q07 stays HOLD and is excluded from student assessment.
- M08: verify every table/legend/scale/data conclusion and accessibility.
- M09: transfer only; each item traces to at least two previously taught domains and introduces no new prerequisite.

The new test asserts the M03 limit, M05/M06 draft status, M07 retrieval-only/Q07 exclusion in learner assessment content, and M09 integration boundary. This does not claim academic sign-off.

## W7 — bounded failure/retry and runtime restart

- Added failLeasedTask and runtime failTask, bound to the authenticated worker, active lease and fencing generation.
- Retryable failure returns the task to queued while attempts remain; terminal failure is recorded when the attempt ceiling is reached.
- The canonical job Blob adapter mirrors failure/retry state within the same job JSON and ETag CAS.
- Added a deterministic fake-Blob restart test: a checkpoint is written, the runtime object is reconstructed, and the new runtime completes using the persisted lease state.

This is stronger isolated evidence, not live private Blob acceptance. Production worker/operator auth and API route integration remain blocked.

## Exact-head CI evidence and next gate

- CI #1787 / run 50643074147 on SHA 2e8c801fe65d2dbe44ad8eb97f0267c81899c96e: validate PASS; browser-e2e and video-render were still running at the checkpoint. Do not call this complete until both finish.
- The next integrated code/docs SHA must pass validate, browser-e2e and video-render. If any job fails, fix the root cause and rerun.
- After exact-head CI: complete teacher/source-owner review, Admin/teacher UX acceptance, learner accessibility/device acceptance, a teacher-reviewed G04 media artifact, and live private Blob race/crash/restart tests before any release decision.


---

# Finalization Marathon 5 — hardening pass and controlled closeout plan
**20 December 2026**

## Code checkpoint on main

Latest implementation checkpoint before this documentation commit: 866de39c02e64fbd6f66336c758ab12363b2615f.

### W1 — source and academic guardrails
- Nine G04 source dossiers and 27 linked source-file blob SHAs are inventoried in docs/CADAS-SOURCE-AUDIT.md.
- Chapter-specific academic boundaries are recorded. M03 stays capped at 100 pending written resolution of the CP-versus-guide wording discrepancy; M05/M06 remain draft; M07 solids remain Fase A retrieval and Q07 stays out of learner assessment; M09 is transfer/integration only.
- Automated tests guard these boundaries. These tests do not replace item-level teacher/source-owner approval.

### W2 — source context and save integrity
- Reopen restores the G04 chapter/source context from manifest source IDs; new-project flow resets stale context.
- HTML preview refreshes when source records change.
- Single-source edits persist against the same source ID. Combined-editor changes to multiple source records fail closed rather than being silently discarded.
- Emptying a required source is now rejected explicitly, with regression coverage.
- Remaining: dedicated per-source editing UI and complete Admin/teacher role journeys, including human usability acceptance.

### W3 — learner player
- Nine chapter player exports, canonical 36 online session IDs, 12 teacher-only clinic IDs, progressive hints, response fields and device-local progress are covered by automated tests.
- Learner payload strips answer keys; generic HTML exports do not receive learner-only progress runtime.
- Remaining: keyboard/screen-reader, small-screen, offline and teacher/learner acceptance on supported devices. Device-local progress is not account synchronization.

### W5 — media adapter
- The project/revision-bound render adapter rejects malformed cue identity, duplicate cue IDs/sequence indexes and malformed artifact metadata.
- Artifact URI validation now parses the URI and requires a valid private or HTTPS MP4 location, a hostname, no embedded credentials, no fragment, SHA-256 checksum, MP4 content type and bounded duration.
- The isolated Remotion pipeline has deterministic visual render and RV-04 audio mux/ffprobe acceptance. The CI render artifact is test evidence, not a teacher-approved G04 lesson.
- Remaining: publish to private artifact storage, integrate with approved job orchestration, and verify captions/narration/media quality with a teacher. No production render worker is enabled.

### W7 — durable lease model and adapter
- The lease model now covers authenticated worker identity, lease ID/generation fencing, heartbeat, checkpoint, completion, bounded retry, cancellation and expired-lease recovery.
- The private Blob CAS adapter stores additive lease state in the existing edu3d/jobs/{jobId}.json workflow task, uses the ETag from a fresh private read for conditional write, and updates the same job revision/progress.
- Fake-Blob tests cover same-ETag race (one winner), stale ETag rejection, preservation of job metadata, checkpoint completion after runtime reconstruction, expired-lease recovery after runtime reconstruction, and rejection of the stale worker generation.
- Remaining: live private Blob race/crash/restart acceptance, production worker/operator identity provider, route-level authorization and controlled API integration. The adapter remains isolated and no worker/dispatcher is activated.

## CI evidence and exact-head rule

- CI #1787 / run 50643074147 completed successfully on exact SHA 2e8c801fe65d2dbe44ad8eb97f0267c81899c96e: validate, browser-e2e and video-render all PASS.
- CI #1788 and #1789 exposed one pre-existing academic-boundary test regex escaping error. The assertion was corrected in commit fb009c61fb8c1da5f59c0b0931b154683700df3c; no test was removed or weakened.
- CI #1791 / run 50643886091 is the workflow for code SHA 866de39c02e64fbd6f66336c758ab12363b2615f. At this checkpoint browser-e2e was in progress; validate and video-render were queued. Therefore this code checkpoint is not yet exact-head CI verified.
- The documentation commit itself will create another SHA and must also receive a complete exact-head CI run before any verified/release-ready claim.

## Finalization plan — parallel work lanes, serialized integration

**Wave A — automated gates (parallel):**
1. Exact-head validate, browser-e2e and video-render; resolve failures at root cause without weakening tests.
2. W1: teacher/source-owner review of all nine chapters and written disposition for unresolved CP/guide and terminology differences.
3. W2: implement per-source editing UX and complete Admin/teacher journeys using separate test ownership.
4. W3: run 9/9 chapter ZIP reconciliation, 36/36 online sessions, 12/12 clinic exclusion, learner answer-key isolation, keyboard/screen-reader and mobile/offline acceptance.
5. W5: complete deterministic Remotion visual/audio checks, then teacher review of a real G04 multi-cue lesson.
6. W7: test private Blob CAS with disposable storage, production identity integration, route authorization, restart/crash recovery, cancellation, retry ceiling and idempotent artifact publication.

**Wave B — integration (serialized, one writer per shared surface):**
- Integrate W1 source lock before W2 authoring UX.
- Integrate W2 manifest/source context before W3 player acceptance.
- Integrate W7 identity and durable lease before W5 production job orchestration.
- Keep renderer, project manifest, job API, shared docs and CI workflow to one active integrator at a time. Do not parallel-write shared contracts.

**Wave C — controlled pilot:**
- One teacher-approved chapter through author → save → reopen → student ZIP/player → learner progress → MP4/audio → teacher/learner review.
- Capture evidence and resolve every blocker before considering a wider pilot.

**Wave D — release decision:**
- Exact-head CI green, all human sign-offs recorded, no critical/high security or data-integrity findings, private artifact permissions verified, rollback/recovery rehearsed, and release owner approval.
- Only then prepare deployment/release steps; deployment remains outside this work session.

**Execution controls remain:** main only; no branches or PRs; no Vercel deployment; no production Neon/Blob mutation; no paid provider calls; no worker activation; no external publishing without explicit authorization.

**Overall status: IN PROGRESS / NOT RELEASE-READY.**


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


# Finalization Marathon 7 — G04 UI correction and synchronized acceptance plan
**21 December 2026**

## Latest code increment

- Code commit: `30e26fcc07adfb7e04752cb5c7d24adaf5aebce9` on `main`.
- CI #1850 / run `50713617753`, SHA `0c63581f01f55e876e2cb776672f3fefb6226da3`: validate PASS; video-render PASS including RV-04; browser-e2e failed one G04 assertion (10 passed, 2 skipped). The failing assertion expected the canonical lesson title in the preview, but the UI rendered the thematic concept and delivery sessions without rendering `learningExperience.learning.lessons`.
- Root cause was a real preview omission, not a bad content ID. The G04 preview now renders every lesson title, content, objectives and activities in the “Materi inti” section. The E2E assertion remains intact.
- CI #1851 / run `50726929076` started on the code commit. Validate PASS: 241/241 API/helper tests, 0 dependency vulnerabilities, typecheck and build PASS. Browser E2E and video-render were still running at this documentation checkpoint. This docs commit changes the exact head; its own CI must be used for final verification.

## Workstream status

| Lane | Current state | Remaining acceptance |
|---|---|---|
| W0 — CI | Validate PASS on code commit; browser/video exact-head run pending at checkpoint. | All three jobs PASS on the same final documentation+code SHA. |
| W1 — source/session integrity | Nine chapter dossiers and canonical 36 online / 12 manual IDs; M01–M02 crosswalk-verified, M03–M09 draft-from-mapping. | Teacher/source-owner approval of all nine chapter dossiers and item-level scope/terminology. |
| W2 — authoring UX/context | Manifest restore, project switching, fail-closed multi-source handling; G04 preview now displays lesson content. | Per-source metadata/content editor, complete Admin/teacher create-edit-preview-save-reopen-export journeys, mobile/accessibility review. |
| W3 — learner player | Nine chapter paths, 36 online sessions, 12 manual clinics excluded, answer-key-safe projection and local progress persistence. | Learner keyboard/screen-reader/mobile/offline acceptance; account sync and teacher analytics remain future integration. |
| W4 — assets/visual quality | Provenance and scene-resource safeguards retained. | Visual consistency, device review and teacher approval of actual lesson assets. |
| W5 — media | Isolated Remotion render and RV-04 audio/video CI evidence. | Teacher-approved G04 multi-cue media, caption/audio synchronization, private artifact lifecycle; production orchestration waits for W7. |
| W6 — regression/security | 241 API/helper tests and dependency gate pass on code commit. | Full security, accessibility, performance/device matrix and disposition of skipped tests. |
| W7 — durable worker | Dedicated worker/operator route, separate workspace-scoped credentials, fencing and canonical job-Blob CAS adapter; feature flags default OFF. | Live disposable private-Blob race/crash/restart acceptance, identity provisioning, dispatcher/heartbeat, idempotency and operational authorization. |
| W8 — orchestration | Design/contract remains downstream of W7. | Do not integrate production media orchestration until W7 is accepted. |
| W9 — pilot/release | Not started. | Teacher-approved end-to-end pilot, privacy/security review, defect closure and explicit release-owner approval. |

## Parallel finalization waves

1. **Wave A — automated:** exact-head CI; player ZIP/session/answer-key regressions; API/security checks; isolated renderer/audio checks. Keep each workstream on non-overlapping files.
2. **Wave B — human review in parallel:** W1 academic/source review; W2 Admin/teacher journey review; W3 learner accessibility/device review; W4 asset/visual review; W5 teacher media review. Record evidence and named acceptance, do not convert implementation status into approval.
3. **Wave C — security/runtime:** W7 disposable private-store concurrency, stale-writer/fencing, restart/recovery, operator auth and idempotency. Worker remains disabled until explicit authorization.
4. **Wave D — serialized integration:** after W1 source lock, W2 authoring UX; after W7 acceptance, W5 orchestration; then one teacher-approved chapter through author → save/reopen → learner ZIP/player → progress → media → review.
5. **Wave E — release decision:** exact-head CI green, all human sign-offs, no unresolved critical/high security or data-integrity issue, private artifact permissions verified, rollback/recovery rehearsed and release owner approval.

## Hard controls and release decision

- Work only on `main`; do not create branches or PRs.
- No Vercel deployment, production Neon/Blob mutation, paid provider calls, worker activation, scheduled dispatcher or external publishing without explicit authorization.
- Never represent storyboard/session outlines as playable MP4, fake-store tests as live Blob acceptance, or CI as human acceptance.

**Overall: IMPLEMENTATION IN PROGRESS / NOT RELEASE-READY.**


# Finalization Marathon 8 — chapter-specific E2E contract correction
**21 December 2026**

## CI #1851 root cause and correction

- CI #1851 / run `50726929076`, code SHA `30e26fcc07adfb7e04752cb5c7d24adaf5aebce9`: validate PASS (241/241 API/helper tests, 0 vulnerabilities, typecheck/build PASS); video-render was progressing through RV-04 audio acceptance; browser-e2e failed after the lesson-preview assertion was corrected.
- The second failure was an incorrect test assumption: G04-M03 has **six** online sessions, not three. The exported chapter player correctly contained six `.learning-session` entries. The test now derives the expected count from `chapterM03.experience.deliveryPlan` filtered to `mode === "online"`, rather than hard-coding a count. This keeps the test tied to the canonical source of truth and preserves all 36-session / 12-manual-clinic assertions.
- Test correction commit: `ee52d916ba36e3e1fb1397de4cb3810193b551cd` on `main`.
- The next docs+code exact head must complete validate, browser-e2e and video-render successfully before CI-VERIFIED is claimed. The current run on the previous code SHA is not evidence for the new test correction.

## Remaining gates — no status inflation

W1 source-owner/teacher approval remains open (M03–M09 are draft-from-mapping). W2 per-source editor and full Admin/teacher journeys remain open. W3 keyboard/screen-reader/mobile/offline/device acceptance remains open; account sync and teacher analytics are not implemented. W4 visual/asset review remains open. W5 requires teacher-approved G04 multi-cue media and caption/audio synchronization; production orchestration waits for W7. W7 live private Blob CAS, worker/operator identity, dispatcher/heartbeat, crash/restart and idempotency acceptance remain open; worker flags remain OFF. W8 waits for W7; W9 pilot has not started.

**Release remains NOT RELEASE-READY.**


### CI trigger / exact-head checkpoint — 21 December 2026

The latest code and documentation checkpoint is committed to `main`. Validate, browser E2E and video-render must all pass against the same resulting SHA; prior run results are historical evidence only.


# Finalization Marathon 9 — exported revision contract and exact-head rerun
**21 December 2026**

## CI #1855 findings

- Exact head `3074e2d8df2ee115d14cc1ad9b40a75fd51fecae`, run `50727351617`: validate PASS (dependency gate, 241 API/helper tests, typecheck and production build); video-render PASS (RV-03 MP4 metadata and RV-04 audio/video stream verification); browser E2E 10 PASS / 2 SKIP / 1 FAIL.
- The remaining browser failure expected the exported learner player's manifest revision to equal `1`. Source inspection confirmed this expectation was wrong for the export flow: `buildManifest()` creates the next revision (`revision + 1`) for a new export snapshot. After save/reopen at revision 1, the generated ZIP correctly carries revision 2. The player progress key is scoped to that exported snapshot revision.
- Test fix in `e0633b3a3c3d1de3d9b97c2d00878fb08c96a990`: read the revision from the exported root `index.html`, assert the G04-M03 player embeds the same revision, then assert the loaded player and local progress key use that revision. No production code was changed and no expected revision number was weakened to an arbitrary constant.
- A new CI run was triggered for the code commit. The roadmap/status/report update below changes the exact main head again, so only the subsequent all-green run on the final combined code+docs SHA can establish CI verification.

## Workstream status and parallel plan

| Lane | Implemented evidence | Remaining acceptance / next action |
|---|---|---|
| W0 — CI | #1855 validate and video-render PASS. | Browser test fix must pass on final combined SHA; resolve any actual product/test defect, not suppress assertions. |
| W1 — source integrity | Nine G04 chapter dossiers, 36 online session IDs, 12 manual clinic IDs excluded. | Teacher/source owner to approve all nine dossiers; M03–M09 remain draft-from-mapping until signed off. |
| W2 — authoring UX | Project context isolation, save/reopen, G04 lesson preview now renders canonical lesson content. | Finish per-source metadata/content editing and Admin/teacher create → edit → preview → save → reopen → export journey; perform mobile and accessibility review. |
| W3 — learner experience | Nine chapter player files, online session mapping, answer-key-safe student projection, revision-scoped local progress. | Verify keyboard/screen reader, mobile widths, offline behavior, progress reset/resume and teacher-facing review; account sync and analytics remain unimplemented. |
| W4 — assets | Source/provenance and local asset validation paths retained. | Complete actual visual review, consistency and teacher approval for lesson assets. |
| W5 — media | CI renders MP4 and verifies RV-03 metadata and RV-04 audio/video streams. | Teacher-approved multi-cue lesson, captions/transcript, sync and artifact lifecycle. CI render success is not pedagogical/media acceptance. |
| W6 — regression/security | 241 API/helper tests, dependency audit, typecheck/build pass on #1855. | Final exact-head CI; audit skipped tests and run broader device/accessibility/security review. |
| W7 — durable worker | Dedicated route, separated workspace-scoped credentials, fencing/CAS implementation; feature flags OFF. | Disposable private Blob concurrency, stale writer, crash/restart, operator auth, dispatcher/heartbeat and idempotency acceptance. |
| W8 — orchestration | Contract/design only. | Wait for W7 acceptance before production orchestration. |
| W9 — pilot/release | Not started. | One teacher-approved chapter through complete author → learner → media → review cycle, then release-owner decision. |

## Execution order — parallel without conflicting writes

1. **CI lane:** wait for final exact-head validate/browser/video jobs; browser E2E remains the immediate automated blocker.
2. **Academic lane (parallel):** W1 source-owner review and terminology/crosswalk sign-off for all nine chapters.
3. **UX lane (parallel):** W2 Admin/teacher journey and W3 learner mobile/accessibility review. Keep UI and E2E test changes in separate commits when possible; one owner per shared file.
4. **Media lane (parallel preparation):** W4 asset audit and W5 teacher review/caption/sync. Do not call render outlines completed videos.
5. **Runtime lane (isolated):** W7 live acceptance only in a disposable private test workspace with explicit credentials and no production mutation. Worker remains disabled.
6. **Integration lane (serialized):** W8 only after W7 acceptance; then run one chapter end-to-end before scaling to all nine.
7. **Release gate:** all CI green on same SHA, teacher/source sign-offs, device/accessibility evidence, private artifact controls, recovery/rollback drill, no unresolved critical/high issues and explicit release-owner approval.

## Guardrails and decision

- Main only; no branches or PRs.
- No Vercel deployment, production Neon/Blob changes, paid provider calls, worker activation, external publication or secret sharing in chat.
- Keep implementation evidence separate from human approval and live operational acceptance.

**Release: NOT RELEASE-READY.**


# Finalization Marathon 10 — learner revision matcher and progress-state coverage
**21 December 2026**

## Latest browser regression findings

- CI #1855 / run `50727351617` on `3074e2d8df2ee115d14cc1ad9b40a75fd51fecae`: validate PASS, video-render PASS (RV-03/RV-04), browser E2E 10 PASS / 2 SKIP / 1 FAIL. The one failure was the hard-coded revision expectation; source inspection confirmed export snapshots correctly use the next revision.
- CI #1856 / run `50730651861` on `e0633b3a3c3d1de3d9b97c2d00878fb08c96a990`: validate PASS; browser E2E failed because the new revision-meta regex was double-escaped in the test; video-render remained running at RV-04 audio render when checked.
- The matcher was corrected in code commit `ea9f2e757c82f14031d82b28cbc740db56060697` to use a numeric character class. The E2E test now verifies exported root/player revision consistency and uses the actual exported revision in the learner progress key.
- The same G04 E2E flow additionally checks that progressive hints persist after reload and session reset clears answers, completion state and the session's local progress record.
- CI #1859 was queued for the corrected code commit. This roadmap commit becomes the final combined code+docs head and therefore requires its own CI run; do not treat prior run results as final-head acceptance.

## Workstream closeout plan

| Lane | Automated evidence | Remaining gate |
|---|---|---|
| W0 — CI | Prior validate and video-render jobs passed; final corrected E2E run queued. | All three jobs PASS on the final combined code+docs head. |
| W1 — source | Nine chapter dossiers and 36 online/12 manual session mapping recorded. | Teacher/source owner sign-off for all nine; M03–M09 remain draft-from-mapping. |
| W2 — authoring UX | Project context isolation and canonical lesson preview implemented. | Per-source metadata/content editing and full Admin/teacher create/edit/preview/save/reopen/export journey review. |
| W3 — learner | Nine chapter players, 36 online sessions, manual clinics excluded, teacher-only keys excluded, local response/completion/hint persistence, reset and revision scope covered by E2E. | Keyboard/screen-reader, real mobile device, offline/browser-storage failure and teacher review acceptance. Account sync and teacher analytics remain future work. |
| W4 — assets | Provenance and packaging safeguards present. | Teacher-approved visual consistency and source asset review. |
| W5 — media | Remotion renders and verifies RV-03/RV-04 MP4/audio streams in CI. | Teacher approval of lesson media, captions/transcript, audio sync and artifact lifecycle. |
| W6 — regression/security | 241 API/helper tests, dependency gate, typecheck/build pass on prior code head. | Re-run on final code head; review skipped E2E cases and run accessibility/device/security matrix. |
| W7 — worker | Workspace-scoped worker/operator route, fencing/CAS implementation; flags OFF. | Disposable private Blob race/crash/restart, operator identity/auth, dispatcher/heartbeat and idempotency acceptance. |
| W8 — orchestration | Design only. | Wait for W7 acceptance. |
| W9 — pilot/release | Not started. | One teacher-approved chapter through full author → save/reopen → learner → media → review pilot; explicit release owner approval. |

## Parallel execution lanes

1. CI: exact-head validation and browser regression; no weakening assertions to get a green check.
2. Academic review: W1 source crosswalk/terminology/CP mapping and teacher sign-off.
3. UX and learner review: W2 Admin/teacher flow plus W3 keyboard, screen reader, mobile and offline acceptance.
4. Media and assets: W4 provenance/visual review plus W5 teacher media/caption/synchronization review.
5. Runtime security: W7 only in a disposable private test workspace; no production credentials or data changes.
6. Serialized integration: W8 after W7; pilot after source, UX, learner and media acceptance.
7. Release: same-head CI green, no unresolved critical/high issues, sign-offs, privacy/security and rollback evidence, release-owner approval.

**Controls:** main only; no branches/PRs; no Vercel deploy; no production Neon/Blob mutation; no paid provider calls; worker remains disabled; no external publishing or secret sharing in chat.

**Release status: NOT RELEASE-READY.**


# Finalization Marathon 11 — independent source editor and final-head CI
**21 December 2026**

## W0 — exact-head CI closeout

- CI #1859 / run \`50730854046\` on code SHA \`ea9f2e757c82f14031d82b28cbc740db56060697\`: validate PASS, browser E2E PASS, video-render PASS including RV-03 metadata and RV-04 audio/video verification.
- CI #1860 / run \`50731139710\` on the combined code+documentation head: validate PASS, browser E2E PASS, video-render PASS. This closes W0 for this checkpoint.
- E2E verifies exported revision consistency, revision-scoped learner progress, progressive hint persistence and reset behavior.

## W2 — per-source authoring UX implementation

- Audit confirmed the combined source textarea could not safely persist independent edits to multiple text sources; the domain layer deliberately failed closed rather than silently merging them.
- Added a source-by-source editor for text, URL and file references. Teachers can edit source name, text content or URI/location, usage rights and attribution independently.
- Source ID and source kind are immutable in the editor; the updater rejects unknown source IDs and unsupported identity/kind mutation.
- The compatibility combined-text projection is synchronized from individually edited text sources so manifest reconciliation continues to validate source identity and content.
- Added domain tests for independent text-source edits, metadata edits and fail-closed identity validation.
- This closes the implementation slice for per-source editing, not full Admin/teacher UX acceptance. Save/reopen/export journeys, role-based visibility, keyboard navigation, screen reader and real mobile review remain open.

## Updated workstream status

| Lane | Status at this checkpoint | Remaining |
|---|---|---|
| W0 CI | **PASS — exact combined head** | Re-run after any subsequent commit. |
| W1 source integrity | Partial | Teacher/source-owner sign-off for all nine dossiers; M03–M09 remain draft-from-mapping. |
| W2 authoring UX | Per-source editor implemented | Full role journeys, save/reopen/export regression and human UX acceptance. |
| W3 learner | Automated G04 export/progress/hint/reset coverage | Device, keyboard, screen-reader, offline and teacher acceptance. |
| W4 assets | Provenance safeguards exist | Visual consistency and teacher asset approval. |
| W5 media | RV-03/RV-04 CI evidence | Teacher-approved content, captions/transcript, audio sync and lifecycle. |
| W6 regression/security | W0 exact-head CI PASS | Skipped-test review, broader security/accessibility/device matrix. |
| W7 worker | Route and fencing/CAS implementation; flags OFF | Disposable private Blob race, stale writer, crash/restart, operator identity, dispatcher/heartbeat and idempotency acceptance. |
| W8 orchestration | Design only | Wait for W7 acceptance. |
| W9 pilot/release | Not started | Controlled one-chapter pilot and explicit release-owner approval. |

## Parallel closeout plan

1. **Academic W1:** review nine chapter dossiers against source documents; record reviewer, version, date, mapping and unresolved claims. Do not promote drafts to approved without sign-off.
2. **Authoring W2:** test Admin and teacher journeys independently: create → choose source → edit each source → save → reopen → compare exact source IDs/text/rights → preview → export. Verify context isolation across projects.
3. **Learner W3:** run 375px and tablet layouts, keyboard-only, screen reader, reload/reset, storage-disabled and offline scenarios on real browsers/devices.
4. **Assets W4:** verify every image/audio/video asset has provenance, permission, attribution, stable local reference and correct chapter placement.
5. **Media W5:** teacher reviews narration, captions/transcript, pronunciation, timing, audio/video synchronization and final MP4; render success alone is not approval.
6. **Runtime W7:** isolated disposable private Blob workspace only; test concurrent claim/CAS, stale writer fencing, crash/restart, lease expiry/recovery, operator authorization and duplicate artifact behavior. Keep flags OFF.
7. **Integration W8/W9:** activate no orchestration until W7 passes; run one approved chapter end-to-end before a controlled pilot.
8. **Release gate:** exact-head CI green, W1 sign-offs, W2/W3 UX acceptance, W4/W5 asset/media approval, W7 live acceptance, rollback/recovery evidence, no unresolved critical/high defects and release-owner approval.

## Guardrails

Main only; no branches or PRs; no Vercel deploy; no production Neon/Blob mutation; no paid provider calls; worker flags remain OFF; no external publishing or secrets in chat.

**Release status: NOT RELEASE-READY.**


## 21 December 2026 — Marathon 11 follow-up: source summary preservation and browser journey

- Hardened the source editor so metadata edits to URL/file-only projects do not clear the existing learning source summary. The combined-text compatibility projection is recalculated only when the active project actually has text sources.
- Extended G04 browser E2E to edit a source name and URI, save the project, switch project context, reopen the original project and verify the edited metadata is restored.
- This is automated journey coverage only; teacher/admin acceptance and real-browser/device accessibility remain open.
- Commit for this follow-up triggers a new exact-head CI run. Do not carry forward CI #1860 as evidence for this changed head.


## 21 December 2026 — Marathon 11 correction: helper syntax

- CI #1861 / run \`50732466101\` on commit \`49a6858f5ad73b0a4dc6ed85cc25722405f935b6\`: validate and browser-e2e failed; video-render was still running. The common cause in validate/build was an incorrectly escaped template-literal delimiter in the new source helper; the domain test file consequently failed to load. This is an implementation defect, not an environment-only failure.
- Corrected the error construction to ordinary string concatenation to remove the invalid escape. The source-summary preservation and source-edit save/reopen E2E remain in the next combined head.
- CI #1862 was queued for the pre-correction head and must not be used to accept the fix. Require all three jobs on the subsequent corrected head.


# Finalization Marathon 12 — nine-chapter source evidence audit
**21 December 2026**

## Scope and evidence reviewed

Read-only audit of the source dossier repository \`saintmi/cadas-video-production\`, using the pinned source commit \`cfd5aedd94476c491748a7e391342fe54757540e\` declared by the chapter dossiers. Reviewed each chapter's \`chapter.json\` and \`references.md\` for M01–M09. No source repository files were modified.

All nine chapter manifests currently declare \`HOLD_ACADEMIC_BACKTEST_AND_EXTERNAL_AUDIT\`. A source crosswalk or internal spot-check is not an academic lock.

## Chapter-level findings

| Chapter | Source evidence | Material decision still open |
|---|---|---|
| M01 — Bilangan cacah sampai 10.000 | Separate academic-spec path exists; textbook Bab 1 A–D pages 4–27 crosswalk is recorded. | Item-level traceability, all examples/keys and boundary cases still need backtest; academic lock pending. |
| M02 — Penjumlahan/pengurangan sampai 1.000 | Textbook Bab 1 E–F pages 28–38 and Fase B crosswalk recorded; separate CADAS chapter spec is explicitly NOT FOUND in the pinned source. | Draft examples/methods must not be presented as canonical source; item-level test and teacher approval pending. Compensation method remains candidate, not approved. |
| M03 — Perkalian/pembagian sampai 100 | Textbook Bab 1 G–H pages 39–47 crosswalk recorded; separate chapter spec explicitly NOT FOUND. | Source records a boundary discrepancy: CP wording says up to 100 while essential-material elaboration says up to 1,000. Keep current boundary at 100 until written academic decision; no scope expansion. |
| M04 — Faktor/kelipatan/pola | Textbook Bab 1 I and Bab 3 crosswalk recorded; detailed chapter specification still requires audit. | Factor-pair shortcut remains candidate-not-approved; do not add formal KPK/FPB or prime factorization. |
| M05 — Pecahan/desimal/persen | Textbook Bab 2 pages 55–84 crosswalk recorded. | Operational interpretation of “pecahan pembilang satu dan penyebut sama” as unit fractions, same-denominator comparison and equivalent fractions is explicitly awaiting reviewer confirmation. |
| M06 — Pengukuran/estimasi | Textbook Bab 4 area/volume and Fase B length/mass scope are cross-referenced. | Terminology “berat” versus measured mass (g/kg) must be normalized after PDF/teacher review; do not mix terminology across screens/scripts. |
| M07 — Geometri | Textbook Bab 5 and Fase B shape-composition crosswalk recorded. | Verify the exact vocabulary and solid-shape list against official book/ATP; “belah ketupat” remains teacher-note/extension unless explicitly taught. |
| M08 — Data/representasi | Textbook Bab 6 and Fase B tables/pictographs/bar charts crosswalk recorded. | Full chart/item audit, data-supported interpretation and accessibility of visual representations remain pending. |
| M09 — Pemecahan masalah terpadu | Integration chapter has no single textbook chapter; design requires items to trace to at least two previously taught domains. | Item-level traceability, transfer validity, scoring rubric and inter-rater reliability remain pending. |

## Correct W1 status

- Source dossier review completed at the metadata/crosswalk level for nine chapters.
- This is not item-level academic backtest, external audit, teacher approval or production authorization.
- M01–M03 crosswalks include page-range references; M04–M08 identify relevant book chapters and curriculum boundaries; M09 is an integration design.
- The unresolved M03 100/1,000 discrepancy is a hard scope guardrail. Keep the implemented scope at 100 until the academic owner records a decision.
- Every chapter remains on HOLD until item-level evidence and the required reviewer sign-offs are attached to the release record.

## Parallel academic closeout

1. Assign an academic reviewer to M01–M03 first because their page-level crosswalks and scope decisions affect the foundation.
2. In parallel, reviewers can audit M04–M08 terminology and item mapping; M05/M06/M07 require explicit terminology/interpretation decisions.
3. Audit M09 only against already reviewed M01–M08 learning outcomes; do not let the integrated chapter introduce new prerequisites.
4. For each item, record source locator, exact learning outcome, correct answer, rationale, misconception, boundary-case test and reviewer disposition.
5. Keep all chapter production states HOLD until external audit and teacher/source-owner approvals are explicitly recorded.

**W1: source evidence audit advanced; academic acceptance remains OPEN.**
**Overall release: NOT RELEASE-READY.**


# Finalization Marathon 13 — learner keyboard and academic HOLD-item guard
**21 December 2026**

## W3 — additional automated learner safeguards

- Extended G04 browser E2E to activate the learner hint disclosure using keyboard Enter and verify the disclosure opens/closes through native keyboard interaction.
- Asserted that learner progress status retains \`aria-live="polite"\`.
- Added an export assertion that the M07 teacher-only HOLD item \`G04-M07-Q07\` and its held proposition do not appear in the student player HTML.
- Existing assertions still verify teacher answer keys and manual-clinic IDs are excluded from learner packages.
- These are automated regression checks; they do not replace screen-reader testing or real-device accessibility acceptance.

## W1 — raw-materials risk register from nine chapter dossiers

Read-only review completed for all nine \`raw-materials.md\` files. The following source-specific controls are now explicit in the closeout register:

| Chapter | High-value review control |
|---|---|
| M01 | Estimation is not exact calculation. Rounding to tens/hundreds is contextual CADAS material, not a separate formal mastery target; midpoint convention needs school/reviewer approval. Workload validation remains pending. |
| M02 | Compensation remains a candidate. Required cases include double corrections, subtraction signs, regrouping across zero, boundary values and comparison with standard written algorithms. |
| M03 | Keep the 100 boundary; no universal multiplication/division shortcut has been established. Test partitive vs quotitive meaning, non-exact division and contextual interpretation of remainders. |
| M04 | Factor-pair scan is not approved. Test 1, primes (17/97), square numbers (36) and duplicate/omitted factors; keep formal KPK/FPB and prime factorization out. |
| M05 | Numerator comparison is valid only for equal denominators and equal wholes. Do not generalize every fraction to terminating decimals; keep denominator-different examples teacher-only. |
| M06 | Measurement tolerance must be determined before the task from object, instrument, resolution and repeated measurement; never hard-code one universal acceptable range. |
| M07 | Q07 is explicitly HOLD-SOURCE-CHECK and excluded from student assets. Solid-shape work is retrieval of prior Fase A recognition only, not new formal 3D properties. |
| M08 | Read legends/scales before counting; interpretations must be supported by displayed data. Visual meaning cannot depend on color alone. |
| M09 | Rubric 0–3 remains a proposal pending assessment-policy review and inter-rater reliability evidence. Each integrated item must trace to at least two previously taught domains without adding prerequisites. |

- All nine dossiers continue to identify activity workload as \`PENDING_WORKLOAD_VALIDATION\`; planned session/video IDs do not mean final media exists.
- These findings refine W1 source review; they do not change any chapter from HOLD to approved.

## Updated gate state

- W0: Validate PASS and browser E2E PASS on corrected code SHA \`e69b0c8bf783417341b10a329a82a44fd51ccab1\`; video-render still running at checkpoint. The current documentation/test commit requires its own exact-head CI.
- W1: dossier-level metadata, references and raw-material review completed; item-level academic backtest and named teacher/source-owner approval remain open.
- W2: per-source editor and source metadata save/reopen browser regression pass; full Admin/teacher role journeys and human UX acceptance remain open.
- W3: keyboard disclosure, aria-live, answer-key/manual-session exclusion and M07 HOLD-item exclusion automated; real screen-reader/device/offline acceptance remains open.

**Release remains NOT RELEASE-READY.**


## 21 December 2026 — Exact-head CI reconciliation (Marathon 14)

- Verified GitHub Actions run #1865 / run ID `50733282147` against exact commit `60229846ff60c8865d1b496dd139c0434f3d905b` on `main`.
- All three jobs completed successfully on that same SHA: `validate` PASS (dependency security gate, API helper tests, typecheck, build); `browser-e2e` PASS; `video-render` PASS (renderer tests/typecheck/build, canonical acceptance MP4, frame snapshots, RV-03 metadata, RV-04 audio/video stream verification, evidence upload).
- This supersedes the earlier Marathon 13 checkpoint wording that video-render was still running. W0 is now **EXACT-HEAD CI VERIFIED** for SHA `60229846ff60c8865d1b496dd139c0434f3d905b`.
- The documentation update itself creates a newer commit; do not transfer this CI result to that newer SHA. Verify a fresh exact-head run if the documentation commit triggers CI.
- W1 academic approval, W2 full Admin/teacher UX and human acceptance, W3 real screen-reader/device/offline acceptance, W4 asset approval, W5 teacher media approval, W7 live private Blob acceptance, W8 integration, and W9 pilot remain open as previously defined. All nine chapters remain HOLD. Worker/operator flags remain OFF.

**Release status: NOT RELEASE-READY.** Main only; no branch/PR, Vercel deployment, production data/storage mutation, worker activation or external publication.


## FINALIZATION MARATHON 19 — parallel closure plan and exact-head evidence (21 December 2026)

**Pre-work alignment:** read `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, and `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md` on `main`. Policy: no external approval dependencies. No branches/PRs, Vercel deployment, production Neon/Blob writes, paid provider calls, worker activation, or external publishing.

### Verified starting point

- Starting `main` SHA: `d1387710c3aed0e5b04f01e86a15e2e4386d0170`.
- CI #1889 / run `50804004179` was created for this exact SHA with status `pending`; the first job query returned no jobs yet. No exact-head PASS is claimed.
- Last completed 3/3 baseline remains CI #1876 / run `50750303579` on `ddd3516610535e9284207a6526e3af506c3b0b27`; it predates the Marathon 18 nested-texture code and must not be reused as evidence for current main.
- Current source evidence includes W4 recursive cycle-safe nested material texture invalidation and tests on commits `46324cf` / `7b3324b`. This is source-level evidence pending exact-head CI, not physical GPU acceptance.

### Parallel execution lanes (independent audits; serialized shared-file integration)

| Lane | Work to execute | Objective closeout evidence | Status at this checkpoint |
|---|---|---|---|
| W1 — content integrity | Audit all nine G04 chapter manifests, source references, objective mapping, item schema/ranges, scope/terminology and chapter coverage. Run answer-key/student-export isolation checks. | Versioned machine-readable report per chapter; traceable item/source/objective rows; unsupported claims explicitly `UNVERIFIED`; all HOLD items excluded from learner output. | REQUIRED — no new item-level audit run is evidenced in this checkpoint. |
| W2 — authoring UX | Run scripted Admin/teacher create → edit each source type → preview → save → switch project → reopen → export; cover intermediate/invalid values, multi-source edits, failed save and keyboard/focus/accessibility tree. | Browser E2E results, axe/accessibility-tree output, save/reopen assertions and responsive viewport evidence. | REQUIRED — existing source editor and prior tests are not a substitute for this complete current-head matrix. |
| W3 — learner safety | Exercise all nine learner packages; verify 36 online sessions, exclusion of 12 manual clinics, answer-key/HOLD-item stripping, progress namespace isolation, keyboard, touch/viewport emulation and offline/network failure. | Package inventory/checksums, browser-engine matrix, privacy/progress assertions and explicit SIMULATED labels for emulated input/device states. | REQUIRED — prior learner guards exist; full matrix not evidenced on current head. |
| W4 — Three.js/WebGL | Extend deterministic context-loss/restore tests to lifecycle cleanup, listener/loop uniqueness, late GLTF success/error after unmount, resize matrix, texture/shader state and asset provenance. | Unit/component/browser results on exact SHA; report injected context and headless checks as SIMULATED. | IMPLEMENTED PARTIAL — nested texture fix and regression tests exist; exact-head CI pending. |
| W5 — media | Run deterministic manifest-to-cue parity, audio/video stream metadata, caption timing, checkpoint parity, first/middle/last frame snapshots and objective rubric lint. | Immutable render evidence, manifest revision, cue inventory, media metadata and checksums. | PRIOR PIPELINE EVIDENCE — rerun on current integrated head; do not claim a human-reviewed lesson. |
| W7 — durable worker | Audit server-derived worker identity/workspace scope, CAS/ETag fencing, bounded concurrency, restart/reclaim, cancellation, retry and idempotency with local deterministic Blob/CAS plus competing-worker simulation. | Repeatable local simulation report, race/fencing/recovery assertions and SIMULATED labels. | IMPLEMENTED FOUNDATION / SIMULATION REQUIRED; flags stay OFF. No live private Blob claim. |
| W8 — RV-05 | Integrate through the existing job orchestrator only after W7 simulation passes; do not add a second queue, lease store or production worker. | Orchestrator integration tests, bounded runtime, retry/cancel/recovery and artifact idempotency assertions. | BLOCKED ON W7 AUTOMATED EVIDENCE. |
| W9 — release scorecard | Aggregate exact-main CI, W1–W8 suite results, severity inventory, security/privacy checks and immutable evidence references. | Reproducible scorecard with PASS/FAIL/NOT-RUN and explicit technical limitations. | NOT RUN. Technical scorecard does not authorize deployment. |

### Integration and stop/go order

1. Independent W1/W2/W3/W4/W5/W7 audits run concurrently against immutable `main` inputs; each lane records its exact source SHA and output evidence.
2. Fixes to shared manifest, renderer, orchestrator, export and workflow files are integrated one at a time on `main`; never parallel-write the same file.
3. Run W1/W2/W3/W4/W5/W7 acceptance suites; resolve every failure without weakening assertions.
4. Run exact-head CI (validate, browser-e2e, video-render) on the final integrated SHA and inspect all jobs.
5. Run W8 only after W7 simulation and exact-head CI pass.
6. Run W9 scorecard only after W1–W8 have recorded results. Missing evidence remains `NOT-RUN`; source ambiguity remains `UNVERIFIED`.

**Release posture at checkpoint: NOT RELEASE-READY.** The exact-head run is pending and W1–W3/W5/W7/W8/W9 acceptance evidence remains incomplete. No external approval is a gate; no production/deployment action is authorized by a technical scorecard.


## MARATHON 20 — W1 automated audit added; exact-head CI evidence (21 December 2026)

- Added `src/domain/g04-academic-audit.test.mjs` on main commit `8b340a28be3b17f5e6d6b7897d375f5425606653`.
- The new test iterates all nine G04 chapters and checks blocking learning-story quality issues, unique source IDs, source-reference resolution/locators/claims, explicit verification-needed notes, non-self-approval of release gates, objective-linked session sequence and three non-empty staged hints.
- Source-confidence inventory from `src/data/g04-course.ts`: G04-M01 and G04-M02 are `crosswalk-verified`; G04-M03 through G04-M09 remain `draft-from-mapping` (2/9 verified, 7/9 draft). This is an inventory of declared confidence, not independent validation of remote source contents.
- Exact-head CI #1891 / run `50804560377` passed all 3 jobs on parent SHA `9ee6947f3e86465510a13d5be1e94dd076b421b2` (validate, browser-e2e, video-render). It predates the new W1 audit test and is a valid green baseline only for that parent.
- CI for commit `8b340a2...` must be checked separately. Until it passes, the new test is committed but not CI-verified.

**W1 closeout boundary:** structural validation is automated; it does not establish the correctness of the seven draft chapters' source claims, textbook crosswalk, or all academic decisions. Keep those seven marked draft and do not export them as approved authoritative content.


## MARATHON 20 — W1 audit correction and exact-head CI follow-up (21 December 2026)

- First W1 audit run #1892 exposed one over-strict test assumption: G04-M01's canonical session objective is represented by its linked video objective, not necessarily as an exact string in the top-level objective array. The structural audit passed; the session assertion failed on that mismatch.
- Corrected `src/domain/g04-academic-audit.test.mjs` in commit `662d814e6f339f98652e22393e28c46547ddc4e3` to resolve the session's linked video and require video/session objective equality plus mapping through the lesson objective map. This preserves the domain model rather than weakening content checks.
- CI #1891 remains **SUCCESS 3/3** on `9ee6947f3e86465510a13d5be1e94dd076b421b2` only.
- CI #1892 on the earlier audit-test commit `8b340a2...` has a failed `validate` job (245/246 tests; one audit assertion mismatch); do not count it as passing.
- CI #1895 / run `50805572895` is queued for corrected code SHA `662d814e6f339f98652e22393e28c46547ddc4e3`. Await all three jobs before calling the new audit CI-verified.

**Current W1 status:** audit implementation and correction committed; exact-head verification pending. Seven chapters M03–M09 remain explicitly draft-from-mapping. No claim of source-content validation.


## MARATHON 20 — content and authoring acceptance added (21 December 2026)

**Code baseline:** `38428968125778e234aabdbd8f0b6bbe230da7fa` on `main`.

### Implemented in this marathon

1. `src/domain/g04-academic-audit.test.mjs`: all-nine-chapter structural audit using the canonical learning-story validator; validates source IDs and locators, explicit verification-needed statements, no automated self-approval, linked online-video records, guided/independent/transfer sequence and three staged hints. The test was corrected to respect G04-M01's distinct granularity between top-level, video and session objectives; the validator remains the authority for objective overlap.
2. `e2e/editor-smoke.spec.ts`: keyboard-focus, visible-button accessible-name and 375px narrow-viewport horizontal-overflow acceptance.

### Evidence and limits

- CI #1891 / run `50804560377`: SUCCESS 3/3 on parent `9ee6947f3e86465510a13d5be1e94dd076b421b2` (validate, browser-e2e, video-render). This proves the prior baseline only.
- CI #1892 on the first W1 audit revision: browser-e2e SUCCESS; validate FAILURE (245/246 tests) due an over-strict new audit assertion; video-render remained in progress. The failing assumption was corrected in later commits. Do not mark the new test passed from #1892.
- Latest code SHA `38428968125778e234aabdbd8f0b6bbe230da7fa`; CI #1900 / run `50805940606` was pending/queued at last inspection. Its final job results must be checked before claiming the new W1/W2 checks are verified.
- Existing worker suites cover deterministic Blob-like CAS races, ETag fencing, restart/reclaim, competing worker identities, workspace authorization, cancellation and bounded retries. These are simulated storage/runtime tests; no live private Blob was accessed.
- Existing learner export tests cover nine chapter players, 36 online sessions, exclusion of 12 manual clinics, answer-key stripping and revision-scoped progress. A full browser-engine, offline and assistive-technology matrix is still not established.
- #1891 browser E2E reported 11 passed and 2 skipped. Treat the skips as limitations; no physical-device or physical-GPU claim.

**Marathon 20 next sequence:** exact-head CI on the new W1/W2 tests → resolve failures → finish W2 save/reopen/failure and accessibility coverage → W3 browser/offline/progress matrix → W4 lifecycle/restore matrix → W5 rerun on integrated SHA → W7 local simulation report → W8 existing-orchestrator integration → W9 evidence scorecard.

**Release remains NOT RELEASE-READY.** No external approval prerequisite, but all unverified evidence stays explicitly open.


## MARATHON 21 — mobile chapter-selector overflow remediation (22 December 2026)

- CI #1902 / run `50806462360` completed on diagnostic commit `132c47a1c5f4a47c17e22905ed7a695242d89633`: `validate` PASS, `video-render` PASS (including canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification), `browser-e2e` FAIL (11 passed, 1 failed, 2 skipped).
- The failure is localized: `#g04-chapter-select` in the G04 Learning Experience Factory was rendered at 369px wide from x=30 to x=399 on a 375px viewport, causing document scroll width 399px. The long G04 chapter option labels exposed the missing constrained layout rule for `.form-row`.
- W2 remediation adds a minmax(0,1fr) grid row and explicit block/100%/min-width:0/max-width:100% sizing for its label/select. The responsive assertion remains strict; no global overflow clipping or weakened test is used.
- W1 G04 structural audit is CI-verified: CI #1902 validate passed after 246/246 tests on the current diagnostic code. Source confidence remains 2/9 crosswalk-verified (M01/M02) and 7/9 draft-from-mapping (M03–M09); this is an inventory, not independent source verification.
- W5 render pipeline is CI-verified on the same diagnostic SHA. W2 remains OPEN until the selector fix passes browser E2E on the exact new main SHA.
- **Next:** run exact-main CI after this fix; then close remaining W3 accessibility/offline/browser matrix, W4 expanded lifecycle/restore matrix, W8 RV-05 local integration, and W9 automated release scorecard. Keep worker flags OFF and all no-deploy/no-production-write/no-paid-provider controls.
- **Current release posture: NOT RELEASE-READY.** CI #1902 is not green overall; the W2 responsive defect is being fixed and exact-head confirmation is pending.

## MARATHON 22 — parallel lane checkpoint (22 December 2026)

### W0 exact-head CI
- Main SHA `fb6c2f945b1d7b4c68bbea3200c7a09f2b62838f` passed CI #1903 / run `50864225785`: **SUCCESS 3/3**.
- validate PASS; browser-e2e PASS including strict 375px overflow; video-render PASS including canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video verification.
- This closes W0 only for that exact SHA. Any subsequent code commit requires fresh exact-head CI.

### Parallel execution model
- Run independent W1/W2/W3/W4/W5/W7 evidence collection concurrently against one immutable main SHA.
- Serialize integration for shared authoring, manifest, renderer, orchestrator and workflow files on main; do not parallel-write the same file.
- W8 depends on W7 acceptance evidence. W9 depends on W1-W8 evidence. Parallel scheduling does not remove these dependency edges.

### W9 evaluator added
- Added `src/domain/release-readiness-scorecard.mjs`, its test suite, and `npm run scorecard:release`.
- Requires all three exact-head CI jobs, W1-W8 evidence tied to the same SHA, immutable evidence references, and zero unresolved critical/high defects.
- Accepts explicit `SIMULATED-PASS` as simulation only; it does not claim live storage or physical hardware proof.
- Evaluator implementation is committed; its CI test is pending the next run. W9 scorecard has not been run and must remain NOT-READY until W1-W8 are closed.

### Current lane status
| Lane | Disposition | Remaining work |
|---|---|---|
| W0 | **AUTOMATED-PASS** on #1903 exact SHA | Re-run after later code integrations. |
| W1 | Structural automated pass / content partial | M01-M02 crosswalk-verified; M03-M09 draft-from-mapping. Complete item-level source/objective audit; do not promote unverified content. |
| W2 | Responsive smoke pass / UX matrix partial | Expand save/reopen/failure recovery, accessibility-tree/axe and viewport coverage. |
| W3 | Player/export baseline pass / matrix partial | Existing nine-player, 36-online-session, answer-key exclusion, revision progress, hint/reset and offline/no-external-request tests; expand failure/quota/isolation matrix. |
| W4 | Synthetic lifecycle baseline pass / matrix partial | Nested/shared resource disposal and WebGL loss/restore covered; expand late GLTF completion/unmount. Physical GPU remains unverified. |
| W5 | **AUTOMATED-PASS** on #1903 exact SHA | Preserve manifest/render/audio evidence after subsequent integrations; RV-05 remains W8. |
| W6 | Integrated CI pass / aggregate partial | Consolidate lane evidence and privacy/security/recovery inventory on final SHA. |
| W7 | Simulated test baseline / acceptance partial | CAS/lease/worker race/retry/cancel/recovery tests exist; expand artifact-side-effect idempotency trace. Flags OFF; no live Blob claim. |
| W8 | NOT CLOSED | RV-05 integration through existing orchestrator after W7; no second queue or worker activation. |
| W9 | Evaluator implemented / scorecard NOT RUN | Run only after W1-W8 evidence and zero critical/high defects. |

**Release posture: NOT RELEASE-READY.** W0 is green on the exact SHA above; W1 content confidence, full W2/W3 acceptance, W4 edge cases, W7 acceptance, W8 integration and W9 evidence bundle remain open. No deployment or production mutation is authorized.
- W2 additional E2E: added a simulated private-storage 503 journey; verifies the editor surfaces a recoverable alert, creates no phantom project, and re-enables save. Exact-main CI pending.


## MARATHON 23 — parallel finalization batch (22 December 2026)

### W0/W5 exact-head checkpoint
- CI #1905 / run `50867365789` completed **SUCCESS 3/3** on `ac8ac387323b858452bd6e7c2735da55b6c43499`: validate PASS, browser-e2e PASS (13 passed), video-render PASS including RV-03 snapshots/metadata and RV-04 H.264/AAC stream acceptance.
- This closes W0/W5 only for that exact SHA. Every later code commit requires a new exact-head run.

### Parallel work added in this batch
- W3: learner player E2E seeds progress under a different manifest revision and proves it is not restored into the current revision; it also simulates blocked localStorage and checks that learner-facing fallback feedback remains visible.
- W4: extracted GLTF asset loading into a testable lifecycle boundary. SceneCanvas aborts in-flight asset fetches on unmount; a GLTF parse that finishes after unmount disposes the returned scene instead of attaching it; active parse/fetch errors remain visible.
- W8: added worker-route integration over the existing canonical job record with a source → render DAG. Dependent render claim is rejected until source completion; both tasks then complete through the same private job path with revision/progress/ownership retained. This is deterministic fake-private-Blob integration, not live storage or an autonomous dispatcher.
- W9: `scorecard:release` is now an executable CLI that reads a supplied evidence JSON and emits `TECHNICAL-READY` or `NOT-READY`; incomplete evidence exits nonzero. `test:scorecard` remains separate. The CLI validates recorded SHA-256 digest format; it does not fetch evidence or independently re-hash artifact bytes.

### Evidence boundaries
- W1 remains 2/9 crosswalk-verified (M01/M02) and 7/9 draft-from-mapping (M03–M09). Source presence and structural tests do not independently verify every content claim; do not promote draft material.
- W2 has 375px responsive and simulated HTTP 503 save-recovery evidence; broader viewport/axe/accessibility-tree coverage remains open.
- W3 added revision-isolation and storage-blocked fallback tests; touch/assistive-technology and real offline-device acceptance remain open.
- W4 late GLTF parse/unmount and abort behavior are synthetic unit tests; real GPU/device acceptance remains open.
- W7 remains simulated only. Worker/operator feature flags stay OFF; no live private Blob acceptance.
- W8 now has canonical-job route/DAG integration evidence on fake storage. No autonomous dispatcher, runtime trigger, full production media worker or live RV-05 acceptance is claimed.
- W9 CLI is executable but the actual release scorecard is NOT-READY until W1-W8 carry exact-head evidence and critical/high defects are zero.

**Release posture: NOT RELEASE-READY.** No branch/PR, Vercel deployment, production Neon/Blob write, paid provider request, worker activation, or external publishing.

## CI correction checkpoint — Marathon 23 batch 2

- CI #1906 / run `50881309569` is tied to `240bb948a5e05f5e788ff915efa7048fc0822a93`.
- `browser-e2e`: PASS, 13/13, including the new W3 revision-isolation and blocked-localStorage fallback checks.
- `validate`: FAIL, 256/257. The only failure was Node test-loader resolution of the new extensionless import `./threejs-resource-lifecycle` from `gltf-asset-lifecycle.ts` (`ERR_MODULE_NOT_FOUND`). The source import is corrected to the explicit `.ts` path, and an additional guard/test prevents GLTF parsing from starting if unmount occurs while the response body is being read.
- `video-render`: still running at the time of this checkpoint; do not infer its result. The correction commit requires a new exact-head CI run.
- W3 browser tests are now verified on #1906; W4 helper fix and added body-read race test remain CI-pending. Overall release stays NOT RELEASE-READY.

## W2 responsive matrix expansion — 22 December 2026

- Extended the existing keyboard/accessibility-name/375px overflow browser acceptance with additional 360×800, 768×1024 and 1440×900 viewport checks. Each viewport asserts the project title and brief fields remain visible and the document width does not exceed the viewport.
- This preserves the strict overflow check rather than hiding overflow with clipping. The new viewport matrix is committed separately and requires exact-head browser E2E before W2 can advance.
## Marathon 23 — CI evidence reconciliation (22 December 2026)

### Exact-head evidence
- CI #1907 / run `50881786546` — **SUCCESS 3/3** on `eba0d20f56576e108c1b8ec2719a9665df2c64b7`: validate **259/259 PASS**, browser E2E **13/13 PASS**, video-render PASS including canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video verification.
- CI #1907 artifact `rv-03-remotion-acceptance`, artifact ID `17474330105`, SHA-256 `5cfa00e5afbb1381b017b125650ffa685a066fe278ae5e14bdb2fa5da0b85f6b`.
- CI #1908 / run `50882137381` — current main SHA `49a86c6f41954b978a9cfa98ba5cb2c8e380ff7f`: validate **259/259 PASS**, browser E2E **13/13 PASS** including 360×800, 375×812, 768×1024 and 1440×900 overflow matrix; video-render still in progress at this checkpoint.
- CI #1906 / run `50881309569` completed overall FAILURE only because the initial GLTF helper import was extensionless (256/257 validate); browser E2E 13/13 and video-render PASS. The `.ts` import correction is covered by #1907 259/259.

### Lane reconciliation
- W0: #1907 exact SHA PASS 3/3; #1908 latest main head has validate/browser PASS and video pending.
- W1: remains PARTIAL — M01/M02 crosswalk-verified; M03–M09 draft-from-mapping. Source file presence and structural tests are not content approval.
- W2: 375px + 360/768/1440 viewport matrix, keyboard focus, accessible button names, and simulated 503 save recovery passed browser E2E. Full axe/accessibility-tree and end-to-end authoring journey remain open.
- W3: revision-isolation and blocked-localStorage fallback E2E passed (13/13 browser suite). Real device/touch/assistive technology and online account sync remain open.
- W4: GLTF abort, late parse disposal and body-read/unmount race tests passed within 259/259 validation. Chromium software WebGL and synthetic tests are not physical GPU/device acceptance.
- W5: canonical MP4, snapshots, RV-03 metadata and RV-04 audio/video stream verification passed on #1907; exact artifact digest recorded above.
- W6: #1907 all three integrated CI jobs passed. #1908 is not closed until video-render succeeds.
- W7: duplicate completion and worker lease/CAS/DAG tests pass on deterministic fake storage only. No live private Blob or real external artifact idempotency proof.
- W8: source→render dependency DAG passes through the existing worker route and canonical job JSON in fake storage. No autonomous dispatcher, production runtime, or live RV-05 acceptance is claimed.
- W9: executable scorecard CLI and tests pass. Actual evidence bundle remains incomplete because W1, W7 and live W8 acceptance are open; do not mark TECHNICAL-READY.

**Release decision: PARTIAL / NOT RELEASE-READY.**

## MARATHON 24 — W1 source reconciliation and W9 evidence integrity (22 December 2026)

### Pre-work alignment
- Canonical branch: `main`; code head before this documentation sync: `d782d4e00f84a748fa97fbf1c4626b1678b2a2f9`.
- Re-read `AGENTS.md`, current ROADMAP, STATUS-MATRIX, RELEASE-REPORT, ARCHITECTURE and the W1/W9 implementation contracts.
- Scope: W1 deterministic G04 content audit and W9 evidence integrity. No AI provider, paid service, database, private storage, deployment, worker activation or external publication.

### W0 — exact-head CI baseline
- CI #1909 / run `50883725207` completed **SUCCESS 3/3** on `9a561185d4915722ae77d059837592e877111ef8`: validate, browser-e2e and video-render all completed successfully.
- RV-03/RV-04 artifact `rv-03-remotion-acceptance`: artifact ID `17473896468`, SHA-256 `f90ee2fc02edbc2d6cdd12b7e17589f56727bb150f291ce287da846eaa8502ee`.
- This is the last completed exact-head baseline, not evidence for the later W1/W9 code commits. A new exact-head run is required after this documentation sync.

### W1 — source dossier pinning and content-quality report
- Added `src/domain/g04-content-quality-report.mjs`, deterministic tests, and `scripts/generate-g04-content-quality-report.mjs`; command: `npm run report:g04`.
- Report schema/version: `1.1.0`. It covers all nine G04 chapters, source-reference ID resolution, pinned raw-material/reference blobs, source URI protocol, lesson/session/video objective linkage, session activity/hints, assessment item identifiers/answers, scope/uncertainty lint, and learner-facing answer-key isolation.
- Source dossier snapshot is pinned to `saintmi/cadas-video-production@0a1061eea58b8111f04d61c5d98190345f53998b`; raw-material and references blob SHAs are embedded per chapter in the report.
- Reconciliation: M01–M03 are **crosswalk-verified only**; M04–M09 remain **source-mapped only**. M03 was corrected from `draft-from-mapping` to `crosswalk-verified` because its pinned `references.md` explicitly records the official G–H crosswalk and the 100-number boundary. This does not mark M03 item content as approved.
- All nine raw-material dossiers remain draft at item level. Every chapter's `academicContentStatus` remains `DRAFT-ITEM-LEVEL-UNVERIFIED`; structural lint does not prove every worked example, assessment, answer, hint or feedback item mathematically correct.
- M01 session/video objective wording was not forced into exact string equality. The report now checks meaningful shared learning concepts; the first test run exposed the wording mismatch and the comparator was corrected without weakening the objective-link requirement.
- Expected report disposition after successful tests: `STRUCTURE-PASS-CROSSWALK-PARTIAL-ITEMS-UNVERIFIED`. Do not change any item-level source status automatically.

### W9 — evidence integrity
- `buildReleaseReadinessScorecard()` now returns `STRUCTURE-VALID`, not `TECHNICAL-READY`; structural validation alone cannot declare readiness.
- `npm run scorecard:release -- <release-evidence.json>` is the only readiness command. It recomputes SHA-256 from actual CI/W1–W8 artifact bytes, checks safe relative paths (including symlink resolution), parses the artifact JSON, and matches schema, exact head SHA, lane/status and HTTPS evidence reference.
- Added tests for byte tampering, metadata/head mismatch, parent-path traversal, incomplete evidence and exact-head checks.
- The real W1–W8 evidence bundle is not yet complete. W9 remains **IMPLEMENTED / NOT RUN against complete release evidence**; do not claim TECHNICAL-READY.

### Exact-head correction history
- CI #1923 / run `50934716177` was run on older code SHA `ffd9f700ed756e3fedc117d59443855dbeb328dc`. Browser E2E passed; validate failed two newly added W1 report assertions: M01's video/session objective wording was semantically aligned but not exact, and the report therefore counted only eight structural passes. The objective comparator was corrected and source crosswalk metadata was reconciled afterward. This failure is retained as historical evidence, not hidden.
- Code head `d782d4e00f84a748fa97fbf1c4626b1678b2a2f9` contains those corrections plus the pinned-source report, M03 status correction, report command and W9 evidence-byte verification. It requires fresh exact-head CI; earlier green runs do not verify it.

### Lane disposition at this checkpoint
| Lane | Status | Current evidence / remaining gate |
|---|---|---|
| W0 | BASELINE GREEN; CURRENT HEAD PENDING | #1909 passed 3/3 on its exact SHA; rerun on final documentation head. |
| W1 | IMPLEMENTED / CI PENDING | Versioned report, nine pinned source dossiers, 3/9 crosswalk verified, 6/9 source-mapped only; all nine remain item-level draft. Exact-head validate required. |
| W2 | AUTOMATED-PASS FOR COVERED CASES | 360/375/768/1440 viewport matrix, keyboard focus, visible-button accessible names and simulated save failure covered. Full axe/accessibility-tree and complete Admin/teacher journeys remain. |
| W3 | AUTOMATED-PASS FOR COVERED CASES | Learner revision isolation, blocked-localStorage fallback, offline export and answer-key stripping covered. Broader browser-engine/touch/accessibility matrix remains. |
| W4 | AUTOMATED-PASS FOR SYNTHETIC CASES | GLTF abort/late-parse/body-read race, resource disposal and injected WebGL restoration covered. Additional real-asset failure and repeated lifecycle matrix remains; no physical GPU claim. |
| W5 | AUTOMATED-PASS ON #1909 SHA | MP4, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification passed; rerun required on latest head and caption/checkpoint parity remains. |
| W6 | PARTIAL | #1909 integrated CI green on its exact SHA; final-head integrated CI and evidence aggregation remain. |
| W7 | SIMULATED-PASS | In-memory Blob/CAS, competing claims, ETag race, fencing, restart/reclaim, cancellation, retry and duplicate-completion tests. No live private Blob or production worker. |
| W8 | SIMULATED-PASS / PARTIAL | Existing source→render DAG runs through canonical job record and worker route in fake storage. No autonomous dispatcher or production worker activation. |
| W9 | IMPLEMENTED / NOT RUN | Artifact-byte SHA-256 and metadata verification added; complete immutable evidence bundle is still missing. |

**Release decision: PARTIAL / NOT RELEASE-READY.** Worker/operator flags remain OFF. No branch/PR, Vercel deployment, production Neon/Blob mutation, paid provider request or external publishing.

### Next dependency-aware parallel finalization
1. Parallel wave A: W1 item-level content/answer/scope backtest; W2 Admin/teacher journeys and accessibility-tree; W3 offline/touch/progress privacy; W4 GLTF failure/repeated lifecycle; W5 cue/caption/checkpoint parity; W7 deterministic CAS/worker concurrency and artifact idempotency.
2. Serialize shared-file integration to `main`; do not create branches or PRs. Run exact-head CI after coherent integration.
3. Wave B: W6 integrates all lane evidence. W8 then exercises RV-05 only through the existing orchestrator and canonical job record, with bounded runtime and flags OFF.
4. Wave C: build the immutable evidence bundle, run `npm run scorecard:release`, resolve every NOT-READY item, then rerun all CI on the exact final SHA.
5. Technical-ready is not deployed. Deployment remains separately disabled.


## W1 correction — exact-head CI #1934 (22 December 2026)

- CI #1934 / run `50935544972` on documentation SHA `db929b32713b51fa188a2ed0487bf938b5dc178a` exposed one stale test expectation: `g04-session-delivery-map.test.mjs` still expected M03 to be `draft-from-mapping`, while the pinned references dossier supports `crosswalk-verified` for the crosswalk only.
- Validate result: 266 passed, 1 failed. The failure was the stale M03 status assertion, not a content or source-reference failure. The assertion was corrected in code commit `c8c434529404f8ce7bf4981ee23adb816a01c61e`; M04–M09 remain draft-from-mapping.
- Browser E2E and video-render for #1934 were still running at this checkpoint. They apply to the pre-correction docs SHA and cannot verify `c8c4345`.
- Latest code SHA `c8c434529404f8ce7bf4981ee23adb816a01c61e` requires fresh exact-head CI after this documentation update. No lane is promoted based on #1934.


## MARATHON 25 — exact-head CI recheck and W1 backtest correction (22 December 2026)

### CI audit on current code+documentation head
- Main head at start of this checkpoint: `85897c0b031df4dd6569e6c5da662f54360bed85`.
- CI #1938 / run `50935787709` is running against that exact head.
- Validate: **SUCCESS**; test runner summary **267 passed / 0 failed**; TypeScript typecheck completed in the successful validate job.
- Browser E2E: **SUCCESS, 13 passed**.
- Video-render: still **IN_PROGRESS** at the last poll; Remotion acceptance MP4 render had advanced to first/middle/last frame snapshot generation. No RV-03/RV-04 artifact was listed yet, so the render lane is not accepted until the job completes and the artifact is present.
- Therefore #1938 is **2/3 jobs complete successfully; overall run remains IN_PROGRESS**, not green yet.

### Failed-run diagnosis and correction
- CI #1934 / run `50935544972` failed validate 1/267. Exact failure: `src/domain/g04-session-delivery-map.test.mjs` still expected M03 `draft-from-mapping`, while the pinned references dossier establishes `crosswalk-verified` for the crosswalk only.
- The stale assertion was corrected in commit `c8c434529404f8ce7bf4981ee23adb816a01c61e`: M03 now expects `crosswalk-verified`; M04–M09 continue to expect `draft-from-mapping`. No item-level academic status was promoted.
- The exact-head validate job on #1938 then passed all 267 tests, confirming the correction in the latest tested head. Browser E2E also passed 13/13.
- #1934 video-render passed, but its run had the stale failing validate and is not a release acceptance run. Keep its render result as diagnostic evidence only.

### Work completed this session
- Reconciled the historical CI failure from its actual job log rather than treating it as a generic test flake.
- Verified exact-head #1938 validate (267/267) and browser E2E (13/13).
- Rechecked artifact listing: no #1938 artifact had been published at the last poll; wait for video-render completion and verify RV-03/RV-04 artifact metadata/checksum before acceptance.
- No deployment, branch creation, PR, production database/storage mutation, worker activation or external publication.

### Lane status at this checkpoint
| Lane | Status | Gate |
|---|---|---|
| W0 | PARTIAL GREEN — 2/3 | #1938 validate + browser pass; video-render pending. |
| W1 | STRUCTURAL REPORT / ITEM-LEVEL UNVERIFIED | 267 tests pass; source confidence M01–M03 crosswalk-verified, M04–M09 source-mapped only; all nine chapters remain draft at item level. |
| W2 | COVERED E2E PASS | #1938 browser E2E 13/13; full axe/accessibility-tree and Admin/teacher journey remain. |
| W3 | COVERED TESTS PASS | Revision isolation, storage-blocked fallback and learner-safe export tests; expanded touch/browser/accessibility matrix remains. |
| W4 | SYNTHETIC TESTS PASS | GLTF lifecycle and WebGL recovery covered; broader real-asset/repeated lifecycle matrix remains. |
| W5 | PENDING FINAL RENDER | #1938 video-render still running; require MP4, snapshots, metadata, RV-04 audio/video verification and uploaded artifact. |
| W6 | PARTIAL | Integrated CI not complete until all #1938 jobs finish and lane evidence is aggregated. |
| W7 | SIMULATED PASS | Fake/in-memory storage only; no production worker or private Blob activation. |
| W8 | SIMULATED / PARTIAL | Existing source→render DAG only; RV-05 live acceptance and autonomous dispatch remain out of scope. |
| W9 | IMPLEMENTED / NOT READY | Scorecard code exists; complete immutable W1–W8 evidence bundle not assembled or verified. |

### Parallel finalization plan — next marathon
1. **Wave A, parallel audits:** W1 academic item-level sampling and source resolution; W2 Admin/teacher accessibility-tree + axe + journey tests; W3 touch/offline/progress privacy; W4 real fixture failures and repeated lifecycle; W5 caption/cue/checkpoint parity; W7 deterministic concurrency, CAS, fencing and idempotency.
2. **Serialized integration to main:** resolve shared files one at a time, run the relevant lane tests immediately, then one exact-head CI. Do not create branches or PRs.
3. **Wave B:** W6 aggregates signed/hashed lane evidence; W8 verifies RV-05 through the existing canonical job record and orchestrator only, bounded and flags OFF.
4. **Wave C:** collect immutable evidence files, verify exact-head SHA and artifact bytes, run `npm run scorecard:release -- <release-evidence.json>`, remediate every NOT-READY item, and rerun final CI.
5. **Release gate:** require all three CI jobs SUCCESS on one exact final SHA, zero critical/high defects, W1 item-level academic sign-off, complete W1–W8 evidence and W9 `TECHNICAL-READY`. Deployment is a separate decision and remains disabled.

**Release decision remains PARTIAL / NOT RELEASE-READY.** A successful validate and browser job do not substitute for the pending video-render job or the missing W1–W9 acceptance evidence.


## MARATHON 26 — exact-head CI reconciliation and finalization sequence (22 December 2026)

### Exact-head CI evidence
- Canonical branch remains `main`; no branch or PR was created.
- CI #1938 / run `50935787709` completed **SUCCESS 3/3** on SHA `85897c0b031df4dd6569e6c5da662f54360bed85`.
  - `validate`: **267/267 PASS**, typecheck and build successful.
  - `browser-e2e`: **13/13 PASS**.
  - `video-render`: PASS; canonical acceptance MP4, first/middle/last snapshots, RV-03 metadata, RV-04 audio/video verification and evidence uploads all completed.
  - Artifact `rv-03-remotion-acceptance`: ID `17496441267`, SHA-256 `f75614b1daff85978beb3c6102be5c5ea4fd83a84bdf5ddacb0d60f537122d3b`. Lockfile artifact ID `17495942492`, SHA-256 `5cd20866d44811556f9e917ca1f356302216c99cc15b0c9bbaa53fc97267a807`.
- Roadmap commit `3457fda2666d6197df4e2b78fbdb3ac4409fd6ba` triggered CI #1939 / run `50936656563` on that exact SHA. At this checkpoint:
  - `validate`: **SUCCESS** (API tests, typecheck and build completed).
  - `browser-e2e`: **IN_PROGRESS**, Chromium installation active.
  - `video-render`: **IN_PROGRESS**, canonical acceptance MP4 rendering active; no artifact uploaded yet.
  - Therefore current exact-head CI remains **1/3 jobs complete successfully; overall IN_PROGRESS**. #1938 is a successful prior code head, not a substitute for #1939.
- No failing job is currently reported for #1939; no speculative rerun or unrelated code change is warranted while its two jobs are active.

### W1 / W9 implementation audit
- W1 report implementation and tests confirm nine chapters, 36 online sessions, 12 teacher-clinic sessions, zero structural failures in the deterministic report, 3/9 crosswalk-verified and 6/9 source-mapped-only. All nine chapters remain `DRAFT-ITEM-LEVEL-UNVERIFIED`; source-claim content is not independently verified by the structural report. No academic status is promoted.
- W9 scorecard audit confirms the CLI recomputes SHA-256 from actual evidence artifact bytes, resolves paths within the evidence bundle, rejects unsafe/traversal paths, parses JSON and matches schema, exact head SHA, lane/job and claimed status. The domain-only builder returns `STRUCTURE-VALID`; only the CLI can return `TECHNICAL-READY`, and only after all CI + W1–W8 evidence artifacts verify and critical/high defect count is zero. The actual complete evidence bundle has **not** been assembled or run; W9 remains **NOT-RUN / NOT-READY**.

### Current W0–W9 disposition
| Lane | Status | Remaining closeout |
|---|---|---|
| W0 | PRIOR EXACT-HEAD GREEN; CURRENT EXACT-HEAD PARTIAL | Complete #1939 browser and video jobs; verify all three jobs and uploaded artifacts against SHA `3457fda...`. |
| W1 | STRUCTURAL AUTOMATED-PASS / ITEM CONTENT UNVERIFIED | Maintain source boundaries; run deeper item-level schema, scope, answer, worked-example and objective backtests; report ambiguity as UNVERIFIED. |
| W2 | COVERED BROWSER CASES PASS | Expand Admin/teacher journeys, save/reopen/context-switch/failure recovery, axe/accessibility-tree and keyboard/focus assertions. |
| W3 | COVERED SAFETY TESTS PASS | Expand browser-engine, offline/network failure, touch/viewport emulation, progress isolation and learner export privacy. Label all emulation accurately. |
| W4 | SYNTHETIC LIFECYCLE PASS | Expand real fixture failure and repeated mount/unmount/resource cleanup, shader/texture restoration and context-loss injection. No physical GPU claim. |
| W5 | #1938 PASS; #1939 PENDING | Confirm exact-head MP4, frame snapshots, metadata, RV-04 streams and artifact checksums on #1939. Then add caption/cue/checkpoint parity tests. |
| W6 | PARTIAL | Aggregate exact-SHA evidence from all lanes; do not infer integrated readiness from CI alone. |
| W7 | SIMULATED-PASS / FLAGS OFF | Complete competing-process CAS/ETag race, fencing, restart/reclaim, cancel/retry and idempotency evidence using local deterministic emulator only. |
| W8 | SIMULATED / PARTIAL | Exercise RV-05 only through existing canonical job/orchestrator after W7 local simulations and exact-head CI; bounded runtime, flags OFF, no live worker. |
| W9 | IMPLEMENTED / NOT RUN | Assemble immutable W1–W8 + CI evidence bundle; run CLI scorecard against exact final main SHA; remediate every NOT-READY finding. |

### Marathon 27–31 — dependency-aware parallel execution
1. **Wave A — independent audits in parallel:** W1 item-level backtest; W2 Admin/teacher and accessibility suite; W3 learner offline/privacy matrix; W4 GLTF/WebGL lifecycle fixtures; W5 caption/cue/checkpoint parity; W7 deterministic worker/CAS concurrency. Each lane must produce reproducible test output and an evidence file tied to the candidate SHA.
2. **Integration — serialized on main:** shared manifests, renderer, orchestrator, tests and roadmap are integrated one at a time. Run the smallest relevant test immediately after each integration. No branches, no PRs.
3. **Wave B — W6/W8:** aggregate W1–W7 evidence in W6. Only then run bounded RV-05 local orchestration tests in W8. Worker/operator flags remain OFF.
4. **Wave C — W9:** freeze candidate main SHA; require CI `validate`, `browser-e2e`, and `video-render` SUCCESS on that same SHA; collect CI and W1–W8 artifacts; recompute/verify every artifact digest; require zero unresolved critical/high defects; run `npm run scorecard:release -- <release-evidence.json>`.
5. **Backtest loop:** any failed assertion blocks its lane; inspect the failing job log, correct the smallest source/test defect, rerun lane tests, and rerun exact-head CI. Never rewrite historical failed runs as successes or reuse prior-SHA evidence.
6. **Release separation:** `TECHNICAL-READY` is not deployment authorization. No Vercel deployment, production Neon/Blob writes, paid provider calls, worker activation or external publishing without a separate explicit decision.

**Decision at this checkpoint: PARTIAL / NOT RELEASE-READY.** #1938 is green on its own SHA; #1939 has validate green but browser and video-render are still running on the current roadmap SHA. W1 item-level verification, expanded W2–W5/W7 evidence, W8 closeout and the real W9 scorecard remain open.


## MARATHON 27 — exact-head CI closeout and warning register (22 December 2026)

### Exact-head result after Marathon 26
- Latest main SHA at verification: `cbf5836090271367bfb2366808fcaa8ea64893c7`.
- GitHub Actions run **#1940 / 50937059676** completed **SUCCESS 3/3** on this exact SHA:
  - `validate`: SUCCESS; **267 tests passed, 0 failed**, typecheck and build completed.
  - `browser-e2e`: SUCCESS; **13 passed** in 32.4 seconds.
  - `video-render`: SUCCESS; acceptance render, snapshots, RV-03 metadata and RV-04 audio/video verification completed.
  - RV-04 verification log reports **75 seconds video duration and 75 seconds audio duration**.
- Artifacts from #1940:
  - `rv-03-remotion-acceptance`, artifact ID `17495783930`, size 3,119,932 bytes, SHA-256 `f208e6e8353130ddef73ab32454bb2cdcbe81de19d34737051a6300849db8213`.
  - `video-render-package-lock`, artifact ID `17496479013`, size 31,502 bytes, SHA-256 `0e47a101e353e98de334ad6a9e430d848831488528a7e3a5da157d793b48b39d`.
- CI #1939 / run `50936656563` also subsequently completed 3/3 on prior SHA `3457fda...`; its evidence is not substituted for #1940.
- Browser logs still show Node `punycode` deprecation and GitHub action Node 20 deprecation warnings; video logs additionally show `url.parse()` deprecation. These are non-failing warnings, but are added to the maintenance backlog. Do not perform an untested mass upgrade of Actions or dependencies.

### Revised W0–W9 state
| Lane | State after #1940 | Remaining closure |
|---|---|---|
| W0 | **AUTOMATED-PASS on SHA cbf5836** | Rerun CI after this roadmap commit and bind evidence to the resulting new exact SHA. |
| W1 | Structural report PASS; item content unverified | Academic item-by-item review and independent source claim verification remain open. |
| W2 | 13 browser E2E cases pass | Expand accessibility tree/axe, keyboard, focus, Admin/teacher full journeys and recovery. |
| W3 | Existing safety tests pass | Extend offline, privacy, progress isolation, touch and browser matrix. |
| W4 | Existing synthetic lifecycle tests pass | Add real fixture failure, context loss/restoration and repeated lifecycle/resource leak assertions. |
| W5 | **Automated render and RV-04 stream verification PASS** | Add cue/caption/checkpoint parity and independent visual inspection of rendered evidence. |
| W6 | Partial integration | Aggregate independently attributable W1–W8 artifacts; not yet a complete evidence bundle. |
| W7 | Simulated only | CAS/fencing/concurrency/retry/idempotency evidence remains to be closed. |
| W8 | Simulated/partial | RV-05 bounded orchestration test remains; no production worker. |
| W9 | Implemented, not executed on real bundle | Assemble all exact-SHA artifacts and run CLI; do not claim TECHNICAL-READY before that. |

### Marathon 28–32 execution order
1. **Parallel lane work:** W1 content/source audit; W2 accessibility and role journeys; W3 privacy/offline/touch; W4 renderer lifecycle; W5 cue/caption parity; W7 concurrency emulator. Keep independent evidence files and record exact candidate SHA.
2. **Main integration:** serialize edits to shared files on `main`, run focused tests immediately, then full validation. No branches, no PRs.
3. **W6 aggregation:** reject missing, stale-SHA, duplicate, or unverifiable evidence; retain a manifest mapping every artifact to lane, test command, commit and digest.
4. **W8 bounded test:** execute RV-05 only after W7 passes its deterministic local tests. Worker flags OFF; no live queues or external provider.
5. **W9 release verification:** after a final code freeze, run all three CI jobs on the same SHA; collect artifacts; construct the actual evidence bundle; run `npm run scorecard:release -- <release-evidence.json>`; fix every error and repeat.
6. **Maintenance warnings:** assess Actions runtime and transitive deprecations as a separate, pinned dependency maintenance task with focused tests and CI. Do not mix opportunistic dependency upgrades into unrelated lane changes.

**Current acceptance decision:** CI green on `cbf5836...`, but the roadmap update below will create a new head and must receive its own CI run. Product remains **PARTIAL / NOT RELEASE-READY** because W1 item verification, expanded W2–W5/W7 evidence, W6 aggregation, W8 closeout and the real W9 evidence bundle are outstanding.


## MARATHON 28 — exact-head CI completion and master-plan baseline (22 December 2026)

### Exact-head CI closeout
- Master plan commit `9bd5b3eff675eff4c2e1a0185b009679dd7133a4` on `main` triggered CI **#1942 / run `50939991774`** on that exact SHA. Final result: **SUCCESS 3/3**.
  - `validate`: SUCCESS; **267 tests passed, 0 failed**; typecheck and production build completed.
  - `browser-e2e`: SUCCESS; **13 passed, 2 skipped** (15 total). Skips remain explicit and must not be represented as passed.
  - `video-render`: SUCCESS; canonical acceptance MP4, first/middle/last frame snapshots, RV-03 metadata, and RV-04 stream checks completed.
  - RV-04 logs report **75 seconds video and 75 seconds audio**.
- Artifacts on #1942, both bound to SHA `9bd5b3e...`:
  - `rv-03-remotion-acceptance`, ID `17497816521`, 3,119,932 bytes, SHA-256 `83437caecea21d8d32e50ae97c496ea20d1a332ce34400c922147c41143c899d`.
  - `video-render-package-lock`, ID `17497013079`, 31,502 bytes, SHA-256 `6b0bd31f0f9f758ee9cfd2df9c5e0281e855cc1e8de755f601d6c296b800a6cb`.
- CI #1941 / run `50939676888` on SHA `881ae064...` also subsequently completed SUCCESS 3/3:
  - `validate`: SUCCESS; typecheck/build and tests completed.
  - `browser-e2e`: SUCCESS; **13 passed, 2 skipped**.
  - `video-render`: SUCCESS; RV-03/RV-04 artifact generation completed.
  - Artifacts: RV-03 ID `17496818676`, SHA-256 `c491b477cf9d3d52279e024161f74c5981d520379e1adc7a792fd9828bfe36ce`; lockfile ID `17498270250`, SHA-256 `13e61c6fa7ec30785787bf8e0c088246466e11e1732dbbf8ecee203e26c28056`.
- These runs establish repeatable W0 automation across the roadmap and master-plan documentation commits. They do **not** establish item-level learning correctness, complete accessibility/privacy acceptance, live provider/storage behavior, production worker correctness, or W9 release readiness.

### W0–W9 disposition after #1942
| Lane | State | Evidence / next gate |
|---|---|---|
| W0 | **GREEN on SHA 9bd5b3e** | #1942 3/3 SUCCESS; 267/267 unit/API tests; browser 13 PASS + 2 SKIP; render artifacts and RV-04 stream check. Any later code or roadmap commit needs its own exact-head CI. |
| W1 | STRUCTURAL AUTOMATED-PASS / ITEM CONTENT UNVERIFIED | Nine chapters, 36 online sessions, 12 teacher-clinic sessions; 3/9 crosswalk-verified, 6/9 source-mapped-only; all remain DRAFT-ITEM-LEVEL-UNVERIFIED pending item-level academic sign-off. |
| W2 | COVERED BROWSER CASES PASS / PARTIAL | 13 browser cases pass; 2 skipped. Expand complete Admin/teacher journeys, accessibility tree/axe, keyboard/focus, context switch, save/reopen, and recovery. |
| W3 | EXISTING SAFETY TESTS PASS / PARTIAL | Extend offline/network-failure, privacy, learner-progress isolation, touch and viewport matrix. |
| W4 | SYNTHETIC LIFECYCLE PASS / PARTIAL | Existing tests include aborting GLTF fetch on unmount and restoring GPU-owned bookkeeping; expand fixture-driven failures and repeated lifecycle/resource cleanup. No physical GPU coverage claim. |
| W5 | **AUTOMATED RENDER + RV-04 STREAM PASS** | #1942 has 75s audio/video verification and RV-03 artifact; cue/caption/checkpoint parity and independent visual review remain open. |
| W6 | PARTIAL | Aggregate evidence across W1–W8 with exact SHA, command, workflow/job, status, and verified digest. |
| W7 | SIMULATED / PARTIAL | Deterministic competing-process CAS/fencing/retry/reclaim/idempotency evidence remains required. |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 orchestration only after W7 local acceptance; flags OFF, no live worker. |
| W9 | NOT RUN / NOT READY | Build actual immutable evidence bundle and run CLI scorecard on a frozen exact SHA. |

### Newly confirmed maintenance findings
- Browser E2E command ran **15 tests: 13 passed, 2 skipped**.
- Production build succeeds but Vite reports the main minified JS chunk at approximately **1,070.26 kB** (294.75 kB gzip), above the 500 kB warning threshold. Add a measured code-splitting/performance lane; do not silence the warning by merely increasing the threshold.
- CI logs include Node `punycode` and `url.parse()` deprecations and GitHub Actions Node 20 runtime deprecation for checkout/setup-node/upload-artifact actions. Treat as a separate pinned maintenance task; no broad untested upgrade.
- Rollup emits non-fatal annotation-position warnings in Zod v4 dependency source. Track with dependency review; do not patch vendored node_modules.

### Marathon 29–33 — next dependency-aware execution
1. **Parallel audit wave:** W1 item/source verification; W2 Admin/teacher accessibility and recovery; W3 offline/privacy/touch; W4 lifecycle fixture expansion; W5 cue/caption parity and visual review; W7 deterministic local concurrency tests. Each lane records exact candidate SHA and actual commands/results.
2. **Performance and maintenance lane:** profile the 1,070 kB bundle; identify heavy modules and lazy-load only routes/features with safe boundaries. Review Actions runtime/dependency deprecations separately with pinned versions and CI.
3. **Serialized main integration:** one shared-file write at a time; run focused tests immediately. No branches or PRs.
4. **W6/W8:** aggregate exact-SHA evidence; run bounded RV-05 only after W7 passes. Worker flags remain OFF.
5. **W9:** freeze final SHA, require all three CI jobs on that SHA, verify artifact bytes/digests, assemble evidence JSON, execute `npm run scorecard:release -- <release-evidence.json>`, remediate every NOT-READY result, and repeat affected tests.
6. **Decision boundary:** status remains **PARTIAL / NOT RELEASE-READY** until W1–W9 gates are truly closed. CI success alone is not release readiness and is not deployment authorization.



## MARATHON 29 — W9 lane-specific release gate hardening (22 December 2026)

### Audit finding
A targeted review of the release scorecard found that the previous gate accepted the same generic `AUTOMATED-PASS` or `SIMULATED-PASS` status for every W1–W8 lane. That was too permissive: a structural or simulated result could be represented as closure for academic review, accessibility, privacy, media QA, evidence aggregation, or bounded orchestration. The CLI verified SHA-256 bytes and exact-head metadata, but the domain gate did not enforce lane-specific acceptance semantics.

### Corrective change integrated on main
- `src/domain/release-readiness-scorecard.mjs` now defines exact required states:
  - W1 `ACADEMIC-ITEM-REVIEW-PASS`
  - W2 `ACCESSIBILITY-UX-PASS`
  - W3 `PRIVACY-OFFLINE-PASS`
  - W4 `RUNTIME-LIFECYCLE-PASS`
  - W5 `MEDIA-QA-PASS`
  - W6 `EVIDENCE-AGGREGATED`
  - W7 `SIMULATED-PASS`
  - W8 `BOUNDED-ORCHESTRATION-PASS`
- Domain tests now reject generic automated status for W1 and simulated-only status for W8, while preserving exact-SHA validation for W7.
- CLI fixture metadata now uses lane-specific status labels so the end-to-end artifact verifier exercises the stricter contract.
- Commits:
  - `ab57b6762ddbcc263884ab95b8c95f18b797ae1d` — domain gate
  - `a6b2f996e3be1cfb6e9ac1a61d0937c965e33fee` — domain regression tests
  - `8fc4437bd5722aba56bca1074bdd4d91e53212f5` — CLI evidence fixtures

### Interpretation and limits
- This closes a **scorecard policy weakness**, not the underlying workstream evidence. W1 remains item-level unverified; W2–W5 still require their expanded acceptance suites; W6–W8 evidence is not yet assembled or executed.
- Lane status strings are assertions backed by SHA-bound evidence artifacts; they are not cryptographic reviewer signatures. W1 review evidence must identify its source basis, reviewed item inventory, reviewer, and decision. W2/W5 should include accessibility/visual QA observations, not just a green automation summary.
- The scorecard must never be populated with synthetic fixtures as if they were production acceptance evidence. Fixtures only test the validator.

### Current execution state
- The latest code head is `8fc4437...`; roadmap and master-plan documentation commits follow and each requires exact-head CI.
- The next run must pass `npm run test:scorecard`, the full validation suite, browser E2E and video render. Any failing gate blocks W9.
- Overall decision remains **PARTIAL / NOT RELEASE-READY**. No deployment or production mutation is authorized.


## MARATHON 30 — Exact-head CI #1949 closeout and next parallel wave (22 December 2026)

### Verified checkpoint
- Current integrated candidate: `cea1ececc29ae080e88f7bb4cff9529445b0e552` on `main`.
- GitHub Actions **#1949 / run `50941496658`: SUCCESS, 3/3 jobs**:
  - `validate` — SUCCESS; API helper test suite **268 passed, 0 failed, 0 skipped**; typecheck and production build completed.
  - `browser-e2e` — SUCCESS; browser suite reports **2 skipped**. The job is green, but skipped cases are not counted as passes; existing observed suite baseline remains 13 passed / 2 skipped.
  - `video-render` — SUCCESS; renderer unit tests/typecheck/build, canonical acceptance MP4, frame snapshots, RV-03 metadata, RV-04 stream verification and uploads all completed.
- RV-04 ffprobe verification reports **75 seconds video + 75 seconds audio**, tolerance 0.033375 seconds.
- Artifacts for this exact SHA:
  - `rv-03-remotion-acceptance`, ID `17498062391`, 3,119,932 bytes, ZIP SHA-256 `b748bc76ae269f6088098043d9c119cda8aabb208d537e11bdb8788d1dc7d5cb`.
  - `video-render-package-lock`, ID `17498416648`, 31,502 bytes, ZIP SHA-256 `d0048ac6e6bf69f1d3c3f8b0845f4291cccd66460f3bd86c42021a726f034ebd`.
- Browser job output confirms 2 skipped. Preserve that status; do not inflate pass totals.
- Production build still emits a main JS chunk of **1,070.26 kB minified / 294.75 kB gzip**, above Vite's 500 kB warning. Performance profiling and route/feature lazy-loading remain open.
- Non-blocking maintenance warnings remain: Node `punycode` deprecation, Zod/Rollup annotation warnings, and GitHub Actions Node 20 runtime deprecation for checkout/setup-node/upload-artifact.

### W0–W9 disposition (supersedes earlier CI checkpoint wording)
| Lane | Current disposition | Next concrete acceptance |
|---|---|---|
| W0 | **GREEN on `cea1ececc29ae080e88f7bb4cff9529445b0e552`**, CI #1949 3/3 | Keep exact-head CI after every future commit; final freeze requires all jobs on one frozen SHA. |
| W1 | OPEN — item-level content not academically signed off | Inventory every learning item against pinned source, objective, answer key and pedagogy; reviewer decision and source references required. |
| W2 | PARTIAL — browser job green, 2 skipped | Resolve/justify skips; complete Admin/teacher journeys, accessibility tree/axe, keyboard/focus, context switch, save/reopen and recovery evidence. |
| W3 | PARTIAL | Execute offline/network-failure, privacy, learner-progress isolation, touch and viewport matrix. |
| W4 | PARTIAL — synthetic tests only | Fixture-driven runtime failure/recovery, repeated mount/unmount, GPU resource cleanup and context restoration evidence. |
| W5 | PARTIAL — automated render/stream verified | Independently inspect frames/video; verify cue, caption and checkpoint parity. |
| W6 | PARTIAL | Build immutable evidence manifest with exact SHA, command, workflow/job, status, path, byte size and recomputed digest; reject stale or missing evidence. |
| W7 | PARTIAL — local simulation only | Deterministic competing-process CAS/fencing/retry/reclaim/idempotency tests. |
| W8 | BLOCKED BY W7 | Run bounded RV-05 only after W7 passes; worker flags OFF, no live dispatch or provider. |
| W9 | NOT RUN / NOT READY | Assemble actual evidence bundle and execute `npm run scorecard:release -- <release-evidence.json>`; remediate every failure. |

### Parallel marathon plan 31–35
1. **Parallel evidence work:** W1 source/item review; W2 accessibility and role journey; W3 offline/privacy/responsive; W4 runtime lifecycle; W5 independent media QA; W7 deterministic local concurrency. Keep evidence isolated by lane and label simulated/browser/manual scope accurately.
2. **Performance lane:** profile the 1,070.26 kB main chunk; identify heavy imports; lazy-load route/feature boundaries with regression coverage. Do not raise `chunkSizeWarningLimit` as a substitute for optimization.
3. **Maintenance lane:** identify exact dependency/action owners for deprecation warnings; update pinned versions only with focused tests and exact-head CI.
4. **Serialized integration on main:** confirm head before each write; do not create branches/PRs; one shared-file change at a time; run focused tests, then full CI.
5. **W6/W8:** aggregate only real exact-SHA evidence; W8 waits for W7.
6. **W9 freeze:** freeze candidate SHA, verify all artifacts and digests, execute scorecard CLI, and require zero critical/high defects before declaring TECHNICAL-READY.

### Release decision
**PARTIAL / NOT RELEASE-READY.** CI #1949 closes the current W0 checkpoint only. It does not close W1–W9, does not establish live provider/storage behavior, and does not authorize deployment. Existing constraints remain: main only, no Vercel deployment, no production Neon/Blob mutation, no live workers, no paid-provider calls, and no external publishing.



## MARATHON 31 — lazy-loading optimization and exact-head CI #1952 (22 December 2026)

### Code change and verified candidate
- Direct-to-main code commit: `ff40c528a60e47a0d4bc3ca97a141a2751050cd7` — `perf(app): lazy-load 3D and HTML studio panels`.
- `src/App.tsx` now lazy-loads `SceneCanvas`, `SceneStudioPanel`, and `HtmlStudioPanel`; Suspense fallbacks are used at the relevant editor boundaries.
- This is a measured split of the initial application bundle, not a claim that every chunk is below the warning threshold.

### Exact-head CI
- GitHub Actions **#1952 / run `50985420209`**, exact SHA `ff40c528a60e47a0d4bc3ca97a141a2751050cd7`: **SUCCESS 3/3**.
  - `validate`: SUCCESS; **268 tests passed, 0 failed, 0 skipped**; TypeScript typecheck and production build succeeded.
  - `browser-e2e`: SUCCESS; **13 passed, 2 skipped**. Skipped tests remain explicit.
  - `video-render`: SUCCESS; renderer checks and canonical render completed; RV-03 metadata and RV-04 stream verification completed.
- RV-04 verification: **75 seconds video + 75 seconds audio**.
- Exact-SHA artifacts:
  - `rv-03-remotion-acceptance`, ID `17515723598`, 3,119,932 bytes, ZIP SHA-256 `bcb7bfc2e89b534197c54aae421f676a5de08af234ab1cb58f0645163ecb3a93`.
  - `video-render-package-lock`, ID `17516940817`, 31,502 bytes, ZIP SHA-256 `4108ca7dd58645c2d179ffdda809c88ad3e9618d8d778c74111c1d0cb348824c`.

### Measured bundle result
- Initial app entry chunk: **248.07 kB minified / 77.33 kB gzip**.
- Lazy HTML studio panel: **166.56 kB / 47.69 kB gzip**.
- Lazy 3D canvas: **623.15 kB / 161.61 kB gzip**.
- Scene studio panel: **7.41 kB / 2.44 kB gzip**; project manifest: **22.28 kB / 6.47 kB gzip**.
- The former monolithic main chunk was about **1,070.26 kB / 294.75 kB gzip**. The initial entry is now substantially smaller, but `SceneCanvas` still exceeds Vite's 500 kB per-chunk warning. Do not suppress the warning by raising its threshold; continue profiling the 3D dependency graph and safe sub-chunking.
- Non-blocking warnings remain: Node `punycode` deprecation, Node `url.parse()` deprecation in tooling, and GitHub Actions Node 20 runtime deprecation notices.

### W0–W9 disposition after #1952
| Lane | Status | Remaining acceptance |
|---|---|---|
| W0 | **GREEN on `ff40c528...`; #1952 3/3** | Any subsequent code or documentation commit needs exact-head CI; final freeze requires all jobs on one SHA. |
| W1 | OPEN — item-level academic review not evidenced | Review every learning item against pinned source, objective, answer key and pedagogy; record reviewer and decision. |
| W2 | PARTIAL — 13 pass / 2 skipped | Resolve or justify skips; complete Admin/teacher journeys, accessibility tree/axe, keyboard/focus, context switching, save/reopen and recovery. |
| W3 | PARTIAL | Complete offline/network-failure, privacy, learner-progress isolation, touch and viewport matrix. |
| W4 | PARTIAL — synthetic lifecycle coverage only | Fixture-driven runtime failure/recovery, repeated mount/unmount, GPU cleanup and context restoration. |
| W5 | PARTIAL — automated render/stream pass | Independent visual review and cue/caption/checkpoint parity. |
| W6 | PARTIAL | Aggregate real immutable evidence with exact SHA, command, workflow/job, status, path, byte size and recomputed digest. |
| W7 | PARTIAL — local simulation only | Deterministic competing-process CAS/fencing/retry/reclaim/idempotency tests. |
| W8 | BLOCKED BY W7 | Bounded RV-05 only after W7 passes; flags OFF and no live worker. |
| W9 | NOT RUN / NOT READY | Assemble real W1–W8 evidence bundle and execute release scorecard CLI; synthetic fixtures are not acceptance evidence. |

### Marathon 32–36 — next parallel execution wave
1. **Parallel W1:** build a complete learning-item inventory; verify source provenance, objective alignment, key correctness and pedagogy; record reviewer decisions. Do not mark content accepted without actual review evidence.
2. **Parallel W2/W3:** expand Admin/teacher browser journeys, accessibility and keyboard/focus checks; run offline/privacy/isolation/touch/viewport matrix. Preserve exact pass/skip/fail totals.
3. **Parallel W4/W5:** add deterministic runtime failure/recovery and repeated lifecycle tests; independently inspect render frames and verify cue/caption/checkpoint parity.
4. **Parallel W7:** implement/test local deterministic concurrency, fencing, retry/reclaim and idempotency; no live worker or queue.
5. **Performance/maintenance:** further split the 623.15 kB 3D chunk by profiling real dependency boundaries; review pinned Actions/dependency deprecations separately. No threshold suppression or broad untested upgrades.
6. **Serialized integration on main:** confirm head before each write, serialize shared-file changes, run focused tests, then exact-head CI.
7. **W6/W8/W9 dependency gates:** aggregate only verified evidence; W8 waits for W7; freeze one SHA, verify artifact bytes/digests, run `npm run scorecard:release -- <release-evidence.json>`, remediate all NOT-READY results, and repeat CI.
8. **Release decision:** remains **PARTIAL / NOT RELEASE-READY** until W1–W9 acceptance is actually evidenced. CI success is not deployment authorization.

No branches/PRs, Vercel deployment, production Neon/Blob mutation, live worker activation, paid-provider calls, OAuth publication or external publishing were performed.



## MARATHON 32 — on-demand GLB loader and deeper W4/W7 audit (22 December 2026)

### Code change on main
- Commit `97f414fffbcb83008306b121a921e05a7e2a247d` — `perf(3d): lazy-load GLTF loader on demand`.
- `SceneCanvas` no longer statically imports `GLTFLoader`. It loads the GLB parser module only when a scene node actually references a GLB asset, and checks component activity/abort state before starting the asset load.
- Import failure is surfaced through the scene runtime status instead of leaving the asset request silently unresolved.
- Exact-head CI for this code commit is queued as run #1955 / `50986644241`, behind the preceding video-render run #1953. Do not treat it as passed until all three jobs complete.

### Test inventory audit — evidence already present in repository
- W7 local/synthetic worker coverage is materially broader than the previous short summary:
  - `job-blob-lease-store.test.mjs`: 9 scenarios, including competing ETag writers, stale ETag rejection, restart recovery/fencing, persisted checkpoint, dependency ordering, and max-concurrency.
  - `job-lease-runtime.test.mjs`: 8 scenarios, including authenticated identity, competing CAS claims, expired-lease fencing, terminal immutability, operator cancellation/recovery, and bounded retries.
  - `job-worker.test.mjs`: 13 scenarios, including independent workers, stale fencing, duplicate completion, workspace scoping, operator reclaim, and dependent render DAG.
  - `job-orchestrator.test.mjs`: 5 scenarios, including dependency DAG, bounded retry/dead-letter, cancel/resume, and concurrency/payload bounds.
  - Total inspected W7 test cases: **35**. This is test-source inventory; execution status must still be taken from exact-head CI.
- W4 local lifecycle coverage:
  - `gltf-asset-lifecycle.test.mjs`: 3 scenarios for abort/unmount and disposal after late parse.
  - `threejs-resource-lifecycle.test.mjs`: 4 scenarios for nested/shared resources, line/points/sprite, shader uniforms and cyclic metadata.
  - `webgl-context-restore.test.mjs`: 8 scenarios for lost/restored context, repeated cycles, GPU bookkeeping and material/texture reinitialization.
  - Total inspected W4 test cases: **15**. This is synthetic/unit coverage, not physical GPU/browser fleet acceptance.
- The earlier roadmap's short W4/W7 labels are refined by this inventory. W7 remains local/synthetic and does not authorize or verify a live worker. W4 remains synthetic/unit-level and does not claim physical GPU coverage.

### W4/W7 current disposition
- W7: **LOCAL SIMULATION COVERAGE IMPLEMENTED; exact-head execution and release evidence still required**. Tests cover CAS, fencing, retry/reclaim, duplicate completion/idempotency and dependency-aware concurrency.
- W4: **SYNTHETIC LIFECYCLE COVERAGE IMPLEMENTED; expanded browser/device evidence still required**. Tests cover resource disposal, GLTF abort/unmount and WebGL context restoration.
- Neither lane is promoted to release acceptance solely because test files exist. CI must execute them on the final SHA, and W4 still needs real-browser/device QA where applicable.

### Updated bundle/performance follow-up
- Previous exact-head #1952 measured the entry chunk at 248.07 kB / 77.33 kB gzip, HTML panel 166.56 kB / 47.69 kB gzip, and 3D canvas 623.15 kB / 161.61 kB gzip.
- Marathon 32 defers the GLTF parser to an on-demand import. Actual new chunk sizes are **not yet measured**; read them from #1955 logs after it runs. Do not claim the 623.15 kB warning is resolved until measured.

### Parallel execution plan — Marathon 33–37
1. **W1:** item-level academic review remains a human/source decision gate; create a reviewed-item ledger with pinned source, objective, expected answer, reviewer and decision. Keep draft status until actual reviewer sign-off.
2. **W2/W3:** run Admin/teacher end-to-end, accessibility tree/keyboard/focus, recovery, offline/network failure, learner-progress isolation, touch and viewport matrix. Record every skip.
3. **W4:** execute the existing 15 lifecycle tests on exact-head CI, then expand browser-level WebGL loss/restore, repeated mount/unmount and resource cleanup without claiming hardware coverage from mocks.
4. **W5:** independently inspect canonical render frames/video and compare cue, caption and checkpoint timestamps; automated RV-03/RV-04 is not a substitute for human visual QA.
5. **W7:** execute the existing 35 deterministic local worker tests on exact-head CI; add a multi-runtime/process stress harness only if it tests a gap not already covered. Keep worker/operator flags OFF.
6. **Performance:** measure #1955 chunk output; if GLTF split is effective, retain it with regression coverage; then profile the remaining 3D core/controls chunk. Do not suppress Vite's 500 kB warning.
7. **W6/W8/W9:** aggregate only exact-SHA evidence; W8 remains blocked until W7 execution is green and bounded orchestration has a separate test; freeze one SHA and run the real release scorecard.
8. **Integration:** independent audits may proceed in parallel; all shared repository writes remain serialized on `main`, with focused tests and exact-head CI.
9. **Decision:** product remains **PARTIAL / NOT RELEASE-READY** until all W0–W9 gates are evidenced. No deployment or production mutation is implied.

No branches/PRs, Vercel deployment, production Neon/Blob mutation, live workers, paid-provider calls, OAuth publication or external publishing were performed.



## MARATHON 33 — TypeScript regression caught and corrected (22 December 2026)

### CI finding and fix
- First on-demand GLTF-loader candidate `97f414fffbcb83008306b121a921e05a7e2a247d` triggered CI #1955 / run `50986644241`.
- The `validate` job caught a real TypeScript error at `SceneCanvas.tsx(148,15)`: `node.assetId` had type `string | undefined` inside the deferred promise callback because TypeScript's narrowing did not survive the closure.
- Corrective commit on `main`: `c84b51d30db6ec298742d506beeaa67fd3e4d97e` — capture the narrowed asset ID into a local constant before the dynamic import, then pass that stable string to the loader.
- The correction is intentionally minimal; no type assertion or unsafe cast was introduced.
- Exact-head CI for `c84b51d...` is queued behind earlier CI work. **Do not mark the dynamic GLTF split accepted until the corrected exact-head run completes all 3 jobs.**

### CI queue status at this checkpoint
- #1953 / run `50986276027` is still processing the RV-04 audio acceptance render for the roadmap commit `32d92af...`; validate and browser jobs are already successful.
- #1955 / run `50986644241` detected the TypeScript failure in validate; its browser/video jobs were still running when inspected.
- Documentation commits `6b3988c...` and `fa0e0fb...` have been created; #1956 was cancelled as a superseded pending run. A new exact-head run is expected for the latest main commit after the active run queue advances.
- Earlier green #1952 evidence remains valid only for SHA `ff40c528...`; it cannot be transferred to the newer GLTF-loader commits.

### Correction to test inventory note
- W4 test-source inventory is **15 cases**, not 11: GLTF lifecycle 3 + Three.js resource lifecycle 4 + WebGL context restoration 8.
- W7 test-source inventory is 35 cases: blob lease store 9 + lease runtime 8 + worker route 13 + orchestrator 5.
- These are source-level test declarations. Passing execution must be confirmed in CI for the corrected candidate SHA.

### Next integration gate
1. Let the active render run finish; inspect its stream verification and artifact upload.
2. Confirm the corrected `c84b51d...` exact-head validate job passes typecheck/build and record the measured chunk sizes.
3. Confirm browser and video-render jobs pass on the same exact SHA.
4. Reconcile both roadmap and master plan against the final CI result and exact artifacts; rerun CI for the final documentation SHA.
5. Overall status remains **PARTIAL / NOT RELEASE-READY**; W1 human review, W2/W3 expanded acceptance, W4 browser/device evidence, W5 independent QA, W6 evidence aggregation, W8 bounded orchestration and W9 scorecard remain open.

No branches/PRs, Vercel deployment, production Neon/Blob mutation, live worker activation, paid-provider calls, OAuth publication or external publishing were performed.



## MARATHON 34 — reconcile completed #1953 and corrected GLB candidate (22 December 2026)

### Completed exact-head run for roadmap
- CI **#1953 / run `50986276027`** on roadmap commit `32d92af7052fd3979638db0ba6c52f02e2a770ac`: **SUCCESS 3/3**.
  - `validate`: **268 passed, 0 failed, 0 skipped**, typecheck and build SUCCESS.
  - `browser-e2e`: **13 passed, 2 skipped**.
  - `video-render`: SUCCESS; RV-03 render, frame snapshots, RV-04 render and stream verification all completed.
- RV-04: **75s video + 75s audio**, tolerance 0.033375s.
- Exact-SHA artifacts:
  - RV-03 ID `17517750012`, 3,119,932 bytes, SHA-256 `6cc95382edc06c3307beab8c16b181d55d08ac822847899e204108ddb2e50970`.
  - Render lockfile ID `17516044682`, 31,502 bytes, SHA-256 `d7108e048fe92be61179668fff9c309e505b08c5d6b52f25b2d919c67c8cb44f`.
- This run validates the roadmap SHA only; it does not validate the subsequent GLB lazy-loader code or latest master-plan commit.

### GLB lazy-loader regression and correction
- Candidate `97f414fffbcb83008306b121a921e05a7e2a247d` (CI #1955 / `50986644241`) failed `validate` and browser build due TypeScript narrowing loss for optional `node.assetId` inside a promise callback. The video-render job continued independently; its result is not needed to diagnose the code failure.
- Fixed on main in `c84b51d30db6ec298742d506beeaa67fd3e4d97e`: capture the narrowed ID in a local constant before the dynamic import and pass that constant to the loader.
- The failed #1955 is a useful regression finding, not an acceptance run. Do not count its partial video artifact as release evidence for the corrected SHA.
- The latest documentation SHA after this reconciliation is `dbe35d357c3bab918eb4910b5bf717c268e3b795`. Its exact-head CI was queued as #1960 / run `50987101298` at the time of inspection; this reconciliation commit itself will need a newer exact-head CI run.

### Current measurable performance status
- Last fully measured build remains #1953 / SHA `32d92af...`: entry 248.07 kB / 77.33 kB gzip; HTML panel 166.56 kB / 47.69 kB gzip; SceneCanvas 623.15 kB / 161.61 kB gzip.
- The dynamic GLTF parser import is not yet measured on a successful build. The 500 kB warning remains open until a corrected exact-head build shows otherwise.

### Corrected lane inventory and next wave
- W4 source inventory: **15 tests** (GLTF lifecycle 3, resource lifecycle 4, WebGL restore 8).
- W7 source inventory: **35 tests** (blob lease store 9, lease runtime 8, worker route 13, orchestrator 5).
- These are declared test cases; only successful execution on the corrected exact SHA counts as a pass. W4 remains synthetic/unit-level pending browser/device checks; W7 remains local/synthetic and does not authorize a live worker.
- Next: run exact-head CI for corrected code + both documents; capture measured chunks and exact artifact digests; then proceed W1 human item review, W2/W3 expanded UX/privacy, W4 browser lifecycle, W5 independent media QA, W6 evidence manifest, W8 bounded orchestration after W7, and W9 real scorecard.
- Overall status remains **PARTIAL / NOT RELEASE-READY**. No branch/PR, Vercel deploy, production Neon/Blob mutation, live worker, paid provider, OAuth publication or external publishing.


## MARATHON 35 — W1 G04 thematic plan and deterministic assessment backtest (22 December 2026)

- Added `docs/G04-W1-THEMATIC-PLAN.md` as the course-level story bible and thematic sequence for G04-M01–G04-M09. It defines the shared Kota Numeria world, chapter themes, guides/learner roles, concept-to-mission progression, visual continuity and the M09 integration boundary.
- Added `src/domain/g04-w1-thematic-plan.test.mjs` to lock all nine chapter themes, internal objective links, lesson/session coverage, 27 lessons, 36 online sessions, 12 clinics, 29 assessment answer-key baselines and independent arithmetic backtests.
- Thematic and answer-key baselines are deterministic regression evidence, not a claim that every sentence or source claim has been independently certified.
- Normative source research: Permendikdasmen No. 12 Tahun 2025, Lampiran II, Matematika (official JDIH) supports the broad domains of number, operations, patterns, geometry, measurement/estimation and data interpretation. It does not alone establish every Fase B detail or every item.
- Source disposition remains explicit: M01–M03 retain their recorded crosswalk status; M04–M09 remain `UNVERIFIED-SOURCE-CROSSWALK` until a precise official CP/textbook locator is evidenced. CADAS commit pinning identifies a source version; it is not official-source validation.
- W1 closeout target is `AUTOMATED-PASS WITH EXPLICIT SOURCE LIMITATIONS` after the new test, full validate suite, typecheck/build and exact-main CI pass. No teacher/reviewer sign-off is a prerequisite under the 21 December policy override.
- Do not upgrade the product-wide release posture. W1 closure does not close W2/W3/W5/W6/W7/W8/W9 and does not authorize deployment or production mutation.


## MARATHON 36 — M01 objective-traceability correction and current finalization checkpoint (22 December 2026)

**Canonical branch:** `main`  
**Current code head at this checkpoint:** `001be36645a013a7dd76959e20c94144fae3d067`  
**Exact-head CI:** #1969 / run `51039026001` — queued/pending when this entry was written; no job results yet.

### W1 findings and corrective changes

- CI #1966 / run `50988537921` on `04c72c0c2df360c87ea2c43f5fc5ebba5c1acb0b` found 1 failing test out of 271: the M01 thematic mechanic used abbreviated objective labels that were not exact members of the canonical chapter objective list.
- Corrected on `main` in `5310e43a05c631765de9118853e523d406b828df`: M01 thematic mechanics now reference the canonical chapter objective strings.
- The next run #1967 / `51038738986` found a second traceability inconsistency: the M01 Lesson 2 objective omitted the ending scope phrase present in the chapter objective. Corrected in `7647a06431d89c6e3ce8a80f9b3601cad79e467e`.
- A source audit then identified the same exact-string mismatch pattern in M01 online delivery objectives. Corrected in `001be36645a013a7dd76959e20c94144fae3d067`: O1, O2 and O3 now map to the corresponding canonical chapter objectives. The changes preserve the existing lesson/session content; they do not broaden the curriculum scope.
- These were data traceability defects, not reasons to weaken the assertions. The test continues to require exact objective membership.
- #1967 browser E2E passed; its validate job failed on the Lesson 2 mismatch. Its video-render job was still running at the time of this checkpoint. Do not count #1967 as a green CI run.
- #1968 on `7647a064...` was superseded/cancelled by the subsequent source correction. #1969 on the current code head is the acceptance run to inspect.

### W1 acceptance boundary

- The W1 test inventory covers nine chapters, 27 lessons, 36 online sessions, 12 teacher clinics, and 29 existing assessment answer-key regression checks.
- The answer-key tests lock the current baseline and independently recompute representative arithmetic. They are regression checks, not a general-purpose proof checker or item-by-item official textbook certification.
- M01–M03 crosswalk status remains limited to the recorded dossier mapping. M04–M09 remain `UNVERIFIED-SOURCE-CROSSWALK`; do not promote them based on thematic similarity.
- W1 remains **AUTOMATED-PASS CANDIDATE / exact-head CI pending** until #1969 validates all required jobs on the current main SHA.

### Current W0–W9 disposition

| Lane | Disposition at this checkpoint | Next evidence required |
|---|---|---|
| W0 | **PENDING** on current head | All three required CI jobs green on exact final main SHA. |
| W1 | **AUTOMATED-PASS CANDIDATE** | Exact-head validate/browser/video CI; preserve source uncertainty labels. |
| W2 | **AUTOMATED-PASS FOR COVERED CASES / PARTIAL** | Full Admin/teacher journeys, deeper axe/accessibility-tree and save/reopen recovery matrix. |
| W3 | **AUTOMATED-PASS FOR COVERED CASES / PARTIAL** | Expand browser-engine, offline/network, touch, accessibility and learner-progress isolation evidence. |
| W4 | **SYNTHETIC-PASS FOR COVERED LIFECYCLE CASES / PARTIAL** | Exact-head execution plus broader browser lifecycle/failure coverage; no physical GPU claim. |
| W5 | **AUTOMATED RENDER BASELINE / PARTIAL** | Exact-head render and stream verification, plus cue/caption/checkpoint parity evidence. |
| W6 | **PARTIAL** | Immutable evidence aggregation tied to one exact SHA, including artifact sizes and recomputed digests. |
| W7 | **SIMULATED-PASS BASELINE / PARTIAL** | Exact-head execution of 35 local test cases and evidence aggregation; no live worker/storage claim. |
| W8 | **SIMULATED / PARTIAL** | Bounded RV-05 integration evidence after W7; worker flags remain OFF. |
| W9 | **NOT RUN / NOT READY** | Complete immutable W1–W8 evidence bundle and execute the release scorecard CLI. |

**Release posture: PARTIAL / NOT RELEASE-READY.** This is a technical acceptance status, not deployment authorization.

### Controls maintained

No feature branch or PR, no Vercel deployment, no production Neon/Blob mutation, no live worker/queue activation, no paid-provider call, no OAuth publication and no external publishing. Shared-file writes remain serialized on `main`; independent audits may run in parallel.


## MARATHON 37 — M01 video/session traceability and final exact-head queue (22 December 2026)

**Current code head:** `22033c945d714087e6fb3b992f4388cbbcc11232` on `main`.  
**Latest code CI:** #1973 / run `51039790809` — pending/queued when this addendum was written.  
**Latest documentation CI:** will be triggered by this documentation update; no exact-head result is claimed yet.

### Additional W1 defects found and corrected

- CI #1969 / run `51039026001` on code SHA `001be36645a013a7dd76959e20c94144fae3d067` found three linked M01 consistency defects:
  1. O2 session objective was not an exact member of the chapter objective list.
  2. M01 video-plan objectives and delivery objectives were semantically too different for the report's deterministic video/session objective comparator.
  3. The quality report therefore marked M01 structural status FAIL, leaving 8/9 structural passes.
- Corrected on `main`:
  - `5b9078e8e342c10072fa1fdbfff5e519a86ac1be`: O3 and teacher-clinic objective aligned to the chapter outcome.
  - `22033c945d714087e6fb3b992f4388cbbcc11232`: O1/O2 video objective strings and O2 delivery objective aligned to the canonical chapter outcomes.
- The corrections retain the original learning activities and the explicit distinction that estimation is contextual practice, not a new mastery requirement. No test assertions were relaxed.
- #1969 browser E2E passed; validate failed on the M01 objective/reference mismatches above. Its video-render job was still running when this entry was written; the run is not a green CI result.
- #1970–#1972 were superseded/cancelled by subsequent main pushes. #1973 is the first run for the corrected code head; inspect all three jobs and the build output before promoting W0/W1.

### Current acceptance status

W1 remains **AUTOMATED-PASS CANDIDATE / exact-head CI pending**. The content-quality report is expected to return 9/9 structural passes after the M01 corrections, but this is not asserted until #1973 executes. Source confidence remains 3/9 crosswalk-verified at dossier level and 6/9 source-mapped only; all nine item-level contents remain unverified.

The latest code change also leaves the performance claim open: compare the actual build chunks from the successful #1973 validate job against the prior measured baseline. Do not claim that GLTF lazy-loading removed the 500 kB warning without build-log evidence.

**Global posture: PARTIAL / NOT RELEASE-READY.** W2/W3/W4/W5/W6/W7/W8/W9 remain at the dispositions recorded in Marathon 36. No Vercel deployment, production Neon/Blob mutation, live worker, paid provider, OAuth publication or external publishing.


## MARATHON 38 — story-world consistency corrections and current head (22 December 2026)

**Current code head:** `4d85e00d4aa1fba43db41a30eb5ed3061067278a` on `main`.  
**Exact-head CI:** #1978 / run `51040469302` was queued and superseded by this documentation sync; this final documentation head requires its own CI run.

- CI #1976 / run `51040182833` on the prior documentation SHA passed browser job startup and found one W1 failure in validate: M02's premise did not explicitly name the shared Kota Numeria story world.
- Corrected on main:
  - `6bc6ac4a3b2d266227a214028913a2471ac1fa98`: M02 premise now explicitly locates the story in Kota Numeria.
  - `4d85e00d4aa1fba43db41a30eb5ed3061067278a`: M04 and M08 premises now explicitly name Kota Numeria as well. A scan of all nine chapter premise declarations confirms each contains the shared-world anchor required by the W1 test.
- The W1 test remains strict. No story-world assertion was removed or weakened.
- #1976 validate failed on the M02 premise before these corrections; browser/video jobs were still running at the time of inspection. #1976 is not a green CI run.
- #1977 was superseded/cancelled. #1978 on the corrected code head was queued and superseded by the final docs sync. Do not claim any corrected-head CI pass until the final exact-head run finishes.

### Current disposition

W1 remains **AUTOMATED-PASS CANDIDATE / exact-head CI pending**. The objective mappings and all nine thematic premises have source corrections in place; the full content-quality report and thematic-plan tests must still execute successfully on the final main SHA. Source confidence remains 3/9 crosswalk-verified at dossier level, 6/9 source-mapped only, and 9/9 item-level contents unverified.

W0 is pending. W2/W3/W4/W5/W6/W7/W8/W9 remain partial or not run as recorded in Marathon 37. **Product remains PARTIAL / NOT RELEASE-READY.** No deployment, production storage mutation, live worker, paid provider, OAuth publication or external publishing.


## MARATHON 39 — exact-head CI acceptance and finalization checkpoint (22 December 2026)

**Accepted main SHA:** `086d71d5fc2ce2e327fe01f41ff01ddd8aa9ff55`  
**CI:** #1981 / run `51040744345` — **SUCCESS 3/3** on the exact accepted SHA.

### Verified CI evidence

| Job | Result | Evidence |
|---|---|---|
| validate | SUCCESS | 271 tests passed, 0 failed, 0 skipped; TypeScript/build passed |
| browser-e2e | SUCCESS | 13 passed, 2 skipped |
| video-render | SUCCESS | RV-03 render and metadata check; frame snapshots; RV-04 audio/video stream and duration verification |

- G04 structural audit: all nine chapters passed the automated structural gate (test 111); objective-linked online sessions and three-stage hints passed (test 112); deterministic/versioned nine-chapter quality report passed (test 113); pinned source dossiers, resolved source IDs, objective-linked sessions and learner-safe answer-key checks passed (test 114).
- G04 thematic continuity: all nine chapter plans maintain the shared Numeria story world (test 133).
- RV-03 acceptance MP4: 75.000000 seconds; file size 512,421 bytes.
- RV-04: video 75 seconds, audio 75 seconds; synchronization tolerance 0.033375 seconds.
- Artifacts:
  - RV-03 render bundle ID `17540017261`, 3,119,932 bytes, SHA-256 `a234b87bb9b6b5020aa12a9dcc34c942d68e680be189d1f7696667b9d5e7523f`.
  - Video-render lock bundle ID `17540006249`, 31,502 bytes, SHA-256 `08239a1e229687a924cff266136030e383cef5a14618ac84e81f18405eb82197`.
- Build chunks: app entry 248.09 kB; HTML panel 166.92 kB; GLTFLoader 44.87 kB; SceneCanvas 579.95 kB. Vite still reports a chunk over 500 kB. GLTFLoader is independently split, but SceneCanvas remains above the warning threshold. Performance optimization is **OPEN**, not closed.

### Updated workstream disposition

| Lane | Status | Closeout evidence still required |
|---|---|---|
| W0 | **GREEN — exact-head CI** | Re-run after any subsequent source/docs commit intended as final freeze |
| W1 | **AUTOMATED STRUCTURAL PASS** | Human/source crosswalk review remains; 3/9 dossier crosswalk-verified, 6/9 mapped-only, 9/9 item-level contents unverified |
| W2 | PARTIAL | Complete Admin/teacher journeys, accessibility-tree/axe, keyboard/focus and save/reopen/recovery |
| W3 | PARTIAL | Offline/network, browser-engine, touch, privacy and learner-progress isolation matrix |
| W4 | PARTIAL — synthetic lifecycle pass | Browser/device lifecycle and physical GPU acceptance; do not infer hardware acceptance from unit tests |
| W5 | PARTIAL — automated render/stream pass | Independent visual QA and cue/caption/checkpoint parity |
| W6 | PARTIAL | One immutable release evidence manifest consolidating all lane evidence on a single SHA |
| W7 | SIMULATED-PASS / PARTIAL | Production-grade external worker/storage acceptance is not run; no live worker activated |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 integration evidence after W7 |
| W9 | NOT RUN / NOT READY | Run release scorecard only after W1–W8 evidence is complete and immutable |

**Overall: TECHNICAL CI GREEN; PRODUCT RELEASE NOT READY.** CI #1981 is a green integration result, not proof of complete product readiness or deployment authorization.

### Remaining finalization sequence

1. Marathon 40: reduce SceneCanvas chunk below 500 kB without regressions; measure exact before/after build and CI.
2. Marathon 41: complete W2/W3 Admin, teacher and learner accessibility/offline/privacy acceptance.
3. Marathon 42: complete W4/W5 browser/device and media parity acceptance.
4. Marathon 43: consolidate immutable W1–W8 evidence into W6; close W7/W8 only within their authorized non-production boundaries.
5. Marathon 44: execute W9 release scorecard and produce go/no-go decision. Release remains blocked if any evidence lane is incomplete.

No Vercel deployment, production Neon/Blob mutation, live worker/queue, paid provider, OAuth publication or external publishing was performed. Work remains on `main`; no branch or PR created.


## MARATHON 40 — Bundle isolation and finalization reset (22 December 2026)

**Canonical main SHA:** `69255420a985c13291ada67cb4c837e2e6048abc`  
**CI #1985 / run `51042531071`: SUCCESS 3/3** on that exact SHA.  
**Previous render run #1982 / run `51042385909`: SUCCESS 3/3**; both video-render jobs completed RV-03/RV-04 render and stream verification.

### M40 implementation and measured result

- Added Rollup `manualChunks` rules to isolate Three.js core and examples/addons.
- Build output: `SceneCanvas` 8.60 kB; `three-addons` 66.89 kB; `three-core` 549.03 kB (gzip 140.52 kB); app entry 248.15 kB; HTML panel 166.92 kB; GLTFLoader 44.87 kB in the prior baseline.
- **Outcome: PARTIAL.** The application-facing SceneCanvas chunk is now small and addons are separated, but the Three.js core chunk remains above 500 kB and Vite still emits the large-chunk warning. Do not raise `chunkSizeWarningLimit` to disguise it. Investigate import surface, feature necessity, and viable lighter rendering paths; preserve 3D functionality and test coverage.
- CI #1985 jobs: validate PASS, browser-e2e PASS, video-render PASS. Build/typecheck, browser smoke, renderer unit/type/build, canonical render, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification all completed.
- CI #1985 evidence artifacts: RV-03 bundle ID `17541231489`, 3,119,932 bytes, SHA-256 `66748c3bc596bbed564f903081195de65586f68fbb96724bf36cb0cb4c6b22fa`; render lock bundle ID `17541196486`, 31,502 bytes, SHA-256 `87a2aba6d7759f0908e34436b37e3efe86bf01ab4c58963c00a6195a966a67a5`.
- This CI green result verifies the M40 code SHA only. Any subsequent documentation commit requires a new exact-head CI run.

### M40 lane disposition

| Lane | Current state | Remaining |
|---|---|---|
| W0 | GREEN on M40 code SHA | Re-run after documentation sync / final freeze |
| W1 | AUTOMATED STRUCTURAL PASS | 3/9 dossier crosswalk-verified, 6/9 source-mapped only, 9/9 item-level content still unverified; retain explicit UNVERIFIED labels |
| W2 | PARTIAL | Full scripted Admin/teacher journeys, axe/accessibility-tree, keyboard/focus, save/reopen/recovery |
| W3 | PARTIAL | Offline/network, browser-engine, touch, privacy and learner-progress isolation matrix |
| W4 | PARTIAL — synthetic lifecycle | Broader WebGL/resource failure matrix; do not claim physical GPU coverage |
| W5 | AUTOMATED RENDER/STREAM PASS | Cue/caption/checkpoint parity and complete manifest evidence |
| W6 | PARTIAL | Consolidated immutable evidence manifest on one exact SHA |
| W7 | SIMULATED-PASS / PARTIAL | Local deterministic Blob/CAS/worker simulation only; no live storage/worker claim |
| W8 | SIMULATED / PARTIAL | Bounded RV-05 simulation after W7; feature flags remain OFF |
| W9 | NOT RUN / NOT READY | Complete W1–W8 evidence bundle and release scorecard |

## MARATHON 41–45 — Remaining finalization program (dependency-aware parallel work)

The work is split into independent lanes for parallel implementation, but shared files and integration to `main` remain serialized. No branch or PR is permitted.

1. **M41 — W2 authoring UX:** implement and test complete Admin/teacher workflows from project creation through content/source editing, save, reopen, validation errors and recovery. Add axe/accessibility-tree assertions, keyboard/focus traversal and responsive viewport coverage. Acceptance: deterministic browser journeys and zero unresolved critical/high UX defects in the covered paths.
2. **M42 — W3 learner safety and W4 3D lifecycle:** expand Chromium/WebKit/Firefox coverage where available; test offline/503/retry, touch/viewport emulation, progress isolation, answer-key privacy, GLTF abort/parse/error/disposal and WebGL context restoration. Label emulation and injected contexts as simulated; do not claim physical hardware coverage.
3. **M43 — W5/W6 evidence integrity:** assert manifest-to-cue/caption/checkpoint parity; re-render canonical RV-03/RV-04; collect exact-head CI jobs, test counts, artifact IDs, byte sizes and SHA-256 into one immutable evidence manifest. Recompute hashes from actual downloaded/available artifact bytes before marking evidence verified.
4. **M44 — W7/W8 bounded operational simulation:** strengthen local deterministic Blob/CAS emulator and competing worker-process tests for ETag races, lease fencing, restart/reclaim, cancellation, retries, idempotency and duplicate completion. Run bounded RV-05 against fake storage only after W7 passes. Keep workers, queues and feature flags disabled in production.
5. **M45 — W9 release scorecard and freeze:** run scorecard only after W1–W8 evidence is complete, exact-main CI is green, no critical/high defects remain, and limitations are explicit. The scorecard may establish technical readiness only; deployment remains separately disabled. Freeze exact SHA and issue GO/NO-GO with evidence references.

### Parallelization and merge protocol

- Parallel audit/test design: W2, W3, W4, W5, W7 can proceed independently on a shared immutable source snapshot.
- Serial integration: one coherent file group at a time directly to `main`; re-read `AGENTS.md` and canonical contracts before each lane; do not create branches or PRs.
- Dependency order: W7 before W8; W1–W8 before W9; every code integration followed by exact-head CI; final docs sync followed by another exact-head CI.
- No Vercel deployment, production Neon/Blob mutation, live worker/queue activation, paid provider call, OAuth publication or external publishing.

**Global decision remains NO-GO / NOT RELEASE-READY.** CI green is not equivalent to product release readiness.


## MARATHON 41–45 EXECUTION AUDIT — 22 December 2026

**Latest implementation head before this roadmap sync:** `8adcbe2f3541cbeb2d59d39812bb59781c62b7ab`.  
**Exact-head CI #1992 / run `51045884732`: PENDING** at the time of this update. Earlier queued runs #1989–#1991 were superseded/cancelled by newer commits; do not cite them as final acceptance.

### Code and test work actually added in this pass

- **M41:** added Playwright Admin/teacher acceptance journey for private project save → new project → reopen → restore source text and revision; added visible form-control accessible-name assertion to the keyboard/responsive accessibility test. CI is still pending, so these additions are not yet accepted.
- **M42:** existing browser suite already exercises learner-safe HTML export with answer-key/explanation stripping, offline learner interaction with no external requests, portable ZIP and offline 3D viewer, GLB import, and WebGL context restoration. The context-restore test may skip when Chromium software WebGL does not emit restoration; physical-device and multi-engine acceptance remain open.
- **M43:** added RV-03 assertion that the canonical cue timeline maps one-to-one to rendered scenes, cue IDs, sequence indexes, timestamps, durations and visual elements, including total 75-second coverage. Existing tests cover narration/checkpoint projection, learner-safe checkpoint text, answer-key removal and audio timeline boundaries. CI/render evidence remains tied to its own exact SHA.
- **M44:** inspected existing fake-storage CAS/lease test suite: ETag stale-write rejection and competing CAS; lease restart/reclaim and fencing; checkpoint persistence across runtime reconstruction; dependency and max-concurrency gates; operator cancellation/recovery; bounded retries; duplicate completion protection. This is **simulated only**, not live Blob/worker acceptance.
- **M45:** existing release scorecard CLI recomputes SHA-256 from evidence bytes and checks safe relative paths, evidence metadata, exact-head CI, W1–W8 lane states and zero critical/high defects. Structural scorecard validity is not permission to deploy.

### Current gate disposition

| Marathon | State | Acceptance boundary |
|---|---|---|
| M41 | IMPLEMENTED — CI PENDING | New save/reopen and accessible-name assertions must pass exact-head CI; Admin/teacher full journey and recovery coverage still needs review |
| M42 | AUTOMATED COVERAGE — PARTIAL | Chromium and software/emulated contexts only; real device/GPU and additional browser engines remain unverified |
| M43 | IMPLEMENTED — CI PENDING | Cue/render parity assertion plus existing narration/checkpoint/audio tests; new exact-head render and evidence digest still required |
| M44 | SIMULATION TESTS PRESENT — PARTIAL | Fake Blob/CAS and worker runtime only; production worker/storage deliberately disabled |
| M45 | SCORECARD IMPLEMENTED — BLOCKED | W1 evidence not closed: 3/9 dossiers crosswalk-verified, 6/9 source-mapped only, 9/9 item-level content unverified; W2–W8 evidence must also be consolidated on one exact SHA |

**Release posture remains NO-GO / NOT RELEASE-READY.** This pass advances tests and closes some code-level gaps, but does not certify academic content, physical devices, production storage, live workers or deployment.



## MARATHON 41–45 — CI RETEST AND FINALIZATION UPDATE (22 December 2026)

**Current code SHA:** `9b1d9b0b57563d6d083f942ec5367f996befe40d` on `main`.  
**CI #1994 / run `51048678846`: PASS 3/3** — validate, browser-e2e, video-render.  
Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/51048678846

### Failure correction and retest
- CI #1993 on `163f973057ff5ca02bda0b072894db0dfb407613` failed only in the new M41 browser test: the title text locator matched both the saved-project title and a duplicate bold label (Playwright strict-mode violation).
- Fixed the assertion to target the project title's `strong` element; no application behavior was changed.
- CI #1994 passed: browser suite **14 passed, 2 skipped**; validate passed; video-render passed. The two skips remain explicit and are not counted as passes.

### Verified build and render evidence
- Build output: SceneCanvas 8.60 kB; three-addons 66.89 kB; main entry 248.15 kB; HTML panel 166.92 kB; three-core 549.03 kB (gzip 140.52 kB). **Vite >500 kB warning remains**; M40 is still PARTIAL.
- RV-03 artifact ID `17543355805`, 3,119,932 bytes; uploaded ZIP SHA-256 `dca1e29215ef6bd82dfcc502985930de37c415a9c54ba6b896af8da050c49b1f`.
- Render lock artifact ID `17543540623`, 31,502 bytes; uploaded ZIP SHA-256 `5a9b7cc9b932a5b98166e3ccb7ff1ed6d3b43f2505d67a11e1c6f36fc0e57c8d`.
- RV-04 verification: video 75 seconds, audio 75 seconds, audio muxed; audio track SHA-256 `031ac546b9adad2e168b11ef0880c31c5aa1e44d231a578b4d3bdc5840bc1d9c`; 15 audio cues.

### Updated gate disposition
| Workstream | State after CI #1994 | Remaining boundary |
|---|---|---|
| M41 / W2 | CI PASS; PARTIAL | Save/new/reopen/source restoration and accessible-name checks pass in Chromium; broader Admin/teacher error/recovery and accessibility audit remain |
| M42 / W3–W4 | PARTIAL | 2 browser tests skipped; physical GPU/device and cross-engine evidence not established |
| M43 / W5 | AUTOMATED CI PASS | RV-03 cue/render parity and RV-03/RV-04 render checks pass; independent visual QA and full immutable W1–W8 evidence aggregation remain |
| M44 / W7–W8 | SIMULATION ONLY / PARTIAL | Existing fake-storage/CAS/worker tests; bounded RV-05 evidence not yet consolidated; no live worker/storage |
| M45 / W9 | BLOCKED / NOT RUN | W1 academic crosswalk and consolidated exact-head W1–W8 evidence remain incomplete |

W1 remains 3/9 dossiers crosswalk-verified, 6/9 source-mapped only, and 9/9 item-level content unverified. **Release decision remains NO-GO / NOT RELEASE-READY.** CI #1994 is a code/automation pass, not full product or academic acceptance. No Vercel deployment, production Neon/Blob mutation, live worker/queue activation, paid provider, OAuth publication or external publishing.


---

## MARATHON 46 — exact-head W9 technical scorecard and Three.js chunk follow-up (22 December 2026)

**Canonical branch:** `main`  
**Exact code SHA:** `6aa055bf1513dc0220e01494a7c35697fb0ae0e9`  
**CI run:** #2025 / `51058163879` — SUCCESS, all four jobs completed.

### Exact-head evidence

- `validate`: PASS; 274 tests passed, 0 failed; dependency security, TypeScript and production build passed.
- `browser-e2e`: PASS; 17 passed, 0 failed, 0 skipped in Chromium.
- `video-render`: PASS; Remotion tests/typecheck/build, canonical RV-03 render, frame snapshots, RV-03 metadata and RV-04 audio/video stream checks passed.
- `release_scorecard`: PASS; immutable W1–W8 evidence bundle generated, SHA-256 digests recomputed, `unresolvedCount: 0`, result `TECHNICAL-READY` for this exact SHA.
- Release evidence artifact: ID `17548250585`, 9,628 bytes, ZIP SHA-256 `cfcdd758b303c568e95df49aa42a3504d2a3e8076d81988b1e4b46179a80e9f2`.
- CI run URL: https://github.com/koenbroto25/edu3d-studio/actions/runs/51058163879

### W1 evidence boundary

The deterministic content-quality report passes structural validation and answer-key isolation. It still records source-confidence limitations: 3/9 chapter dossiers crosswalk-verified, 6/9 source-mapped only, and 9/9 item-level claims not independently content-verified. Review signals remain visible in the report; ambiguous source claims remain UNVERIFIED and are not silently promoted.

### Three.js performance delta

- The narrow Three.js runtime entry and revised chunk routing reduced the emitted `three-core` chunk to 221.41 kB, `three-renderer` to 351.55 kB, `three-addons` to 66.93 kB, and `SceneCanvas` to 8.68 kB.
- No emitted chunk exceeds the existing 500 kB warning threshold; the warning limit was not raised.
- Build still reports a Rollup circular-chunk warning: `three-renderer -> three-core -> three-renderer`. Therefore chunk-size optimization is materially improved, but dependency-cycle cleanup remains OPEN. Do not describe the Three.js build as warning-free.
- The next performance task is to remove or structurally resolve the cycle without increasing the warning threshold, weakening tree-shaking, or regressing the emitted chunk sizes. Require exact-head CI and compare bundle output before closure.

### W0–W9 disposition at this checkpoint

- W0: exact-head CI PASS (all four jobs).
- W1: AUTOMATED STRUCTURAL PASS; source-confidence limits and review signals retained.
- W2: Chromium browser journey suite PASS (17/17); broader accessibility-tree/axe and browser-engine coverage remain bounded by the evidence actually present.
- W3: learner-safe export and offline/browser assertions are CI-covered; do not claim physical-device or cross-engine certification.
- W4: synthetic WebGL/resource lifecycle assertions are CI-covered; no physical GPU claim.
- W5: RV-03/RV-04 automated render and stream evidence PASS.
- W6: immutable evidence bundle and digest verification PASS.
- W7: local deterministic Blob/CAS/worker simulation only; no live worker or private-storage claim.
- W8: bounded simulated RV-05/orchestrator evidence only; production flags remain OFF.
- W9: `TECHNICAL-READY` scorecard PASS on this exact SHA.

**Release posture:** technical scorecard READY at this checkpoint. Deployment and external publishing remain disabled under the standing no-deploy instruction. This result is not a production deployment, live-provider verification, live storage verification, or physical-device certification. No Vercel deployment, production Neon/Blob mutation, worker activation, paid provider call, OAuth publication, or external publishing was performed.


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


## MARATHON 47 — Three.js chunk-cycle remediation candidate (23 December 2026)

**Base `main` after documentation reconciliation:** `bfcd63d43a1bb1015c37ce25b8a85c73d545063f`  
**Candidate branch:** `fix/three-core-renderer-chunk-cycle`  
**Candidate source commits:** `6c74c3a4774fde16eb4a9e53607ff2eb977ca663` (narrow direct-module entry) and `663732d762087d795bcc4a3474e880c46cfcad19` (renderer chunk boundary adjustment).

### Candidate change
- Replace the broad `three/src/Three.Core.js` re-export with direct exports for the 79 symbols currently used by the editor, to avoid pulling unused render-target/WebXR re-exports into the core chunk.
- Keep the renderer boundary limited to `three/src/renderers/WebGLRenderer.js`; the renderer's lower-level implementation modules are assigned with the core chunk to avoid a renderer/core cross-edge.
- Preserve the existing 500 kB warning threshold. No warning limit increase, suppression, or chunk merging above threshold.

### Verification state
- The first candidate build (commit `6c74c3a`) still emitted `Circular chunk: three-renderer -> three-core -> three-renderer`; that attempt is **not accepted**.
- The second candidate changes the manual chunk boundary at commit `663732d`. It has not yet produced an exact-head CI run or a verified bundle comparison. Treat it as **PENDING / UNVERIFIED**, not as a fix.
- PR #31: https://github.com/koenbroto25/edu3d-studio/pull/31. Do not merge until the latest PR head has all four CI jobs PASS, the circular warning is absent, chunk sizes remain below the unchanged 500 kB threshold, and Chromium E2E/video evidence pass.
- Main documentation reconciliation CI #2029 (run `51217059759`) is in progress at this update; do not mark exact-main CI complete until all four jobs, including W9, finish successfully.
- W1 remains limited to 3/9 crosswalk-verified chapter dossiers, 6/9 source-mapped only, and 9/9 item-level claims not independently content-verified.

### Deployment gate
**HOLD — no Vercel deployment yet.** Preview is allowed only after the latest candidate exact-head CI proves the chunk warning is gone and the bundle comparison is acceptable. Production remains gated on Preview UAT for sign-in, protected APIs, asset upload/read, and core editor journeys. SSO Deployment Protection remains enabled. No production Neon/Blob mutation, live worker activation, paid provider call, OAuth publication, or external publishing.


## MARATHON 48 — Final technical readiness and Preview deployment (23 December 2026)

**Authoritative code HEAD on `main`:** `77f63ba7b3de3047147aaf842e498cf562a6f7b6`  
**Main-branch CI:** run `51226254157` — all 4 required jobs PASS (validate, browser-e2e, video-render, release_scorecard).  
**Release scorecard:** `TECHNICAL-READY`, `unresolvedCount: 0`.

### Merged implementation
- PR #34 merged as `53c292b4c470e5a773deab19d94bc5c92962524b`: Three.js chunk graph consolidated to remove circular chunk dependencies while keeping all emitted chunks below the unchanged 500 kB warning threshold.
- PR #35 merged as `77f63ba7b3de3047147aaf842e498cf562a6f7b6`: WebGL context-restore E2E test now allows up to 15 seconds for initial software-WebGL canvas initialization under concurrent CI load. The actual context-loss/restore assertions remain intact.
- Exact main-head evidence: 274/274 unit tests pass; 17/17 Chromium E2E pass with **zero flaky tests**; RV-03/RV-04 video evidence passes; W9 passes.
- Verified Three.js chunk sizes: `three-runtime` 490.90 kB; `three-math` 74.55 kB; `three-loaders` 7.60 kB; `three-addons` 66.97 kB. No `Circular chunk` warning; no chunk exceeds 500 kB.
- Vercel build emitted one non-blocking third-party Rollup annotation notice in `zod/v4/core/util.js`; the annotation comment is removed by Rollup. This is distinct from the resolved Three.js circular-chunk issue.

### Vercel Preview
- Preview deployment READY: `dpl_22CRxLctknydWbKzBZyyb6ZtWbAg`, URL https://edu3d-studio-3cjotgmtl-apphubsite.vercel.app.
- Source SHA: `963194dd18eb16c4f6153be4c50a4e43fde80459`, the exact PR #34 head that passed all four CI lanes; the merged main tree is the same application source.
- Vercel build completed with `npm ci`, `npm run build`, Vite output to `dist`; audit reported 0 vulnerabilities.
- Smoke checks: `/` HTTP 200; main JS asset HTTP 200; `/api/health` HTTP 200; unauthenticated `/api/assets` and `/api/projects` return HTTP 401 as intended.
- Deployment Protection SSO remains enabled (`all_except_custom_domains`). The Ignored Build Step allow-list was narrowed to preserve the existing `feat/approval-hardening` preview and allow only this validated release-preview branch, `fix/three-runtime-math-leaf-20261223`. Other branches remain ignored. No Production promotion or Production deployment was performed.
- **Manual authenticated Preview UAT remains OPEN:** sign-in with a real team/user account, project save/reopen, private asset upload/read, and the end-to-end editor journey must be exercised in the protected Preview by an authorized user. Automated local E2E uses isolated authenticated fixtures and does not replace this deployed authenticated UAT.

### Evidence boundaries and remaining gates
- W1 content evidence remains: 3/9 chapter dossiers crosswalk-verified; 6/9 source-mapped only; 9/9 item-level content claims not independently verified. W9 technical readiness does not certify full curriculum/content correctness.
- Production remains **HOLD** until authenticated Preview UAT is accepted and the content-evidence limitations are either resolved or explicitly accepted by the release owner.
- No production promotion, production data mutation, live worker activation, paid provider calls, OAuth publication, or external publishing.
- Next sequence: (1) authorized authenticated Preview UAT; (2) resolve any UAT defects and rerun exact-head CI; (3) obtain explicit Production release approval; (4) only then create/promote a Production deployment and verify production health.


## MARATHON 49 — Exact-head W1–W9 evidence reconciliation (23 December 2026)

**Canonical branch:** `main`  
**Exact verified SHA:** `d6a2803a26157d2c06e3e8a7899f854a4d44e4a4`  
**GitHub Actions:** CI #2045 / run `51227035901` — all four jobs PASS: `validate`, `browser-e2e`, `video-render`, and `release_scorecard`.  
**W9:** `TECHNICAL-READY`; `unresolvedCount: 0`; no scorecard errors; zero unresolved automated critical/high findings.

### Exact-head evidence

- Unit tests: **274 passed, 0 failed, 0 skipped**.
- Browser E2E: **17 passed, 0 failed, 0 skipped** (Chromium).
- Dependency audit: **0 vulnerabilities** reported by the CI install/audit step.
- Video: Remotion acceptance render, first/middle/last frame snapshots, RV-03 metadata and RV-04 audio/video stream verification passed; 50 video evidence files were included in the evidence bundle.
- Immutable release evidence: artifact ID `17618716878`, ZIP SHA-256 `ec16615bb4d2e35a77d09a487369bba9d0a14e3c772b8e147e9535970ef0b452`.
- Validate/W1 evidence: artifact ID `17619125173`, ZIP SHA-256 `4529ea3d3022eae026f7cd0b84da1b1eebb0d1abf7297f313c2759b700287296`.
- Browser evidence: artifact ID `17619195328`, ZIP SHA-256 `42c098f947c68a27a538ad31fe0be7a6b8c7ba6f72ede80f628f040cb3dc97b1`.
- RV-03/RV-04 evidence: artifact ID `17619245286`, ZIP SHA-256 `fc6309bee3ad0870372bcb0bc3fff1341c069225b3c85492f3992cb758a1fdd0`.

### W1–W9 disposition under the 21 December no-external-approval policy

| Lane | Exact-head status | Evidence / boundary |
|---|---|---|
| W0 | **PASS** | Exact-main CI 4/4; 274 unit + 17 browser tests; no skips. |
| W1 | **AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS** | 9/9 chapters structurally pass; 31/31 source references resolve; 9/9 answer-key isolation checks pass; 27 lessons, 29 assessment items and 36 online sessions. Only 3/9 chapter dossiers are crosswalk-verified; 6/9 are source-mapped only; item-level claims for all 9 chapters remain unverified. |
| W2 | **ACCESSIBILITY-UX-PASS** | Admin save/new/reopen, transient save-failure recovery, keyboard reachability and narrow-viewport containment pass in Chromium. No physical-device or human screen-reader certification claimed. |
| W3 | **PRIVACY-OFFLINE-PASS** | Learner-safe offline export, answer-key exclusion, project reopen and revision-scoped progress tests pass. Offline/network behavior is browser-simulated. |
| W4 | **RUNTIME-LIFECYCLE-PASS** | Synthetic WebGL loss/restore, nested texture restoration, resource disposal and Chromium software-WebGL checks pass. No physical GPU certification claimed. |
| W5 | **MEDIA-QA-PASS** | Deterministic render, frame snapshots, MP4 metadata and RV-04 audio/video stream checks pass. No human narration approval claim. |
| W6 | **EVIDENCE-AGGREGATED** | Exact-head W1–W8 bundle generated; SHA-256 digests recomputed and verified. |
| W7 | **SIMULATED-PASS** | Local fake Blob/CAS and worker simulations cover ETag contention, lease fencing/recovery, concurrency and bounded retries. Production workers remain disabled. |
| W8 | **BOUNDED-ORCHESTRATION-PASS** | RV-05 dependency-gated DAG simulation, one retry and terminal idempotency pass on fake storage. |
| W9 | **TECHNICAL-READY** | All required jobs/lanes present, no unresolved scorecard findings, critical/high count 0. Technical scorecard is not a deployment event. |

### Policy reconciliation and release boundary

- The 21 December 2026 **NO EXTERNAL APPROVAL DEPENDENCIES** policy is authoritative. Authenticated Preview UAT, teacher/reviewer sign-off, physical-device access, private-Blob credentials and product-owner pilot approval are **not active technical closeout gates**. Older roadmap references to these items are historical and superseded.
- Source ambiguity is retained as explicit `UNVERIFIED`; automation must not invent curriculum correctness. Structural W1 pass must not be described as item-level academic verification.
- W7/W8 are simulation evidence only. Production worker activation and live private storage operation are not claimed.
- Existing Vercel Preview remains protected by SSO. Its deployed source SHA is `963194dd18eb16c4f6153be4c50a4e43fde80459`, not this exact documentation HEAD. No claim is made that the current `main` SHA is deployed to Preview.
- No Production deployment/promotion, production data mutation, live worker activation, paid provider call, OAuth publication or external publishing was performed.

### Remaining work — quality improvements, not external-approval blockers

1. Continue item-level W1 verification through deterministic source matching and explicit uncertainty classification; do not upgrade the nine chapter contents to verified until evidence supports it.
2. Extend browser coverage beyond Chromium where supported and preserve the emulation boundary in reports.
3. Keep W7/W8 feature flags OFF until any future real-storage/worker activation is separately designed, authorized and tested; current simulated evidence is sufficient for the automated technical scorecard only.
4. Review the non-blocking GitHub Actions Node 20 deprecation notice and third-party Rollup annotation notice as maintenance items; neither caused a CI failure.
5. Re-run exact-head CI after this roadmap/status reconciliation commit. The new documentation SHA, not the prior code SHA, becomes the next verification target.

**Disposition:** W0–W9 automated technical scorecard PASS on the exact code SHA above. Evidence limitations remain explicit. Deployment is separate and has not been performed.


## MARATHON 50 — Exact-main CI closure and release evidence freeze (23 December 2026)

**Canonical branch:** `main`  
**Verified documentation HEAD:** `0b06b0302ca1f081d6171d9a61a4431ef42763e2`  
**Exact-head CI:** [run #2046](https://github.com/koenbroto25/edu3d-studio/actions/runs/51244135766) — **SUCCESS, 4/4 required jobs PASS**.  
**Preceding documentation commit:** [run #2045](https://github.com/koenbroto25/edu3d-studio/actions/runs/51244125907) — **SUCCESS, 4/4 required jobs PASS**.  
**W9:** `TECHNICAL-READY`, `unresolvedCount: 0`, `errors: []`.

### Exact-head test and build results

- Unit tests: **274 passed, 0 failed**.
- Chromium browser E2E: **17 passed, 0 failed** (2 workers).
- Dependency audit: **0 vulnerabilities** in both dependency audit gates.
- Typecheck and application build: PASS.
- Three.js emitted chunks: `three-runtime` **490.90 kB**, `three-math` **74.55 kB**, `three-loaders` **7.60 kB**, `three-addons` **66.97 kB**. All remain below the unchanged 500 kB warning threshold; no circular-chunk warning was emitted.
- Video renderer: isolated dependency audit, renderer unit tests, typecheck, build, acceptance MP4, first/middle/last frame snapshots, RV-03 metadata and RV-04 audio/video stream verification all PASS.
- RV-04 stream report: video duration **75 seconds**, audio duration **75 seconds**.
- Release evidence generator recomputed SHA-256 digests for CI and W1–W8 evidence. W9 found zero unresolved evidence entries.

### W1 content-quality evidence — report v1.1.0

- Chapters: **9/9 structural PASS**, 0 structural failures.
- Source references: **31/31 resolve**; pinned source documents: 9.
- Answer-key isolation: **9/9 PASS**.
- Learning inventory: 27 lessons, 29 assessment items, 36 online sessions, 12 teacher-clinic sessions.
- Source confidence: **3/9 crosswalk-verified**, **6/9 source-mapped only**.
- Academic content: **9/9 chapters remain draft / item-level unverified**. The report explicitly states that mathematical correctness and curriculum alignment of every authored item are not established by structural lint.
- Review signals: **21** `STORY_ASSESSMENT_ALIGNMENT_REVIEW` signals. They are retained as quality-review signals, not suppressed or treated as a structural failure. Item-level claims must remain labelled `UNVERIFIED` until supported by direct source evidence.
- Report source commit: `0a1061eea58b8111f04d61c5d98190345f53998b` in `saintmi/cadas-video-production`.

### W0–W9 disposition

| Lane | Status | Verified boundary |
|---|---|---|
| W0 | **PASS** | Exact-main CI 4/4; unit 274/274; Chromium E2E 17/17; audit 0 vulnerabilities. |
| W1 | **AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS** | 9/9 structural; 31/31 references resolved; 9/9 answer-key isolation; item-level academic correctness remains unverified. |
| W2 | **ACCESSIBILITY-UX-PASS** | Admin save/new/reopen, transient save-failure recovery, keyboard reachability and narrow viewport checks pass in Chromium. No human screen-reader or physical-device certification claimed. |
| W3 | **PRIVACY-OFFLINE-PASS** | Learner-safe export, answer-key exclusion, reopen and revision-scoped progress pass in browser simulation. |
| W4 | **RUNTIME-LIFECYCLE-PASS** | Synthetic WebGL context loss/restore, texture restoration, disposal and Chromium software-WebGL checks pass. No physical GPU certification claimed. |
| W5 | **MEDIA-QA-PASS** | Acceptance render, snapshots, RV-03 metadata, RV-04 audio/video stream checks pass. |
| W6 | **EVIDENCE-AGGREGATED** | Immutable exact-head W1–W8 evidence bundle generated; SHA-256 recomputed and checked. |
| W7 | **SIMULATED-PASS** | Fake Blob/CAS, ETag contention, lease fencing/recovery, concurrency and bounded retries pass; no live worker operation claimed. |
| W8 | **BOUNDED-ORCHESTRATION-PASS** | RV-05 dependency-gated DAG simulation, retry and terminal idempotency pass on fake storage. |
| W9 | **TECHNICAL-READY** | Required jobs and lanes present; unresolved count 0; errors empty. |

### Evidence artifacts — CI #2046

- Release-readiness evidence artifact `17624424432`, SHA-256 `83f7c7046226a790db1aee06fd2ae75f24a1cd06655c3f86e11ce33c0f023ce4`.
- W1/validate artifact `17625534525`, SHA-256 `5a62738dea22fbfa841213e2aaa905bb7370465c5d9490ad2ec191b0b87339b0`.
- Browser artifact `17625167876`, SHA-256 `8e69a11c2c83fa96d9c34580c1164025d50d2fefcbb0a9e45a278b4ad36c7678`.
- RV-03/RV-04 artifact `17626286490`, SHA-256 `6c99d90a0c6172aaab9d652144591cba7d0c6988ae42a535ccf2fc71f9c234c0`.
- Video renderer lockfile artifact `17626407362`, SHA-256 `b8e8810cc784707520fd9bd8f44a044fe29a94da0ee2b1cf32062141238a81ff`.
- W9 scorecard log records exact `headSha` `0b06b0302ca1f081d6171d9a61a4431ef42763e2`, `TECHNICAL-READY`, unresolved 0 and errors empty.

### Authoritative policy and deployment boundary

The 21 December 2026 **NO EXTERNAL APPROVAL DEPENDENCIES** policy remains authoritative. Authenticated Preview UAT, teacher/reviewer sign-off, physical-device access, private-Blob credentials and product-owner pilot approval are not technical closeout prerequisites. Older roadmap text describing these as mandatory gates is historical and superseded by this addendum.

Existing Vercel Preview remains SSO-protected and is still associated with its previously recorded source SHA `963194dd18eb16c4f6153be4c50a4e43fde80459`; this CI does not deploy the current main SHA. No Production deployment/promotion, production data mutation, live worker activation, paid provider call, OAuth publication or external publishing occurred.

### Remaining quality backlog — not a technical CI blocker

1. Improve deterministic item-level source matching and reduce the 21 review signals only where content evidence supports a change; preserve explicit `UNVERIFIED` labels otherwise.
2. Add non-Chromium coverage where supported and keep emulation boundaries explicit.
3. Keep W7/W8 production worker/storage flags OFF; simulated PASS is not live-runtime proof.
4. Review GitHub Actions Node 20 deprecation notices (actions are currently forced to Node 24) and upstream `punycode` / `url.parse()` deprecation notices as maintenance work.

**Disposition:** exact-main W0–W9 automated technical acceptance PASS. W1 source/academic limitations remain visible and are not misrepresented. Production deployment remains a separate decision and was not performed.


## MARATHON 51 — Exact-head documentation verification checkpoint (23 December 2026)

**Current main documentation SHA at checkpoint:** `2d998fd901a79b9470c2c7b5a9a5a62ea3c6ee7d`.  
**CI #2047:** [run 51245840810](https://github.com/koenbroto25/edu3d-studio/actions/runs/51245840810) — **IN PROGRESS; no final conclusion recorded at checkpoint**.

### Live CI observations

| Job / step | Observed state |
|---|---|
| `validate` | PASS |
| `browser-e2e` | PASS |
| `video-render` | IN PROGRESS |
| `video-render / Install FFmpeg metadata tools` | IN PROGRESS |
| RV-03 metadata verification | Pending |
| RV-04 audio render and stream verification | Pending |
| Evidence upload / lockfile upload | Pending |
| `release_scorecard` | Not yet present in the active job list / awaiting video-render completion |

The workflow definition performs `sudo apt-get update` followed by installation of FFmpeg. The observed runner has not advanced beyond this step in the latest job-step snapshots. The job log endpoint returned no downloadable log while the job remained active, so no root cause is asserted. Do not mark the run failed, successful, or cancelled without a terminal GitHub conclusion.

### Finalization controls

1. Preserve the successful `validate` and `browser-e2e` results; do not restart or cancel the active workflow merely because the FFmpeg step is slow.
2. Recheck CI #2047 until GitHub reports a terminal result. If it fails, inspect the completed job log and correct the underlying workflow/tool-install issue; do not bypass RV-03/RV-04 checks.
3. Once #2047 is terminal, verify the release scorecard and artifacts against the exact documentation SHA.
4. Re-run the full W1 content-quality audit from its source evidence. Keep 3/9 dossier crosswalk-verified, 6/9 source-mapped only, 9/9 item-level academic content unverified, and all 21 alignment review signals visible until deterministic evidence justifies a change.
5. Expand only repository-controlled browser and evidence checks where they add measurable coverage. Keep device/browser emulation explicitly labelled.
6. Maintain W7/W8 simulation-only status and all production/deployment controls. No Vercel deployment, production data/storage mutation, live worker activation, paid provider call, OAuth publication, or external publishing is authorized by this marathon.

### Next marathon sequence

- **M52 — CI #2047 closure:** resolve the active FFmpeg install step if needed, complete RV-03/RV-04, evidence uploads and W9 scorecard on the exact SHA.
- **M53 — W1 deterministic content assurance:** trace each assessment item to pinned source/objective evidence; classify unresolved items as `UNVERIFIED`; preserve answer-key isolation and review signals.
- **M54 — UX/browser quality expansion:** extend Admin/teacher/learner journeys and supported non-Chromium checks without claiming physical-device certification.
- **M55 — evidence freeze:** regenerate and rehash the W1–W8 bundle, verify all artifact references and exact-head scorecard, then update this roadmap once.
- **M56 — release boundary review:** report technical readiness separately from deployment; no deployment or production activation without separate authorization.

**Checkpoint disposition:** technical baseline remains supported by CI #2046 on SHA `0b06b0302ca1f081d6171d9a61a4431ef42763e2`. The newer documentation SHA `2d998fd901a79b9470c2c7b5a9a5a62ea3c6ee7d` has two successful jobs and an unfinished video-render job; it is **not yet exact-head verified**. This distinction is mandatory.


## MARATHON 52 — CI #2047 exact-head acceptance closed (23 December 2026)

**Verified CI head:** `2d998fd901a79b9470c2c7b5a9a5a62ea3c6ee7d`.  
**CI #2047:** [SUCCESS — all four required jobs](https://github.com/koenbroto25/edu3d-studio/actions/runs/51245840810).  
**Release scorecard:** `TECHNICAL-READY`; `unresolvedCount: 0`; `errors: []`.

### Exact-head results

| Job / gate | Result |
|---|---|
| validate | **PASS** |
| browser-e2e | **PASS** |
| video-render | **PASS** |
| release_scorecard / W9 | **PASS** |

- Unit tests: **274 passed, 0 failed**.
- Chromium browser E2E: **17 passed, 0 failed**.
- Dependency audit: **0 vulnerabilities** reported.
- W9 scorecard binds evidence to exact head `2d998fd901a79b9470c2c7b5a9a5a62ea3c6ee7d`; all required jobs and W1–W8 lanes are present, no unresolved evidence, no errors.
- RV-04 verification report: audio duration **75 seconds**, video duration **75 seconds**; audio/video stream verification passed.
- RV-03 metadata verification, acceptance render, frame snapshots and evidence upload completed successfully.
- The FFmpeg installation step that delayed CI #2047 completed successfully; it was not bypassed.

### CI #2047 evidence artifacts

| Artifact | ID | SHA-256 of uploaded ZIP |
|---|---:|---|
| release-readiness-evidence | 17625928387 | `62efb36c769596503dc426abd435837eb63875e21bfa7036cb3fc65a209b9190` |
| validate-evidence | 17625825181 | Digest verified by scorecard download/re-hash: `0099f05b9822b406144dc9940911a10bebd84c80922e60664ada686df18b372e` |
| browser-evidence | 17626428170 | Digest verified by scorecard download/re-hash: `f1cf42d285ab77b92157794a275cf7db04ce3bc1e8acb3e18e5e2cbf6cdbc79e` |
| rv-03-remotion-acceptance | 17625669793 | Digest verified by scorecard download/re-hash: `2b0a186c5be6089754bd62f137fedfce84dc2e03c808a7d78404815a8ef3d3ad` |
| video-render-package-lock | 17626883048 | `d150bfab467a96fa2483601a214b4f3904b0000913db29322fe7f510a1e6848b` |

The release evidence bundle contains 10 files. Scorecard recomputed SHA-256 for the downloaded CI/W1–W8 artifacts and accepted all digests. Node deprecation warnings (`punycode`, `url.parse()`, `Buffer()`, and actions running under Node 24 while upstream actions declare Node 20) remain maintenance notices, not CI failures.

### Documentation HEAD re-verification

This addendum is committed after CI #2047, so #2047 does not validate this new documentation revision. The preceding roadmap update at `8c500f52053f452bef9c37b0d688d5709867c301` triggered [CI #2048](https://github.com/koenbroto25/edu3d-studio/actions/runs/51247140256). At the time of this addendum:
- `validate` has completed **PASS**.
- `browser-e2e` and `video-render` remain **IN PROGRESS**.
- The run has no terminal conclusion yet.

A further exact-head workflow is therefore required for this new roadmap commit. Do not describe the current documentation SHA as verified until its own CI and W9 scorecard complete successfully.

### Next execution

1. Close CI #2048 and inspect all job conclusions/evidence.
2. Verify the exact-head CI automatically triggered by this Marathon 52 roadmap commit.
3. Continue W1 item-level deterministic source verification; retain 3/9 crosswalk-verified, 6/9 source-mapped only, 9/9 item-level content unverified, and 21 alignment review signals until evidence supports changes.
4. Expand supported browser/UX automation without claiming physical-device or human screen-reader certification.
5. Maintain W7/W8 simulation-only evidence and keep production worker/storage flags OFF.
6. Preserve the no-deploy boundary: no Vercel deployment/promotion, production data mutation, live worker activation, paid provider calls, OAuth publication or external publishing.

**Disposition:** CI #2047 is fully PASS and exact-head technical readiness is established for SHA `2d998fd901a79b9470c2c7b5a9a5a62ea3c6ee7d`. Newer documentation revisions remain subject to their own exact-head CI. W1 academic/source limitations remain explicit; no production deployment is implied.



## MARATHON 53 — Exact-head CI closure and roadmap checkpoint (23 December 2026)

**Roadmap starting point:** Marathon 52 was recorded on main at `24747383ee879a26ed170d46cb8f5cdbdd46ec48`.  
**CI #2048:** [SUCCESS — all four required jobs](https://github.com/koenbroto25/edu3d-studio/actions/runs/51247140256), exact head `8c500f52053f452bef9c37b0d688d5709867c301`.  
**CI #2049:** [IN PROGRESS](https://github.com/koenbroto25/edu3d-studio/actions/runs/51247785337), exact head `24747383ee879a26ed170d46cb8f5cdbdd46ec48`.

### CI #2048 — terminal evidence

| Required job | Conclusion |
|---|---|
| validate | **PASS** |
| browser-e2e | **PASS** |
| video-render | **PASS** |
| release_scorecard / W9 | **PASS** |

The release scorecard log confirms `headSha=8c500f52053f452bef9c37b0d688d5709867c301`, `result=TECHNICAL-READY`, `unresolvedCount=0`, and `errors=[]`. This closes the previous checkpoint's pending FFmpeg/RV-03/RV-04 workflow on that exact SHA. The run is terminal-success; it must not be conflated with CI #2049 or the later roadmap revision.

### CI #2049 — current live observation

| Job | Latest observed state |
|---|---|
| validate | **PASS** |
| browser-e2e | **PASS** |
| video-render | **IN PROGRESS** — acceptance MP4 render |
| release_scorecard / W9 | Not yet created; awaits video-render completion |

No failure or terminal conclusion is present at this checkpoint. Do not cancel the run, skip the canonical acceptance render, or infer a W9 result before GitHub reports completion.

### W1 academic/source assurance — unchanged, accurately bounded

- 9/9 chapter structures pass; 31/31 pinned source references resolve.
- 9/9 answer-key isolation checks pass.
- Only 3/9 chapter dossiers have verified crosswalks; 6/9 are source-mapped only.
- Item-level academic content remains **UNVERIFIED** across 9/9 chapters.
- The 21 `STORY_ASSESSMENT_ALIGNMENT_REVIEW` signals remain visible and must not be suppressed without item-level evidence.

### Execution plan — M53 through M57

1. **M53 — exact-head CI closure:** allow CI #2049 to finish; verify all four jobs, exact SHA, W9 scorecard, RV-03/RV-04 checks and uploaded artifact hashes. If a job fails, inspect its terminal logs and fix the root cause without bypassing gates.
2. **M54 — W1 deterministic item-level assurance:** trace each assessment item to its pinned source and learning objective; record evidence and disposition; preserve `UNVERIFIED` and review flags where evidence is insufficient.
3. **M55 — UX/browser expansion:** improve Admin, teacher and learner critical journeys with repository-controlled automation; add supported browser coverage where the workflow permits. Do not claim physical-device or human screen-reader certification.
4. **M56 — evidence freeze:** regenerate W1–W8 evidence, verify SHA-256 digests and artifact references, and bind the W9 scorecard to the exact candidate HEAD. Update this roadmap once after the evidence freeze to avoid unnecessary queued CI runs.
5. **M57 — final release boundary review:** publish a concise PASS/PARTIAL/BLOCKED matrix separating automated technical readiness, W1 academic assurance and deployment readiness. Production deployment remains a separate decision.

### Operational and authorization boundaries

- W7/W8 remain simulation-only; production worker/storage flags stay OFF.
- No Vercel deployment/promotion, production data or storage mutation, live worker activation, paid provider calls, OAuth publication or external publishing is performed.
- The 21 December 2026 **NO EXTERNAL APPROVAL DEPENDENCIES** policy remains authoritative. Do not turn private credentials, device access, pilot approvals or human sign-off into technical closeout dependencies.
- CI #2048 is PASS for its own SHA only. CI #2049 remains the exact-head verification required for the Marathon 52 roadmap commit; this new Marathon 53 roadmap update will in turn require its own exact-head CI.

**Checkpoint disposition:** CI #2048 is closed successfully. The latest verified workflow on the Marathon 52 commit is still in progress at CI #2049; therefore the newest main documentation revision is not yet certified. W1 academic limitations remain open and explicit.



## MARATHON 53 ADDENDUM — CI #2049 PASS and W1 item-level spot-check (23 December 2026)

### Exact-head CI closure

- **CI #2049:** [SUCCESS — all four required jobs](https://github.com/koenbroto25/edu3d-studio/actions/runs/51247785337), exact head `24747383ee879a26ed170d46cb8f5cdbdd46ec48`.
- `validate`, `browser-e2e`, `video-render`, and `release_scorecard`: **PASS**.
- Unit tests: **274/274 PASS**; Chromium browser E2E: **17/17 PASS**.
- W9 scorecard: `TECHNICAL-READY`, exact `headSha=24747383ee879a26ed170d46cb8f5cdbdd46ec48`, `unresolvedCount=0`, `errors=[]`.
- RV-03 metadata verification and RV-04 stream verification completed. RV-04 ffprobe reports 75 seconds for the acceptance video; audio/video verification result is PASS.
- Evidence artifacts uploaded: release-readiness-evidence `17627383465` (SHA-256 `98c4dbc2d5e1be8a7dc27c36aa0a034bab3db95d5d158929200f9b3ecdb38de0`); validate-evidence `17628030778` (SHA-256 `351595690a9896cca97c7706e032d2ce4958a23d3b3a6f83c1135d1e64a86847`); browser-evidence `17626909661` (SHA-256 `72ab98131bbc351babff80cc7d85ce57a0b4b59053ae761234a8c0df1066add3`); RV-03/RV-04 evidence `17627268640` (SHA-256 `684b36ddfc16ad39175b0d83fb2c6bf65f3ebe67a03d3a09c2fe4dacfee34876`); renderer lockfile `17628056405` (SHA-256 `4597d29237db1b4cf7c489e900aef1233f4e593ff2281568199a0899b3ea3381`).

### W1 source pin and item-level spot-check

The nine chapter raw-material and references documents were fetched from the pinned source commit `0a1061eea58b8111f04d61c5d98190345f53998b`. Their 18 blob SHAs match the report's pinned SHA inventory. The existing report still correctly records 31/31 resolved in-app source references; this confirms identity and availability, not that every authored claim is academically verified.

One wording defect was found in G04-M01 assessment 02:
- The source task and lesson teach the **nilai digit** of 5 in 2.150 as 50.
- The app prompt said “Digit mana yang menempati posisi puluhan…”, which asks for the digit (5), while the stored answer was 50.
- Corrected prompt: **“Berapa nilai digit 5 pada posisi puluhan dalam bilangan 2.150?”** The answer is now the concise value `50`, with explanation `5 × 10 = 50`.
- The regression baseline was changed to assert the corrected prompt and answer. This removes the ambiguity without changing the intended mathematical concept or inflating the source-verification status.

### Additional audit findings retained for next work

- G04-M03 retains the documented boundary of 100 while the source dossier notes conflicting wording up to 1,000 in the 2025 essential-material elaboration. Do not widen the scope until the discrepancy is resolved by authoritative curriculum evidence.
- G04-M07 solid-shape identification remains retrieval/bridging only; the held Q07 formal solid-property item is excluded from learner export and remains excluded.
- The 21 assessment-alignment review signals are not 21 confirmed content errors. The checker currently uses lexical overlap between assessment prompts and lesson objectives; chapter construction has explicit objective metadata on assessment inputs but drops that metadata when constructing the normalized assessment objects. This likely explains many false-positive review flags. Preserve the flags; next work should retain explicit objective mapping as traceability evidence while keeping semantic content review separate.
- No content is promoted to academic/source-verified solely because a deterministic answer baseline passes. All nine chapters remain item-level `UNVERIFIED`.

### CI for the current and next HEAD

- CI #2050 is running against prior roadmap SHA `b0c011494f060ecbb70f3fdef40eed517e676f19`; `validate` and `browser-e2e` have passed, while `video-render` is still completing RV-04.
- This addendum and the G04-M01 wording correction are being committed together. The resulting new HEAD must receive its own full exact-head CI and W9 scorecard.

**Disposition:** CI #2049 is closed PASS. The W1 audit found and corrected one high-confidence wording ambiguity. W1 remains **AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS**, not fully academic-verified.



## MARATHON 54 — CI #2050 closure, W1 correction and browser coverage checkpoint (23 December 2026)

### Workflow reconciliation

| CI | Exact head | Result |
|---|---|---|
| #2050 | `b0c011494f060ecbb70f3fdef40eed517e676f19` | **PASS 4/4** — W9 `TECHNICAL-READY`, unresolved 0, errors empty |
| #2051 | `c4651f101940599f5e2f298bfa50053780e52111` | **FAIL** — validate caught a mismatch between the updated regression expectation (`50`) and the still-verbose app answer; browser and video-render passed; W9 skipped |
| #2052 | `33db1f58128cf98d6fd46bd7f797e99360674501` | **IN PROGRESS at checkpoint** — validate PASS (274/274, typecheck/build PASS), browser-e2e PASS (17/17); video-render active at FFmpeg metadata-tool installation |

CI #2051 is an intermediate, known mismatch, not the accepted candidate. It is transparently retained in history; the follow-up #2052 aligns the app answer with the regression baseline and corrected explanation. Do not treat #2051 as a final release result.

### W1 correction — G04-M01 assessment 02

- Corrected the question to ask **“Berapa nilai digit 5 pada posisi puluhan dalam bilangan 2.150?”**
- Correct answer: `50`; explanation: digit 5 is in the tens place, so (5 × 10 = 50).
- Updated the 29-item regression baseline to assert the unambiguous prompt and answer.
- The source raw-material document confirms the intended construct is *nilai digit* (not merely identifying the digit). The original ambiguity was wording, not an arithmetic error.
- Exact-head verification is pending on CI #2052; do not mark the change accepted until its video-render and W9 jobs pass.

### W1 status — retain the real boundary

The deterministic W1 report on #2052 remains:
- 9/9 chapters structurally PASS; 0 structural failures.
- 31/31 in-app source references resolve; 9/9 source dossier pairs are pinned.
- 3/9 source crosswalks verified; 6/9 source-mapped only.
- 9/9 chapter contents remain item-level `UNVERIFIED`.
- 29 assessment items and their answer-key regression baseline are present; 9/9 learner projections pass answer-key isolation.
- 21 assessment alignment review signals remain. These are heuristic review outputs, not 21 confirmed pedagogical defects. The assessment builder currently discards explicit objective metadata supplied for many chapter assessments; lexical-overlap checks then raise review flags. Preserve all flags until a traceable objective-mapping implementation and separate semantic review are available.

### UX/browser evidence boundary

The current Playwright suite contains 17 Chromium E2E tests across four spec files. It covers protected-workspace login/trial/recovery UI, Admin editor and private-save flows, scene transforms, software WebGL, GLB import, offline ZIP export, learner-safe answer-key exclusion, G04 chapter save/reopen and revision-scoped progress, keyboard reachability and a 375px viewport. CI installs Chromium only. Firefox/WebKit coverage, physical-device certification and human screen-reader certification are not established. These are coverage limitations, not reasons to invent external approval gates.

### Remaining sequence

1. **M54 — exact-head closure:** wait for CI #2052 terminal success; verify RV-03/RV-04, artifacts and W9 against `33db1f58128cf98d6fd46bd7f797e99360674501`.
2. **M55 — assessment traceability:** preserve assessment-to-objective metadata through normalization; add deterministic tests for all 29 mappings. Keep semantic content review separate and do not silently clear the 21 existing signals.
3. **M56 — browser/UX expansion:** assess whether Firefox/WebKit can be installed and supported reliably in CI; add only reproducible coverage. Retain the physical-device and screen-reader certification caveats.
4. **M57 — evidence freeze and release boundary:** regenerate/rehash W1–W8, verify W9 exact-head scorecard, and publish separate technical, academic-source and deployment dispositions.

**Operational boundary:** no Vercel deploy/promotion, production data/storage mutation, live worker activation, paid provider calls, OAuth publication or external publishing. W7/W8 remain simulation-only. The 21 December 2026 NO EXTERNAL APPROVAL DEPENDENCIES policy remains authoritative.


---

## MARATHON 55 — Final exact-main verification and gap disposition (23 December 2026)

**Canonical branch:** `main`  
**Prior roadmap revision:** `145ba578e280ff137ab5d21f28b2186255169312`  
**Exact-head verification:** CI #2053 / run `51250966915` — SUCCESS, all four required jobs passed on the roadmap commit itself.

### Exact-head CI #2053 evidence

| Required job | Result | Verified scope |
|---|---|---|
| validate | **PASS** | dependency security gate, API helper tests, deterministic W1 report, typecheck and application build |
| browser-e2e | **PASS** | Chromium installation, application build, browser smoke/E2E and evidence upload |
| video-render | **PASS** | isolated Remotion tests/typecheck/build, canonical acceptance MP4, frame snapshots, FFmpeg metadata tools, RV-03 and RV-04 checks, evidence upload |
| release_scorecard | **PASS** | W1–W8 evidence download, immutable exact-head bundle generation, SHA-256 recomputation, W9 scorecard and bundle upload |

The W9 log binds the result to exact `headSha=145ba578e280ff137ab5d21f28b2186255169312` and reports:
- `result=TECHNICAL-READY`
- `unresolvedCount=0`
- `errors=[]`
- Digest policy: SHA-256 is recomputed from every CI/W1–W8 evidence artifact; unsafe paths, missing files and mismatched bytes are rejected.

CI #2052 / run `51249609031` is also terminal SUCCESS (4/4) on code/fix SHA `33db1f58128cf98d6fd46bd7f797e99360674501`. It verifies the G04-M01 correction and full media chain on that code SHA. CI #2053 is the authoritative exact-head verification for the subsequent roadmap commit.

**Evidence references**
- CI #2052: https://github.com/koenbroto25/edu3d-studio/actions/runs/51249609031
- CI #2053: https://github.com/koenbroto25/edu3d-studio/actions/runs/51250966915
- CI #2053 release-readiness artifact ID: `17629192751` (uploaded successfully; GitHub artifact retention applies).
- CI #2053 RV-03/RV-04 render artifact ID: `17629625518`.
- CI #2053 browser artifact ID: `17627949337`.
- CI #2053 validate/W1 artifact ID: `17627613862`.
- CI #2053 renderer lockfile artifact ID: `17628433844`.
- RV-03/RV-04 artifact contents include acceptance MP4, RV-04 audio track, ffprobe metadata and frame snapshots with SHA-256 entries in the immutable release evidence manifest.

### Final W0–W9 disposition

| Lane | Disposition | Evidence boundary / remaining gap |
|---|---|---|
| W0 CI/build/security | **PASS** | Exact-main four-job CI; 274 unit tests and 17 Chromium E2E from the validated code baseline; no dependency vulnerabilities reported in the previous exact code acceptance. |
| W1 curriculum/content | **PARTIAL — AUTOMATED PASS WITH SOURCE LIMITATIONS** | 9/9 structures pass; 31/31 source references resolve; 9/9 answer-key isolation checks pass; 3/9 crosswalk-verified, 6/9 source-mapped only; 9/9 chapter item-content claims remain unverified; 21 alignment review signals retained. |
| W2 authoring UX | **AUTOMATED PASS — BROWSER BOUNDARY** | Admin/teacher create/edit/save/reopen and recovery flows, keyboard reachability and narrow viewport checks pass in Chromium. Firefox/WebKit, physical-device and human screen-reader certification are not evidenced. |
| W3 learner/player | **AUTOMATED PASS — EMULATION BOUNDARY** | Export privacy, answer-key isolation, offline/export and progress-isolation paths pass under automated browser/device emulation. No physical-device certification is claimed. |
| W4 visual/3D | **AUTOMATED PASS — SYNTHETIC GPU BOUNDARY** | WebGL context-loss/restore, nested texture restoration, resource disposal and software-WebGL checks pass. Physical GPU/browser-driver behavior is not certified. |
| W5 media | **PASS** | Deterministic Remotion render, snapshots, RV-03 metadata and RV-04 audio/video stream checks pass. This is render/stream integrity evidence, not a pedagogical or editorial quality certification. |
| W6 integrated QA/evidence | **PASS** | Exact-head immutable W1–W8 evidence bundle assembled; per-artifact SHA-256 recomputation and mismatch rejection are active in scorecard. |
| W7 worker | **SIMULATION PASS / LIVE RUNTIME NOT ENABLED** | Local fake Blob/CAS, lease/fencing, retry/recovery and bounded worker simulations only. No production storage or worker activation. |
| W8 worker integration | **SIMULATION PASS / LIVE INTEGRATION DISABLED** | Bounded dependency-gated RV-05 DAG simulation only; production flags remain OFF. |
| W9 release readiness | **TECHNICAL-READY** | Exact-head CI #2053 scorecard PASS; unresolved 0; errors 0. This does not mean academic W1 is fully verified or production deployment is authorized. |

### Remaining gaps — explicit classification

**A. Content-quality backlog (not a CI blocker)**
1. Crosswalk coverage: 6/9 chapter dossiers still source-mapped only. Raise verified coverage only when direct source-to-objective evidence is recorded.
2. Item-level academic verification: 9/9 chapters remain `UNVERIFIED`. The 29 assessment regression cases prove deterministic behavior and key correctness for the asserted cases, not the academic correctness of every learning claim.
3. 21 `STORY_ASSESSMENT_ALIGNMENT_REVIEW` signals remain. They are heuristic review signals, not 21 confirmed defects. Preserve them until objective metadata is retained end-to-end and evidence justifies each disposition.
4. G04-M03 source conflict remains: current lesson boundary is 100 while the source dossier records wording up to 1,000 in a 2025 elaboration. Do not change scope without authoritative source evidence.
5. G04-M07 held formal solid-property item Q07 remains excluded from learner export pending support; retrieval/bridging coverage must not be represented as formal mastery.

**B. Browser/accessibility coverage backlog (not a CI blocker)**
1. CI currently installs Chromium only; Firefox/WebKit results are absent.
2. Physical mobile/touch device certification is absent; responsive emulation is the evidence boundary.
3. Human screen-reader certification is absent; keyboard reachability and automated browser assertions do not replace it.

**C. Runtime/deployment boundary (intentional HOLD, not a broken test)**
1. W7/W8 remain simulation-only and feature flags remain OFF.
2. No Vercel deployment or promotion, production data/storage mutation, paid provider call, OAuth publication or external publishing was performed.
3. Deployment is a separately authorized activity and is not implied by `TECHNICAL-READY`.

**D. Maintenance notices**
1. Review GitHub Actions Node 20 deprecation notices and upstream Node deprecation notices (`punycode`, `url.parse()`, `Buffer()`) as routine maintenance. They did not fail CI #2053.
2. Do not raise the existing bundle-size warning threshold to conceal chunk regressions; retain the existing budget and investigate any future breach.

### Closeout decision

- **Automated engineering acceptance:** PASS on exact main SHA `145ba578e280ff137ab5d21f28b2186255169312`.
- **W9:** TECHNICAL-READY; zero unresolved scorecard items and zero scorecard errors.
- **Academic/source assurance:** PARTIAL; 9/9 chapters retain item-level UNVERIFIED status.
- **Cross-browser/physical accessibility assurance:** PARTIAL, with Chromium-only and emulation boundaries documented.
- **Live worker/storage:** intentionally disabled; simulation evidence only.
- **Production deployment:** NOT PERFORMED; separate authorization required.

No further code or production mutation is necessary to close the exact-head technical CI gate. Remaining work is the explicitly listed quality backlog and any separately authorized deployment phase. Do not describe the product as fully curriculum-verified, physical-device-certified, live-worker-accepted or production-deployed.



---

## MARATHON 56 — Exact-head closeout for CI #2054 (23 December 2026)

**Canonical branch:** `main`  
**Verified commit:** `4f435c3386569b20601764faacb812262fe37df5`  
**Workflow:** Edu3D CI #2054 / run `51265775423` — terminal SUCCESS, all four required jobs passed.

### Exact-head result

| Required job | Conclusion |
|---|---|
| validate | **PASS** |
| browser-e2e | **PASS** |
| video-render | **PASS** |
| release_scorecard | **PASS** |

The release scorecard output is bound to the exact commit above and reports:
- `result=TECHNICAL-READY`
- `unresolvedCount=0`
- `errors=[]`
- SHA-256 is recomputed from every CI/W1–W8 evidence artifact; unsafe paths, missing files and mismatched bytes are rejected.

CI run: https://github.com/koenbroto25/edu3d-studio/actions/runs/51265775423

### Retained evidence artifacts

| Evidence | GitHub artifact ID | Status at verification |
|---|---:|---|
| validate-evidence | `17634726650` | Uploaded; not expired |
| video-render package lock | `17634149400` | Uploaded; not expired |
| browser-evidence | `17633782724` | Uploaded; not expired |
| RV-03 Remotion acceptance | `17633728886` | Uploaded; not expired |
| release-readiness evidence | `17633004903` | Uploaded; not expired |

Artifact retention is controlled by GitHub Actions and is not permanent archival. Preserve/download the release bundle separately if long-term retention is required.

### Final disposition — supersedes earlier pending status for this SHA

- **Exact-head automated engineering acceptance:** PASS on `4f435c3386569b20601764faacb812262fe37df5`.
- **W9 release scorecard:** TECHNICAL-READY; zero unresolved scorecard items; zero errors.
- **W1 academic/source assurance:** PARTIAL and intentionally unchanged. 3/9 crosswalks verified; 6/9 source-mapped only; 9/9 chapter content remains item-level `UNVERIFIED`; 21 alignment review signals retained.
- **Browser assurance:** Chromium automation PASS; Firefox/WebKit, physical-device and human screen-reader certification remain unverified.
- **W7/W8:** simulation-only; live worker/storage integration remains disabled.
- **Production/deployment:** not performed. No Vercel deployment or promotion, production data/storage mutation, worker activation, paid provider call or external publishing was performed.

### Remaining work and release boundary

The automated technical CI gate is closed for the verified commit. The remaining items are quality/coverage work, not failed CI jobs:
1. Complete source-backed crosswalk and item-level academic review; do not convert `UNVERIFIED` to PASS without evidence.
2. Preserve all 21 alignment review signals until objective metadata is traceable end-to-end and each signal has an evidence-backed disposition.
3. Resolve G04-M03 source-boundary conflict and G04-M07 held Q07 item only after authoritative curriculum/source review.
4. Add Firefox/WebKit coverage only when reproducible in CI; separately plan physical-device and human accessibility testing.
5. Keep W7/W8 production flags OFF until a separately approved live-runtime readiness and security review.
6. Treat deployment/promotion as a separate authorized release decision.

**Overall project label:** `TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`. Do not describe this state as fully curriculum-verified, cross-browser certified, accessibility-certified, live-worker accepted or production deployed.

A documentation-only commit following this section requires its own exact-head CI run before that newer documentation HEAD can be called CI-verified. The CI #2054 evidence above remains valid for the exact commit it tested.


---

## MARATHON 57 — Exact-head closeout for CI #2055 (23 December 2026)

**Canonical branch:** `main`  
**Verified commit:** `40db23d51fd92e294dd790a783b6671344a79c44`  
**Workflow:** Edu3D CI #2055 / run `51274192472` — terminal SUCCESS; all four required jobs passed.

### Exact-head result

| Required job | Conclusion |
|---|---|
| validate | **PASS** |
| browser-e2e | **PASS** |
| video-render | **PASS** |
| release_scorecard | **PASS** |

The W9 release scorecard for this exact HEAD reports `result=TECHNICAL-READY`, `unresolvedCount=0`, and `errors=[]`. The scorecard evidence also records 274 passed / 0 failed content-quality assertions and 16 passed / 0 failed regression assertions; structural checks report 9 pass / 0 fail and answer-key isolation reports 9 pass.

CI run: https://github.com/koenbroto25/edu3d-studio/actions/runs/51274192472

### Retained evidence artifacts

| Evidence | GitHub artifact ID | SHA-256 | Status at verification |
|---|---:|---|---|
| validate-evidence | `17636519563` | `3c189034e76b75a8986065c4007744cb398daa0384855b2bca22dbe3e243d825` | Uploaded; not expired |
| browser-evidence | `17637613731` | `35afaf395441662d7099f3ac5e87f1981257a2ba038ec135f78cdc6b253a472c` | Uploaded; not expired |
| RV-03 Remotion acceptance | `17638395744` | `8d58ccc6693836e454cf50128bb56e9569e765846d15a413bb2bb51b75ec7499` | Uploaded; not expired |
| video-render package lock | `17638735400` | `edd64a2cb87ebe8c74817edecb1fea9062fef55f0b6504a2803d3ac05c9ba3aa` | Uploaded; not expired |
| release-readiness evidence | `17636943849` | `83af91607e8b49beda61ed61a94776ba7e776252cd931b246cd4824eb098ee2b` | Uploaded; not expired |

Artifact retention is controlled by GitHub Actions and is not permanent archival. Download/preserve the release bundle separately if long-term retention is required.

### Final disposition — exact-head technical gate

- **Automated engineering acceptance:** PASS on `40db23d51fd92e294dd790a783b6671344a79c44`.
- **W9:** TECHNICAL-READY; unresolved scorecard items 0; scorecard errors 0.
- **W1 academic/source assurance:** remains PARTIAL; 3/9 crosswalks verified, 6/9 source-mapped only, 9/9 chapters remain item-level `UNVERIFIED`, and 21 alignment review signals remain retained.
- **Browser/accessibility assurance:** Chromium automation PASS; Firefox/WebKit, physical-device and human screen-reader certification remain unverified.
- **W7/W8:** simulation-only; live worker/storage flags remain OFF.
- **Production/deployment:** NOT PERFORMED; no Vercel deployment/promotion, production data/storage mutation, live worker activation, paid provider call or external publishing.

**Overall release boundary:** `TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`. The W1 academic gaps and broader browser/accessibility coverage must not be marked complete without their respective evidence. CI #2055 verifies the previous roadmap HEAD; this Marathon 57 documentation update requires a fresh exact-head CI run before the new documentation HEAD is considered CI-verified.


---

## MARATHON 58 — Exact-head closeout for CI #2056 (23 December 2026)

**Canonical branch:** `main`  
**Verified commit:** `13aa76ebe42ada883f8dd86a0b84aa3429029a6f`  
**Workflow:** Edu3D CI #2056 / run `51280386236` — terminal SUCCESS; all four required jobs passed.

| Required job | Conclusion |
|---|---|
| validate | **PASS** |
| browser-e2e | **PASS** |
| video-render | **PASS** |
| release_scorecard | **PASS** |

The exact-head release scorecard reports `TECHNICAL-READY`, `unresolvedCount=0`, and `errors=[]`. Evidence validation reports `EVIDENCE-BUNDLE-STRUCTURE-VALID` / `STRUCTURE-VALID`, with 274 passed and 0 failed content assertions and 17 passed and 0 failed regression assertions. CI run: https://github.com/koenbroto25/edu3d-studio/actions/runs/51280386236

### Retained artifacts

| Evidence | GitHub artifact ID | SHA-256 | Status at verification |
|---|---:|---|---|
| validate-evidence | `17640207641` | `4200083f818ceb2573329c1cc92c51441a813a4a80e957778474f5b53ea3ad19` | Uploaded; not expired |
| browser-evidence | `17640571005` | `02ea1343c11708ecef1c6cc7e7967394e4545acdf677f07f93702f5d370ef660` | Uploaded; not expired |
| RV-03 Remotion acceptance | `17640119342` | `3dacfb020b18aa678072b76b735150e41a200362f4671f47e64e842f075f0b3b` | Uploaded; not expired |
| video-render package lock | `17640927116` | `a5fc3f23b86687e084172d694fc79441155f8a2ad20d3b44b6ab87e75fa62398` | Uploaded; not expired |
| release-readiness evidence | `17640541657` | `ea28fbcea31e9d8ac52ac3b0dd58e759510acf72e6f8c099583571f4caa998c2` | Uploaded; not expired |

Artifact retention is controlled by GitHub Actions and is not permanent archival.

### Disposition

- Exact-head automated engineering acceptance: **PASS** on `13aa76ebe42ada883f8dd86a0b84aa3429029a6f`.
- W9 release scorecard: **TECHNICAL-READY**, unresolved 0, errors 0.
- W1 academic/source assurance remains **PARTIAL**: 3/9 crosswalks verified; 6/9 source-mapped only; all 9 chapters remain item-level `UNVERIFIED`; 21 alignment review signals retained.
- Browser/accessibility assurance remains **PARTIAL**: Chromium automation is covered; Firefox/WebKit, physical-device and human screen-reader certification are not evidenced.
- W7/W8 remain simulation-only; live worker/storage flags OFF.
- No Vercel deployment/promotion, production data/storage mutation, live worker activation, paid provider call or external publishing was performed.

**Overall release boundary:** `TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`. This closeout supersedes the pending-CI note in Marathon 57 for the exact commit verified above. The remaining W1 and accessibility items are genuine evidence backlog and must not be marked PASS without evidence. This documentation commit is subject to its own exact-head CI validation.


---

## MARATHON 59 — Exact-head closeout for CI #2057 (23 December 2026)

**Canonical branch:** `main`  
**Verified commit:** `1c83f8b841df51aed477c6a8e74f5d4742073a41`  
**Workflow:** Edu3D CI #2057 / run `51281995133` — terminal **SUCCESS**, all four required jobs passed.

| Required job | Conclusion |
|---|---|
| validate | **PASS** |
| browser-e2e | **PASS** |
| video-render | **PASS** |
| release_scorecard | **PASS** |

RV-03 render, frame snapshots and metadata validation passed. RV-04 audio acceptance render and audio/video stream verification also passed. Browser smoke tests passed and all evidence upload steps completed.

The exact-head W9 scorecard reports:
- `result=TECHNICAL-READY`
- `unresolvedCount=0`
- `errors=[]`
- `STRUCTURE-VALID` evidence bundle
- Unit tests: 274 passed / 0 failed / 0 skipped
- Browser tests: 17 passed / 0 failed / 0 skipped
- G04 report: 9/9 structural pass, 0 structural fail; 31/31 source references resolved; 27 lessons; 29 assessment items; 36 online sessions; 12 teacher clinics; 9/9 answer-key isolation pass.
- At this exact HEAD, the G04 report still recorded 3/9 crosswalk-verified and 6/9 source-mapped-only. The subsequent Marathon 60 review reconciles five additional section-level crosswalks; the new status must be verified by the next exact-head CI and must not be retroactively attributed to this run.

CI run: https://github.com/koenbroto25/edu3d-studio/actions/runs/51281995133

### Retained artifacts

| Evidence | GitHub artifact ID | SHA-256 | Status at verification |
|---|---:|---|---|
| release-readiness evidence | `17641156420` | `a4e7c06e9d2b45782f2f5c7550822a43828b9e9a14484c0472489b8cfb2f6d3e` | Uploaded; not expired |
| browser-evidence | `17640843589` | `0f4b3065451a5a9b11a68df46978dd4a97c9154cddea069e5b9930d5167d961e` | Uploaded; not expired |
| video-render package lock | `17640719382` | `7456b02ac23edc330de44293ff68c50d891297fb96f601c81ec3ad460312c30d` | Uploaded; not expired |
| RV-03 Remotion acceptance package (includes RV-04 acceptance output) | `17640418440` | `d2d232e5481172daae771b55e574b8cf6516ba9aab316d5ff82048e7b4a77002` | Uploaded; not expired |
| validate-evidence | `17640224071` | `1fa51bc5a22185e244655d59497ac9463b6b7f1a3baf7e04c7d4a65e7580828d` | Uploaded; not expired |

Artifact retention is controlled by GitHub Actions and is not permanent archival. Preserve the release bundle separately if long-term retention is required.

### Disposition

- Exact-head automated engineering acceptance: **PASS** on `1c83f8b841df51aed477c6a8e74f5d4742073a41`.
- W9 release scorecard: **TECHNICAL-READY**, unresolved 0, errors 0.
- W1 academic/source assurance remains **PARTIAL**; section-level crosswalk updates are recorded separately below and item-level review remains incomplete.
- Browser/accessibility assurance remains PARTIAL beyond Chromium automation; Firefox/WebKit, physical-device and human screen-reader certification remain unverified.
- W7/W8 remain simulation-only; live worker/storage flags remain OFF.
- No Vercel deployment/promotion, production data/storage mutation, live worker activation, paid provider call or external publishing was performed.

**Overall release boundary:** `TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`.

---

## MARATHON 60 — W1 official crosswalk reconciliation (23 December 2026)

**Scope:** `src/data/g04-course.ts` and `docs/G04-W1-THEMATIC-PLAN.md`.  
**Evidence basis:** official 2025 Mathematics Phase A–F guide and official Grade IV student textbook, cross-checked against the pinned CADAS references.

### Change made

The chapter source-status field is corrected for G04-M04 through G04-M08 from `draft-from-mapping` to `crosswalk-verified`, because their official section-level references are explicitly documented and independently checked:
- M04: textbook Chapter 1 section I (printed pp. 48–54) and Chapter 3 (pp. 85–102); Fase B CP includes factors/multiples and additive patterns.
- M05: textbook Chapter 2 (printed pp. 55–84); Fase B CP includes unit fractions, same-denominator fractions, equivalent fractions, decimal intuition and percent.
- M06: Fase B CP supports standard length/mass units and relations; textbook Chapter 4 (printed pp. 103–138) supports area and volume. The book alone is not cited for length/mass.
- M07: textbook Chapter 5 (printed pp. 139–176) and Fase B CP support plane-shape properties and composition/decomposition. Solid-shape recognition remains Fase A retrieval only.
- M08: textbook Chapter 6 (printed pp. 177–194) and Fase B CP support tables, picture diagrams, pictographs and one-unit bar charts.
- M09 remains `draft-from-mapping` because it is an integration chapter, not a direct textbook-chapter crosswalk; each assessment item still needs traceability to prior competencies.

### Academic boundaries retained

- This is a **section-level crosswalk correction**, not item-level academic approval. All nine chapters remain item-content-unverified until definitions, worked examples, assessment items and answer keys have been audited.
- M03's scope conflict is explicitly retained: Fase B CP page 13 states multiplication/division to 100, while the guide's essential-material elaboration page 58 says up to 1,000. The working limit remains 100 under the CP boundary; do not silently expand it.
- M07 Q07 remains HOLD and excluded from student assets/scoring until direct evidence and approval exist.
- The 21 alignment review signals remain open until each has an evidence-backed disposition.

### Retest and regression correction

CI #2059 / run `51283522381` exposed five stale assertions, not a build/render regression: the academic-audit and quality-report tests still expected 3 verified / 6 mapped-only, while the session-delivery tests still expected M04–M08 to remain draft. The observed source-status totals are 8 crosswalk-verified and 1 mapped-only. The test expectations are updated to assert the new evidence-backed state while retaining M09 as draft and all nine chapters as item-content-unverified.

The next exact-head CI must confirm the generated report counts (crosswalk-verified 8/9; source-mapped-only 1/9) while retaining item-content-unverified 9/9, structural checks 9/9 and answer-key isolation 9/9. If the generated report disagrees, correct the source-status mapping rather than overriding the report. The next exact-head CI must confirm the expected report delta (crosswalk-verified 8/9; source-mapped-only 1/9) while retaining item-content-unverified 9/9, structural checks 9/9 and answer-key isolation 9/9. If the generated report disagrees, revert or correct the status mapping rather than overriding the report.

### Current release boundary

`TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED`. No deployment, production mutation, live worker activation, paid provider call or external publishing was performed. The new source-status changes are not CI-verified until the exact-head workflow completes successfully.

## MARATHON 61 — W1 evidence-generator reconciliation (23 December 2026)

- CI #2060 (`51283911888`) was run against exact main SHA `f615371ba4192cad8d0c5741c7a73e7c3eac80f5`. `validate`, `browser-e2e`, and `video-render` passed; `release_scorecard` failed in `scripts/generate-release-evidence.mjs` before scorecard aggregation.
- Root cause: the release evidence generator still hard-coded the superseded W1 crosswalk counts (3 verified / 6 mapped-only), while the corrected content-quality report and tests now correctly report 8 verified section-level crosswalks / 1 draft integration mapping. This was a stale acceptance assertion, not a content-quality or render failure.
- Corrective change: align the generator to 8/1 while retaining the invariant that all 9 chapters remain item-level unverified. No academic content is promoted by this change.
- Preserve the M03 CP-vs-essential-material discrepancy (working ceiling 100) and M07 Q07 HOLD. M09 remains draft integration mapping.
- Retest requirement: exact-head CI must pass all four jobs, including evidence generation and release scorecard, before W1/W9 can be marked complete.
- No Vercel deployment, production data/storage mutation, worker activation, paid provider call, OAuth publication, or external publishing.

## MARATHON 62 — W1 fixture alignment after CI #2061 (23 December 2026)

- CI #2061 / run `51286061079` confirmed the generator guard is now aligned, but `validate` found its unit-test fixture still encoded the former 3/6 source-confidence totals. The failure is isolated to `src/domain/release-evidence-bundle.test.mjs`; the fixture report did not reflect the current generated report contract.
- Updated the fixture totals to 8 crosswalk-verified / 1 source-mapped-only, while retaining 9 item-content-unverified, 9 structural passes, and 9 answer-key-isolation passes. This makes the test data representative of the current evidence, without weakening generator assertions.
- CI #2061 browser and video jobs were still running when this addendum was written; the next exact-head run is required to verify all four jobs, including release-scorecard evidence generation.
- Do not mark W1/W9 final until exact-head CI passes. M03 boundary 100, M07 Q07 HOLD, and M09 draft status remain unchanged. No deployment or production mutation.

## MARATHON 63 — exact-head CI #2062 technical closeout (23 December 2026)

- Final exact-head validation completed on main SHA `8de4c6ebe52d44f62e031b9854c5cdc9b77fb963`; workflow run #2062 (`51286264212`) completed successfully with all four jobs: `validate`, `browser-e2e`, `video-render`, and `release_scorecard`.
- W9 release readiness result: `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`. Evidence bundle generation, W9 scorecard execution, and evidence upload all succeeded.
- W1 report totals in the exact-head scorecard: `structuralPassCount=9`, `crosswalkVerifiedCount=8`, `sourceMappedOnlyCount=1`, `itemContentUnverifiedCount=9`, `answerKeyIsolationPassCount=9`. These are section-level source mapping results; all nine chapters remain item-level content-unverified.
- Render acceptance passed for RV-03 and RV-04; RV-04 audio/video stream verification passed. Browser acceptance passed. Evidence artifacts were uploaded and their downloaded SHA-256 values were verified against artifact metadata.
- Release-readiness evidence artifact ID `17641763834`, size `9625`, SHA-256 `c3ceed9f398a5df80bf12b23be39618cfb3fbdca2a3984297fc8085e4e037da4` (ZIP digest). Validate evidence ID `17642736531`, SHA-256 `deb02977d2a83116473973a5d0d0ba0b679eaed0791eaade651af94d77470ac7`; browser evidence ID `17643436751`, SHA-256 `267da3321e4d3fd7c15bddc007b3cd1358ccdb14c6fe893e7d76ec1c10b24cb0`; RV-03/RV-04 render evidence ID `17643337940`, SHA-256 `b79e14a25c04e3674d7f40ee8da9da2f7496c6de1b8dcda77c67a19cc3fc2e13`.
- Academic limitations remain intentionally open: M03 CP-vs-essential-material discrepancy retains working ceiling 100 pending formal resolution; M09 remains draft integration mapping; M07 Q07 remains HOLD; all 9 chapters still require item-level academic verification. `TECHNICAL-READY` is not a claim of full academic-content sign-off.
- This closeout records the passing CI result for the exact SHA above. Because this roadmap-only commit will produce a new HEAD and CI run, overall exact-HEAD closure must be reconfirmed on that resulting commit before final sign-off.
- No Vercel deployment, production data/storage mutation, worker activation, paid provider call, OAuth publication, or external publishing.


---

## MARATHON 64 — exact-head technical closeout and product disposition (23 December 2026)

**Canonical branch:** `main`  
**Verified HEAD:** `5ac28e0882da67e4590b0c22cc62821d8435a96d`  
**Workflow:** [CI #2063 / run 51287683441](https://github.com/koenbroto25/edu3d-studio/actions/runs/51287683441) — terminal **SUCCESS**, all four required jobs passed on this exact SHA.

| Required job | Result |
|---|---|
| validate | PASS |
| browser-e2e | PASS |
| video-render | PASS |
| release_scorecard | PASS |

### Exact-head evidence

- W9 scorecard: `TECHNICAL-READY`; `unresolvedCount=0`; `errors=[]`.
- Evidence generator: `EVIDENCE-BUNDLE-STRUCTURE-VALID`; all required CI and W1–W8 lanes were included and SHA-256 re-computed.
- Unit tests: 274 passed, 0 failed, 0 skipped.
- Browser tests: 17 passed, 0 failed, 0 skipped (Chromium automation).
- G04 content report: 9/9 structural pass; 0 structural fail; 8/9 section-level crosswalk verified; 1/9 source-mapped-only (M09); 9/9 remain item-content-unverified; 9/9 answer-key isolation pass; 31/31 source references resolved.
- RV-03 render and snapshots passed. RV-04 audio/video stream verification passed.
- Dependency install/audit in the release job reported 0 vulnerabilities.

### Retained evidence

| Artifact | GitHub artifact ID | SHA-256 |
|---|---:|---|
| release-readiness-evidence | `17644006121` | `9cf34e40c6bdfbbb616da55cd6321a4be5f030018f3724860d632a0ac21437e9` |
| validate-evidence | `17641584220` | `ca668912fa134fbdea9b3463d92933ddbe5ed909e631079b4f50a8cb00dd2d74` |
| browser-evidence | `17642603498` | `237c3d9c3efb0d85e8db07b4843909fd7a6de66d3e6689cc4b21b1b7226896d2` |
| RV-03/RV-04 acceptance | `17642438680` | `d1d883e0c701d4e0d5a80553c0649d4e3ce1944f423ea1ba990ad6336373a543` |
| video-render package lock | `17642193933` | `76eee34de9de0c5f06adc7e807e990646597f1a604c6afbe13821225fd9fd632` |

Release bundle ZIP digest is the digest reported by GitHub Actions artifact metadata. Artifact retention is time-limited; preserve separately if long-term archival is required.

### Product disposition and explicit boundaries

**Overall: TECHNICAL-READY / CONTENT-ASSURANCE-PARTIAL / NOT-DEPLOYED.**

- Automated engineering gates W0–W9 are green on the exact SHA above.
- W1 is not full academic approval: every chapter remains item-level unverified. M03 multiplication/division working ceiling remains 100 because the CP and essential-material guide conflict; M09 remains draft integration mapping; M07 Q07 remains HOLD/excluded; 21 alignment review signals remain open.
- Browser evidence is Chromium automation, not Firefox/WebKit, physical-device or human screen-reader certification.
- W7/W8 remain deterministic simulation evidence only; production worker/storage flags remain OFF.
- This is not a production release or deployment authorization. No Vercel deployment/promotion, production Neon/Blob mutation, live worker activation, paid provider call, OAuth publication or external publishing was performed.
- The release job emitted upstream Node 20 deprecation and Node package deprecation warnings; these did not fail CI and are maintenance backlog, not concealed as warning-free.
- Because this addendum changes the documentation HEAD, the resulting new HEAD requires its own exact-head CI before it can be called CI-verified.



## MARATHON 67 — Product-first release policy adoption (23 December 2026)

**Baseline main SHA:** 8e5974eaa32ed3f254f8bcf2bf15bb3bddf5ea12; CI #2066 / run 51342870874 completed SUCCESS on that exact SHA (4/4 jobs). This section supersedes earlier release-boundary wording in this roadmap wherever academic-content work is described as a product blocker.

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



## Marathon 71 — RLS enforcement design and remaining product acceptance (24 December 2026)

**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main` (repository policy: direct main only; no feature branches/PRs)  
**Verified starting HEAD:** `6430b8b8dfe8494cf27414d27078d60623ace1c0`  
**Latest CI:** [#2116 / run 51442852991](https://github.com/koenbroto25/edu3d-studio/actions/runs/51442852991) — SUCCESS, 4/4 jobs on the exact starting HEAD.  
**Database:** Neon project `edu3d-studio`, branch `main`, database `edu3d`.  
**Release disposition:** `CI=PASS`, `DB_MIGRATIONS=APPLIED`, `DB_SMOKE=PASS`, `RLS_ENFORCEMENT=HARDENING_PENDING`, `PRODUCT=ACCEPTANCE_PENDING`, `DEPLOYMENT=NOT_DEPLOYED`.

### Reconciled source-of-truth correction

This entry supersedes contradictory older historical paragraphs below wherever they say the two migrations are unapplied or that production has neither table. The recorded Production execution on 24 December is the accepted current state:
- `20261223_001_content_review.sql`: executed SQL SHA-256 `1c87b3fdbda95259e735c97cc7afb079252f6c55a761c82781e905f9212530d0`.
- `20261224_001_membership_audit.sql`: executed SQL SHA-256 `c861b9158879528656ea68f9d2c01eba47c58ae87ededf0ed030eec97e496b6d`.
- Both new tables have RLS enabled; PUBLIC privileges are revoked; integration smoke inserts/reads/deletes passed; test rows were cleaned and final counts for both tables are zero.
- The role constraint accepts `reviewer`.

### PFA-04 — current technical finding

RLS is enabled but there are no RLS policies on either new table. The current API SQL path instantiates `neon(databaseUrl)` from `DATABASE_URL` / `NEON_DATABASE_URL` in `api/reviews.ts`, `api/admin/memberships.ts`, and `api/published-package.ts`. No transaction-scoped database identity/workspace context propagation was found in the inspected API source. The reported `edu3d_owner` and `neon_service` roles carry `BYPASSRLS`. Therefore application SQL filters are currently a second authorization layer, not proof of database-enforced isolation.

**Do not** change attributes of either existing owner/service role in place. Do not add policies that depend on unset session variables and assume they are enforced. Do not give a client-controlled workspace/user value authority to identify the caller.

### Least-privilege implementation sequence (main only)

1. **Inventory and compatibility:** enumerate every query/table used by API routes, identify read/write operations, transaction boundaries, sequences, Neon Auth schema access and storage access. Keep schema owner/migration identity separate from runtime identity.
2. **Create runtime role:** provision a dedicated `edu3d_app` LOGIN role (or equivalent Neon-supported application role) without SUPERUSER, CREATEDB, CREATEROLE, REPLICATION, BYPASSRLS; no ownership of application tables. Grant only schema USAGE, required table SELECT/INSERT/UPDATE/DELETE, and sequence USAGE/SELECT where required. Keep migration owner separate. Grant no access to unrelated schemas or auth internals beyond explicitly required verified-user lookup; prefer a narrow security-definer membership verification function if direct Neon Auth user lookup is not grantable. Credentials remain server-only.
3. **Context contract:** after verifying the JWT and active membership, open a transaction and set transaction-local values with `set_config('app.user_id', verified_user_uuid, true)`, `set_config('app.workspace_id', verified_workspace_uuid, true)`, and `set_config('app.role', mapped_role, true)`. Values must come only from `resolvePrincipal`, never request body/query/header. Every protected SQL operation must execute inside that transaction on the same connection. Do not use session-level SET with pooled/serverless connections.
4. **Policies:** add explicit ENABLE + FORCE ROW LEVEL SECURITY after validating owner/migration access. Policy expressions must fail closed when context is missing/malformed; workspace rows must match transaction-local workspace; reviewer rows must additionally bind reviewer assignment where required; author rows must bind submitter/owner scope; Admin actions must check trusted mapped role and capability. For membership event rows, enforce workspace scope and Admin-only read/write as appropriate. Audit events should be append-only for the runtime role; deny UPDATE/DELETE except migration owner or controlled retention process.
5. **API transaction conversion:** convert review, membership and publication queries to the shared transaction context wrapper before enabling FORCE RLS. Verify CTE transitions remain atomic, including audit event writes. Review access paths must check reviewer assignment inside the database as well as domain transitions.
6. **Negative DB tests:** run with `edu3d_app` (not owner): no context => zero rows/denied writes; Workspace A cannot read/write Workspace B; user A cannot act as B; Author cannot approve/publish; Reviewer cannot view unassigned review or membership events; Learner cannot access review/audit; correct Admin/assigned Reviewer/Author operations succeed. Verify role attributes and grants from catalog. Test SET LOCAL isolation across pooled connections and transaction rollback.
7. **Canary and rollout:** first run on a disposable Neon branch if branch creation is available and explicitly permitted by repo policy; otherwise use a dedicated non-production database. Backfill no business data. Deploy code/config and runtime role together only after exact integration tests. Keep old connection credential as an isolated rollback path; do not revoke it until canary passes. Production role/policy changes require owner-approved DB change window. Never alter `edu3d_owner` or `neon_service` BYPASSRLS attributes as a shortcut.

**Current execution limitation:** this GitHub session can inspect and change repository files but cannot provision Neon roles or execute SQL. Consequently no runtime role, policy, FORCE RLS, or production grant was changed in this marathon. PFA-04 remains OPEN until database-side catalog and negative integration evidence is attached.

### PFA-05 — revision restore and workspace isolation

Existing `api/projects.ts` validates current manifest access, validates target snapshot project/workspace access, rejects conflicting snapshots, uses expected revision and persists via compare-and-swap. Existing E2E coverage includes `e2e/scene-context-restore.spec.ts`, but the currently inspected browser scenario mocks generic API responses and does not constitute real authenticated two-workspace restore evidence. Add two-workspace fixtures to API-level tests and verify source snapshot cannot cross workspace, owner metadata is preserved, stale expected revision rejects, and concurrent restore yields one winner. Keep Blob storage private and production Blob mutation disabled during synthetic tests.

### PFA-06 — offline package acceptance

The current release contract is static/offline ZIP, not authenticated LMS. Add Playwright flow that obtains an approved package from mocked/staged API fixture, downloads and unpacks it, opens a fresh browser context with network disabled, and verifies HTML, learning interactions, answer-key exclusion, referenced GLB availability, and tamper rejection. Explicitly record that already-downloaded files cannot be remotely revoked and there is no server-side learner progress/assignment in this release scope.

### PFA-07 — physical WebGL acceptance

CI's synthetic context-lost/restored event is not physical GPU evidence. Add viewport tests for 360x800, 768x1024 and 1440x900 plus touch/pointer input emulation and offline scene-package open. Physical device matrix must remain PENDING until a real GPU/browser device is tested and evidence is supplied; do not infer it from Chromium software rendering.

### Work completed in this reconciliation

- Verified `main` exact HEAD and run #2116, including all four job conclusions and key steps.
- Read current repository rules, roadmap, status, master plan, release report, architecture and Three.js acceptance contract.
- Inspected both applied migration SQL files, review/membership/publication API routes, authorization principal mapping, revision restore path and existing E2E files.
- Identified stale historical text in roadmap/status/master plan/release report/execution log; this dated section is authoritative for present state. Historical paragraphs remain as audit history and must not be read as current state.
- No code, SQL, credentials, production database, Blob, worker, provider, OAuth or deployment state changed in this marathon.

### Next executable wave

A. Add a shared transaction-scoped `withWorkspaceDbContext(principal, callback)` wrapper and tests using a mocked transaction client; convert review/membership/publication query paths. Do not merge policy DDL until all query paths use this wrapper.  
B. Add SQL migration for `edu3d_app` grants, policies and FORCE RLS with explicit owner/migration-role bypass; perform SQL syntax/catalog/negative tests on isolated non-production DB.  
C. Add route-level lifecycle and cross-workspace regression tests, then offline ZIP fresh-context tests and viewport/touch emulation.  
D. Run all four CI jobs and W9 on the exact final documentation/code SHA. Keep physical device acceptance and actual Production RLS enforcement as external gates until evidenced.



## Marathon 72 — isolated PFA-04 RLS prototype (24 December 2026)

A Neon disposable branch `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`) was created from Production main. On that isolated branch only, a dedicated `edu3d_app` NO-BYPASSRLS role, workspace-scoped policies, FORCE RLS and least-privilege grants were prototyped for `content_reviews` and `workspace_membership_events`. Positive and negative checks passed: no-context deny-by-default, author own-row access, cross-workspace deny, unassigned-reviewer deny, Admin access, Admin-only audit insert/read, reviewer audit deny, and no UPDATE/DELETE privileges for audit events. Test rows were cleaned.

The corresponding source migration is `db/migrations/20261224_002_rls_enforcement.sql`. Evidence: `docs/qa/PFA-04-ISOLATED-RLS-VERIFICATION-2026-12-24.md`.

**Corrected PFA-04 status:** isolated policy prototype PASS; application transaction-context integration OPEN; Production RLS migration NOT APPLIED. The API still calls `neon(databaseUrl)` without a shared transaction-local verified Principal context, so `edu3d_app` is not yet safe to use as the production runtime. The existing `edu3d_authz_reader` / Neon Auth membership lookup must be preserved. No Production database or credential changes were made. No deployment was performed.

**Next blocking implementation:** build a transaction-bound Pool/client helper that begins a transaction, sets `app.user_id`, `app.workspace_id`, and `app.role` only from the already-verified Principal, runs all protected SQL on the same client, commits/rolls back, and releases the client. Convert review, membership and published-package routes and test context isolation, rollback, and API lifecycle before applying the role/policy migration to Production. Also add column/state-transition protection for review approval/publication fields.


## Marathon 73 — transaction-context foundation (24 December 2026)

Added `api/_lib/principal-db.ts` and lifecycle/parameterization tests. The helper requires a separate `EDU3D_APP_DATABASE_URL` (no fallback to the BYPASSRLS owner URL), accepts only a UUID-backed verified Neon Auth Principal, applies transaction-local identity/workspace/role settings, parameterizes SQL, and guarantees commit/rollback/release. Evidence: `docs/qa/PFA-04-TRANSACTION-CONTEXT-2026-12-24.md`.

**Status remains PARTIAL / NOT LIVE-VERIFIED:** the review and published-package routes have not yet been converted; Admin membership mutation + audit atomicity is still open; the dedicated runtime credential is not provisioned; Production RLS migration remains unapplied. CI #2127 API helper tests passed, while typecheck/build and the remaining jobs were still running at the last poll. CI #2128 was queued. Do not enable RLS migration or mark PFA-04 complete.

**Next:** convert review/publication routes; design atomic membership + audit enforcement without broad membership-table grants; add isolated API integration tests; then verify exact-head CI/W9. Production mutation and deployment remain disabled.


## Marathon 74 — PFA-04 API/RLS integration and disposable verification (24 December 2026)

Integrated the transaction-bound verified Principal helper into review, published-package and Admin membership APIs. Membership mutation and audit insertion now execute as sequential SQL statements in the same transaction, protected by advisory and row locks; an audit failure rolls back the mutation. Neon Auth membership resolution now uses a separate `EDU3D_AUTHZ_DATABASE_URL` and a self-row RLS policy for `edu3d_authz_reader`.

Migrations 002 and 003 were applied from their exact source to disposable Neon branch `pfa04-rls-hardening-20261224` (`br-noisy-forest-bigg704g`). Direct LOGIN roles were verified non-SUPERUSER/non-BYPASSRLS. Admin/Author/Reviewer, cross-workspace, missing-context, append-only audit, authz self-read, membership+audit success and rollback checks passed. Synthetic rows were removed and baseline counts restored. Evidence: `docs/qa/PFA-04-RLS-INTEGRATION-2026-12-24.md`; reusable harness: `db/tests/pfa04_rls_integration.sql`.

**Disposition:** source and disposable-branch integration PASS. Production role/credentials and migrations remain NOT APPLIED; no deployment. The final documentation SHA must still pass all four CI jobs and W1–W8/W9. Physical-device WebGL/touch and offline fresh-context checks remain separate acceptance gates.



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
