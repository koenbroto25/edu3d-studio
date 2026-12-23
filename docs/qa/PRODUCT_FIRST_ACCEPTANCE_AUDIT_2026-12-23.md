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

### Implementation update — current source SHA 22ff043e3240a03b73fb7e4df56f77a03fcaf96c

- Added a tested content-review domain state machine for submit, reviewer assignment, change requests, author resubmission, approval/rejection, publication and unpublication, with actor/time/version history and self-approval prevention. This is domain logic only; it is not yet persisted or exposed through authenticated API/UI, so PFA-01 remains OPEN.
- G04 player generation is now preview-only in the client renderer. Calling it without explicit preview mode, or attempting a published mode, is denied. Preview HTML carries a visible “PRATINJAU — BELUM DISETUJUI UNTUK LEARNER” notice. This prevents the browser ZIP path from claiming learner publication, but is not yet a server-side approval/publishing service; PFA-02 remains OPEN until the server owns approval records and enforces publication.



| ID | Gap | Why it blocks product acceptance | Required closure evidence |
|---|---|---|---|
| PFA-01 | Human review lifecycle absent | The policy requires submit, queue/assignment, comments, requested changes, resubmit, approve/reject, versioned audit trail. | Role-enforced end-to-end browser/API tests for every transition and immutable actor/time/version history. |
| PFA-02 | Publication guard absent | G04 learner-player export can be generated without checking an approved release state. A warning in the brief is not enforcement. | Server/domain-level deny-by-default publication gate; approved-only learner package tests; unpublish/revoke tests. |
| PFA-03 | Role model incomplete | Current API principal is admin/service; teacher/reviewer/learner scopes and separation of duties are not represented. | Explicit role/capability matrix, server-side authorization tests, cross-workspace and self-approval denial tests. |
| PFA-04 | Admin/user/workspace lifecycle incomplete | UI has no demonstrated Admin user/membership provisioning, role assignment, reviewer assignment, or workspace management journey. | Admin browser/API journey for invite/bootstrap, activation, role changes, suspension and workspace isolation. |
| PFA-05 | Project lifecycle not fully integrated in primary workspace | Private project API and revision-history helpers exist, but the visible primary App workflow is job/scene/asset focused and does not demonstrate full create-save-reopen-recover lifecycle across roles. | Browser E2E from project creation through revision, conflict, restore/reopen and isolation. |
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
