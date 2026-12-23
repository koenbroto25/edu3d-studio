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


# Superseding verification checkpoint — 23 December 2026

**Verified source SHA:** `4a69d51e90316c009d190e081b37e1b56d5d2860`  
**CI:** #2077 / run 51367622064 — terminal SUCCESS, 4/4 jobs.  
**Engineering evidence:** 282/282 unit/helper tests, 18/18 browser E2E, 15/15 renderer tests; typecheck/build PASS; W9 TECHNICAL-READY with unresolvedCount 0 and errors [].  
**Product disposition:** ACCEPTANCE_PENDING. Content remains CONTINUOUS_REVIEW. Deployment remains NOT_DEPLOYED.

### PFA-05 revision recovery update

- The restore endpoint syntax defect found in CI #2075 was corrected.
- The revision helper now rejects a historical snapshot whose workspace differs from the current project workspace.
- A regression test covers cross-workspace snapshot rejection.
- The owner-preservation test now keeps both snapshots in the same workspace while retaining different owner IDs, matching the intended invariant that ownership metadata is taken from the current project.
- CI #2077 passed all required jobs on the exact SHA. This verifies the helper and focused browser flow, but does not replace API-level authorization tests for stale revision and cross-workspace access.

### Remaining product acceptance

PFA-01–PFA-04 remain OPEN: persistent authenticated review workflow/queue, server-owned publication, complete route-level capability model and Admin membership provisioning are not yet implemented. PFA-06 learner delivery scope remains unresolved. PFA-07 portable offline package closure/reopen remains open. The current W9 technical scorecard does not override these product gaps.

No production migration, deployment, production data/storage mutation, live worker activation, paid provider call or external publishing occurred.

---

# Product-first acceptance audit — 23 December 2026

**Audited branch:** `main`  
**Audited source SHA:** `0163187a09b92532346ec9477e35794f5633d958`  
**Disposition:** `PRODUCT=ACCEPTANCE_PENDING`; `CONTENT=CONTINUOUS_REVIEW`; `DEPLOYMENT=NOT_DEPLOYED`.

## Executive result

The exact-head engineering pipeline is green, but the application does **not** yet satisfy the product-first acceptance policy. The audit found product-level workflow gaps, not merely unfinished academic content. Therefore this audit does not declare the product FINAL and does not treat M03/M09/Q07 or item-level G04 academic review as product blockers.

## Verified evidence

- CI #2068 / run `51347629957` completed SUCCESS on the audited SHA; all four jobs passed: validate, browser-e2e, video-render, release_scorecard.
- `src/App.tsx` presents a single Admin workspace, production job panel, Three.js editor, HTML preview, sample learning checkpoint, asset list and manifest editor. It does not expose a content-review queue, reviewer assignment, review comments, change-request/resubmission, approval/rejection, or publication management.
- `api/_lib/authorization.ts` resolves authenticated Neon memberships only when the membership role is `owner` or `admin`; the principal type is `admin | service`. No teacher/reviewer/learner application role is implemented in this authorization boundary.
- `api/projects.ts` supports authenticated create/read/list/update and revision history in private Blob storage. Its visible API contract does not implement review transitions or a publication state machine.
- `src/domain/learning-experience.ts` currently fixes all four `releaseGates` to the literal state `pending` (`sourceReview`, `academicReview`, `mediaQA`, `teacherApproval`). There is no corresponding authorized transition workflow in the audited application.
- `src/services/html-renderer.ts` validates the manifest and renders learner HTML. `renderG04ChapterPlayerFiles` emits nine learner player files for a G04-linked manifest; its generated brief says review is required, but the export function does not enforce an approved publication state.
- `src/App.tsx` stores the editable Three.js scene in browser localStorage and provides an Admin-only workspace shell. The separate project API provides private persistence and revisions, but the visible main workspace is not an end-to-end multi-role project lifecycle.
- `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md` remains an implementation/QA contract. Exact-head Chromium and synthetic WebGL tests do not prove real-device GPU/touch acceptance or every portable-export journey.

## Product-critical gaps (must close)

### Implementation update — current source SHA 48739abfd727cca85e5f503c02e7d84f75a8c6a3

- Added a tested content-review domain state machine for submit, reviewer assignment, change requests, author resubmission, approval/rejection, publication and unpublication, with actor/time/version history and self-approval prevention. This is domain logic only; it is not yet persisted or exposed through authenticated API/UI, so PFA-01 remains OPEN.
- G04 player generation is preview-only in the client renderer. It rejects calls without explicit preview mode and rejects any attempt to request a published mode. Preview HTML carries a visible “PRATINJAU — BELUM DISETUJUI UNTUK LEARNER” notice. This prevents the browser ZIP path from claiming learner publication, but is not yet a server-side approval/publishing service; PFA-02 remains OPEN until the server owns approval records and enforces publication.
- Project create/save/reopen, private revision history, and recovery of local drafts were already present. A new restore-revision API and UI now restore an older snapshot as a new revision, preserving current owner/workspace metadata and using an ETag/expected-revision conflict check. A focused Playwright test was added; exact-head CI is still required before marking this workflow PASS.
- Three.js already has synthetic unit coverage for scene validation, GLB fetch/parse/unmount races, WebGL context-loss/restoration, and resource disposal. The remaining PFA-07 work is portable package closure/reopen and real-device GPU/touch acceptance, not the absence of all renderer lifecycle tests.
- Neon schema inspection confirmed membership role values are constrained to owner/admin/editor/viewer/student and there is currently no reviewer role. A migration adding reviewer and a private `content_reviews` table was tested on a temporary Neon branch and that branch was discarded. The migration is committed as source only; production schema was not changed.



