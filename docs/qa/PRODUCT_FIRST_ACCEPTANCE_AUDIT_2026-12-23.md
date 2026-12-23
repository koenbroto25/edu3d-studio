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
