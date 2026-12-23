## Production migration & exact-head validation — 24 December 2026

**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main`  
**Latest validated code HEAD:** `57a0bc717f8f8a08aacd4948a781dde4eb3e7aaf`  
**CI #2110:** [run 51436318772](https://github.com/koenbroto25/edu3d-studio/actions/runs/51436318772) — **SUCCESS, 4/4 jobs**. Documentation commits after that code SHA are documentation-only and require their own exact-head CI run.

| Job / gate | Result |
|---|---|
| validate | PASS — dependency/security checks, unit/helper tests, typecheck and production build |
| browser-e2e | PASS — Chromium install, application build and browser smoke/acceptance tests |
| video-render | PASS — renderer tests/typecheck/build, RV-03 MP4 and metadata, RV-04 audio/video stream verification |
| release_scorecard | PASS — W1–W8 exact-head evidence bundle and W9 scorecard PASS |

**CI evidence artifacts (run #2110)**
- `validate-evidence`: `53c5c5760fcd13a6518c95d259b872af5fbf97a62dbb382d6e8fc047f97a994d`
- `browser-evidence`: `aae88f5660512e289586ab5a5aabed63ad0354f9da760329e8e54f1fc23509e8`
- `release-readiness-evidence`: `6c6d8f00571d2baa710767696e661ee30d277a9350446ebb260cd327a61adf5e`
- `rv-03-remotion-acceptance`: `7ed8b37abb33323eeb1ae27ebd0aeaa2f041fdb69e3091cca8b82d8ae44a9254`
- `video-render-package-lock`: `e6ffce381e94995e1f9e017a78e7314c3784e858b9ee0aea06e174245541ca19`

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
- **PFA-04 authorization/RLS enforcement:** PARTIAL — RLS flags and PUBLIC revocations verified; policy/least-privilege enforcement remains open as described above.
- **PFA-05:** revision restore and cross-workspace snapshot protection still require final post-change acceptance evidence.
- **PFA-06:** static/offline package only; fresh-context download/reopen acceptance remains pending. No authenticated course assignment or server-side learner progress; downloaded copies cannot be remotely revoked.
- **PFA-07:** fresh-context offline scene reopen, responsive/touch acceptance, and physical WebGL device/browser evidence remain pending.
- **Release disposition:** `CI=PASS`, `W9=PASS` for the validated HEAD above; `DB_MIGRATIONS=APPLIED`, `DB_SMOKE=PASS`, `RLS_ENFORCEMENT=HARDENING_PENDING`, `PRODUCT=ACCEPTANCE_PENDING`, `DEPLOYMENT=NOT_DEPLOYED`.

**Operational boundaries:** no Vercel deployment, production Blob mutation, live worker activation, paid provider call, OAuth publication, or external publishing was performed.  
 
## MARATHON 69 — superseding implementation and CI checkpoint (24 December 2026)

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


# Release report — Marathon 67 exact-head verification (23 December 2026)

**Canonical branch:** `main`  
**Verified code SHA:** `4a69d51e90316c009d190e081b37e1b56d5d2860`  
**CI:** [#2077 / run 51367622064](https://github.com/koenbroto25/edu3d-studio/actions/runs/51367622064) — terminal SUCCESS, 4/4 required jobs.  
**Automated evidence:** validate 282/282 unit/helper tests, typecheck and build PASS; browser E2E 18/18 PASS; renderer tests 15/15 PASS; RV-03/RV-04 render and stream verification PASS; W9 `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`.  
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.  
**Safety boundary:** no production migration, production data/storage mutation, deployment, live worker activation, paid provider call or external publishing was performed.

CI #2077 remediation summary:
- #2075 failed typecheck and browser build because `api/projects.ts` omitted the closing parenthesis in `restore_revision` input validation. Video-render passed; release scorecard was skipped.
- #2076 passed browser E2E and video-render but failed one helper test because the pre-existing owner-preservation fixture used different workspace IDs. The new workspace-isolation regression test itself passed.
- #2077 passed all four required jobs after correcting that fixture to same-workspace while preserving the owner-change assertion.

Final evidence on exact SHA `4a69d51e90316c009d190e081b37e1b56d5d2860`:
- Validate: 282 passed, 0 failed, 0 skipped; typecheck/build PASS.
- Browser E2E: 18 passed.
- Renderer: 15 passed, 0 failed, 0 skipped; canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video stream checks PASS.
- W9: `TECHNICAL-READY`, unresolvedCount 0, errors [].
- Artifact IDs/digests are recorded in the Marathon 67 roadmap/status addendum.

**Release decision:** `PRODUCT=ACCEPTANCE_PENDING / CONTENT=CONTINUOUS_REVIEW / DEPLOYMENT=NOT_DEPLOYED`. The automated scorecard is technical evidence only. PFA-01–PFA-04, PFA-06 and PFA-07 remain open as documented in the acceptance audit. No production migration or deployment was performed.

---

# Release report — product-first parallel checkpoint (23 December 2026)

**Source SHA:** `48739abfd727cca85e5f503c02e7d84f75a8c6a3`  
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING / CONTENT=CONTINUOUS_REVIEW / DEPLOYMENT=NOT_DEPLOYED`.

This checkpoint adds a tested content-review domain state machine, restricts client-side G04 learner packages to visibly marked preview-only exports, and adds safe project revision recovery as a new revision with owner/workspace preservation and optimistic concurrency checks. Focused unit and browser tests were added. Exact-head CI must pass before treating the changes as accepted.

The Neon membership schema was inspected read-only. A migration adding the reviewer role and content-review table was tested on a temporary branch, schema-verified, then discarded. No production migration was applied. See `db/migrations/20261223_001_content_review.sql`.

PFA-01–PFA-04 remain open pending authenticated review persistence/UI, server-side authorization and Admin provisioning. PFA-05 has a new restore flow awaiting CI and conflict/isolation evidence. PFA-06 remains a learner delivery scope/access decision. PFA-07 has synthetic lifecycle test coverage but still needs complete offline package and real-device evidence.

No deployment, production mutation, live worker activation, paid provider call or external publishing was performed.

---

# Release report — product-first audit update (23 December 2026)

