# Marathon execution log — Edu3D Studio — 23 December 2026

Repository: `koenbroto25/edu3d-studio`  
Branch: `main`  
Final code checkpoint: `4a69d51e90316c009d190e081b37e1b56d5d2860`  
Final CI: [#2077 / run 51367622064](https://github.com/koenbroto25/edu3d-studio/actions/runs/51367622064) — SUCCESS 4/4.

## Change set

- `api/projects.ts`: fixed the missing closing parenthesis in `restore_revision` request validation.
- `api/_lib/project-revision-history.ts`: reject restore snapshots from a different workspace than the current project.
- `api/_lib/project-revision-history.test.mjs`: add a cross-workspace rejection regression; keep the owner-preservation fixture in the same workspace while testing owner metadata preservation.

## CI remediation loop

| Run | SHA | Result | Finding / action |
|---|---|---|---|
| #2075 / 51355657295 | `f05e04614d5c9ffc4d912ca413a72b19dfbf800f` | FAIL | TypeScript parser error at `api/projects.ts:64`; browser build failed for the same syntax error. Video-render passed. |
| #2076 / 51366804703 | `4168f0fd684b4a2fed4952ed50e162d71ae25561` | FAIL | 281/282 tests passed; the old ownership-preservation fixture crossed workspace IDs and conflicted with the new invariant. Browser E2E and video-render passed. Fixture corrected without removing the new isolation assertion. |
| #2077 / 51367622064 | `4a69d51e90316c009d190e081b37e1b56d5d2860` | PASS 4/4 | Validate, browser E2E, video-render and release scorecard all terminal SUCCESS. |

## Final test evidence

- Unit/helper tests: 282 PASS, 0 FAIL, 0 SKIP.
- Browser E2E: 18 PASS.
- Renderer tests: 15 PASS, 0 FAIL, 0 SKIP.
- Typecheck and build: PASS.
- RV-03 canonical MP4, frame snapshots and metadata: PASS.
- RV-04 audio/video stream verification: PASS.
- W9: `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`.

## Artifacts (all from exact final code SHA)

| Artifact | ID | SHA-256 |
|---|---:|---|
| validate-evidence | 17678380062 | `d73c44cb6cbd818197c81fa41f893abbdd6138ec35d4de9a9f0913a4208d337d` |
| browser-evidence | 17676673245 | `90f9ec1e932e7a1b17733fdcc575629102899ca0e0c7008c06a6d3816c196e0b` |
| RV-03/RV-04 acceptance | 17678130785 | `021e7c6fd9cd43716810c2eed77005e7f8345a3b478bf6bac15dda2a5291f749` |
| release-readiness-evidence | 17678310633 | `4f9ffcca311ad942a5a352d842dbb029857af2bdcb05aaa7b152ba8114628c25` |
| video-render-package-lock | 17678670137 | `4a378861ab7f7efb40dea3360899ba211f07c172d13882b40edfedbf0ed25380` |

## Honest remaining status

PRODUCT remains ACCEPTANCE_PENDING because authenticated review persistence/queue, server-side publication, complete route-level roles/capabilities, Admin provisioning, learner-delivery scope and portable offline package closure are still open. CONTENT remains CONTINUOUS_REVIEW. DEPLOYMENT remains NOT_DEPLOYED. No production migration, production storage mutation, live worker activation, paid provider call or external publishing occurred.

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