| ID | Gap | Why it blocks product acceptance | Required closure evidence |
|---|---|---|---|
| PFA-01 | Human review lifecycle absent | The policy requires submit, queue/assignment, comments, requested changes, resubmit, approve/reject, versioned audit trail. | Role-enforced end-to-end browser/API tests for every transition and immutable actor/time/version history. |
| PFA-02 | Publication guard absent | G04 learner-player export can be generated without checking an approved release state. A warning in the brief is not enforcement. | Server/domain-level deny-by-default publication gate; approved-only learner package tests; unpublish/revoke tests. |
| PFA-03 | Role model incomplete | Current API principal is admin/service; teacher/reviewer/learner scopes and separation of duties are not represented. | Explicit role/capability matrix, server-side authorization tests, cross-workspace and self-approval denial tests. |
| PFA-04 | Admin/user/workspace lifecycle incomplete | UI has no demonstrated Admin user/membership provisioning, role assignment, reviewer assignment, or workspace management journey. | Admin browser/API journey for invite/bootstrap, activation, role changes, suspension and workspace isolation. |
| PFA-05 | Project revision recovery and cross-workspace acceptance | Project create/save/reopen, private revision history, and local draft recovery exist; restore-as-new-revision API/UI and focused E2E were added on the current branch. | Exact-head browser E2E for restore, plus stale-revision conflict and cross-workspace denial tests. |
| PFA-06 | Learner delivery is export-centric | Static HTML player provides local device progress; no authenticated learner identity/course assignment/progress service is evidenced in the audited UI/API. | Learner access authorization, assignment, progress persistence/isolation and revoke tests, or explicitly scope the product as static-export tooling. |
| PFA-07 | 3D portability and real-device acceptance incomplete | Existing CI covers Chromium/synthetic tests, not the full real-device and offline portable-package acceptance contract. | Fixture-backed asset closure/checksum, fresh-context offline reopen, responsive/touch and real WebGL device evidence; label synthetic tests accurately. |

## Work that is NOT a product blocker

- M03 scope reconciliation, M09 mapping, M07 Q07 review, 21 alignment signals, and item-level correctness/pedagogy checks remain CONTENT=CONTINUOUS_REVIEW.
- G04 pilot content is not declared a final approved curriculum. Its unapproved state must nevertheless be respected by publication enforcement.
- Deployment, production storage writes, live worker activation, paid providers and external publishing remain separate and unauthorized.

## Execution order

1. Implement PFA-01 through PFA-04 as one coherent authorization + review + publication domain, with deny-by-default server enforcement before UI polish.
2. Integrate PFA-05 project lifecycle and audit trail into the main Admin/author workflow.
3. Decide and document whether learner delivery is authenticated platform delivery or deliberately static/offline export; implement matching access/progress controls (PFA-06).
4. Complete PFA-07 portable 3D package acceptance and responsive/browser/device evidence.
5. Run focused tests, full CI and exact-head W9 after every integrated change; update the roadmap and this audit with observed results only.

## Safety / release decision

Do not expose G04 learner packages as approved/published until PFA-02 is implemented. Preview/testing must be visibly labelled as preview and remain distinct from publication. Do not change content records to approved to bypass the gate. Do not deploy or mutate production services as part of this audit.

**Final audit conclusion:** technical CI is green; product acceptance is pending on PFA-01–PFA-07. This is a real product gap, not an academic-content backlog issue.


## Parallel implementation checkpoint — 23 December 2026

**Current source SHA:** `48739abfd727cca85e5f503c02e7d84f75a8c6a3`.

- PFA-01: review transition domain and unit tests are implemented; authenticated persistence, membership-backed reviewer assignment, review queue UI and durable API audit remain OPEN.
- PFA-02: client G04 export is preview-only and visibly marked unapproved. There is deliberately no browser-side published mode. Server-owned approval records and learner publication delivery remain OPEN.
- PFA-03/PFA-04: read-only Neon inspection verified the membership schema and existing roles. Reviewer role + content-review table migration was successfully prepared and schema-checked on a temporary branch; temporary branch was discarded. Production DB was not changed. Admin membership provisioning and role-aware UI/API guards remain OPEN.
- PFA-05: safe restore-as-new-revision API, service helper, UI action and focused E2E were added. Await exact-head CI.
- PFA-07: current code already covers scene schema, GLB fetch/parse/unmount races, WebGL restore state and resource disposal with synthetic tests. Offline package closure and real-device checks remain OPEN.

**No production migration, deployment, live worker activation or external publishing was performed.**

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
