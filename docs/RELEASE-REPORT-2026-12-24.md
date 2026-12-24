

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
# Edu3D Studio — Security and Product Acceptance Report
**Date:** 24 December 2026  
**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main`  
**Deployed code SHA:** `6b75c88da67873e2c8342885d6b1eaeb5b8cc29c`  
**CI #2182:** [run 51529311600](https://github.com/koenbroto25/edu3d-studio/actions/runs/51529311600) — **4/4 PASS** on the deployed code SHA.

## Executive disposition

**Production database RLS: PASS. Neon Auth origin configuration: PASS. Public-origin browser CORS: PASS. Offline Three.js/software WebGL: PASS. Mobile touch emulation: PASS. Production deployment: DEPLOYED — READY. Post-deployment anonymous API smoke: PASS. Authorized live role journeys: PENDING test accounts. Physical-device WebGL: EXTERNAL ACCEPTANCE REQUIRED. Full release acceptance: OPEN.**

## CI evidence

| Job | Result |
|---|---|
| validate | PASS |
| browser-e2e | PASS — 22/22 |
| video-render | PASS — renderer, MP4, snapshots, RV-03 metadata and RV-04 audio/video streams |
| release_scorecard | PASS — W1–W8 evidence bundle and W9 scorecard |

## 1. Production database security

Migrations `20261224_002_rls_enforcement.sql` and `20261224_003_membership_rls.sql` were applied atomically to Neon Production `main`.

- `edu3d_app` and `edu3d_authz_reader` both authenticate as LOGIN, non-SUPERUSER, non-BYPASSRLS roles.
- Vercel sensitive environment variables were configured for the corresponding runtime roles.
- RLS + FORCE RLS and policies are active on `content_reviews` (3), `workspace_membership_events` (2), and `workspace_memberships` (4).
- No-context denial, cross-workspace denial, own-workspace positive access, authz self-membership filtering, audit insert rejection, and least-privilege audit/authz grants passed using the actual roles.

See `docs/qa/PRODUCTION-RLS-ACCEPTANCE-2026-12-24.md`.

## 2. Neon Auth / CORS

Exact Preview deployment and stable branch origins were added to Neon Auth trusted origins. No wildcard or disabled origin check was used. CI browser test verifies credentialed session GET and sign-in POST preflight from the publicly accessible Edu3D app origin.

The protected Preview hostname itself could not be opened by the GitHub Actions browser runner because it redirects to Vercel SSO. Its exact origin is present in the Neon allowlist, and its `/api/auth/session` endpoint returned HTTP 200. Real user credentials, OTP and full login lifecycle were not tested.

See `docs/qa/NEON-AUTH-ORIGIN-ACCEPTANCE-2026-12-24.md`.

## 3. Offline, Three.js and touch

The 22-test browser suite passed. The portable ZIP now verifies the actual bundled Three.js runtime, integrity manifest, offline local reopen with no external requests, software WebGL initialization and context restoration. Mobile touch emulation passed at 390×844 with no horizontal overflow.

**Physical device WebGL remains pending.** CI software WebGL and mobile emulation are not physical Android/iOS GPU acceptance. This must be tested on real hardware before claiming full device acceptance.

See `docs/qa/OFFLINE-THREEJS-TOUCH-ACCEPTANCE-2026-12-24.md`.

## 4. Deployment and live workflow boundary

Vercel secrets are configured, but `EDU3D_APP_DATABASE_URL` is Production-only and becomes active in the application runtime only after a deployment. No Production deployment was performed. Therefore the newly deployed API's full Admin/Author/Reviewer live journeys and authenticated learner flow remain pending. Existing CI fixtures do not substitute for real Production account acceptance.

**Final release status:** database enforcement and browser/software acceptance gates pass; physical device and live deployed workflow acceptance remain open. `DEPLOYMENT=NOT_DEPLOYED`.


## Production deployment and post-deployment smoke — 24 December 2026

- Production deployment `dpl_AnuDNqv9bWM6uHtdN5DQTrJx4fMy` on deployed SHA `079981130b070a72ce2f04809f5b63abf2494487` reached Vercel `READY`.
- Public app root, `/api/health`, and `/api/auth/session` returned HTTP 200. Anonymous requests to Admin memberships, reviews, projects, jobs and assets returned the expected HTTP 401.
- `/api/published-package` returned HTTP 500 `FUNCTION_INVOCATION_FAILED` for anonymous GET/HEAD/POST. This is an open Production defect; runtime stack details were unavailable in the Hobby log window.
- A remediation is prepared: defer Blob, renderer, private-asset and ZIP imports until after method/principal/capability checks; add route regression tests. Local verification: 302/302 unit tests, TypeScript/Vite build and esbuild route-bundle import all PASS. This remediation is not yet deployed.
- Live role journeys still require authorized test accounts; physical-device WebGL still requires actual Android/iOS hardware.

**Disposition:** `DEPLOYMENT=DEPLOYED_READY`; `POST_DEPLOY_SMOKE=PARTIAL`; `PUBLISHED_PACKAGE=REMEDIATION_PENDING_CI_AND_REDEPLOY`; `LIVE_ROLE_JOURNEYS=PENDING_TEST_ACCOUNTS`; `PHYSICAL_WEBGL=EXTERNAL_ACCEPTANCE_REQUIRED`.


## Production deployment final smoke acceptance — 24 December 2026

- Production deployment `dpl_5EpzP8V5az8TAQXhdZuqMiLBqFAG`, deployed source SHA `6b75c88da67873e2c8342885d6b1eaeb5b8cc29c`, is Vercel `READY`.
- CI #2182 on the exact deployed SHA completed successfully: validate, browser-e2e, video-render and release_scorecard all PASS; W1–W8 and W9 passed.
- Public app root and its JS/CSS bundles returned HTTP 200. `/api/health` and `/api/auth/session` returned HTTP 200.
- Anonymous API smoke: admin memberships, reviews, projects, jobs, assets and `/api/published-package` GET returned 401; published-package HEAD/POST returned 405. This closes the previously observed anonymous 500 invocation failure.
- Local route remediation verification: 302/302 tests, TypeScript/Vite build and esbuild route bundle import PASS.
- Authorized Admin/Author/Reviewer/Learner journeys and an authorized learner package download remain pending real authorized test accounts and an approved/published project. Physical Android/iOS WebGL remains external acceptance.

**Disposition:** `DEPLOYMENT=DEPLOYED_READY`; `PRODUCTION_SMOKE=PASS`; `PUBLISHED_PACKAGE_ANONYMOUS_GATE=PASS`; `LIVE_ROLE_JOURNEYS=PENDING_AUTHORIZED_TEST_ACCOUNTS`; `PHYSICAL_WEBGL=EXTERNAL_ACCEPTANCE_REQUIRED`.