**Current audited source SHA:** `0163187a09b92532346ec9477e35794f5633d958`  
**Exact-head CI:** [#2068 / run 51347629957](https://github.com/koenbroto25/edu3d-studio/actions/runs/51347629957) — SUCCESS, 4/4 jobs.  
**Disposition:** `TECHNICAL-READY / PRODUCT-ACCEPTANCE-PENDING / CONTENT-CONTINUOUS-REVIEW / NOT-DEPLOYED`.

The product-first source audit found PFA-01–PFA-07 application gaps, including missing human review lifecycle, missing approved-only publication enforcement, incomplete role model and Admin provisioning, incomplete primary-workspace project lifecycle, learner delivery scope gaps, and incomplete portable 3D/device acceptance. See `docs/qa/PRODUCT_FIRST_ACCEPTANCE_AUDIT_2026-12-23.md` for verified source evidence and exact closure criteria.

This is not a claim of product finalization. CI #2068 proves the current code/docs passed its four automated jobs; it does not prove missing workflows. Content review remains continuous and independent. No deployment, production mutation, live worker activation, paid provider call or external publishing was performed.

---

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

## Current acceptance policy — external approvals removed (21 December 2026)

The active release process no longer depends on academic reviewer/teacher approval, physical-device availability, disposable private Blob credentials, or product-owner pilot/release approval. Historical sections in this report describe earlier policy and evidence only; they are superseded for future execution by this section and `docs/STATUS-MATRIX.md`.

Release readiness is decided by a reproducible repository scorecard: exact-main CI, automated W1–W8 acceptance suites, security/privacy checks, no unresolved critical/high defects, and an immutable evidence bundle. Content source ambiguity must be explicitly labelled `UNVERIFIED`; simulated GPU/device/Blob coverage must be labelled `SIMULATED`. No live hardware, private storage or external approval is claimed.

A scorecard pass means **technical release readiness only**. It does not itself deploy or publish anything. Existing no-deploy, no-production-write, no-paid-provider and worker-disabled controls remain in force unless separately changed by the user.

---

# Edu3D Studio — Final Integration & Release Readiness Report

## Superseding release decision — 21 December 2026 (Marathon 18)

# Release Decision: NOT RELEASE-READY

- Last completed exact-head CI remains #1876 / run `50750303579`, SUCCESS 3/3 on `ddd3516610535e9284207a6526e3af506c3b0b27`.
- Marathon 18 added W4 recursive, cycle-safe texture invalidation after WebGL context restoration (`46324cf`) and regression coverage for nested shader-uniform textures/shared references/cyclic metadata (`7b3324b`).
- Exact-head CI #1881 / run `50803054238` on `7b3324bea880d1a6cbe44f4b5b6fc3b59f478d21` is pending. CI #1880 was cancelled by the follow-on test commit. No current-head pass is claimed.
- This fix is source/test-level only; no physical GPU, real-device WebGL, touch, screen-reader or offline acceptance is claimed.
- W1 academic approval, W2 human UX, W3 device/accessibility, W4 physical GPU/provenance, W5 teacher-reviewed lesson, W7 live private-Blob acceptance, W8 RV-05 and W9 pilot remain open.
- No branch/PR, Vercel deploy, production Neon/Blob write, paid provider call, worker activation or external publishing was performed.

The next transition requires exact-head CI and named human/live evidence. Automated tests do not close external acceptance gates.

---


**Mandate:** MASTER EXECUTION PROMPT — FINAL INTEGRATION, RELEASE READINESS & BRANCH CLEANUP
**Report date:** 18 December 2026
**Repository:** `koenbroto25/edu3d-studio`
**Final main SHA at writing:** `01870c64523634a9d672a38ce4a655dc4c6c1287` (this documentation commit itself advances main; every evidence SHA below refers to the exact tree that carried it)

# Release Decision: READY WITH EXTERNAL GATES

All code-quality gates on final main are green with locally reproduced evidence; every open pull request and tracking issue has a final disposition. Remaining items are non-code external gates (staged ROADMAP folds, branch-deletion tooling, live-provider credentials, physical-device WebGL acceptance, deployment approval) and are enumerated with evidence in §10. No gate was faked, no test weakened, no branch deleted without preservation.

## Superseding release decision — 21 December 2026 (worker route + G04 E2E expansion)

# Release Decision: NOT RELEASE-READY

The worker route and expanded G04 browser acceptance have been added, but the corrected application baseline has not yet completed exact-head CI.

- Current application-code baseline: `7c74cabbd3e04da3aedaf4959e34d8f89a052dbd`.
- CI #1835 / run `50712226987`: **239 API tests passed**, then typecheck failed because persisted `maxConcurrent` was typed as unknown.
- CI #1840 / run `50712695170`: **240 API tests passed / 0 failed / 0 skipped**; dependency gate, typecheck, build and video-render PASS. Browser E2E was **10 passed / 2 skipped / 1 failed** because of a G04 fixed-count assertion; that was corrected.
- CI #1844 / run `50713041836` exposed a strict locator ambiguity in the G04 test and a test-only unconfigured fake worker token. Both are corrected in current code `7c74cabbd3e04da3aedaf4959e34d8f89a052dbd`, which also ensures all three learner responses are filled before marking completion. Exact-head rerun is pending.
- Earlier exact-head CI #1813 / run `50688171768` passed all jobs before the latest worker route and G04 E2E changes.
- The dedicated `/api/job-worker` endpoint now separates worker and operator authentication, scopes identities to server-derived workspace IDs, and exposes worker claim/heartbeat/checkpoint/complete/fail plus operator cancel/recover-expired actions. Worker and operator feature flags default off.
- The canonical Blob CAS adapter now enforces dependency and concurrency limits against the same persisted job snapshot. Legacy user-facing `api/jobs.ts` actions remain separate.
- AW-01 remains **NOT ACCEPTED**: no live disposable private-Blob race/restart/cancel/reclaim acceptance, autonomous dispatcher, background heartbeat process, or downstream artifact idempotency adapter has been proven. No production credentials are claimed as configured; worker/operator flags remain off.
- W1 source-owner/teacher approval, W2 full human UX acceptance, W3 device/accessibility acceptance, W4 visual asset/scene review, W5 complete teacher-reviewed lesson, W6 physical GPU WebGL recovery and privacy/device regression, and W9 pilot remain open.
- No Vercel deployment, production Neon/Blob mutation, paid provider call, worker activation or external publishing was performed.

The next status transition requires exact-head CI success and named human/live evidence for each remaining gate. Green API tests alone do not establish release readiness.

---

---

## 1. Executive summary

The repository entered this pass with main at `99bd0e5`, 14 open pull requests, three stacked feature chains, one blocked merge (issue #19 approval ruleset), and a documented evidence policy (remote CI runs report physically impossible durations and are treated as UNVERIFIED; locally executed runs on exact SHAs are authoritative).

The pass integrated every viable pull request by squash merge with `expectedHeadSha` race guards, resolved the three-file learner-safe test conflict by construction (zero hand-edits of contested regions), preserved every closed PR's unique content on its accessible head or in staged append files, re-verified final main locally in full, and left only documented external gates open. main advanced `99bd0e5 → 01870c64` through eight squash merges, each locally verified before merging.

## 2. Mandate compliance map

| Mandate rule | How it was satisfied |
| --- | --- |
| ① Do not stop at audit; execute | 8 squash merges executed; all 14 PRs reached a final state (see §4) |
| ② No fabricated evidence | Every merge cites a local run on the exact head/SHA; remote CI explicitly labeled UNVERIFIED |
| ③ No weakening tests to get green | Conflicts resolved by construction; main's test lineage adopted where newer; branch-unique assertions preserved in `html-renderer-hardening.test.mjs` |
| ④ No branch deletion without preserving changes | Zero branches deleted; per-branch preservation proven in §10 table |
| ⑤ Honest external gates for approval/credential/device items | §10 enumerates six gates with evidence |

## 3. Repository final state

- **main:** `01870c64523634a9d672a38ce4a655dc4c6c1287` — "docs: stage ROADMAP append batch 2 (content from #8 and #6) (#26)".
- **Tree contents (additions since `99bd0e5`):** WebGL context-restore domain module + SceneCanvas wiring + probes; Three.js production-acceptance docs (`docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`); `docs/STATUS-MATRIX.md` (P0–P4 dashboard + evidence policy); learner-export hardening test suite; quota-aware Gemini key rotation with cooldown (server-side, honestly documented as in-memory per-runtime); durable job orchestrator (DAG state machine + `/api/jobs` workflow actions with ETag CAS); two staged ROADMAP append files (batch 1 from #22, batch 2 from #8/#6); Blender-MP4 roadmap status update; isolated Blob-acceptance workflow dispatch.
- **Verification of final main:** `npm run typecheck` 0 errors; unit suite **111/111 PASS, 0 fail**; `npm run build` PASS; Playwright e2e **10 passed / 2 skipped / 0 failed** (Chromium 160.0.8195.19 headless shell, v1259).

## 4. Pull-request disposition matrix (all 14 open PRs at pass start)

| PR | Title (abridged) | Disposition | Evidence |
| --- | --- | --- | --- |
| #14 | test: restore learner-safe CI | Closed — redundant | tip `e94882e` is ancestor of #20 head `798bc6e`; main tree == `798bc6e` tree except #13 docs (verified by `git diff`) |
| #20 | feat(scene): WebGL context loss restore | **Merged** (squash `1079cc8`) | locally verified stack head; restores issue #15 item 2 |
| #22 | docs(status): P0–P4 matrix + e2e exactness fixes | Closed — superseded | content landed via #23; 3 conflicted files adopt main lineage; refinements preserved in hardening suite |
| #23 | docs(status): final integration of status matrix | **Merged** (squash `06b4e04`) | push verified byte-identical (sha256); tree verified tsc/unit/build/e2e |
| #13 | docs(qa): Three.js production acceptance gates | **Merged** (squash `9efcd50`) | followed #20 squash same day |
| #4 | docs: Blender MP4 acceptance status | **Merged** (squash `6fe2a0f6`) | docs-only, merge-tree clean |
| #2 | chore(ci): isolated Blob acceptance dispatch | **Merged** (squash `7886e2a0`) | workflow-only, merge-tree clean |
| #9 | feat(ai): quota-aware Gemini key round robin | Closed — integrated via #24 | unique files (`http.ts` rotation+cooldown, tests, `AI_GATEWAY.md`) taken verbatim onto main; conflicted test files adopt main lineage; `/3000/` assertion already on main |
| #24 | feat(ai): key rotation integration | **Merged** (squash `8fb8a9ab`) | integration tree: unit 106/106, e2e 10/2/0 |
| #7 | feat: durable workflow state machine | Closed — integrated via #25 | 4 unique files verbatim; unit 111/111 on integration tree |
| #25 | feat: job orchestrator integration | **Merged** (squash `dbaa8d62`) | integration tree: unit 111/111, e2e 10/2/0 |
| #8 | docs: Gemini Creative Director roadmap | Closed — staged via #26 | 96-line section verbatim in `roadmap-pending-append-2026-12-18-batch-2.md` |
| #6 | docs: AI Work & Creative Intelligence roadmap | Closed — staged via #26 | 71-line section verbatim, fold position documented |
| #26 | docs: ROADMAP append batch 2 | **Merged** (squash `01870c64`) | push verified byte-identical (`cc63e313…`) |
| #3 | feat: AI Studio workflow + production media worker | Closed — integration external gate | head `40332f0` locally green (tsc 0, unit 299/0 fail/2 skip, worker 45/0 fail/1 skip) but 137-file/12,650-line re-push not executable; ROADMAP conflict unresolvable at 306,629 bytes; head preserved |
| #17 | feat(content): learning material fixture | Closed — superset of #3 | contains #3 entirely; same gate; head `6a02359` preserved |
| #16 | fix(ai): provider cancellation propagation | Closed — stacked on #3 | head `f536e5d` preserved |
| #18 | feat(p0-p3): learning production acceptance | Closed — draft + union gate | `SceneCanvas.tsx` needs explicit union with #20 wiring; 11 takeable files ≈137 KB; head `6afce8a` preserved |
| #10 | feat(learning): CADAS G04-M01 package | Closed — draft; own head not green | local unit 131/132 (1 fail) on head `a9644c6`; 6 conflicts; ~219 KB takeable; head preserved |
| #11 | docs/evidence: patch approval | Closed — stacked on #10 | head `3e0973b` preserved |
| #12 | feat: approval risk-gate hardening | Closed — innermost of stack | head `96c5591` preserved |

## 5. Tracking-issue disposition

- **#15** (WebGL context restore): closed completed — implemented via #20; 7 lifecycle tests + Chromium restore probe; 2 honest skips = real-device gate (external).
- **#19** (merge-approval blocker): closed completed — superseded by evidence: 8 API squash merges succeeded (`1079cc8`, `9efcd50`, `06b4e04`, `6fe2a0f6`, `7886e2a0`, `8fb8a9ab`, `dbaa8d62`, `01870c64`); no approval faked.
- **#21** (P0–P4 status dashboard): closed completed — superseded by `docs/STATUS-MATRIX.md` (#23) plus this report.

## 6. Integration methodology

1. **Merge-first, single-branch target.** Every merge squashed into `main` with `expectedHeadSha` pinned, preventing races.
2. **Authorized push path only.** Shell has no git/gh credentials; all remote writes used the GitHub MCP tools (`push_files`, `create_branch`, merge API). Every push was verified by `git fetch` + blob sha256 comparison before merging.
3. **Zero-conflict resolution by construction.** Where a PR conflicted with main's #20-squash evolution, the integration branch was cut from main and carried only the PR's untouched-by-main files, so the 3-way merge is conflict-free and the result is exactly the locally verified tree.
4. **Never weaken tests.** For the #22 3-file conflict, main's newer lineage was adopted and every branch-unique assertion (e.g. `/3000/` answer-value absence, `name="q-0"` option guard) was preserved in the new supplemental suite `src/services/html-renderer-hardening.test.mjs`.
5. **Honest skips and gates.** SwiftShader e2e skips and device-gate items are labeled external, never claimed green.

## 7. Local verification evidence (exact SHAs)

| SHA / tree | tsc | unit | build | e2e |
| --- | --- | --- | --- | --- |
| #22 head `1394df7` | PASS | 87/87 | PASS | 10/10 |
| merged-candidate tree `76ef3ad6` | PASS | 103/103 | PASS | 10 pass / 2 skip / 0 fail |
| integration/status-matrix tree (pre-merge) | PASS | 104/104 | PASS | 10 pass / 2 skip / 0 fail |
| #9 content on main `7886e2a0` | PASS | 106/106 | PASS | 10 pass / 2 skip / 0 fail |
| #7 content on main `8fb8a9ab` | PASS | 111/111 | PASS | 10 pass / 2 skip / 0 fail |
| #3 head `40332f0` (own tree) | PASS | 299/0 fail/2 skip | — | worker 45/0 fail/1 skip |
| #10 head `a9644c6` (own tree) | PASS | **131/1 fail**/132 | — | — |
| **final main `01870c64`** | **0 errors** | **111/111** | **PASS** | **10 pass / 2 skip / 0 fail** |

One transient e2e flake (software-WebGL scene render) occurred once during the `dbaa8d62` run and passed on single-spec re-run and in the final clean run; recorded as environment flake, not a regression.

## 8. Conflict-resolution record

- **Root cause:** the three learner-safe test files (`e2e/editor-smoke.spec.ts`, `html-renderer.test.mjs`, `html-renderer-security.test.mjs`) evolved on both #22/#9/#7/#18/#10 lineages and on main via #20's squash; merge-base `99bd0e5`.
- **Resolution:** integration branches cut from main + PR-unique files only; union assertions preserved via the hardening suite; `git merge-tree --write-tree` used to prove conflict-freeness and result-tree identity **before** any push.
- **Files carried verbatim onto main through this route:** `api/_lib/http.ts`, `api/_lib/http.test.mjs`, `docs/AI_GATEWAY.md`, `api/_lib/job-orchestrator.ts`, `api/_lib/job-orchestrator.test.mjs`, `api/jobs.ts`, `docs/AI_WORK_IMPLEMENTATION.md`, plus all docs/status files.

## 9. Roadmap & status alignment

- `docs/STATUS-MATRIX.md` on main carries the evidence policy and the pass-through-#23 update; **this report is the authoritative final record** for #24–#26 and all closures (§4–§5).
- `docs/roadmap-pending-append-2026-12-18.md` (batch 1, from #22) and `docs/roadmap-pending-append-2026-12-18-batch-2.md` (batch 2, verbatim from #8 + #6) remain staged with exact fold instructions; `docs/ROADMAP.md` itself (306,629 bytes) exceeds the tooling single-commit size limit, so the fold is an owner action (append-only, then delete staging files).
- `docs/AI_WORK_IMPLEMENTATION.md` documents the AW-1 contract with explicit limitations (no running worker/lease expiry yet).

## 10. Remaining external gates

| # | Gate | Evidence / action required |
| --- | --- | --- |
| 1 | **Branch deletions (main-only end state)** | 24 non-main branches exist; zero deleted. Tooling exposes no delete-branch operation and shell has no git/gh credentials. Every branch's head SHA and PR disposition is recorded in §4; deletion via GitHub UI/API is safe for all of them (merged content is on main via squash commits; closed PR heads are restorable). |
| 2 | **Fold staged ROADMAP appends** | Append batch 1 + batch 2 verbatim into `docs/ROADMAP.md`, update "Last revised", delete the two staging files. |
| 3 | **Next wave: #3/#17/#16 stack** | Rebase `feat/blender-real-render-acceptance` chain onto post-fold main; resolve `ci.yml` + `editor-smoke.spec.ts` + `ROADMAP.md`; locally re-verify (its head already shows unit 299/0 fail, worker 45/0 fail). |
| 4 | **Next wave: #18, #10/#11/#12** | Fix #10's own-head unit failure; union `http.ts` with #24 rotation; explicit SceneCanvas union review for #18; then land each with exact-head verification. |
| 5 | **Live credentials (P2/P4)** | Gemini API keys for live provider acceptance; Neon `auth-workspace-uat` environment; Blob dispatch secrets. |
| 6 | **Physical-device WebGL + deployment approval** | Real-GPU context-restoration acceptance (SwiftShader cannot emit it); explicit owner deployment sign-off per the repo's release policy. |

## 11. Risk register

- **Staged appends not yet folded** — roadmap prose and repo status can drift apart; mitigation: fold is a single mechanical append documented in each staging file.
- **#3 stack aging** — the 12,650-line worker/AI stack remains unmerged; its head is locally green, but rebase conflicts will grow as main advances; mitigation: execute next-wave item 3 promptly.
- **Rotation/cooldown is in-memory per runtime** — documented honestly in `AI_GATEWAY.md`; multi-instance fairness requires a durable coordinator before any scaling claim.
- **E2E environment flake** — one software-WebGL flake observed across ~10 full-suite runs; single-spec re-runs green; treat repeated scene-render failures as environmental unless reproducible.

## 12. Evidence appendix

- **Squash-merge chain on main:** `1079cc8` (#20) → `9efcd50` (#13) → `06b4e04` (#23) → `6fe2a0f6` (#4) → `7886e2a0` (#2) → `8fb8a9ab` (#24) → `dbaa8d62` (#25) → `01870c64` (#26).
- **Push integrity:** every `push_files` verified via `git fetch` + blob sha256 equality (e.g. status-matrix batch `d2661e54…`/`c3d426c9…`/`6844ed79…`; batch-2 `cc63e313…`; rotation `9df4c303…`/`32f7689a…`/`162d5b17…`; orchestrator `84dfbbb6…`/`69f4a7ad…`/`427b8e46…`/`841ab8ee…`).
- **Disposition comments:** each closed PR/issue carries a dedicated evidence comment on GitHub (#22, #9, #7, #8, #6, #3, #17, #16, #18, #10, #11, #12, #15, #19, #21).
- **Tooling facts:** `gh` CLI absent; `git push` unauthenticated (no credentials in shell); GitHub MCP tools are the sole authorized write path; Playwright browsers re-installed to v1259 (Chromium 160.0.8195.19 headless shell) after sandbox recycle.

*End of report.*


---

## 11. Post-merge correction and current release decision — 19 December 2026

This section is authoritative over the historical snapshot above where statements conflict.

- PR #29 was merged by the repository owner. Merge commit: `a04a350ad837e6c154b5f0cdabc6063373505a9d`.
- Both staged ROADMAP append files were folded into `docs/ROADMAP.md` and removed in the same PR. The PR branch was subsequently deleted.
- The owner-provided GitHub screenshot shows two checks passed for the merge. This is not equivalent to a fresh local verification of typecheck, unit, build, and Playwright E2E on the resulting main SHA.
- The earlier release report's “READY WITH EXTERNAL GATES” wording describes the 18 December historical checkpoint only. **Current decision: NOT ACCEPTED FOR PRODUCTION** until all gates in the current `docs/STATUS-MATRIX.md` pass on one immutable release-candidate SHA and required live/human acceptance is recorded.
- Current roadmap and execution requirements are governed by `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/ARCHITECTURE.md`, and root `AGENTS.md`.

### Mandatory read-before-work rule

Before every subsequent planning or work activity, every agent/LLM/contributor MUST read the current `main` versions of `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, this report, `docs/ARCHITECTURE.md`, and relevant subsystem documents. Record current main SHA, applicable roadmap workstream, acceptance criterion, and required evidence before changing anything. Repeat the reading after context switches or material repository updates. No branch creation or switching is permitted; `main` is the sole branch unless the owner explicitly changes this policy in writing. No deployment, public publishing, paid provider usage, or production data mutation without explicit authorization.

### Release closure sequence

1. Fresh verification on the exact current main SHA: typecheck, unit, production build, dependency/security audit, Playwright E2E, and browser acceptance; report skips honestly.
2. Complete P1 learning-production acceptance and real educational media review.
3. Complete P2 AI Work vertical slice: durable orchestration, model gateway, safe key pool, Creative Director, live image/video/audio adapters, visual QA, bounded targeted regeneration, and traceable HTML/3D/MP4 outputs.
4. Complete P3 Blender worker, MP4 playback/synchronization, mobile/touch, physical GPU/WebGL restoration, and portable offline package acceptance.
5. Complete P4 disposable Neon Auth UAT, private Blob lifecycle, workspace security, and role-based browser acceptance.
6. Assemble one immutable release candidate with artifact checksums, provenance, usage/cost, test logs, security evidence, and teacher/human sign-off. Deployment/publishing requires separate owner approval.

Do not call the platform production-ready based on source presence, mocked provider responses, isolated PR checks, or green CI alone.


## CI revalidation and AI gateway risk update — 19 December 2026

### Exact-main automated verification

At commit `74ea0a46ddd9ee8ce43c030be3fddad289420709`, GitHub Actions run #1406 (`50446677898`) completed successfully: https://github.com/koenbroto25/edu3d-studio/actions/runs/50446677898.

- Unit tests: 111 passed, 0 failed, 0 skipped.
- Typecheck: passed.
- Production build: passed.
- Dependency audit: both high-severity audit commands passed.
- Playwright Chromium: 10 passed, 2 skipped, 0 failed. Chromium and headless shell were installed and 12 tests ran. At least one explicit skip is the software-WebGL context-restoration test; the second skip still needs exact identification. Software rendering does not prove physical GPU/device restoration.
- Vite warns that the main JS chunk is 942.75 kB minified (259.31 kB gzip), above its 500 kB advisory threshold. Track this as a performance follow-up; do not hide it by raising the threshold.

These results establish CI-tested code quality only for the exact SHA above. They do not establish live provider/storage operation, durable worker operation, Neon Auth production acceptance, external connectors, physical-device GPU behavior, or deployment readiness.

### AI gateway implementation boundary

The current `docs/AI_GATEWAY.md` describes numbered Google API-key rotation with an in-memory cursor and cooldown **per Node.js runtime instance**. It is not globally coordinated across isolated serverless instances. Multi-instance fairness, shared cooldown, and distributed race-safe rotation remain open acceptance items. Multiple keys do not multiply shared provider quota.

### Release decision

**NOT ACCEPTED FOR PRODUCTION.** Automated CI is green with two E2E skips and a bundle-size warning. The next engineering task is AW-00 source audit of the actual key-pool implementation, model/gateway routes, production-job persistence/dispatch, manifest revision flow, private asset APIs, and tests. Record exact source paths and verified behaviors before planning implementation. Preserve canonical manifest/job/asset systems; do not create parallel subsystems.

All subsequent work must follow root `AGENTS.md` and the mandatory read-before-plan/read-before-work rule. Preserve exact tested SHA and test counts in the status matrix.


## AW-00A audit outcome — 19 December 2026

A bounded audit was performed after rereading all mandatory canonical documents. The available GitHub file interface in this session retrieves known paths but did not provide repository-tree enumeration or code search. Consequently, this pass could verify architecture/gateway documentation but could not verify source implementation details. No code changes are claimed.

The documentation confirms important product gaps: key-pool cursor/cooldown are per Node.js runtime; job metadata in private JSON objects is not a durable worker queue; asset API has a small JSON/Base64 payload cap and direct object-storage upload is a target; architecture baseline does not demonstrate universal HTML compiler/export, generic manifest-driven Three.js builder, dedicated MP4 worker, YouTube/Canva OAuth, or multi-role workspace auth. These are documentation-level statements pending source/test verification.

**Task result: PARTIAL / BLOCKED.** The next task is AW-00A continuation using repository tree/code search or a fresh clone of the exact current main SHA. Inspect actual API routes, key-pool helper, model gateway, manifest schema/revision persistence, job dispatch/worker lifecycle, Blob asset APIs, and tests. Produce exact path/function references and distinguish source presence, test coverage, live verification, and accepted production behavior. Do not implement a parallel queue, manifest, or asset subsystem before that inventory is complete.

The detailed findings, evidence classifications, and next plan are recorded in `docs/STATUS-MATRIX.md`. Mandatory read-before-plan/read-before-work remains governed by root `AGENTS.md`; reread the current canonical documents before the next activity.


## AW-00A source audit continuation — 19 December 2026

The repository tree and known source files were successfully inspected through GitHub's repository API at main SHA `be173fcaf338f59ee004567b891cef5b2032ab2c`. This supersedes the prior statement that source paths could not be enumerated, but it does not close the audit.

Confirmed from source:
- `api/_lib/job-orchestrator.ts` implements a bounded DAG state machine with dependencies, retries, cancellation/resume, checkpoints and a concurrency cap. Its unit test file covers these transitions.
- `api/jobs.ts` persists workflow/job JSON in private Blob and uses ETag compare-and-swap. Workflow transitions are invoked through API PATCH actions; this route does not dispatch a worker, manage leases/heartbeats, or recover abandoned work after restart. Do not describe this as an autonomous durable queue.
- `api/_lib/authorization.ts` derives principals from service token, verified Neon owner/admin membership, or opt-in legacy admin session; ownership/workspace stamping and cross-workspace checks have dedicated tests. Live Neon acceptance is still open.
- `api/assets.ts` and `api/_lib/assets.ts` implement authenticated private Blob upload/list/read, workspace metadata checks and SHA-256 verification. Upload remains JSON/Base64 capped at 3 MiB; no direct signed large upload or delete route was identified in the inspected asset API.
- `api/projects.ts` and the client orchestration service use validated canonical Project Manifest records, revision snapshots and conditional current-pointer writes. Keep this as the sole project persistence system.
- `src/server/ai/generate-project.ts` implements protected Gemini structured page-draft generation with bounded input, timeout, JSON parsing, normalization and manifest validation. This is not evidence of live Gemini operation, image/video generation, research, or visual QA.

The audit did not yet inspect the complete Google key-pool implementation, all AI handlers/model discovery, all project revision edge cases, asset negative-path tests, or the full render-worker tree. Existing workflow/authorization test source was inspected but not executed. The prior CI run #1406 applies to SHA `74ea0a46...`, not this audit SHA. A fresh clone attempt failed because the container could not resolve `github.com`; GitHub API source reads did succeed.

**Disposition: AW-00A PARTIAL; no code changes and no live provider/storage operations.** Next: finish AW-00 on `api/_lib/http.ts`, `src/server/ai/*`, model discovery, project revision tests, asset authorization/cleanup tests, and worker-tree inventory. Then rank one roadmap-aligned implementation sequence, prioritizing real durable dispatch/worker lifecycle before expanding AI production stages. Full evidence and file inventory are recorded in `docs/STATUS-MATRIX.md`. Production release remains NOT ACCEPTED.


## AW-00A audit extension — Gemini key pool, AI routes, worker inventory — 19 December 2026

Further source inspection confirms `api/_lib/http.ts` implements numeric key discovery and in-runtime round-robin selection. It rotates on each request; quota HTTP 429 and quota-marked 403 responses cool down the affected key using bounded Retry-After handling; HTTP 401 applies a five-minute cooldown; selected 5xx and network failures fall through to other eligible keys. Normal request/model errors are not retried across keys. The cursor and cooldown map are module-local and therefore not globally coordinated across serverless instances. Tests cover numeric ordering, successful rotation, quota fallback/cooldown and no retry on HTTP 400; broader expiry, concurrency, live-provider and explicit redaction evidence remains open.

The full Git Trees API result for the current source tree was non-truncated (108 entries) and contains no render worker, Blender worker, queue, or video worker path. The tracked jobs API persists workflow records and exposes caller-driven transitions, but no local dispatcher/worker is present in this main tree. Historical PR/isolated worker checks must not be presented as integrated main capability.

Asset unit tests cover metadata/path/checksum validation, not HTTP-level workspace denial or live Blob round-trips. Project revision persistence writes history and current manifest as separate Blob writes; it is not a single transaction, so failure-injection tests are needed before claiming atomic history/current consistency.

**Next:** close the remaining AI handler/model contract and project revision error-path inventory, then prioritize AW-01 durable dispatch/worker lifecycle using the existing DAG/job records. Acceptance must cover competing claims, lease expiry/restart recovery, checkpoint resume, duplicate delivery/idempotency, cancellation propagation and dead-letter observability. Only after this should image generation, visual QA and MP4 stages be expanded. The detailed ranked sequence and evidence gaps are in `docs/STATUS-MATRIX.md`. No code or live resources were changed in this audit.


## Implementation update — Gemini model discovery hardening — 19 December 2026

Code commit on `main`: `230743117d20d678f91f8e94b186131e7615d0b6`.

`src/server/ai/models.ts` now follows Gemini model-list continuation tokens for up to five pages, de-duplicates model names, stops safely on repeated tokens, and no longer returns raw provider error details to clients. Existing authorization and no-store behavior remain.

This is a source-level implementation record only. No local tests/typecheck, CI run, or live Gemini call was performed for this commit. The handler does not yet accept a client-supplied continuation token; if more than five pages are available, it returns the next token as informational metadata. Handler-level tests and complete client-driven pagination remain open. Production release remains **NOT ACCEPTED**.


## Implementation update — Gemini model pagination and handler test coverage — 19 December 2026

The model discovery endpoint now accepts a caller-supplied `pageToken`, rejects tokens longer than 4,096 characters, follows up to five provider pages per request, removes duplicate model names, terminates repeated-token loops, and returns a continuation token for the next request. Provider error response bodies remain redacted from API clients.

Added `api/_lib/models.test.mjs` with handler-level coverage for continuation, aggregation/deduplication, repeated tokens, oversized tokens, error redaction and authentication. The test file is located in the existing `api/_lib/*.test.mjs` test discovery path.

Code/test commits: `f114b9669946599fd299160474fdaac0e35f1a53`, `ea5327c184f8e6230fa53a5c490e9a77a83b4453`, and `0831f40e4dd63f7394ed9db4e999a455eeb078ad`.

Exact-head CI #1423 (`50452394780`) was pending at documentation time. No local tests/typecheck or live Gemini call were performed. This is not production acceptance. Next: verify CI, complete the AI route contract audit and project revision fault-path tests, then design AW-01 durable worker dispatch using the existing persisted job/DAG model. Production release remains **NOT ACCEPTED**.

 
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


## AW-01 worker architecture audit — 19 December 2026

At main `c16b9340814d35ecbffe5748c7512e4506c59368`, CI #1442 (run `50453873582`) completed SUCCESS: validate and browser-e2e jobs passed. The workflow run's jobs show dependency security gate, API helper tests, typecheck, build, Chromium installation and browser smoke tests all successful.

A fresh source inspection of `api/jobs.ts`, `api/_lib/job-orchestrator.ts`, and `api/_lib/job-orchestrator.test.mjs` confirms a persisted, caller-driven workflow state machine, not an autonomous worker system. The current code has DAG validation, bounded retries, checkpoint/cancel/resume, a concurrency cap and ETag compare-and-swap. It does not have a scheduler/dispatcher, worker loop, lease/heartbeat/expiry, stale-worker fencing, automatic crash recovery or competing-worker integration tests.

The architecture audit is recorded in `docs/AW-01-DURABLE-WORKER-AUDIT.md`. Decision direction: extend the existing job record and Blob CAS lifecycle; do not add a second queue or job store. Require lease ID + worker identity + fencing generation for all worker mutations, expiry/recovery through CAS, bounded execution and downstream idempotency for external artifacts. Do not claim exactly-once side effects.

**Runtime gate remains open.** The repository inspection did not establish an approved scheduler/worker runtime and execution limits; no long-running worker should be put inside a short-lived API handler. Runtime selection must precede implementation and any infrastructure enablement requires owner approval.

No code implementation, live worker, production storage mutation, paid provider call, Vercel deployment or external publishing occurred. Production remains **NOT ACCEPTED**. Next action: verify and select an approved short-lived worker trigger, then implement leases/fencing and crash/restart acceptance on disposable resources.


## AW-01 runtime/trigger and legacy branch follow-up — 19 December 2026

The exact documentation baseline `5ca2cd54f4a62e5ab0e591d80cba1c1148205100` passed CI run `50454331850` (SUCCESS). A further source/configuration audit inspected the CI workflow, isolated Blob acceptance workflow and recursive repository tree.

There is no configured autonomous worker trigger in current main: normal CI is push/PR only; Blob acceptance is manual `workflow_dispatch` and explicitly scoped to a disposable private-store round-trip; no scheduled worker, queue consumer, worker entrypoint or `vercel.json` is present. The runtime gate is therefore **BLOCKED / OWNER DECISION REQUIRED**, not merely undocumented.

The legacy branch `feat/aw1-durable-job-orchestrator` (`38078879db708a07eeaf4d6250404b05f8d3673e`) is 12 commits ahead and 55 behind current main, diverged from merge base `99bd0e5`. Its own implementation notes explicitly state that leases, heartbeat, scheduled dispatch and automatic recovery are absent. It is not a ready-made solution; no merge or deletion was performed.

Next safe engineering slice is the pure, versioned lease/fencing state model and deterministic tests, including v1 record compatibility and stale-worker rejection. Endpoint/worker activation must wait for this model and an approved trigger/runtime choice. No production mutation, paid provider call, deployment or publishing occurred.


---

## AW-01 implementation increment — 19 December 2026

**Baseline:** `b98a0f8bf9c646b42012fe85a0b1b9eeb2db9071`  
**Changes:** additive pure lease/fencing model and deterministic tests in `api/_lib/job-lease.ts` and `api/_lib/job-lease.test.mjs`.

The model covers a versioned task lease, bounded duration, server-issued opaque lease identifier contract, authorization gate, monotonic fencing generation, heartbeat, expiry/reclaim, attempt ceiling and stale-worker rejection. Existing v1 workflow records and the job API are untouched.

**Evidence boundary:** the pre-change CI #1448 (run `50455693477`) passed on the baseline SHA only. New exact-head CI must run before this increment can be labelled TESTED. This code is not integrated with Blob CAS, a service-authenticated worker, a dispatcher, a scheduler or a runtime. No live storage, provider, deployment or publishing action occurred. AW-01 remains IN_PROGRESS and is not production accepted.

**Next:** verify exact-head CI; then implement and test the ETag-CAS storage adapter with bounded conflict retries and server-side worker identity. Define the persisted v1 compatibility policy before connecting the model to existing job records. After that, perform competing-worker and crash/restart acceptance against disposable private storage. Runtime selection/activation remains a separate owner decision.


### AW-01 CI failure analysis and test-fixture correction — 19 December 2026

CI #1453 (`50456542725`) failed on `1e2b0a5d92298375569cc09f5bba6969681d1f2f`: security audit and browser E2E passed, while API helper tests reported 121 passed / 3 failed; typecheck and build were skipped. Review of the failing traces identified test-time inconsistency: lease-expiry cases advanced only five seconds against a ten-second lease, and the successful completion case used an already-expired lease. The fixtures were corrected without relaxing assertions in commit `6f491658e053eef806a9b0c26e01649e910787b3`. Exact-head CI must pass before this code is called TESTED. Runtime, CAS integration, production storage and deployment remain untouched.


## AW-01 exact-head revalidation and CAS race finding — 19 December 2026

CI #1457 / run `50457189369` completed **SUCCESS** on exact main SHA `10c2bec6326295a5012c424f932dc91db6797998`. Both `validate` and `browser-e2e` jobs passed; the validation job completed dependency security gate, API helper tests, typecheck and build, while the browser job completed Chromium installation and smoke tests. This verifies the pure lease-model test correction on that exact SHA.

A further source audit of `api/jobs.ts` identified a concurrency correctness gap: job JSON is read via Blob `get()`, then its version token is fetched separately via `head()`. A concurrent update between those operations can make the PATCH write stale JSON using the newer ETag, allowing an intervening update to be overwritten. Thus the current conditional PUT is not yet a proven snapshot-consistent compare-and-swap. This is now a P0 AW-01 correctness blocker, not a confirmed safe CAS implementation.

Required fix: obtain bytes and ETag/version from one provider-supported atomic read result (or a documented equivalent), bind `ifMatch` to that exact version, and add a deterministic race test. Confirm the exact installed @vercel/blob 2.3.x contract before coding; do not guess SDK fields. The lease/fencing model remains standalone and is not integrated with the workflow API; no autonomous worker or live runtime is present.

**Updated release posture: NOT ACCEPTED FOR PRODUCTION.** Pure lease model is TESTED on the exact SHA above; workflow read-modify-write concurrency remains BLOCKED pending correction; AW-01 remains IN PROGRESS / NOT LIVE-VERIFIED / NOT ACCEPTED. No production storage mutation, paid provider call, deployment, scheduler activation or publishing occurred.

**Immediate next action:** verify the Blob SDK read-result contract, fix and test snapshot-consistent CAS, then integrate versioned leases and service-authenticated worker mutations before crash/restart acceptance. Worker runtime activation still requires an explicit owner decision.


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


## Release gate update — AW-01 CI #1474 and worker authorization audit — 19 December 2026

- Main at start of this increment: `cec7c42989dd13dfc6759263891d0800ee3c5e78`.
- CI #1474 / run `50460739557` completed **SUCCESS** on that exact SHA.
- Validate: dependency security gate PASS; API helper tests **128 passed / 0 failed / 0 skipped**; TypeScript typecheck PASS; production build PASS.
- Browser E2E: Chromium install, application build, and browser smoke tests PASS.
- Existing non-blocking build/chunk and Node deprecation warnings remain.

### Release-critical authorization gap
Audit of the general `PATCH /api/jobs` route confirms that any authenticated workspace principal can invoke workflow v1 state transitions. This includes application owner/admin identities and the general API-token service principal. There is no dedicated worker principal or persisted lease/fencing check in that route. The isolated lease helper does not authenticate callers.

This is a release blocker for autonomous worker execution. Do not enable a dispatcher or treat the lease helper as a security boundary. A separate worker-authenticated API boundary, least-privilege action allowlist, persisted lease ID/generation checks and backward-compatible v1 handling are required first.

### Current release posture
- CI/code baseline: **PASS on exact SHA**.
- Snapshot-bound CAS helper: **TESTED** with deterministic fake-store race coverage; live provider concurrency remains unverified.
- Pure lease transition model: **TESTED in isolation**.
- Worker authentication, persisted lease/fencing integration, dispatcher, heartbeat/recovery, crash/restart and disposable private Blob acceptance: **NOT IMPLEMENTED / NOT LIVE-VERIFIED**.
- AW-01: **IN PROGRESS; NOT ACCEPTED FOR PRODUCTION**.
- No deployment, production storage mutation, paid provider call, scheduler activation or publishing occurred.

### Required gates before production acceptance
1. Worker-only server identity and privilege-separation tests.
2. Versioned additive lease persistence and explicit v1 compatibility tests.
3. Bounded reread/recompute CAS adapter; stale client requests retain 409 and are never blindly replayed.
4. Fencing on every worker mutation plus competing-worker, stale-worker, expiry/reclaim and cancellation-race tests.
5. Process crash/restart and idempotent artifact integration against a disposable private Blob store.
6. Explicit owner decision on runtime/trigger and separate approval for deployment.


---

## Subsequent repository-state correction — 20 December 2026

This report's release decision and external-gate inventory describe the 18 December 2026 integration pass. They are retained as historical evidence and must not be treated as the latest repository status.

The latest inspected canonical `main` head for this reconciliation is `79fb4186421fda3b8ecdd7a7ed8a003cf1bbf6b8`. GitHub Actions CI #1631 / run `50569135920` completed SUCCESS on that exact SHA: `validate`, `browser-e2e`, and `video-render` all completed successfully, including RV-04 audio/video stream verification. This is CI evidence, not deployment or production acceptance.

The authoritative current P0 scope is recorded in `docs/STATUS-MATRIX.md`: P0 BASELINE is CI-verified; P0 CONTRACT is accepted for manifest snapshot/revision and shared HTML/video identity/data projection only. The learner runtime pause/handoff/answer/feedback/remediation/resume lifecycle remains P1 LINKAGE work.

P1 STORY, VISUAL, LINKAGE and QA remain open; P1 MEDIA remains partial pending full multi-scene/multi-cue lesson and human teacher/video sign-off. P2 AW-01 remains not accepted, and P2 RV-05 remains blocked by AW-01. Existing production-safety restrictions remain in force: no worker activation, production Blob/Neon mutation, paid provider call, external publishing or Vercel deployment without explicit authorization.

CI #1631 proves only `79fb418...`. This documentation update advances `main`; its resulting SHA and CI must be verified separately before claiming synchronized documentation is CI-verified.


---

## Current roadmap and CI reconciliation — 20 December 2026

### Exact-head verification

- Documentation baseline before this reconciliation: `37d8c77bbe916e763609cdb9c73e19803fd47839`.
- GitHub Actions CI #1635 / run `50576732921`: **SUCCESS** on that exact SHA.
- `validate`, `browser-e2e`, and `video-render` all completed successfully.
- Validate covered dependency security, API helper tests, TypeScript typecheck, and application build.
- Browser E2E covered Chromium installation, application build, and browser smoke tests.
- Video render covered renderer tests/typecheck/build, canonical-manifest MP4 render, frame snapshots, RV-03 metadata, RV-04 audio render, A/V stream verification, and evidence upload.
- This is CI verification, not production/live-provider acceptance.

### Authoritative current disposition

| Workstream | Status |
|---|---|
| P0 BASELINE | **CI-VERIFIED / PASS** |
| P0 CONTRACT | **ACCEPTED — canonical manifest snapshot/revision and HTML/video identity/data contract only** |
| P1 STORY | **OPEN** |
| P1 VISUAL | **OPEN** |
| P1 MEDIA | **PARTIAL** |
| P1 LINKAGE | **OPEN** |
| P1 QA | **OPEN** |
| P2 AW-01 | **NOT ACCEPTED** |
| P2 RV-05 | **BLOCKED BY AW-01** |
| P3 PILOT | **NOT STARTED / NOT ACCEPTED** |

### Next execution plan

1. Begin with P1 STORY source/contract audit. Map generator and normalization, curriculum/source provenance, canonical manifest, learner-safe projection, HTML export, and Remotion mapping. Define the quality rubric and one representative fixture before implementation.
2. Complete P1 VISUAL reusable identity, asset provenance, scene conventions, safe areas, and snapshot acceptance.
3. Expand P1 MEDIA from the verified one-scene/one-cue slice to a complete representative multi-scene/multi-cue lesson with exact text/numbers, narration/caption sync, MP4/frame/metadata checks, and human review.
4. Implement P1 LINKAGE as a real learner lifecycle: pause, HTML handoff, answer, feedback/remediation, persisted progress, and correct resume against one manifest revision.
5. Close P1 QA with curriculum, learner-safe export, accessibility/mobile, media integrity, end-to-end tests, and teacher sign-off.
6. Complete P2 AW-01 worker-only identity, persisted lease/fencing, CAS, dispatcher/heartbeat, recovery, cancellation, idempotency, crash/restart, and competing-worker acceptance.
7. Only then implement P2 RV-05 through the existing orchestrator and Remotion adapter; no parallel queue or lease store.
8. Run a P3 end-to-end teacher-approved lesson pilot before release consideration.

The exact-head CI result applies to `37d8c77...`. The follow-up status/roadmap/release-report commits created during this reconciliation require a separate exact-head CI run. Do not transfer CI #1635 to those later commits.

### Safety and release boundary

Continue on `main` only. No branches/PRs, Vercel deployment, production Neon/Blob mutation, paid provider calls, worker activation, or external publishing without explicit owner authorization. Production remains **NOT ACCEPTED** until all required gates pass on one immutable SHA and human acceptance is recorded.


---

## Authoritative release posture reconciliation — 20 December 2026

This addendum supersedes the historical opening label **READY WITH EXTERNAL GATES**. The current product release decision is **NOT ACCEPTED FOR PRODUCTION**. The opening label and earlier integration evidence remain historical records only.

### Current P1 STORY status

- P1 STORY implementation was CI-verified on exact SHA `d2c892ebbb77d21332d2f63bceae833ebb294f06` by CI #1665 / run `50581187311`.
- A follow-up review found that the representative fixture had only one lesson despite the STORY-01 contract requiring at least two ordered lessons, and its synthetic curriculum/source basis needed clearer labeling.
- Commit `80c0d3cd311b54d5c6fadebf81e2285c7b2c6143` corrected the fixture to two ordered lessons and explicitly marks curriculum/source context as synthetic and unverified.
- CI #1671 / run `50614320957` is the exact-head verification for that correction. At the time this addendum was prepared, `validate` had passed; `browser-e2e` and `video-render` were still running. Do not promote the correction to CI-VERIFIED until the full run completes successfully.
- CADAS G04-M01 is now the concrete source-backed content baseline. The built-in seed and loader are documented in the current roadmap/status addenda; a new manual review packet is not part of the app workflow. No media render or final production release is claimed.

### Release gate posture

- CI evidence on an exact SHA is not live-provider, production-storage, physical-device, or learner acceptance.
- P1 VISUAL, P1 MEDIA full-lesson acceptance, P1 LINKAGE, and P1 QA remain open or partial as recorded in `docs/STATUS-MATRIX.md`.
- P2 AW-01 remains not accepted; P2 RV-05 remains blocked by AW-01.
- No deployment, worker activation, production Neon/Blob mutation, paid provider call, or external publishing is authorized by this report.

The next release-related action is not deployment. It is completion of STORY-HUMAN-01 against a real source-backed lesson, followed by roadmap-ordered P1 production and QA acceptance.


---

## CADAS G04-M01 source integration — 20 December 2026

Edu3D now includes a built-in editable learning seed based on the G04-M01 dossier in `saintmi/cadas-video-production`:

- `src/data/g04-m01-learning.ts` holds the three learning lessons, objectives, source references, Kota Numeria theme, three O1/O2/O3 session plans, hints, feedback and assessment data.
- `src/components/HtmlStudioPanel.tsx` exposes a direct load action in AI Learning Experience Factory. It does not invoke Gemini; it loads deterministic local content into the existing project state and prepares lesson pages/storyboard entries.
- Save uses the current canonical Project Manifest and seven source records, not a parallel lesson or source registry.

The M01 scope is preserved: numbers through 10.000, reading/writing, place value, composition/decomposition, comparing/ordering and contextual estimation. Operations and factors/multiples are outside M01. 10.000 is represented with five place-value positions. Nearest-hundred rounding remains contextual, not a core mastery requirement.

This proves a content-import implementation exists in source. It does not yet prove a full browser end-to-end student flow, rendered MP4, real Charon audio, synchronized subtitles, or production readiness. CI #1684 is the exact-head run for the combined code changes and must be inspected before marking the integration CI-VERIFIED.


## Current G04 execution correction — 20 December 2026

The previous manual STORY review packet was removed as unnecessary workflow paperwork. The immediate product work is now verification of the built-in G04-M01 learning experience through HTML preview, learner-safe answer projection, Project Manifest save/reopen, and stable O1/O2/O3 checkpoint linkage. The content seed is editable in the real application; automated CI and the existing manifest/learner-safety contracts remain the technical checks.

CI #1688 / run `50615553908` was pending at the time of this update. Do not call the combined G04 integration CI-verified until the final run result and all job details are inspected.


## G04-M01 learner HTML integration update — 20 December 2026

The existing HTML renderer was extended to display the imported G04-M01 learning experience as three student-facing session cards. Each session displays its learning objective, storyboard/video outline, guided task, independent practice, transfer task, progressive hints, feedback and learning evidence. The renderer consumes the existing Project Manifest learningExperience rather than creating a parallel content object. Assessment and question output continues through the answer-key-stripping learner projection; teacher answer data is not rendered.

The HTML Studio loader was corrected to let the existing page builder generate lesson pages once from the learning artifact, avoiding duplicate page entries. Regression coverage was added to check O1/O2/O3 sessions, source-derived sample numbers, staged hints, feedback, and absence of teacher answer fields.

Latest exact code SHA: `1b8753509d80dacae34e1b5ea7003518593368bd`. CI #1694 / run `50615766929` was pending when inspected and must be checked before calling this implementation CI-verified. This integration still does not include real video playback, Charon audio, or synchronized subtitles; the UI currently presents video outlines until media artifacts exist.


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


## CADAS G04 chapter-player gap — 20 December 2026

The G04 content catalog is now imported into Edu3D, but the full CADAS HTML-video player contract is not complete. The source defines 9 chapter-level HTML player containers with 36 individually addressable online sessions, while 12 manual clinics remain teacher-facing and must stay out of student HTML.

Edu3D currently has:
- Nine editable chapter learning experiences and their source links in the canonical Project Manifest.
- Three lesson units and the expected O1/O2/O3 cycles per chapter, plus manual-clinic delivery records.
- A built-in chapter selector in HTML Studio.
- Generic HTML rendering of online session cards, including video outlines, guided/independent/transfer tasks, staged hints and feedback.
- Tests for chapter order, session counts, scope boundaries and learner output exclusion of manual clinics/teacher answer fields.

Still missing for full CADAS player acceptance:
- Nine chapter-specific output containers/paths.
- Canonical guided HTML, independent item and transfer IDs mapped from the single student-safe delivery map.
- Real session MP4 asset slots and playback, captions/transcript and media validation.
- Learner response capture, progressive hint/feedback behavior, local per-session progress save/resume/reset.
- Full 9-player/36-session source synchronization and browser/mobile/accessibility backtests.

This means the G04 package is **CONTENT CATALOG IMPLEMENTED / PLAYER INTEGRATION PARTIAL / NOT RELEASE-READY**. Current CI for the expanded catalog/player-exclusion tests has not yet been verified on the latest exact main SHA. The app remains usable as an editable learning-content seed; do not represent video outlines as playable videos or static session cards as complete interactive players.


# Superseding status — 21 December 2026

The latest G04 preview gap was corrected on `main` in `30e26fcc07adfb7e04752cb5c7d24adaf5aebce9`: canonical lesson titles, content, objectives and activities now render in the G04 learning-experience preview. CI #1850 had validate and video-render PASS but browser-e2e failed because this UI section was absent; the E2E assertion was not weakened. CI #1851 validate passed 241/241 API/helper tests, dependency audit found 0 vulnerabilities, and typecheck/build passed. Browser E2E and video-render were still in progress at the time of this checkpoint; the following documentation commit requires a fresh exact-head CI run.

Current remaining gates: W1 teacher/source-owner approval of all nine chapter dossiers (M03–M09 remain draft-from-mapping); W2 per-source editor and complete Admin/teacher journey acceptance; W3 learner accessibility/mobile/offline/device acceptance plus future account sync/teacher analytics; W4 visual and asset review; W5 teacher-approved G04 multi-cue media and caption/audio sync; W7 live private Blob CAS, production worker/operator identity, crash/restart and idempotency acceptance. W8 waits for W7; W9 controlled pilot has not started.

**Release decision: NOT RELEASE-READY.** Worker remains disabled. No production storage mutation, Vercel deployment, paid provider call or external publishing is authorized by this checkpoint.


# Superseding CI correction — 21 December 2026

After the lesson-preview UI was corrected, CI #1851 exposed a second inaccurate test assumption: G04-M03 has six online sessions, while the test hard-coded three. The actual player correctly emitted six sessions. The test now derives the expected count from the canonical `deliveryPlan` online entries in commit `ee52d916ba36e3e1fb1397de4cb3810193b551cd`. The earlier 241/241 validate result remains valid for its own SHA, but does not establish full CI for this later test correction. A fresh exact-head run must pass all three jobs.

**Release status remains NOT RELEASE-READY.** W1/W2/W3/W4/W5/W7 human and live acceptance gaps remain; W8 waits for W7 and W9 pilot is not started. Worker remains disabled and no production mutation or deployment is authorized.


# Superseding status — 21 December 2026 (Marathon 9)

CI #1855 on SHA `3074e2d8df2ee115d14cc1ad9b40a75fd51fecae` completed with validate PASS (241 API/helper tests, dependency audit, typecheck/build), video-render PASS (RV-03 metadata and RV-04 audio/video verification), and browser E2E 10 PASS / 2 SKIP / 1 FAIL. The remaining E2E assertion incorrectly hard-coded exported manifest revision 1. The export code creates the next revision (`revision + 1`), so a saved revision 1 correctly produces an exported snapshot revision 2. The player and local progress key correctly use that snapshot revision.

E2E correction commit `e0633b3a3c3d1de3d9b97c2d00878fb08c96a990` now reads the exported root index revision, asserts the chapter player embeds the same revision, and verifies the loaded player and local progress use it. A fresh exact-head CI run is required; earlier validate/video results do not verify this correction.

W1 teacher/source approval, W2 full authoring journeys, W3 accessibility/mobile/offline acceptance, W4 visual/asset review, W5 teacher media/caption/sync approval, W7 live private Blob and worker acceptance remain open. W8 waits for W7; W9 pilot not started. Worker remains disabled.

**Release decision: NOT RELEASE-READY.** No Vercel deployment, production storage mutation, paid provider call or external publication.


# Superseding status — 21 December 2026 (Marathon 10)

CI #1855 passed validate and video-render, but browser E2E failed one hard-coded exported revision expectation. CI #1856 passed validate but the new E2E revision matcher was double-escaped; browser E2E failed on that test assertion, while video-render was still processing RV-04 audio at the last check. The source contract is that an exported snapshot uses the next manifest revision. Commit `ea9f2e757c82f14031d82b28cbc740db56060697` fixes the test matcher and verifies the root export and G04 player share the same revision; local progress uses that exact revision. The same test also covers progressive hint persistence and reset behavior.

A fresh CI run is required for the corrected code and final combined code+docs head. W1 teacher/source sign-off, W2 per-source editing and complete UX journey, W3 accessibility/mobile/offline acceptance, W4 visual/asset review, W5 teacher media/caption/sync approval and W7 live private Blob/worker acceptance remain open. W8 waits for W7; W9 pilot not started. Worker remains disabled.

**Release decision: NOT RELEASE-READY.**


## Superseding checkpoint — Marathon 23 (22 December 2026)

- CI #1905 / run `50867365789` completed SUCCESS 3/3 on exact SHA `ac8ac387323b858452bd6e7c2735da55b6c43499`: validate PASS, browser E2E PASS (13 passed), video-render PASS (canonical MP4, frame snapshots, RV-03 metadata, RV-04 audio/video streams).
- This exact SHA supersedes earlier pending #1905 notes. Subsequent code integrations require a new exact-head CI run.
- Follow-up batch adds learner revision-isolation/storage-blocked tests (W3), GLTF abort and late-parse disposal (W4), canonical job route DAG integration tests (W8), and a runnable evidence-file release scorecard CLI (W9). Their status is IMPLEMENTED / CI-PENDING until the next exact-main run.
- W1 remains partial: M01/M02 crosswalk-verified within the documented scope; M03-M09 remain draft-from-mapping. W7 remains deterministic fake-storage only. W8 remains no autonomous dispatcher or live RV-05 worker acceptance. Physical GPU/device and live private Blob are not verified.
- Release remains **NOT RELEASE-READY**. No branch/PR, Vercel deploy, production Neon/Blob mutation, paid provider request, worker activation, or external publishing.

## CI #1906 correction — 22 December 2026

- Exact SHA `240bb948a5e05f5e788ff915efa7048fc0822a93`: browser E2E PASS 13/13, validate FAIL 256/257, video-render still running at checkpoint.
- The sole validate failure was `ERR_MODULE_NOT_FOUND` because the new `gltf-asset-lifecycle.ts` imported `threejs-resource-lifecycle` without the `.ts` extension under the repository Node test loader. The correction uses the explicit extension and adds a body-read/unmount race guard and regression test.
- W3 learner revision isolation and blocked-localStorage fallback passed in browser E2E. W4 correction remains pending exact-head CI.

## W2 viewport matrix follow-up — 22 December 2026

- Extended editor browser acceptance to 360×800, 768×1024 and 1440×900 in addition to the strict 375px test. Each width verifies essential fields remain visible and no horizontal document overflow occurs.
- Exact-head browser CI for this addition is pending. No accessibility-tree/axe or real-device claim is made.
## Superseding evidence — Marathon 23 CI #1907 and #1908 (22 December 2026)

- CI #1907 / run `50881786546` passed 3/3 on `eba0d20f56576e108c1b8ec2719a9665df2c64b7`: validate 259/259, browser E2E 13/13, video-render PASS with canonical MP4, frame snapshots, RV-03 metadata and RV-04 audio/video stream verification.
- Artifact `rv-03-remotion-acceptance` ID `17474330105`; SHA-256 `5cfa00e5afbb1381b017b125650ffa685a066fe278ae5e14bdb2fa5da0b85f6b`.
- CI #1908 / run `50882137381` on latest code SHA `49a86c6f41954b978a9cfa98ba5cb2c8e380ff7f`: validate 259/259 and browser E2E 13/13 pass, including the 360/375/768/1440 responsive matrix; video-render remained in progress at checkpoint.
- CI #1906 failed validate 1/257 solely due the new GLTF lifecycle module extensionless import. The explicit `.ts` import correction and additional response-body/unmount guard are validated by #1907.
- Release remains NOT RELEASE-READY: W1 content confidence is partial, W7 is fake-storage only, W8 has no live dispatcher/RV-05 acceptance, and W9 has no complete exact-head evidence bundle.

## Superseding checkpoint — Marathon 24 (22 December 2026)

- Last completed exact-head CI baseline: #1909 / run `50883725207`, SUCCESS 3/3 on `9a561185d4915722ae77d059837592e877111ef8`. The run produced RV-03/RV-04 artifact `rv-03-remotion-acceptance`, ID `17473896468`, SHA-256 `f90ee2fc02edbc2d6cdd12b7e17589f56727bb150f291ce287da846eaa8502ee`.
- W1 now has a deterministic, versioned G04 content-quality report (v1.1.0) and a `npm run report:g04` generator. Nine chapter source dossiers are pinned to `saintmi/cadas-video-production@0a1061eea58b8111f04d61c5d98190345f53998b`, with per-file blob SHAs. M01–M03 crosswalk status is verified; M04–M09 remain source-mapped only. All nine chapters remain draft at item level.
- M03 was moved to `crosswalk-verified` only because its pinned references dossier explicitly documents the official textbook/curriculum crosswalk. No item-level content, assessment, answer key or academic lock status was promoted.
- W1 report tests cover objective/session/video linkage, lesson/session structure, assessment item completeness, source reference resolution, scope/uncertainty and learner answer-key isolation. Source ambiguities remain explicitly unverified.
- W9 scorecard now distinguishes `STRUCTURE-VALID` from `TECHNICAL-READY`. The CLI recomputes SHA-256 from CI/W1–W8 artifact bytes, verifies artifact JSON metadata against the exact head/lane/status/reference, and rejects unsafe paths or changed bytes. The complete release evidence bundle has not yet been assembled or run through the CLI.
- CI #1923 on older SHA `ffd9f700ed756e3fedc117d59443855dbeb328dc` exposed an M01 session/video objective wording mismatch in the first W1 report attempt; browser E2E passed, validate failed. The comparator and source-status reconciliation were corrected in later commits. A fresh exact-head CI is required.
- Code head before this documentation sync: `d782d4e00f84a748fa97fbf1c4626b1678b2a2f9`. This and the documentation head require fresh exact-head CI; #1909 applies only to its recorded SHA.
- W2/W3/W4/W5 remain automated-pass only for the cases already covered. W7/W8 remain simulated, worker flags OFF. No production worker activation, private storage mutation, database write, paid provider request, Vercel deployment or external publishing.
- **Release decision: PARTIAL / NOT RELEASE-READY.** Technical readiness must be established by the complete immutable evidence bundle and final exact-head CI; deployment remains separately disabled.


## W1 correction — exact-head CI #1934 (22 December 2026)

- CI #1934 / run `50935544972` on documentation SHA `db929b32713b51fa188a2ed0487bf938b5dc178a` exposed one stale test expectation: `g04-session-delivery-map.test.mjs` still expected M03 to be `draft-from-mapping`, while the pinned references dossier supports `crosswalk-verified` for the crosswalk only.
- Validate result: 266 passed, 1 failed. The failure was the stale M03 status assertion, not a content or source-reference failure. The assertion was corrected in code commit `c8c434529404f8ce7bf4981ee23adb816a01c61e`; M04–M09 remain draft-from-mapping.
- Browser E2E and video-render for #1934 were still running at this checkpoint. They apply to the pre-correction docs SHA and cannot verify `c8c4345`.
- Latest code SHA `c8c434529404f8ce7bf4981ee23adb816a01c61e` requires fresh exact-head CI after this documentation update. No lane is promoted based on #1934.


## Addendum — Product-first release decision (23 December 2026)

The product release decision is independent of completion of the initial G04 pilot content. M03, M09, Q07, the 21 alignment signals and chapter-level academic sign-off move to continuous post-product content assurance. These are not product-release blockers. The product must, however, implement and pass its own human-review, versioning, approval, audit and publication-control workflows so that unapproved content cannot reach learners.

Baseline engineering evidence before this policy addendum: main SHA 8e5974eaa32ed3f254f8bcf2bf15bb3bddf5ea12; CI #2066 / run 51342870874, terminal SUCCESS, 4/4 jobs. This is not evidence for the new documentation SHA, nor does it prove live service or deployment acceptance. Product user journeys must be assessed separately. Deployment remains NOT_DEPLOYED and requires separate authorization.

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
