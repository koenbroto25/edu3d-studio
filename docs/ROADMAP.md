# EDU3D STUDIO — PRODUCT VISION & EXECUTION DIRECTION
**Revision:** 14 December 2026  
**Authority:** This section governs all future prioritization and supersedes any older roadmap wording that classifies YouTube, Canva, MP4/video, or collaboration as disposable/deferred product differentiation. Historical plans remain for traceability, but must be interpreted through this vision.

## Product vision

**Edu3D Studio is an AI-powered multimedia learning-creation studio that helps educators turn ideas and learning sources into engaging, editable, interactive, and shareable learning experiences—combining HTML, 2D/3D (Three.js), video, visual-design integrations, and collaboration, with portable delivery for learners online or offline.**

Three.js is a core capability, not the whole product. The goal is not merely to create 3D objects or generic HTML pages; it is to make learning content more engaging, understandable, accessible, and reusable.

## Non-negotiable product principles

1. **Learning experience first.** Every feature must improve how educators create, deliver, assess, or improve learning—or make the learner experience clearer and more engaging.
2. **Multimedia is core.** YouTube integration, Canva workflow, MP4/video, audio/narration, images, diagrams, interactive HTML, and Three.js scenes remain part of the product direction. They may be delivered in increments, but must not be removed from the product vision or silently relegated beyond the release horizon.
3. **Collaboration is core.** Teacher/team collaboration, sharing, review, feedback, and controlled learner interaction are product capabilities. Build them on top of proven authentication, ownership, and workspace isolation.
4. **Use the right medium.** Do not force 3D, video, or AI onto every lesson. Select the medium that best serves the learning objective; combine formats where useful.
5. **One coherent project.** Content, lesson structure, media, storyboard, 2D/3D scenes, assessments, and export metadata must derive from a versioned canonical project model.
6. **Portable learner delivery.** Learners should be able to open published materials in an ordinary browser, with offline support where technically feasible. Features requiring network services (streaming, collaboration, hosted assessment) must declare that dependency and degrade gracefully.
7. **Truthful capability states.** A placeholder, UI control, configured credential, mock, or unit test is not a working integration. Mark each capability PLANNED, IMPLEMENTED, TESTED, LIVE VERIFIED, or DEPLOYED with evidence.
8. **Security enables the vision.** Auth, workspace isolation, private media, consent, rights/attribution, content safety, and reliable recovery are prerequisites for collaboration and publishing—not reasons to abandon them.
9. **No feature deletion by roadmap relabeling.** Scope may be phased and sequenced, but core multimedia and collaboration outcomes remain visible, owned, and acceptance-tested.

## Product capability commitments

| Capability | Product status in the vision | Delivery expectation |
|---|---|---|
| AI-assisted lesson/content authoring | Core | Prompt-first creation, source-aware generation, editable learning structure |
| Universal HTML and interactive activities | Core | Responsive, accessible, exportable learner experiences |
| Three.js / 3D and simulations | Core | Data-driven scenes, guided interaction, graceful non-WebGL fallback |
| YouTube | Core integration | Authorized connect, embed/reference and publishing workflows according to supported API scopes |
| Canva | Core integration | Authorized design/import/export workflow based on verified provider capabilities |
| MP4/video and audio | Core media output | Storyboard, narration, rendering, playback, export and quality checks |
| Collaboration and sharing | Core platform capability | Workspace/team roles, review, feedback, safe sharing and auditability |
| Offline/portable learner runtime | Core delivery capability | Local assets and learning interactions work offline where supported; network-dependent features are explicit |
| Assessment and learner progress | Core learning capability | Safe feedback/progress model; trusted grading only where answer keys remain server-side |

## Revised execution roadmap — seven delivery phases

These seven delivery phases are the operational sequence for the next work. They map to the existing technical F0–F6 program; they do **not** redefine the historical product phase labels. Existing F7 “Deferred Differentiation” is superseded as a product-prioritization rule: its YouTube, Canva, MP4, and collaboration outcomes are brought into the core delivery sequence below.

### Phase 1 — Audit, baseline, and governance (existing F0)
- Reconcile branch, PR, CI, security findings, runtime configuration, and roadmap status against exact source SHAs.
- Maintain one blocker register with severity, owner/action, dependency, and objective closure evidence.
- Preserve the existing branch/PR governance; no bypass of required review.
- Keep Vercel automatic Git deployment disabled until explicitly authorized; no deployment or production mutation by implication.
- **Exit:** reproducible baseline, all blockers prioritized, exact CI evidence, and an agreed implementation order.

### Phase 2 — Security and identity foundation (existing F1)
- Close authentication/session, owner membership, workspace ownership, IDOR, and cross-workspace authorization gaps.
- Complete safe media upload validation, private asset access, sanitized errors, audit events, CSP policies that distinguish Studio from exported learner content, and provider-backed distributed rate limits.
- Preserve import maps, offline Three.js, and legitimate media embeds when designing security policies; security changes must not break the learning experience.
- **Exit:** automated negative tests pass; owner and second-principal isolation are accepted in an isolated environment; no secret or answer-key leakage.

### Phase 3 — Canonical project, media, and storage lifecycle (existing F2/F4 dependencies)
- Make one canonical versioned project model own lesson content, assets, source provenance, HTML blocks, assessment metadata, storyboard, audio/video references, and Three.js scene specifications.
- Complete private media/project create-read-update-revision-delete lifecycle, ownership stamping, optimistic concurrency, checksum validation, recovery, and cleanup.
- Add source ingestion for supported documents, images, and URLs with extraction validation, provenance, attribution, and rights metadata.
- **Exit:** project and media round-trips preserve all supported content; revision conflicts and unauthorized access fail safely.

### Phase 4 — Authoring and engaging learner experience (existing F2 and UAT MVP)
- Make prompt-first creation the default while retaining direct editing and advanced controls.
- Provide a coherent lesson editor combining text, images, diagrams, embeds, quizzes/activities, audio, storyboard, and Three.js scenes.
- Deliver responsive previews, accessibility checks, targeted regeneration, revision history, and export QA.
- Design the creator workflow around teacher outcomes, not internal technical fields.
- **Exit:** teachers can create, edit, preview, and export a complete multimedia learning unit through one coherent workflow; learner usability is tested on desktop and mobile.

### Phase 5 — Multimedia integrations and publishing (existing F3/F4 plus expanded core scope)
- Implement YouTube integration against verified OAuth/API scopes, with clear embed/reference and publishing states.
- Implement Canva integration only for operations supported by current authorized APIs; never present mock controls as working.
- Build a durable queue/worker for MP4 rendering, narration/audio, captions/transcripts, progress, retries, cancellation, and recovery. Do not use short-lived request functions as long-running render workers.
- Support export/playback and portable packaging; declare when external streaming or provider connectivity is required.
- **Exit:** at least one end-to-end verified workflow for each delivered integration/media output, with artifact playback, ownership, rights, and failure recovery tested.

### Phase 6 — Collaboration, learner runtime, and full UAT (existing F3/F5)
- Deliver workspace/team collaboration: roles, invitations or controlled membership, shared projects, review comments/feedback, version history, and audit trail.
- Complete portable/offline learner runtime for supported interactions, hints, non-confidential feedback, and local progress/resume.
- Add network-backed learner features only with explicit identity, consent, authorization, and privacy boundaries.
- Run end-to-end UAT with teacher/creator and learner personas, including low-bandwidth/mobile and accessibility scenarios.
- **Exit:** two or more authorized principals can collaborate without cross-workspace leakage; learner journeys pass across representative multimedia lesson types.

### Phase 7 — Release readiness and operational acceptance (existing F5/F6)
- Run full unit/API/security/typecheck/build/browser regression on the exact release candidate SHA.
- Verify real provider integrations, private storage, backup/recovery, monitoring, quotas, error handling, and operational runbooks in an isolated acceptance environment.
- Obtain independent PR approval and merge under repository rules; require fresh CI on the resulting main SHA.
- Production deployment and live production writes remain separate explicitly authorized actions; verify the exact deployed commit and runtime behavior before calling it released.
- **Exit:** all release gates have evidence, no unresolved critical/high blockers, approved release decision, and verified rollback/recovery path.

## Roadmap planning rules from this revision

- Every subsequent task must state which vision principle and delivery phase it advances.
- A phase may be split into small implementation increments, but multimedia and collaboration capabilities must remain in the active backlog with explicit acceptance criteria.
- A technical dependency may block implementation temporarily; it must produce a blocker and a resolution path, not a silent deferral.
- Keep security, learner engagement, accessibility, and portability as cross-cutting acceptance criteria.
- Do not call the application “final” because CI is green if core multimedia, collaboration, learner experience, or live acceptance remains incomplete.
- Update this file after each work group: actual code changes, exact commit, tests and run IDs, live evidence, blockers, and next phase.
- The status of this vision is a product commitment, not a claim that all listed capabilities are already implemented.

---

## CI VERIFICATION RESULT — 14 DECEMBER 2026, 23:18 WIB

- **CI #469 / run `49318444508`: SUCCESS** for remediation commit `a32c0d19f2eea5e7f6ed462791f60b3c6267df02`.
- `validate`: SUCCESS — dependency security gate, API helper tests, TypeScript typecheck and production build all completed successfully.
- `browser-e2e`: SUCCESS — application build and Chromium browser smoke tests completed successfully.
- This run includes the asset signature/length hardening, retrieval signature revalidation, workspace ownership fail-closed change, response-header configuration and the associated roadmap update committed by this SHA.
- Main remains at `99bd0e592ba43422db8a94ffd3b1a45b811cae82`; main CI #449 / run `49294847078` remains FAILURE. The passing PR checks do not change main until the PR is approved and merged.
- PR #1 reviews endpoint returned no review submissions and no inline review threads at this check. Independent approval remains outstanding.
- Branch comparison: remediation branch is 30 commits ahead, 0 behind main. The changed-file list is limited to 16 paths (source, tests, roadmap, Vercel config and removal/ignore of an unrelated ZIP).
- Vercel project metadata at this check: `live=false`; latest deployment is READY but `target=null`. No deployment was invoked. Do not describe this as a Production release.
- No production database migrations or production data changes were performed.

### Updated closure status

| Workstream | Status |
|---|---|
| Learner-safe renderer regression tests | CI PASS on PR branch; main remains failed until merge |
| Binary asset signature and container-length validation | CI PASS |
| Private asset checksum + signature validation on read | CI PASS |
| Workspace ownership fail-closed validation | CI PASS |
| Baseline HTTP security headers | CI PASS for build/smoke; runtime headers not yet verified on a deployment |
| CSP | Not implemented; requires separate Studio/export policy design and tests |
| Distributed rate limiting | Not implemented; needs a shared provider-backed design and tests |
| Live auth/owner and cross-workspace UAT | Not yet evidenced |
| Private Blob live round-trip/recovery | Not yet evidenced |
| Independent PR approval / merge | Outstanding |
| Production deployment | Intentionally not performed |

### Next safe actions

1. Request/obtain an independent PR review; do not bypass branch protection.
2. After approval, merge PR #1 using the repository's required governance, then require fresh CI on the resulting main commit.
3. Before any production release, finish CSP design, shared rate limiting, live owner/cross-workspace UAT and isolated Blob round-trip/recovery tests.
4. Runtime-verify security headers only on a separately authorized deployment; no deployment was performed in this execution.

## AUTHORIZATION HARDENING UPDATE — 14 DECEMBER 2026

- `api/_lib/authorization.ts`: `belongsToWorkspace` now fails closed when a scope is present but malformed or empty. Only genuinely unscoped legacy records (`undefined`/ `null`) inherit the single-admin default workspace, and only a principal in that default workspace can read them.
- `api/_lib/authorization.test.mjs`: added negative cases for empty scope, non-string scope and legacy unscoped records accessed from another workspace.
- Commits: `b97b7c37206b7c8fd01dea488f08ce1c2f9a32c4` (authorization) and `3988b72d4cc3ada01571a4916dd278d2ca4a07b4` (tests).
- Status: IMPLEMENTED; TEST PENDING. The latest available green CI #461 predates this change; no new run has been returned for this commit.
- Current latest source/test commit at this update: `3988b72d4cc3ada01571a4916dd278d2ca4a07b4`.

## SECURITY CONFIGURATION UPDATE — 14 DECEMBER 2026

- `vercel.json` now retains `git.deploymentEnabled: false` and defines baseline response headers for all routes: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), geolocation=()`, and `Strict-Transport-Security: max-age=31536000`.
- Commit: `4d85dce1e4a01a5c6b678b12fde60b839762ff45`.
- Status: CONFIGURATION COMMITTED; NOT DEPLOYED; NOT RUNTIME VERIFIED. Vercel deployment was not invoked. The current project metadata reports `live=false`; its latest deployment is READY with `target=null`, so this does not establish a Production release.
- A restrictive CSP is intentionally not added yet: the Studio and portable learner HTML have different execution requirements (including import maps and offline Three.js). CSP must be designed and tested separately rather than applying a global policy that breaks exported packages.
- CI status remains unchanged: #461 is green only for `10fff5f`; no CI run is available for the subsequent source/config commits. The latest asset hardening and response-header changes remain TEST PENDING.

## MARATHON EXECUTION ADDENDUM — 14 DECEMBER 2026 (LATEST)

> This addendum is the current execution record and supersedes older status panels below where dates, commits, or conclusions conflict. Historical entries are retained for traceability.

### Current verified state

| Area | State | Evidence |
|---|---|---|
| Main | NOT GREEN | HEAD `99bd0e592ba43422db8a94ffd3b1a45b811cae82`; CI #449 / run `49294847078` failed in API helper tests and browser E2E. |
| Existing PR #1 | GREEN at previously verified commit only | PR CI #461 / run `49316668881` succeeded on commit `10fff5f5c66a73ab44867d8e7f22ccd4762db4d3`; `validate` and `browser-e2e` both passed. This run predates the asset-signature commits below and is not evidence for them. |
| Current remediation commits | IMPLEMENTED / TEST PENDING | Asset validation changes are committed on the existing remediation branch; no workflow run was returned for their latest commit when checked. |
| Vercel | NO DEPLOYMENT PERFORMED | `vercel.json` on the remediation branch contains `git.deploymentEnabled: false`; no deployment action was invoked during this work. |
| Database / production data | UNCHANGED | No migration, production database write, or production storage mutation was performed. |
| PR governance | OPEN / NOT APPROVED | No independent review was returned by the review API at this check. Do not bypass repository rules. |

### Work completed in this execution

1. **Binary asset container validation hardened**
   - `api/_lib/assets.ts`: RIFF WEBP/WAV declared length must match uploaded byte length; MP4 `ftyp` box length must be plausible and contained within the upload; GLB version must be 2 and declared file length must equal actual byte length.
   - `api/_lib/assets.ts`: private asset retrieval now verifies both SHA-256/size and media signature before returning bytes.
   - `api/_lib/assets.test.mjs`: fixtures use valid RIFF/MP4 container lengths and negative tests reject inconsistent RIFF, MP4 and GLB length declarations.
   - Commits: `0bd9389c87880068267827a36e16ce1fac1c07e1` (signature validation), `bfc987ea36ca8defba3bbaa84f12fb02bfa25d76` (tests), `7f160f90ea0d9dd8de7193c8ff0e9dc5fed6d05b` (revalidate on retrieval).
   - Status: IMPLEMENTED; TEST PENDING. Do not mark tested until CI or an equivalent reproducible local run covers the exact latest source commit.

2. **Main CI failure root cause isolated**
   - Run #449 API helper tests: 3 learner-safe export assertions failed (test cases 45, 54, 55), indicating teacher answer-key/explanation data leaked into or was expected by the student HTML projection.
   - Run #449 browser E2E: 9 passed, 1 failed. The learning-practice test timed out waiting for the `Periksa jawaban` button after interacting with the exported practice page.
   - The existing PR branch had a later green CI #461, including learner-safe renderer regression coverage. This is why PR #1 must be reviewed and its exact diff/approval gate resolved before treating main as fixed.
   - Build emitted a large initial JS chunk warning (~939 kB minified); performance/code splitting remains an optimization item, not a CI failure.

### Active blocker register — latest

| ID | Priority | Blocker | Next action / closure evidence |
|---|---|---|---|
| B-01 | BLOCKING | Main CI #449 fails learner-safe export tests and one learner practice browser E2E | Review PR #1's exact diff; verify its fix is present; merge only after required independent approval; rerun CI on resulting main SHA. |
| B-02 | BLOCKING | New asset hardening commits have no fresh CI result yet | Ensure current branch/PR head includes commits through `7f160f9`; trigger/obtain checks; validate unit tests, typecheck, build and browser E2E on exact head. |
| B-03 | HIGH | CSP/security headers not yet verified as complete | Inspect studio and exported-package policies separately; add CSP/header tests without breaking import maps/offline Three.js. |
| B-04 | HIGH | Shared/distributed rate limiting not implemented or not evidenced | Design provider-backed limiter for serverless deployment; avoid process-local counters; add deterministic 429 and concurrency tests. |
| B-05 | HIGH | Authenticated owner browser/API and two-principal live isolation not accepted | Complete owner login/API round-trip and cross-workspace/private-asset denial with explicit owner UAT; no production mutation without approval. |
| B-06 | HIGH | Private Blob live round-trip and recovery not evidenced for latest source | Use isolated test assets only after environment is confirmed; verify upload/read/checksum/ownership/cleanup. |
| B-07 | MEDIUM | Initial JS bundle remains large | Lazy-load editor/Three.js/auth paths; measure bundle and smoke test route behavior. |
| B-08 | GOVERNANCE | PR #1 has no independent approval at latest review read | Owner/reviewer action; do not bypass branch protection. |
| B-09 | RELEASE | No production release acceptance in this execution | Keep deployment disabled; do not promote until CI, auth, storage, security and recovery gates are accepted. |

### Next marathon sequence

1. Verify the remediation branch head and PR #1 state; make sure the latest asset commits are actually attached to the existing PR.
2. Obtain fresh CI for the exact latest commit. If GitHub does not trigger checks for connector-created commits, document that constraint and use the repository's supported PR update/CI mechanism; never report stale CI as current.
3. Close the main-vs-PR learner-safe regression by comparing exact diffs and ensuring PR fix covers all three API assertions and the failed practice interaction.
4. Continue CSP/security-header audit and implement tests.
5. Evaluate a distributed rate-limit design against the actual deployed dependencies; implement only a real shared limiter, not an ineffective per-instance map.
6. Audit project and asset ownership endpoints for IDOR, legacy workspace fallback, revision races and error paths; add negative tests.
7. Re-run the complete regression and browser suite, then update this file with exact commit and run evidence.
8. Keep Vercel deployment, production database writes and production data mutations out of scope until separately approved.

### Evidence discipline

- The green CI #461 applies only to commit `10fff5f`, not later asset commits.
- The failed CI #449 applies to main commit `99bd0e5`; its exact failures are recorded above.
- No current CI result exists yet for commit `7f160f9`.
- IMPLEMENTED is not TESTED; TESTED is not LIVE VERIFIED; CI is not deployment.
- Continue on the existing PR branch only; do not create another branch or claim main is fixed before merge and post-merge CI.

---

## Authoritative reconciliation and finalization plan — 14 December 2026

> This section supersedes the duplicated/stale status panels and conflicting next-action lists below. Historical execution notes remain evidence, not the current plan. Update this section after each implementation group.

### Verified repository baseline

| Item | Verified state |
|---|---|
| Canonical branch | `main` |
| Main HEAD | `99bd0e592ba43422db8a94ffd3b1a45b811cae82` |
| Main CI | Run #449 (`49294847078`) — **FAILURE** |
| Existing remediation PR | [#1 — Fix learner-safe renderer regression tests](https://github.com/koenbroto25/edu3d-studio/pull/1) |
| PR head | `c66b9a1227ee66b7cfddb7e041cd3e6a3288149c` |
| PR CI | Run #452 (`49302156392`) — **SUCCESS** for that reported PR head |
| PR approval | No independent review recorded at last read; merge remains subject to repository governance |
| Vercel guard | `vercel.json` exists on PR #1 but is absent from main; PR also records an Ignored Build Step configured off. Verify without creating a deployment. |
| Production data | No production database/storage operation is authorized by this plan |

PR #452 does not make main green. PR #1 contains learner-safe renderer regression corrections, browser E2E updates, roadmap changes and the Vercel deployment guard. Do not duplicate those fixes before reviewing the PR diff. Do not bypass required independent approval.

### Reconciled product definition

Edu3D Studio is an AI-assisted universal HTML content and learning-material generator with a native Three.js interactive engine. HTML is the delivery format; Three.js is the visual/interactive engine. A creator supplies a brief or source material, generates structured content and scene data, edits and previews it, then exports standalone HTML or a portable ZIP.

The primary authenticated user is the creator/teacher/author. The learner is the recipient of an exported package. Core exported material must run independently in an ordinary browser without a student account, LMS enrollment, assignment service or live backend.

**Learner runtime scope:** offline/local interactive content, media, 2D/3D interaction, staged hints, non-confidential feedback and local progress/resume are compatible with the vision. A static HTML package cannot keep an embedded answer key secret while also performing trusted grading entirely in the same browser. Server-side student identity, submission and grading are not MVP requirements; if introduced later, they must be a separate approved capability, not confused with offline package behavior.

### Product status at this baseline

| Workstream | Status | Evidence / remaining acceptance |
|---|---|---|
| Universal HTML Studio | IMPLEMENTED / TESTED (scoped) | Manifest, editing, preview and HTML/ZIP export exist; broaden acceptance across distinct output families and exported interactions. |
| Learning blueprint | IMPLEMENTED / TESTED (scoped) | Generation, normalization, manifest persistence and learner-safe projection exist; source ingestion and offline runtime remain incomplete. |
| Learner-safe export | IMPLEMENTED on main; PR adds regression/E2E corrections | Main CI #449 fails; PR #1 CI #452 succeeds. Merge only after independent approval and fresh verification. |
| Three.js Studio | IMPLEMENTED / TESTED (scoped) | Scene editing, transforms, GLB path and offline viewer exist; representative external GLB and physical mobile/GPU acceptance remain open. |
| Authentication | IMPLEMENTED / TESTED (scoped) | Neon Auth/JWT and owner membership are described in prior evidence; fresh authenticated owner browser/API round-trip remains unaccepted. |
| Private project/asset storage | IMPLEMENTED (scoped), LIVE VERIFICATION OPEN | API path exists; isolated Blob POST/GET/PATCH tests, ownership, revision conflicts and malformed-manifest coverage remain required. |
| Security hardening | PARTIAL | CSP, rate limits, magic-byte validation, error sanitization, audit logging and cross-user/workspace ownership need verification. |
| Prompt-first creation | PARTIAL | Prompt generation is additive; make it the default and move technical fields to advanced controls. |
| Source ingestion | NOT IMPLEMENTED (file/URL extraction) | Pasted text is not PDF/DOCX/PPTX/image/URL ingestion; provenance and rights are required. |
| Offline learner runtime W6 | NOT IMPLEMENTED (full scope) | Implement offline hints, feedback, media/2D/3D interaction and local progress/resume; no student accounts or server grading in core. |
| Durable job orchestration | NOT IMPLEMENTED | Synchronous requests and job-shaped records are not a durable queue/worker. |
| Storyboard / MP4 | PARTIAL / PLANNED | Storyboard and bounded narration exist; no completed MP4 render worker. |
| YouTube / Canva | PLANNED / NOT LIVE VERIFIED | Defer; do not expose placeholders as working integrations. |
| Production release | NOT READY | Authenticated owner, private storage, live provider, security, recovery and exact-environment acceptance remain open. |

### Consolidated blocker register

| ID | Priority | Blocker | Closure evidence |
|---|---|---|---|
| CR-01 | HIGH | PR #1 not merged; independent approval/governance pending | Independent review; merge without bypass; verify main contains changes |
| CR-02 | MEDIUM | Foreign project ZIP tracked in repository root | Remove `cadas-voice-studio-main.zip`; ignore rule; clean root |
| CR-03 | HIGH | CSP/security headers incomplete or unverified on main | Separate studio and export policies; tested CSP/HSTS/frame/referrer controls |
| CR-04 | HIGH | Shared rate limits not verified for AI/auth/assets/projects | Distributed/provider-backed limits and deterministic 429 tests |
| CR-05 | HIGH | Workspace ownership boundary not accepted across principals | Explicit ownership model and cross-workspace API/database negative tests |
| CR-06 | HIGH for production | Versioned migrations/RLS/least privilege not fully verified in repo | Idempotent migrations, RLS tests and role proof; explicit authorization before apply |
| CR-07 | MEDIUM | Provider error detail may reach clients | Stable public errors; sanitized server diagnostics |
| CR-08 | MEDIUM | Asset MIME trusts client claim | Magic-byte validation, size limits and rejection tests |
| CR-09 | MEDIUM | Mutation audit trail incomplete | Structured traceable audit events without secrets |
| CR-10 | MEDIUM | App shell/legacy SceneManifest/dead UI | One canonical manifest; remove misleading controls |
| CR-11 | MEDIUM | AI/storage provider coupling | Narrow adapters only where useful and tested |
| CR-12 | MEDIUM | Initial bundle loads modules not needed at startup | Lazy-load auth/Three.js; measure route bundle and LCP |
| CR-13 | MEDIUM | Blob fan-out listing will not scale | Postgres metadata/indexes before multi-user scale |
| CR-14 | MEDIUM for production | Durable job queue/worker absent | Jobs survive lifecycle; retry/idempotency/cancel/resume tests |
| CR-15 | HIGH | Vercel Git auto-deploy guard absent from main | Merge reviewed guard; verify next Git event without creating deployment |
| CR-16 | MEDIUM product | Offline learner runtime W6 incomplete | Offline E2E with interaction, hints, feedback, local progress/resume; no answer leakage |
| CR-17 | MEDIUM product | File/URL ingestion and provenance absent | Validated ingestion creates traceable blueprint with rights/source anchors |
| CR-18 | MEDIUM UX | Prompt-first not default | New project starts from one brief; technical options advanced |
| CR-19 | LOW UAT / MEDIUM production | Generation is synchronous | Durable queue, stage progress, retry, cancel and recovery |
| CR-20 | HIGH production | Live Gemini/Blob evidence absent/incomplete | Timestamped real provider/storage round-trip using protected credentials |
| CR-21 | HIGH multi-user | Two-principal isolation not live accepted | Second identity proves cross-workspace/project/private-asset denial |
| CR-22 | MEDIUM | Branch protection/required-check governance unverified | Ruleset/required checks recorded or owner-approved exception |
| CR-23 | HIGH production | Owner browser session and safe write/read/cleanup not accepted | Real owner login, API bearer acceptance and project round-trip |
| CR-24 | DEFER | YouTube, Canva and MP4 not implemented/live verified | Defer beyond core release |
| CR-25 | DEFER | Multi-user collaboration/sharing not accepted | Defer until ownership/RLS foundations are proven |

### Revised execution plan F0–F7

**F0 — CI recovery and repository hygiene**
- Inspect PR #1 diff and latest checks; do not duplicate its fixes.
- Obtain independent approval and merge without bypassing governance.
- Verify main contains learner-safe renderer tests, browser E2E corrections and Vercel Git auto-deploy guard.
- Remove unrelated ZIP and add/verify ignore rules.
- Run API/unit tests, typecheck, build, dependency audit and browser E2E on the resulting main commit.
- Acceptance: exact main SHA has required application checks green; no Vercel deployment is triggered; repository root is clean.
- Dependency: independent PR approval is an owner action.

**F1 — Minimum security hardening**
- Add studio security headers and deliberate CSP. Do not apply permissive global `unsafe-inline` merely to accommodate exported HTML.
- Separate studio policy from exported-package policy; test importmap and offline Three.js.
- Add shared/distributed rate limits for expensive AI, auth and upload/project operations.
- Validate uploads by content signature, declared MIME, size and extension.
- Return stable client errors; keep sanitized diagnostics server-side.
- Add mutation audit events and document workspace/per-user ownership.
- Acceptance: security regressions pass; malformed uploads rejected; limits deterministic; provider internals not leaked; ownership rules explicit.
- Dependency: F0; may run partly in parallel with F2.

**F2 — Core architecture and prompt-first UX**
- Make a single natural-language brief the default new-project path; technical settings move to advanced controls.
- Remove or disable dead YouTube, pipeline and static quiz controls until functional.
- Converge on ProjectManifest; retire legacy SceneManifest after compatibility checks.
- Extract shared Three.js scene builder only where editor and offline viewer can use the same tested contract.
- Lazy-load Neon Auth and Three.js/editor modules; measure initial bundle and mobile LCP.
- Add AIProvider/StorageAdapter only where they reduce real coupling.
- Acceptance: prompt-first E2E, no misleading controls, manifest compatibility, scene round-trip and measured performance.
- Dependency: F0; coordinate security boundaries with F1.

**UAT MVP — creator-to-portable-package vertical slice**
- Owner signs in; creates from prompt; generates manifest; edits content/scene; previews desktop/mobile; exports HTML/ZIP; opens package offline; reopens and revises saved project.
- Require learner-safe export: no teacher answer key/explanation and no claim of trusted score.
- Acceptance: complete browser E2E and owner safe persistence round-trip. No student accounts, server grading, YouTube, Canva or MP4 required.

**F3 — Offline learner runtime and source ingestion**
- Add offline/local media, 2D/3D interaction, staged hints, non-confidential feedback and local progress/resume.
- Implement PDF/DOCX first, then PPTX, image/OCR and URL extraction.
- Record page/section anchors, attribution, rights and unresolved verification.
- Keep teacher answer keys out of learner packages.
- Acceptance: full offline learner journey and source-to-blueprint provenance tests.
- Dependency: stable F2 manifest and renderer.

**F4 — Production data and durable jobs**
- Add versioned idempotent Postgres migrations for workspace/project metadata, revisions, assets and jobs.
- Enforce RLS and least-privilege roles; keep Blob for binary payloads.
- Replace N+1 Blob listing with indexed metadata queries.
- Add durable generation jobs with idempotency, retry, cancel, checkpoint and resume.
- Acceptance: migrations run twice safely; database-level cross-workspace denial; jobs survive request lifecycle.
- Dependency: F1 ownership model and F2/F3 schema contracts. No production migration without explicit authorization.

**F5 — Live verification and governance**
- Test real Gemini and Blob operations with server-side secrets; record timestamped results without exposing credentials.
- Verify owner browser login/API bearer acceptance and harmless project create/read/update/cleanup.
- Test a second principal and private-resource denial.
- Verify branch protection and required checks.
- Acceptance: reproducible evidence for live operations and negative security cases.
- Dependency: F4 and owner-provided account/credential actions.

**F6 — Production release**
- Configure production Neon Auth trusted origin, least-privilege DB access and required environment.
- Perform one deliberate manual deployment after approval; keep Git auto-deploy disabled.
- Smoke-test anonymous denial, owner session, project persistence, private assets, Gemini and offline export.
- Verify backup/restore and rollback.
- Acceptance: exact commit deployed and production runtime accepted; Preview/CI alone are insufficient.

**F7 — Deferred differentiation**
- YouTube OAuth/publishing, Canva, MP4 render worker, multi-user collaboration, advanced 3D undo/redo and full WCAG AA.
- Start only after F6 and provider/infrastructure approval. These do not block core creator-to-portable-package release.

### Reconciliation and evidence rules

- This file remains the single roadmap source of truth; historical execution notes remain history.
- Every status names exact branch/commit, workflow run, job result and environment where relevant.
- Use PLANNED, IMPLEMENTED, TESTED, LIVE VERIFIED, DEPLOYED, BLOCKED and DEFER precisely.
- PR CI does not make main green; Preview does not prove Production; mocks do not prove live services.
- No Vercel deployment during F0–F5 source repair/backtesting.
- No new branches; use main and the already-existing PR #1 only to resolve its governance gate.
- No production data mutation or migration without explicit authorization.
- After each implementation group, update this roadmap with files, commit SHA, test run, result, blockers and next acceptance.

---

## Latest execution status — P0 authorization acceptance (14 December 2026, latest recheck)

**Latest source commit:** `cbce7d51bbea5dae6387393c47d95056f6ac5567` on `main`. GitHub Actions CI **#418** completed **SUCCESS** for this exact commit. Vercel Production deployment `dpl_DuZZJyDjhRwAT9m4g8Vuf1TAu24o` was confirmed **READY**, built from the same commit, and assigned the primary alias `https://edu3d-studio.vercel.app` with no alias error. The Vercel commit status is success.

Fresh anonymous probes against the primary Production alias: `GET /api/auth/session` → HTTP 200 with `authenticated=false`, `identityVerified=false`, `membershipActive=false`, `authorizationAvailable=true`; `GET /api/projects`, `/api/jobs`, and `/api/assets` → HTTP 401. These confirm runtime reachability and anonymous denial only. They do not verify the signed-in owner's browser session.

**P0 disposition:** authorization code hardening, CI, current Production deployment, and anonymous denial are verified. P0 remains **OPEN** for authenticated owner API/dashboard and safe data round-trip evidence; live two-principal cross-workspace/private-Blob denial; and GitHub branch-protection/required-check verification or an explicitly approved governance exception. See section 13.60 for the latest actions and the exact owner tasks.

## Current roadmap control panel — audited 14 December 2026

**Audit target:** `main`  
**Audited source commit:** `b6225d42035efda84267fcbd192a6e8676ebcaee`  
**Latest completed CI evidence:** GitHub Actions run **#402** on this exact commit, conclusion `success`; both `validate` and `browser-e2e` passed.  
**Latest Preview evidence recorded in this roadmap:** deployment `dpl_6A6pkU9jUQU2iAjXxj8p1z1hRPBp` was created for the issuer correction, but the document does not yet record a READY/runtime acceptance result for that deployment. The earlier READY deployment is not proof for the later immutable hostname.  
**Document rule:** this file remains the single source of truth. Historical execution notes below are retained; this control panel and the latest audit addendum govern current priority and status.

### Product status at a glance

| Workstream | Evidence-based status | What is actually established | Next acceptance / blocker |
|---|---|---|---|
| P0 authorization foundation | **IMPLEMENTED / TESTED; DATABASE OWNER MEMBERSHIP BOOTSTRAPPED; BROWSER/API ACCEPTANCE OPEN** | Server-derived principals, Neon Auth JWT verifier, workspace membership resolver, least-privilege Preview DB reader, verified Neon Auth identity/session, and explicitly approved active `owner` membership plus audit event on the existing Neon `main` branch. | Fresh browser sign-in; prove browser-originated bearer JWT is accepted by the current Preview API; confirm `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, `authenticated=true`; verify owner-only dashboard and safe read/write; second-principal cross-workspace IDOR negatives; private Blob ownership; branch ruleset. |
| Platform foundation and CI | **TESTED (CI #402)** | Exact `main` head `b6225d4` passed both `validate` and `browser-e2e` in run #402. Workflow installs using `npm ci`; validation includes API tests, typecheck and production build. | Dependency audit is currently report-only: `npm audit ... || true` means vulnerabilities do not fail CI. Convert this to a blocking policy after reviewing/fixing findings; confirm branch protection and required checks. |
| Universal HTML Studio | **IMPLEMENTED / TESTED (scoped)** | Project Manifest validation/persistence APIs, HTML page/section editing, preview, standalone HTML and multi-file ZIP export are present; browser coverage exists. | Broaden acceptance across at least five materially different output families; complete dedicated preview/sanitization/CSP and accessibility review. |
| Learning Studio | **IMPLEMENTED / TESTED (scoped)** | Structured learning generation/normalization and learner-facing HTML projection are present; browser practice/export paths are covered. | Live Gemini credential/quality test, source traceability, answer-key leakage review, and broader subject/level/language acceptance remain open. |
| Three.js Studio | **IMPLEMENTED / TESTED (automated scope)** | Manifest-driven scene editor, translate/rotate/scale transforms, GLB import, save/revision, ZIP packaging, checksum verification and offline viewer path are covered by prior browser tests. | Representative external GLB with realistic geometry/material/texture complexity; physical GPU/device and touch acceptance. |
| Storyboard / narration | **IMPLEMENTED (partial)** | Storyboard editing and bounded TTS/voiceover-to-WAV APIs exist. | No durable MP4 render worker is established; job JSON persistence is not a queue/worker. |
| YouTube / Canva | **PLANNED / NOT LIVE VERIFIED** | Roadmap and adapter targets are documented; source inspection does not establish OAuth/upload or authorized Canva operations. | Implement only after provider API/scope design; prove real authorized round-trip before exposing as available. |
| Workspace / multi-user | **OWNER MEMBERSHIP BOOTSTRAPPED; MULTI-IDENTITY AUTHORIZATION NOT ACCEPTED** | One verified account has active `owner` membership in the existing `edu3d-studio` workspace; the transaction's `workspace.owner.bootstrap` audit event was verified. Neon Auth global role remains `user`. | Fresh browser/API session acceptance; add a second principal and prove tenant isolation/IDOR protections before claiming multi-user readiness. |
| Production / live services | **NOT LIVE VERIFIED / NOT PRODUCTION DEPLOYED** | CI #402 is green. An explicit owner membership bootstrap was made on Neon `main`; this is not proof of production app deployment or live provider/storage acceptance. The most recent recorded deployment activity is Preview-only. | Verify current Preview deployment and owner session; live Blob project/asset/job smoke tests; live Gemini tests; production deployment evidence and operational recovery evidence. |

## Current roadmap control panel — audited 14 December 2026

**Audit target:** `main`  
**Audited source commit:** `c6f82774da62af999f77b42c1129037ec41c844d`  
**Latest completed CI evidence:** GitHub Actions run **#413** on this exact commit, conclusion `success`; both `validate` and `browser-e2e` passed. The dependency security gate ran blocking `npm audit --audit-level=high` for full and production dependency trees.  
**Latest Preview deployment:** `dpl_5ZDEhZQCqfubVXTHzKvXTVYHAfFp`, READY at `https://edu3d-studio-q4nw4k26r-apphubsite.vercel.app`, built from the audited commit. Preview bundle contains the configured Neon Auth base URL. This new immutable hostname is **not yet** in Neon Auth trusted origins, so browser sign-in from this URL will be rejected until that origin is added.  
**Production target:** Vercel also built the `main` commit as a Production-target deployment. The production frontend bundle does not contain `VITE_NEON_AUTH_URL`; the Neon Auth server variables and least-privilege `DATABASE_URL` are configured only for Preview. Do not treat the production alias as an accepted login environment.  
**Document rule:** this file remains the single source of truth. Historical execution notes below are retained; this control panel and the latest audit addendum govern current priority and status.

### Product status at a glance

| Workstream | Evidence-based status | What is actually established | Next acceptance / blocker |
|---|---|---|---|
| P0 authorization foundation | **IMPLEMENTED / TESTED; LIVE OWNER JWT ACCEPTANCE OPEN** | Neon Auth JWT verifier and workspace membership resolver; active owner membership and bootstrap audit event on Neon `main`; legacy shared-password cookie/login fallback disabled by default; migration endpoint limited to admin of the primary workspace; cross-workspace principal/ownership tests added. | Add exact Preview origin `https://edu3d-studio-q4nw4k26r-apphubsite.vercel.app` to Neon Auth trusted origins; fresh browser sign-in; prove API accepts the browser bearer JWT and reports `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, `authenticated=true`; owner-only dashboard and safe read/write; second real principal IDOR negatives; private Blob ownership. |
| Platform foundation and CI | **TESTED (CI #413)** | Exact `main` head `c6f8277` passed both `validate` and `browser-e2e`; `npm ci`, API helper tests, typecheck, production build and Chromium E2E passed. Full and production dependency audits are now blocking for high/critical vulnerabilities. | Confirm GitHub branch protection / required checks. Repository rulesets endpoint returned an empty list; classic branch-protection status could not be read with the connected GitHub integration (403). |
| API runtime and authorization boundary | **LIVE PREVIEW NEGATIVE TESTS PASS** | Fixed extensionless relative ESM imports across API routes and their server-side AI modules. On the READY Preview deployment, unauthenticated `/api/projects`, `/api/jobs`, `/api/assets`, and `/api/ai/models` each return HTTP 401; `/api/auth/session` returns HTTP 200 with `authenticated=false`. | Authenticated owner bearer-JWT acceptance and real cross-workspace/private-Blob tests remain open. |
| Universal HTML Studio | **IMPLEMENTED / TESTED (scoped)** | Project Manifest validation/persistence APIs, HTML page/section editing, preview, standalone HTML and multi-file ZIP export are present; browser coverage exists. | Broaden acceptance across at least five materially different output families; complete dedicated preview/sanitization/CSP and accessibility review. |
| Learning Studio | **IMPLEMENTED / TESTED (scoped)** | Structured learning generation/normalization and learner-facing HTML projection are present; browser practice/export paths are covered. | Live Gemini credential/quality test, source traceability, answer-key leakage review, and broader subject/level/language acceptance remain open. |
| Three.js Studio | **IMPLEMENTED / TESTED (automated scope)** | Manifest-driven scene editor, translate/rotate/scale transforms, GLB import, save/revision, ZIP packaging, checksum verification and offline viewer path are covered by prior browser tests. | Representative external GLB with realistic geometry/material/texture complexity; physical GPU/device and touch acceptance. |
| Storyboard / narration | **IMPLEMENTED (partial)** | Storyboard editing and bounded TTS/voiceover-to-WAV APIs exist. | No durable MP4 render worker is established; job JSON persistence is not a queue/worker. |
| YouTube / Canva | **PLANNED / NOT LIVE VERIFIED** | Roadmap and adapter targets are documented; source inspection does not establish OAuth/upload or authorized Canva operations. | Implement only after provider API/scope design; prove real authorized round-trip before exposing as available. |
| Workspace / multi-user | **OWNER MEMBERSHIP BOOTSTRAPPED; MULTI-IDENTITY AUTHORIZATION NOT ACCEPTED** | One verified account has active `owner` membership in the existing `edu3d-studio` workspace; `workspace.owner.bootstrap` audit event verified. Neon Auth global role remains `user`. | Fresh owner browser/API acceptance; add a second real principal and prove tenant isolation/IDOR protections before claiming multi-user readiness. |
| Production / live services | **PRODUCTION TARGET DEPLOYED; AUTH ENVIRONMENT NOT ACCEPTED** | Production-target deployment for `c6f8277` is READY, but the production bundle lacks Neon Auth frontend configuration and the server Neon Auth/reader DB environment. Preview deployment is READY with Preview-only configuration. | Keep user login UAT on a Preview origin explicitly trusted by Neon Auth; configure production auth/database environment only as a separately reviewed release step; live Blob/Gemini tests and recovery evidence remain open. |

### Evidence labels used from this revision onward



- **PLANNED** — documented target only.
- **IMPLEMENTED** — code path exists and has passed source review plus applicable build/type checks.
- **TESTED** — named automated test scope passes; this does not imply real provider/device acceptance.
- **LIVE VERIFIED** — real external service/device operation succeeded with traceable evidence.
- **DEPLOYED** — exact commit is confirmed running in the named environment.
- **BLOCKED** — a dependency, missing capability, or acceptance condition prevents closure.

A workstream may carry more than one label where appropriate (for example, IMPLEMENTED / TESTED (scoped)). Never convert a unit test, mock, configured secret name, successful CI, or UI affordance into a LIVE VERIFIED or DEPLOYED claim.

### Revised execution priority

1. **R0 — Authorization and private-resource boundary:** close the single-admin versus resource-ownership gap before multi-user claims or launch.
2. **R1 — Current core acceptance:** complete representative GLB and physical-device acceptance; perform live Blob and Gemini smoke tests; finish HTML security/accessibility review.
3. **R2 — Universal HTML and Learning breadth:** validate multiple unrelated project families and educational contexts with reusable schemas and measurable quality gates.
4. **R3 — Video worker:** design and implement durable queue/worker lifecycle before MP4 claims.
5. **R4 — Publishing integrations:** implement YouTube and Canva only against verified current provider capabilities and real authorization.
6. **R5 — Workspace collaboration and production operations:** after R0, implement workspace roles, isolation, audit, quotas, backup/restore and recovery.

Do not start R3–R5 by treating their UI or metadata endpoints as completed backend capabilities. Parallel work is allowed only where contracts and security boundaries are stable.

---

## 1. Product definition

Edu3D Studio is an **AI-assisted HTML content and learning-material generator with a native Three.js interactive engine**. Its main job is to turn a brief or source material into a finished, attractive, interactive HTML experience that can be previewed, edited, exported, shared, and opened in an ordinary browser.

**HTML is the delivery format. Three.js is the visual/interactive engine.** A project may be a conventional HTML page, a learning module, a simulation, a 3D explainer, a quiz, a presentation-like experience, or a combination. Use Three.js when spatial visualization or interaction improves the material; do not force 3D onto content that is clearer as ordinary HTML. All deliverables should be browser-ready HTML, with a portable ZIP when separate assets are needed.

The primary user is the creator/teacher/author operating the studio. The learner is simply the recipient who opens the exported material. The exported material must not require a student account, student identity, LMS enrollment, assignment service, or a live backend.

**Core workflow:**

**Brief/source material → AI creates structured content and scene data → creator edits HTML/content/Three.js scene → preview → QA → standalone HTML or portable ZIP export.**

The application backend may support creator login, AI provider calls, private project/asset storage, and optional project synchronization. Those are authoring conveniences, not runtime dependencies of exported learning materials. A material that has been exported must continue to work independently of Edu3D Studio, its database, and its authentication service, subject only to clearly declared external assets/services.

### Product principles

1. **Universal by default.** No forced subject, school grade, curriculum, or sample topic in a new project.
2. **One project, multiple outputs.** HTML, 3D, narration, and video derive from compatible revisions of one canonical project model.
3. **Structured generation.** AI produces typed data and assets that application renderers validate; it should not be trusted to inject unrestricted executable code.
4. **Editability and portability.** Users can revise individual parts, retain versions, preview, and export a usable project with its required assets.
5. **Provider honesty.** A connected account, configured variable, or implemented API route is not proof of a successful provider operation.
6. **Evidence-based release.** Implementation, automated test, deployment, and live provider verification are separate states.
7. **Progressive complexity.** A simple HTML project must be quick; advanced scene, timeline, and publishing tools appear when needed.

## 2. Product pillars and capability scope

### 2.1 Universal HTML / web generator — core product

Generate complete, responsive web experiences from a natural-language brief and user-provided materials.

**Output families**
- Websites, landing pages, microsites, portfolios, product showcases, catalogs, and campaign pages.
- Dashboards, internal tools, documentation, reports, interactive articles, and data stories.
- Learning modules, digital textbooks, worksheets, quizzes, assessments, simulations, and learning games.
- Interactive explainers, timelines, maps, presentations, guides, and visual stories.
- 2D/3D interactive experiences when spatial or visual interaction adds value.

**Required capabilities**
- Single-page and multi-page project structure, routes, navigation, semantic HTML, responsive layouts, themes, reusable components, forms, and interactions.
- Design tokens, component registry, asset management, and explicit external dependency inventory.
- Preview at common viewport sizes, content editing, targeted regeneration, revision history, and comparison.
- Export as a self-contained HTML file where feasible, or a portable ZIP/project when assets or multiple files are required.
- Safe rendering and preview isolation; sanitize untrusted content and apply an explicit policy for scripts, embeds, and external resources.
- Accessibility, keyboard navigation, readable typography, metadata, and graceful behavior without WebGL.

**Acceptance:** at least five materially different website/application families can be generated, previewed, edited, exported, and opened independently. No subject-specific code change may be needed to support a new family.

### 2.2 Learning-content generator — first-class vertical, not product boundary

Support subjects, grade bands, curricula, languages, and teaching contexts through configurable metadata and templates.

**Content types:** lesson modules, lesson plans, worksheets, question banks, quizzes, formative checks, tests, flashcards, vocabulary practice, simulations, labs, learning games, presentations, teacher guides, and student-facing experiences.

**Learning workflow**
1. Identify the audience, subject, level, language, curriculum (if supplied), learning goal, and chosen deliverable.
2. Ingest source material and distinguish source-derived facts from generated explanation.
3. Propose objectives, content structure, activities, assessment plan, and storyboard.
4. Generate editable content, examples, diagrams, questions, feedback, narration, and visual assets.
5. Validate factual consistency, source traceability, objective alignment, answer keys, accessibility, and audience suitability.
6. Preview and export the selected format; optionally create a narrated or video version.

Do not invent curriculum alignment or citations. If required source details are missing, expose that limitation rather than silently filling it.

**Acceptance:** tests cover multiple unrelated subjects, grade ranges, languages, and curriculum contexts using the same content engine.

### 2.3 Three.js engine — automatic, data-driven 3D

Three.js is the interactive 3D runtime and authoring foundation. Scene creation should be driven by a typed scene specification and scene graph rather than hand-coded topic-specific demos.

**Scene capabilities**
- Procedural and parametric geometry, primitives, curves, text, particles, instancing, reusable object libraries, and imported glTF/GLB assets.
- Scene hierarchy, transforms, environment, background, lighting, shadows, cameras, camera paths, and composition.
- PBR materials, textures, transparency, shader effects, environment maps, and controlled post-processing.
- Object, camera, skeletal, and morph animation where supported; keyframes, easing, transitions, and event cues.
- Orbit/pan/zoom, object selection, labels, hotspots, tooltips, guided tours, measurement, sequencing, and guided interactions.
- Domain adapters for science, mathematics, geography, history, architecture, engineering, biology, chemistry, physics, product visualization, data visualization, and storytelling.
- Asset validation, attribution, optimization, compression, caching, and portable packaging.
- Responsive quality levels, GPU capability checks, frame budgets, lazy loading, instancing, reduced motion, cleanup/disposal, and graceful fallback.

**Automatic scene workflow:** infer whether 3D is appropriate; propose scene concepts; generate a typed scene graph; validate node types, references, asset sources, and interaction definitions; render; allow natural-language and direct-manipulation edits.

**Safety boundary:** generated scene specifications are data. Do not execute arbitrary AI-generated JavaScript in the main application context. Any code sandbox must be isolated, permission-limited, resource-limited, and treated as untrusted.

**Acceptance:** at least six distinct scene families across different domains are generated from structured briefs and pass visual, interaction, mobile, fallback, performance, and cleanup tests.

### 2.4 Storyboard, narration, and video generator

A single editable storyboard/timeline should connect page content, 3D scene states, shot framing, narration, subtitles, transitions, and timing.

**Capabilities**
- Storyboard-to-shot plan, duration, camera movement, overlays, titles, transitions, pacing, and shot order.
- Three.js frame rendering from the same scene/project revision.
- TTS and user-supplied audio, voice selection, pronunciation review, cue alignment, and subtitle tracks.
- Landscape, portrait, and square output profiles, configurable resolution, frame rate, and duration.
- Preview, render job state, progress, cancellation, retry, resumability, artifact storage, and final QA.
- MP4 export plus required sidecar files; validate playability, dimensions, duration, audio, captions, and synchronization.

**Infrastructure constraint:** sustained media rendering belongs in a dedicated worker/queue with durable job state. Do not treat short-lived Vercel request functions as a long-running render process. Keep job submission/status APIs separate from worker execution.

**Acceptance:** generate a repeatable MP4 from a versioned project, verify playback and synchronization, and persist the result with checksums and metadata.

### 2.5 YouTube and external integrations

**YouTube target**
- OAuth connect/disconnect and token refresh with least-privilege scopes.
- Show the authorized channel identity and let the user select the destination channel where supported.
- Configure metadata and visibility; support resumable upload and upload progress.
- Poll processing status and verify the remote video ID, URL, channel, visibility, and final state before recording success.
- Handle revoked consent, expired tokens, quota limits, upload interruptions, and retry without duplicate publishing.

Do not attach a YouTube URL to generated project HTML until the remote upload has been independently verified.

**Canva target**
- Build only against currently authorized APIs and scopes.
- Define the exact supported import/export operations before presenting them as available.
- Treat Canva as a connected asset/design workflow, not as a replacement for the native HTML/Three.js editor.

**Additional providers**
- AI model registry for text, structured output, image, speech, and future media generation.
- Adapter-based integrations for storage, GitHub/source export, and other approved tools.
- Integration registry with real connection status, scope explanation, test, disconnect/revoke, audit history, and capability-level availability.
- Store tokens securely server-side; never expose provider secrets in generated HTML or browser bundles.

**Acceptance:** each provider capability has a documented API/scope dependency, automated adapter tests, and a successful authorized live smoke test before it is labeled live/verified.

## 3. Target user experience and information architecture

The application should present a unified creative studio:

1. **Home / Project Dashboard** — recent projects, create action, templates, output status, asset shortcuts, and usage.
2. **Create Project** — natural-language brief, source uploads/URLs, intended audience, language, optional curriculum, output goals, style, and publishing preferences. Start domain-neutral.
3. **AI Studio / Content Architect** — interpreted brief, clarifying constraints, recommended formats, outline, generation plan, and source/provenance view.
4. **Storyboard** — editable sections, pages, scenes, shots, narration, subtitles, timing, transitions, and objectives.
5. **HTML Studio** — page/route tree, layout and component editing, source view, responsive preview, interaction inspector, and export.
6. **3D Scene Studio** — scene viewport, hierarchy, asset browser, properties, materials, lighting, camera, animation timeline, interaction editor, and performance indicators.
7. **Video Studio** — shot timeline, audio/narration, subtitles, preview, render settings, and render queue.
8. **Asset Library** — images, models, fonts, audio/video, generated assets, licence/attribution metadata, and reuse.
9. **Integrations** — AI providers, YouTube, Canva, storage, GitHub, and other adapters with genuine state and scopes.
10. **QA & Publish** — content, links, accessibility, responsive, performance, media, licence, package, and provider checks.
11. **Settings / Workspace Admin** — users/roles when implemented, permissions, usage, quotas, audit, security, and retention.

**UX rules**
- The first task is creating or opening a content project; do not make student or LMS administration part of the creator journey.
- Do not hardcode one subject, grade, or demo scene into generic project creation.
- Make HTML the default output; offer Three.js scene creation as a natural part of the editor when the content benefits from it.
- Keep editing approachable: content, scene, assets, preview, and export should be the primary work surfaces.
- Hide advanced controls until needed, without removing expert access.
- Keep generation, save, preview, export, and failure states visible and honest.
- Do not add student login, learner identity, assignments, remote attempts, or grading services to the core product. Interactive practice and quiz feedback may run locally in the exported HTML.

## 4. Canonical Project Manifest and system architecture

### 4.1 One canonical data contract

Create a versioned **Project Manifest** as the source of truth. It should model:

- Identity: project ID, schema version, title, brief, owner/workspace, timestamps, locale.
- Audience and constraints: audience, level, language, optional curriculum, objectives, style, output targets.
- Sources: uploads/URLs, provenance, extracted claims, citation references, rights, attribution, and processing state.
- Content: outline, pages, sections, components, activities, assessment items, answer keys, feedback, and translations.
- HTML: routes, page tree, design tokens, reusable components, interactions, and referenced assets.
- 3D: scene graph, node types, transforms, geometry, materials, lights, cameras, animations, interactions, and asset references.
- Storyboard/video: scenes, shots, timing, camera tracks, narration cues, subtitle tracks, audio, transitions, and render profiles.
- Artifacts: file references, format, checksums, revision, storage state, and export metadata.
- Lifecycle: generation jobs, validation results, approvals, version history, publication records, and audit events.

Use explicit schema versions, validation, compatibility rules, and migrations. Do not treat the current solar-system `scene-manifest.json` as the platform contract.

### 4.2 Pipeline and artifact dependencies

1. **Ingest:** validate briefs, files, URLs, and assets; apply limits and provenance.
2. **Understand:** classify intent, constraints, audience, source facts, and output family.
3. **Plan:** produce the outline, page tree, storyboard, scene proposals, asset needs, and output graph.
4. **Generate:** create structured content, design tokens, scene data, and metadata.
5. **Build:** render semantic HTML and assemble 3D scenes from validated manifest data.
6. **Narrate:** generate or ingest audio and align captions/cues.
7. **Render:** create video from the same project/timeline revision via worker.
8. **Validate:** schema, content, links, accessibility, responsive behavior, runtime, media sync, performance, and rights.
9. **Revise:** update targeted nodes; invalidate and rebuild only dependent outputs.
10. **Release:** package outputs; publish only through authorized integrations; verify remote state and persist results.

Every generated artifact must identify the manifest revision it was built from. Stale artifacts should be marked and rebuilt when dependencies change.

### 4.3 Suggested logical boundaries

- **Web application:** project workspace, editor surfaces, preview, and user actions.
- **Application API:** authentication, project/version operations, generation orchestration, assets, integration connections, and job status.
- **AI orchestration:** provider adapters, structured response validation, prompt/version tracking, retries, quotas, and usage accounting.
- **Render/runtime layer:** HTML renderer, Three.js runtime, asset pipeline, and isolated previews.
- **Media worker:** durable asynchronous video rendering, composition, and artifact persistence.
- **Persistence:** relational project/version/job metadata plus private object storage for binary assets/artifacts.
- **Integration adapters:** YouTube, Canva where permitted, AI services, and future tools.

These are logical boundaries; do not introduce infrastructure or packages until repository fit, operational cost, security, and deployment limits are assessed.

## 5. Existing code baseline and evidence policy

The last repository baseline inspection recorded:
- React 19, Vite 7, TypeScript, and Three.js `^0.182.0`.
- A hardcoded solar-system Three.js canvas that did not yet consume the editable manifest.
- A small sample manifest and structural JSON validation.
- Protected Gemini text, model-discovery, and TTS routes.
- Voiceover composition to WAV, private Blob-backed assets, and durable Blob-backed JSON job records.
- Single-admin session authentication.
- No demonstrated universal HTML export/package pipeline, generic manifest-driven scene editor/runtime, durable MP4 worker, YouTube OAuth/upload, Canva integration, or multi-role workspace in that inspected baseline.

This baseline must be re-audited against `main` before each implementation phase. It is a snapshot, not a statement about future commits.

### Required status labels

Every capability in project tracking and release notes must use one of these evidence levels:

| Status | Meaning | Minimum evidence |
|---|---|---|
| Planned | Described in roadmap/design | No implementation claim |
| Implemented | Code path exists | Code review and type/build checks |
| Tested | Behavior covered and passing | Automated tests with named scope |
| Deployed | Specific commit is running in target environment | Deployment ID/URL and commit |
| Live verified | Real end-to-end external operation succeeded | Timestamped provider result and persisted state |

A configured environment variable, mock response, unit test, UI button, or successful HTTP request alone does not imply live verification. Report blockers explicitly.

## 6. Delivery roadmap and dependency order

The sequence below prioritizes a usable HTML product before advanced media. Parallelize only workstreams with stable contracts; avoid building video and publishing on top of an unversioned project model.

### Phase 0 — Re-audit and product foundation

**Work**
- Re-audit `main`, existing API routes, data contracts, storage, authentication, tests, and current CI.
- Record a capability inventory using the status labels above.
- Define user journeys and domain-neutral project creation.
- Define Project Manifest schema v1, validation, revision identifiers, and migration policy.
- Define output-family registry and acceptance fixtures.
- Establish UX shell, responsive layout, design tokens, and navigation.
- Record decisions for persistence, previews, job orchestration, asset rights, and security.

**Exit gate**
- No generic flow defaults to IPA/grade 6 or solar system.
- Manifest schema and test fixtures are versioned.
- Architecture and UX use the same project/output concepts.
- Baseline build, typecheck, and test results are recorded.

### Phase 1 — Usable universal HTML MVP

**Work**
- Create and persist projects and revisions.
- Implement typed page/component schema, component registry, and design tokens.
- Implement multi-page and single-page HTML rendering with safe interactions.
- Add source ingestion for the supported initial file/URL types.
- Add preview, responsive viewports, focused editing, undo/revision history as feasible.
- Add portable HTML/ZIP export with assets and dependency report.
- Add content sanitization, preview isolation, CSP strategy, and dependency/licence inventory.

**Exit gate**
- Generate, edit, preview, export, download, and independently open at least five varied project types.
- Automated browser tests cover navigation, responsive layout, key interactions, and export integrity.
- A failure or unsupported feature is shown clearly and does not produce a false success state.

### Phase 2 — Learning engine

**Work**
- Add configurable educational metadata and template registry without hardcoded subject assumptions.
- Add source provenance and citations where supported by supplied sources.
- Add objective mapping, lesson structure, question/answer/feedback schemas, and answer validation.
- Add worksheet, quiz, question bank, learning game, and teacher/student output presets.
- Add bilingual/multilingual content handling and level-appropriateness checks.

**Exit gate**
- Multiple subjects, levels, and language combinations pass content and answer-key validation.
- Source-based generation shows which claims are supported by the supplied source.
- Generic HTML generation remains unaffected.

### Phase 3 — Manifest-driven Three.js engine

**Work**
- Replace the hardcoded canvas with manifest-driven scene loading.
- Add typed node registry and factories for geometry, materials, lights, cameras, environment, animation, and interactions.
- Add AI scene planning and schema validation.
- Add GLB/glTF import, asset validation, optimization, and attribution.
- Add timeline, camera animation, hotspots, selection, and guided interactions.
- Add editor operations (natural-language and direct controls).
- Add mobile quality tiers, WebGL capability checks/fallback, performance budgets, reduced motion, and resource disposal.

**Exit gate**
- Six or more scene families in different domains generated from structured briefs.
- Scene round-trip (edit → save → reopen) preserves supported data.
- Tests cover core interactions, mobile fallback, performance limits, and resource cleanup.
- AI output cannot run unrestricted code in the application.

### Phase 4 — Unified storyboard and MP4 rendering

**Work**
- Implement storyboard/shot schema linked to content and scene revisions.
- Connect narration, audio cues, subtitles, camera tracks, and shot timing.
- Establish durable render queue and dedicated worker execution.
- Add frame rendering, composition, MP4 encoding, retry, cancellation, resume, and artifact checksums.
- Add preview and configurable quality/aspect-ratio profiles.
- Add render observability, concurrency limits, and cost controls.

**Exit gate**
- Repeatable MP4 generated from a known manifest revision.
- Automated media tests validate codec/container, dimensions, duration, audio presence, subtitle timing, and playback.
- Worker restart/retry does not corrupt or duplicate project artifacts.

### Phase 5 — YouTube and external publishing

**Work**
- Implement OAuth lifecycle, token encryption, refresh, disconnect/revoke, and least privilege.
- Add account/channel identity and destination selection.
- Add resumable upload, metadata, visibility, progress, processing status, and recovery.
- Verify remote video state before marking upload complete or attaching URL to HTML.
- Evaluate Canva's supported authorization and operations before enabling its connector.
- Add integration adapter contracts and provider status UI.

**Exit gate**
- Authorized test upload is verified remotely and stored with video ID, URL, channel, and visibility.
- Revocation, expiry, interruption, quota/error, and retry paths are tested.
- Canva is labeled available only for operations proven against its current API/scope.

### Phase 6 — Workspace, collaboration, and production hardening

**Work**
- Introduce workspace and role-based access only with a clear permission matrix.
- Add project sharing, audit history, usage/quota tracking, and retention controls.
- Harden relational persistence, private storage, backup/restore, and lifecycle cleanup.
- Add global rate limits, idempotency, job concurrency, dead-letter handling, and observability.
- Complete security, accessibility, mobile, load, recovery, and operational runbooks.

**Exit gate**
- Workspace isolation and role permissions pass negative as well as positive tests.
- Restore/recovery and job lifecycle are demonstrated.
- Operational cost, quota, retention, and failure behavior are visible and documented.

## 7. Release gates and regression matrix

Each release candidate must pass the relevant checks below; report each category separately.

| Area | Required evidence |
|---|---|
| Build and types | Clean production build and TypeScript checks |
| Unit/contract | Manifest schema, validation, API contracts, adapters |
| Browser E2E | Create → generate → edit → preview → export workflows |
| Breadth | Unrelated website, report, learning activity, and interactive experience |
| Manifest integrity | All artifacts identify compatible manifest revision |
| HTML safety | Sanitization, preview isolation, CSP, external dependency checks |
| Learning quality | Objective alignment, source traceability, assessment/answer consistency |
| 3D | Scene loading, interaction, mobile fallback, performance, disposal |
| Video | MP4 playback, duration, dimensions, audio/subtitle sync, retry/resume |
| Integrations | OAuth lifecycle, provider response, remote-state verification |
| Security | Authorization, secret handling, storage access, tenant isolation |
| Deployment | Commit-to-deployment mapping and environment smoke test |
| Live state | Verified provider-side result, never inferred from local tests |

Do not claim 100% completion based on unit tests alone. Publish the exact tested scope, skipped checks, and unresolved blockers.

## 8. OSS and dependency adoption policy

Open-source editors and libraries are candidates, not automatic dependencies. Evaluate each by:
- License and obligations for hosted/commercial use, including dependencies and editor components.
- Maintenance, release cadence, security history, and maturity.
- Compatibility with React/Vite and the pinned Three.js version.
- Scene/asset formats, import/export fidelity, and ability to map to the canonical Project Manifest.
- Bundle size, performance, accessibility, mobile behavior, and browser support.
- Isolation model for scripts/plugins and data imported from untrusted sources.
- Whether it can be embedded as a library/component or is only a standalone application.

Prefer small interoperable building blocks over adopting an entire editor that creates a separate project format. Pin versions and run compatibility tests before integration. Do not adopt proof-of-concept or restrictive-license software into the core without explicit review.

Three.js evolves frequently; maintain a deliberate upgrade policy, inspect migration notes, and test the app before changing the pinned version. Do not update the dependency simply because a newer release exists.

## 9. Risks, dependencies, and mitigations

| Risk / dependency | Impact | Mitigation / release rule |
|---|---|---|
| Project model changes late | HTML, 3D, and video diverge | Stabilize versioned manifest and migrations before parallel output work |
| AI returns malformed or unsafe output | Broken project or code execution | Structured output, schema validation, escaping, sandboxing, bounded retries |
| Large assets and media exceed server limits | Failed uploads/renders | Direct/private object storage and worker processing; enforce size/type limits |
| Long video render exceeds request lifetime | Partial or lost output | Durable queue and independent worker |
| Provider OAuth, scopes, quota, consent | Publishing cannot complete | Treat as external dependency; show connection state and actionable errors |
| Licensing and attribution unclear | Legal/product risk | Asset provenance and licence checks before export/publish |
| WebGL/device variation | 3D failures on mobile/older devices | Capability detection, quality profiles, fallback, device tests |
| API keys share provider quota | Rotation does not multiply quota | Track provider/project quota; rate-limit and expose usage |
| Scope grows before MVP | No usable end-to-end product | Complete universal HTML vertical slice before advanced 3D/video integrations |
| False completion status | Users trust non-working features | Evidence-level status labels and separate test/deploy/live verification |

## 10. Immediate execution backlog

The next implementation pass should begin with an evidence-based re-audit, not a broad rewrite or dependency installation.

| Priority | Work item | Deliverable | Blocking dependency |
|---|---|---|---|
| P0 | Re-audit current `main` | Current file/API/test/capability inventory and CI state | Repository access |
| P0 | Project Manifest v1 | Typed schema, validator, fixtures, version strategy | None |
| P0 | Domain-neutral project flow | Create project and choose output family | Manifest basics |
| P1 | Universal HTML vertical slice | Generate → edit → preview → export | Manifest + renderer |
| P1 | Project persistence/revisions | Save/reopen and artifact lineage | Data model/storage decision |
| P1 | Secure preview and export | Sanitization, isolation, dependency report | Renderer |
| P2 | Learning content adapters | Learning schemas and validated templates | Manifest/content model |
| P2 | Scene runtime proof | One manifest-driven 3D scene, edit/save/reopen | Scene schema |
| P3 | Storyboard and narration alignment | One timeline across content and audio | Stable project revision model |
| P3 | Video worker proof | Small repeatable MP4 render with durable status | Worker infrastructure |
| P4 | YouTube publishing proof | OAuth → resumable upload → remote verification | Authorized credentials/scopes |
| P4 | Canva/integration evaluation | API/scope/licence feasibility report | Provider access |

### First vertical slice definition

The first usable release is deliberately narrower than the final vision:
1. Create a neutral project from a brief.
2. Choose a website, report, or learning-content output.
3. Generate a structured manifest and validate it.
4. Render semantic responsive HTML.
5. Edit text/sections and regenerate a targeted portion.
6. Preview safely at desktop and mobile sizes.
7. Export an independent HTML file or ZIP with assets.
8. Reopen the project and preserve its revision/artifact references.

This vertical slice proves the platform's core promise before adding expensive video and publishing infrastructure.

## 11. Definition of done

A feature is done only when:
- The user journey is implemented, not a placeholder.
- Inputs and outputs are typed, validated, and version-aware.
- Authorization and data access are enforced server-side.
- Failure, retry, and empty states are handled honestly.
- Unit/contract tests and appropriate browser or integration tests pass.
- Documentation and operational notes match the implementation.
- Its evidence status is recorded (Implemented, Tested, Deployed, Live verified).
- The feature does not break existing project formats or unrelated output families.

A phase is not complete until its exit gate is supported by reproducible evidence. Unknowns remain explicit blockers; they are not silently marked complete.

---

**Roadmap ownership rule:** update this file whenever product scope, phase order, acceptance criteria, or a material dependency changes. Keep this as the canonical roadmap; add supporting documents only when a concrete implementation or operations need requires them.


## 12. Execution log and blocker register — 13 December 2026

This section records changes actually committed after the roadmap revision. It is an evidence snapshot, not a claim that the product phases are complete.

### 12.1 Changes committed to `main`

| Workstream | Change | Evidence / current status |
|---|---|---|
| Project Manifest | Added `src/domain/project-manifest.ts` with schema version 1.0.0 and stricter nested validation for sources, pages, sections, Three.js scenes, storyboard, artifacts, dates, and output targets. | Implemented; validator tests added. |
| Project persistence | Added authenticated private Blob API for create/read/list/update, immutable revision snapshots, optimistic concurrency checks, and revision history retrieval. Added UI save and save-revision actions. | Implemented in code; CI and live storage verification pending. |
| Legacy compatibility | Added migration adapter from the current Scene Manifest shape into Project Manifest v1. | Implemented; automated test added, CI pending. |
| HTML rendering | Added a typed manifest-driven, script-free HTML renderer with escaped content and a small responsive design system. | Implemented; automated security/render tests added, CI pending. |
| HTML Studio UI | Added a first HTML Studio panel with output-family selection, project brief, sandboxed preview, and standalone HTML download. | Implemented; browser/E2E behavior not yet verified. |
| HTML Studio AI generation | Added authenticated Gemini JSON generation endpoint, output normalization/limits, and UI action to generate and review page drafts. | Implemented; automated normalization tests and CI #128 passed. Live Gemini provider smoke test not yet performed. |
| Three.js lifecycle | Updated the existing demo to use `renderer.setAnimationLoop` and dispose scene geometries, materials, textures, and renderer on cleanup. | Implemented; runtime/device behavior not yet browser-verified. |
| Documentation | This execution log and blockers are maintained in this canonical roadmap. | Updated with this commit. |

**Relevant commits**
- `f202463a4f8d69881b4848d259d015425d569563` — Project Manifest v1.
- `6e9c77e1279bd540b42a346e7294e95a830d1500` — manifest migration and validation tests.
- `6560df62f9573f2cfe66241bf1ec1a502b60385f` — HTML renderer.
- `8aea91e4f166ba8d50cef150cc335882946d997c` — HTML renderer tests.
- `a6aaae4417fada4847074f7fe5a79fb587e634e9` — HTML Studio UI.
- `29e14583f429b7675c5a688b118aa19d6664f080` — integrated HTML Studio in the app.
- `d1fc3388c04d9a62ef9a79fd7de2510948efd442` — responsive HTML Studio styles.
- `e9f919c6bd096d5d473b811abbcebf7d6f5741e9` — Three.js animation loop and cleanup.
- `c22efeefbe041239837640718142ebab423deaef` — HTML form typography correction.
- `4ce493967857188398e952a301afb51c659a600b` — type-safe HTML escaping.

### 12.2 CI state

- Previous documentation-only commit `5bdfc1e` passed CI run #101.
- New implementation changes triggered several runs. Runs #107–#109 were cancelled by the workflow's `cancel-in-progress` concurrency policy as subsequent commits arrived.
- Run #112 was cancelled before starting jobs. Run #113 failed at dependency installation because npm returned a 404 for a Rollup tarball; this was not the final blocker because the next run installed dependencies successfully.
- Run #114 installed dependencies successfully but failed in the test stage: 28 of 29 tests passed. The failing HTML renderer test exposed an ESM module-resolution issue because the renderer imported the TypeScript module without the `.ts` extension.
- Fixed the import path in the next commit. The next CI run must confirm tests, typecheck, and build.
- Workflow concurrency has been changed to a dedicated v2 group with `queue: max`, so pending validations are retained instead of replacing each other. This configuration itself still needs CI verification.

Do not mark the new manifest, project persistence, or HTML renderer as Tested until a complete CI run succeeds.

### 12.3 Open blocker register

| ID | Blocker / gap | Impact | Resolution required | Owner / dependency |
|---|---|---|---|---|
| B-01 | Private Project Manifest CRUD, revision history, project library, and an authenticated legacy-job migration endpoint/UI are implemented. The migration operation has not been executed against the live Blob store, and concurrent-write/live persistence behavior remains unverified. | Existing jobs with a compatible legacy scene manifest can be migrated by an admin action after deployment; actual production data migration is not claimed. | Run the migration in an authenticated deployed environment, reconcile migrated/skipped counts, verify private Blob read/write and ETag conflicts, and audit the result. | Application/backend + deployed Blob credentials |
| B-02 | Structured Gemini page generation and a separate targeted section-regeneration endpoint/UI are implemented and covered by CI source checks. No live Gemini call has been performed in this work session. | Drafting and focused regeneration are available in code, but provider credentials, quota, latency, and generated quality remain unverified live. | Run an authorized live smoke test, add provider usage telemetry and targeted failure/retry metrics, and evaluate generated output quality. | AI gateway + provider credentials |
| B-03 | Route-aware multi-file static website output and ZIP export are implemented. Routes are emitted as nested index.html files with relative navigation; ZIP integrity tests now parse the archive and verify file contents. Referenced private media/assets are not yet copied into the bundle. | HTML-only multi-page sites can be exported as portable ZIPs; projects that depend on separately stored assets or interactive runtime dependencies may still be incomplete. | Add asset resolution/packaging, external dependency manifest, and browser-hosted package acceptance tests. | HTML compiler + asset pipeline |
| B-04 | Page/section editor supports add/remove/edit/reorder, list editing, undo history, local draft recovery/autosave, and save/revision flows. Storyboard shots also participate in local draft recovery. | The authoring workflow is substantially implemented and source/CI checked; browser acceptance and cloud autosave are not yet proven. | Add browser E2E for edit → recover → save → reopen → preview/export, and decide whether to promote local draft recovery to server-side autosave. | Frontend + project persistence + browser QA |
| B-05 | Manifest-driven Scene Studio now edits primitive/light nodes, transforms, rotation speeds, camera position/FOV, background, roughness/metalness/emissive parameters, and imports private GLB assets into the scene manifest. Project save/reopen carries the scene. | Core scene editing and GLB loading code exist; gizmo transforms, advanced material workflows, larger asset limits, and browser/device verification remain open. | Add TransformControls/gizmo editing, improve asset import limits/feedback, and validate private GLB loading and scene persistence in a real browser. | Three.js engine + asset pipeline |
| B-06 | SceneCanvas now surfaces WebGL context-lost/restored status and disposes scene resources on cleanup. | This is code-level handling only; actual context recovery, WebGL compatibility, mobile performance, and GLB rendering are not browser/device verified. | Add browser/device acceptance, forced context-loss testing, and mobile profiling. | Browser QA |
| B-07 | Storyboard timeline editing is implemented with shot order, duration, scene association, narration, and JSON export. No durable MP4 render worker/queue or final encoder is implemented. | Users can author a video plan but cannot render a production MP4 from the project. | Provision a dedicated worker/queue and private output storage; implement deterministic scene capture, narration/audio/subtitle composition, encoding, retries, cancellation, and media validation. | External worker infrastructure + storage credentials |
| B-08 | YouTube OAuth, channel selection, resumable upload, and remote verification are absent. | No real YouTube publishing. | Verify API project/consent/scopes, implement secure OAuth/token lifecycle, upload, processing poll, and authorized live smoke. | User/provider credentials + backend |
| B-09 | Canva connector is not implemented or live-verified. | Canva workflows unavailable. | Confirm current API eligibility/scopes and exact supported operations, then implement and test adapter. | Canva application access |
| B-10 | Workspace roles and project sharing are not implemented; current authentication is single-admin. | No multi-user/collaborative workspace. | Define permission matrix, persistent identity/workspace model, server-side authorization, and negative isolation tests. | Identity/data architecture |
| B-11 | No automated browser/E2E test currently proves HTML editing, ZIP download, GLB import, project persistence, or storyboard workflows. | CI typecheck/build and pure-function tests do not prove browser interactions, downloads, WebGL, or private API flows. | Add browser CI for HTML edit/save/export, sandbox isolation, WebGL fallback, and GLB upload/load. | Browser CI + deployed test environment |
| B-12 | CI #175–#182 passed across the learning normalizer fix, lesson-to-HTML export, project persistence, worksheet/game/question-bank activity types, tests, README, and roadmap. Each completed validation included API helper tests, TypeScript typecheck, and Vite build. | Latest documented main commit is CI-verified; browser/E2E and live-provider behavior remain separate gates. | Keep CI green and add browser/E2E plus provider smoke tests. | GitHub Actions |
| B-13 | Structured learning artifact generation is implemented for objectives, lessons, activities (explanation, example, practice, reflection, quiz, worksheet, question-bank, simulation, game), and assessment questions. Learning content can be saved in the Project Manifest, exported as JSON, and rendered into HTML pages without exposing answer keys. | The core teacher-facing artifact pipeline exists in code; dedicated worksheet layouts, interactive student player, automatic marking/feedback, adaptive practice, and cross-curriculum quality evaluation are not complete. | Add activity-specific layouts and question-bank/worksheet formats, student runtime and scoring/feedback, and curriculum/grade test suites; verify Gemini live. | Learning product + AI gateway + browser QA |

### 12.4 Updated execution order

1. **Stabilize Phase 0:** finish CI #111, refine Project Manifest validation, add schema fixtures and explicit legacy migration tests.
2. **Complete HTML vertical slice:** browser tests, safe preview, editable page sections, project save/reopen, multi-page export and asset packaging.
3. **AI structured generation:** connect brief analysis and schema-constrained page generation to the existing server-side AI gateway.
4. **Three.js v1:** scene schema, manifest-driven runtime, generic object factories, import/asset validation, and editor operations.
5. **Storyboard and media:** unify scene/content timeline, then prove a durable worker with a small MP4.
6. **Publishing and integrations:** YouTube OAuth/upload/verification first; Canva only after API/scope feasibility is confirmed.
7. **Workspace and release hardening:** role-based access, audit, quotas, recovery, browser/accessibility/performance tests.

Parallel work is allowed only where contracts are stable: HTML renderer tests, Three.js schema design, and provider feasibility research can proceed independently; project persistence and manifest revision rules must be settled before multiple editors write project state.

### 12.5 Current release statement

At this point, Edu3D Studio has an initial universal Project Manifest contract and a first script-free HTML export path in code. These are **Implemented, pending CI and browser verification**. The product is not yet a complete universal AI generator, generic 3D studio, MP4 generator, YouTube publisher, Canva-connected application, or multi-user production workspace. No Vercel deployment or live provider operation is claimed by this execution log.


### 12.6 Follow-up implementation — 13 December 2026

- Added authenticated `/api/projects` endpoints for create, current read, list, revision update, and revision history retrieval using private Blob storage.
- Revision writes use immutable snapshot paths; updates require the caller's expected revision and use the current Blob ETag to reject concurrent overwrites.
- Added frontend persistence helpers and HTML Studio actions for initial save and subsequent revision saves.
- Strengthened Project Manifest validation for HTTPS sources, internal page paths, unique page/section identifiers, list content, safe theme colors, scene references, storyboard durations, and artifact references.
- Added tests for unsafe source URLs, duplicate paths, invalid storyboard durations, malformed list sections, and invalid accent values.
- Fixed the HTML renderer's Node ESM import path after CI #114 identified it. This correction is pending a complete CI run.
- The CI workflow now uses a versioned concurrency group and queues pending runs. No Vercel deployment or live Blob operation has been performed.


### 12.7 Project library UI

- Added a private-project list in HTML Studio with reload and open actions.
- Opening a project restores its title, brief, output family, project ID, creation timestamp, current revision, and revision history.
- Added a new-project action so a user can switch away from the currently loaded project without overwriting it.
- This UI is implemented in source; browser interaction and authenticated Blob persistence remain unverified until browser/host testing is available.


### 12.8 CI correction — project reopen state

- Run #116 confirms all 31 automated tests passed.
- Typecheck found one UI typing issue: TypeScript inferred the initial UUID state as a UUID template-literal type, while the persisted project ID is a general string.
- Changed the state declaration to explicitly use `string`; this is a type-level correction, not a runtime behavior change.
- Await the next CI run before marking the project library UI as tested.


### 12.10 Three.js runtime verification state

- The solar-system sample is now data in `src/data/demo-three-scene.ts`; the reusable renderer consumes a `ProjectScene` object.
- The runtime supports a basic typed scene graph and time-based node rotation.
- A validator test now covers valid graph input and parent-cycle rejection.
- CI for this scene-graph change is pending. Browser WebGL rendering, context-loss recovery, mobile performance, and import/export remain unverified.


### 12.11 Legacy migration compatibility correction

- CI #118–#120 identified that the legacy migration adapter still emitted the old minimal scene shape after the scene graph schema became stricter.
- Updated the migration output to include a valid camera, background, and empty node list while preserving the legacy `sceneType`.
- This preserves metadata without inventing geometry that was not present in the old manifest.
- Next CI run must verify the compatibility test and the new scene graph validation test.


### 12.12 AI HTML draft pipeline and test correction

- Added a server-side Gemini endpoint `/api/ai/generate-project` that requests JSON-only page structure and rejects invalid model output before returning a Project Manifest.
- Added output normalization with limits for page count, section count, path safety, list lengths, and allowed section types. The HTML renderer continues to escape all text and never executes model-supplied scripts.
- Added an HTML Studio action to request an AI draft, review its generated pages, then save or export.
- CI #124–#125 exposed one assertion mismatch only: the test expected lowercase `path halaman`, while the validation message began with uppercase `Path halaman`. The validation message has been normalized to lowercase.
- CI #123 previously passed all 32 tests, TypeScript typecheck, and Vite production build for the manifest-driven Three.js runtime. AI generation is not yet CI-verified; runs #126–#127 are queued/pending at this update.


### 12.13 CI and AI generator verification update — 13 December 2026

- CI #123 passed: 32/32 tests, TypeScript typecheck, and Vite build for the generic scene graph runtime.
- CI #128 passed: 34/34 tests, TypeScript typecheck, and Vite build for the structured AI page-output validator and Gemini generation endpoint.
- CI #129 passed: 35/35 tests, TypeScript typecheck, and Vite build for multi-page HTML anchor navigation.
- The AI endpoint is implemented, but no live Gemini generation has been executed through the production deployment in this work session. Do not mark provider integration as Live verified.
- Multi-page HTML rendering now includes anchor navigation within one standalone document. This is not yet a multi-file website export or ZIP package.


### 12.14 Latest CI checkpoint — 13 December 2026

- Run #129: **SUCCESS**.
- Automated tests: **35 passed, 0 failed**.
- TypeScript: **PASS**.
- Vite production build: **PASS**.
- Verified commit: `8b93978982a56990fadabdde841da267eda6ebb1`.
- This is source/CI verification only. No Vercel deployment, browser-session acceptance test, or live Gemini API call is claimed.

### 12.15 HTML Studio editor milestone — 13 December 2026

- Added a first visual page and section editor directly to HTML Studio.
- Page operations: add page, select page, edit title and internal path, reorder pages, and remove a page while retaining at least one page.
- Section operations: add/remove/reorder section; edit section type (hero, heading, paragraph, callout, list), title, body, and list items (one per line).
- Editor state remains in the canonical Project Manifest page structure; the existing save/revision, sandbox preview, and standalone HTML export paths consume the same page data.
- Added responsive styling for the page toolbar, page fields, section cards, and section controls.
- CI #131 passed for the main editor implementation; #132 passed the list-editor newline correction; #133 passed editor styling; #135 passed page/section ordering; #136 passed reorder-control styling. All five runs passed dependency installation, API helper tests, TypeScript typecheck, and Vite build.
- A follow-up correction normalizes list editor newline parsing, and a styling-only commit follows it. CI runs #132 and #133 were still pending/in progress when this checkpoint was written; verify them before asserting the latest main head is green.
- B-04 is narrowed, not closed: drag/drop ordering is not implemented (only explicit up/down ordering is available); undo/autosave or draft recovery, richer component controls, and browser workflow verification remain open.
- No deployment, live Blob storage test, live Gemini call, MP4 rendering, YouTube publishing, or Canva operation is claimed.

**Editor commits**
- `6bf9ac3cc7686ff3fb56014273181a0346f059d3` — page and section editor.
- `d3b78a7d5f06d2d1d6607eb38ff7d987dfccaf4a` — list-editor newline correction.
- `6d61e52819f73e70dd04d6d801cbc4ad9bde964f` — page/section editor styling.
- `fbb9fed161c6643cddd7b5ec347d6f4ce2188ce9` — explicit page and section ordering.
- `8ab741d6aead27c61723b67c53335578d62c6a5b` — reorder-control styling.

### 12.16 Editor ordering and latest CI checkpoint — 13 December 2026

- Added explicit up/down ordering controls for pages and sections. Ordering updates the page array/section array in the Project Manifest, so preview and export use the chosen order.
- Added disabled states at the first/last positions and responsive styling for section action controls.
- CI #135 passed the page/section ordering code; CI #136 passed the associated styling. Both runs completed API helper tests, TypeScript typecheck, and Vite build successfully.
- Latest implementation commit: `8ab741d6aead27c61723b67c53335578d62c6a5b`.
- The HTML authoring blocker is reduced further but remains open for undo, draft recovery/autosave, richer editing controls, and real-browser workflow verification.
- No deployment or live provider operation is claimed.
### 12.17 Expanded HTML, 3D, video-planning, AI, and migration milestones — 13 December 2026

**Implemented in source**
- HTML multi-file export: `renderProjectSiteFiles` emits one route file per page, relative route navigation, and a README; `createStoredZip` builds a dependency-free ZIP archive with path validation and a 50 MiB total payload limit.
- HTML Studio: page/section editing and ordering, local draft recovery/autosave, undo for page/section changes, standalone HTML export, and website ZIP export.
- AI Studio: targeted section regeneration is implemented as an authenticated Gemini endpoint and per-section UI action. It preserves section type and passes output through the existing strict generated-page normalizer.
- Three.js Scene Studio: node creation/editing, transforms, camera position/FOV, background, material controls, WebGL context status, and private GLB upload/load using the authenticated asset API.
- Video planning: storyboard shots can be created, edited, reordered, deleted, linked to the current scene, assigned a duration and narration, and exported as JSON. Storyboard data is included in the Project Manifest and local draft recovery.
- Legacy migration: added an authenticated migration endpoint and HTML Studio action to copy compatible legacy job Scene Manifests into Project Manifest v1 without deleting the original jobs. The action skips existing project IDs and invalid/incompatible records.
- README refreshed to describe current capabilities and verification boundaries.

**CI evidence at this checkpoint**
- CI #158: SUCCESS — ZIP archive structure/content tests, storyboard reference tests, API helper tests, typecheck, and Vite build.
- CI #159: SUCCESS — authenticated legacy migration endpoint included in typecheck/build.
- CI #160: SUCCESS — migration client service included in typecheck/build.
- CI #161–#165: queued/pending at the time of this checkpoint; verify before claiming latest main head is green.
- Earlier CI failures #138–#152 were caused by a route-relative test expectation, duplicate test declarations, GLB registry validation, and a TypeScript narrowing issue. Corrections were committed; do not treat those failed runs as green.

**Remaining external/runtime blockers**
- No Vercel deployment was performed. Private Blob project persistence, legacy migration execution, live Gemini generation/regeneration, and authenticated GLB fetch still need deployed runtime verification.
- Multi-file ZIP currently packages generated HTML routes and README, not private media/source assets or arbitrary third-party runtime dependencies.
- No MP4 render worker/queue/encoder exists; storyboard authoring is not video rendering.
- YouTube OAuth/upload and Canva authorization remain unimplemented and require provider app configuration, scopes, and credentials.
- Multi-user workspaces remain unimplemented; the app still uses single-administrator authentication.
- Browser E2E, WebGL/device acceptance, and production deployment verification remain open.

**Relevant implementation commits**
- `a029d19b68ac075a85bb5eba2bbe86395869d663` — initial multi-file site/ZIP export and Scene Studio editor base.
- `32576748c3e1bab10110adfc25b6564279e45294` — route export, ZIP archive utility, and first scene editor integration.
- `2de4cf08d269afc056ac3dd3a3f636fa2d0938b0` — targeted section regeneration endpoint.
- `2633b3cb99a93eff5e47354e69bbf59e96d597a0` — scene material controls and WebGL context status.
- `a2ced5446efe02a089f7bb52f1373e9423c931c5` — private GLB import pipeline foundation.
- `d186bc0c8a4ad3c97b77f644b7b8482e4eb8c973` — storyboard timeline editor.
- `5fad1e776464ef2c5d5ace39c50943cb01c40161` — authenticated legacy-job migration endpoint.
- `8bfa004817a7b87b866d4365d1bfed957c6b8fa4` — README capability/verification refresh.

**Release statement:** The repository now has substantially more authoring functionality, but it is not a production-complete universal content/video platform. Only features with successful CI are CI-verified; no live provider, Blob, browser, or deployment verification is claimed.
### 12.18 Structured learning generator milestone — 13 December 2026

- Added an optional structured `learning` artifact to Project Manifest v1: subject, grade, curriculum, language, objectives, lessons, activities, and assessment questions.
- Added bounded AI output normalization for multiple-choice, short-answer, and true/false questions. Multiple-choice answer keys must match one of the supplied options; true/false answers are constrained to Benar/Salah.
- Added authenticated `/api/ai/generate-learning` and a frontend service. The endpoint asks Gemini for JSON-only output and validates the result before returning it.
- Added Learning Content Architect UI fields for subject, grade, curriculum, and audience; teachers can generate, inspect, and export the learning artifact as JSON.
- Added activity types for explanations, examples, practice, reflection, quizzes, worksheets, question banks, simple simulations, and learning games.
- Generated lessons and assessment prompts are converted into HTML pages for standalone HTML/ZIP export. Correct answers and explanations remain in the teacher-facing learning artifact and are not included in learner-facing HTML pages.
- Learning artifacts are included in local draft recovery and Project Manifest saves/revisions.
- CI #168 passed the new manifest schema; #169 passed learning output normalization; #170 passed the authenticated generator endpoint; #171 passed the client service; #172 passed the UI; #175 passed the normalizer test import correction; #176 passed learning-to-HTML export. CI #173/#174 failed because the new test referenced an unimported normalizer; #175 corrected the import.
- CI #177, #178, #179, #180, #181, and #182 all completed successfully. Each run passed API helper tests, TypeScript typecheck, and Vite build. Latest verified roadmap commit: `4f6065989d30a000d2bc7f7b6fb95042877c123b`.

**Learning scope still open**
- This is a teacher-facing lesson/activity/assessment artifact pipeline, not a complete LMS or interactive student player.
- Worksheet/question-bank/game activity types currently share a bounded generic activity content structure; specialized printable layouts, interactive game mechanics, question bank filters, automatic scoring, rubrics, and adaptive feedback remain to be implemented.
- No live Gemini call or curriculum-specific quality evaluation is claimed.

**Relevant learning commits**
- `ac9aa1024683f911d51455e004abdf914bb9aa64` — Project Manifest learning artifact schema.
- `16c4f329192128c6b3c55953e9dfd582ecc0c429` — learning output normalizer.
- `ea14c7818cdb4640522224cb05ba487ce430a878` — authenticated learning generator endpoint.
- `531b784287aae2a69cf64ebe72923635367b5e10` — Learning Content Architect UI.
- `922a5b247492a04c93d4d8bcd35f42fb20ae9386` — learning-to-HTML rendering.
- `e7f0824232de541201d6aae85216cb9f2f21071a` — worksheet, question-bank, simulation, and game activity types.

**Release statement:** Edu3D Studio now includes a structured learning artifact generator in source, in addition to HTML, 3D scene, and storyboard authoring. Production readiness remains blocked by live provider/storage verification, browser E2E, MP4 rendering infrastructure, publishing integrations, and multi-user identity.
### 12.19 Latest CI closure — 13 December 2026

- CI #180: SUCCESS — worksheet, question-bank, simulation, and game activity type support.
- CI #181: SUCCESS — learning normalizer tests covering worksheet and game activity types.
- CI #182: SUCCESS — roadmap update.
- CI #175–#182 are green after correcting the missing learning-normalizer test import in earlier runs #173/#174.
- Latest verified commit: `4f6065989d30a000d2bc7f7b6fb95042877c123b`.
- Verification includes API helper tests, TypeScript typecheck, and Vite production build. It does not include browser E2E, live Gemini, live Blob migration, WebGL/GLB browser testing, MP4 rendering, YouTube, Canva, or deployment.

## 12.20 Marathon blocker-closure execution plan — 13 December 2026

**Execution baseline:** `main` at `d4f219e7185540974e2dcf038f794d7ef73ab084`; CI #183 is green. This section supersedes any ambiguous interpretation of the older milestone notes for the current closure effort. Work remains on `main`; no Vercel deployment is authorized by this plan.

### 12.20.1 Status and closure rules

The blocker register below is an execution register, not a claim that work has already passed. Each item must be marked **Implemented**, **Tested**, **Live verified**, or **Blocked external** using the evidence policy in section 5. “Code merged” is not equivalent to a successful external operation. All test runs must record commit SHA, workflow URL, test scope, and result.

| Blocker | Scope | Execution order | Exit evidence | External dependency |
|---|---|---:|---|---|
| B-01 | Private Blob persistence, revision/ETag behavior, legacy migration | 1 | Authenticated CRUD/revision tests; dry-run report; migration idempotency; live storage smoke test when runtime credentials are available | Blob runtime credentials and deployed runtime |
| B-02 | Gemini page generation, learning generation, section regeneration | 1 | Contract tests plus authorized live smoke tests for each endpoint; schema validation and safe failure behavior | Valid Gemini key/quota |
| B-03 | Portable ZIP including referenced assets and dependency manifest | 2 | Archive integrity, path traversal rejection, asset inclusion, relative-path correctness, offline open test | None for local/static assets; external URLs remain external unless fetched safely |
| B-05 | Scene direct manipulation with TransformControls | 2 | Transform persistence tests; selection/transform interaction browser tests | Browser/WebGL test runtime |
| B-06 | WebGL context lifecycle and device fallback | 2 | Context loss/restore, resize, cleanup, reduced capability/fallback browser tests | Browser/device coverage |
| B-07 | Durable MP4 rendering pipeline | 3 | Worker integration test renders a playable MP4; media metadata and A/V sync verified | Worker host, queue, encoder, durable storage |
| B-08 | YouTube OAuth/channel/upload | 5 | Authorized test-channel upload; remote video ID/channel/privacy/status verified | Google Cloud OAuth client, consent configuration, authorized test account, quota |
| B-09 | Canva integration | 5 | Supported API capability matrix and authorized import/export smoke test | Canva developer app/API access and credentials |
| B-10 | Multi-user workspace and role isolation | 6 | Cross-tenant authorization matrix and isolation tests | Identity/session design and persistence |
| B-11 | Browser end-to-end coverage | 1 | Playwright tests for create/edit/save/reopen/export/3D/storyboard/learning core flows | CI browser installation |
| B-13 | Student learning player, scoring and feedback | 4 | Student-facing rendering, safe answer-key handling, deterministic scoring, feedback and persisted attempts | Persistence for durable learner records |

### 12.20.2 Work packages and implementation sequence

**WP-01 — Establish reliable regression gate (B-11, B-01, B-02)**
- Re-check the current `main` tree, package scripts, workflow definition, and current CI head before changing files.
- Add Playwright configuration and deterministic fixtures without requiring production secrets.
- Cover project create/edit/save/reopen/export, learning preview, storyboard edits, and scene editor interaction.
- Add API contract tests for authentication, invalid payloads, provider errors, Blob failures, and concurrency conflicts.
- Separate local/mock contract tests from explicitly tagged live smoke tests.
- Do not run legacy migration against production data until a dry-run report is reviewed and idempotency is demonstrated.

**WP-02 — Portable project package and 3D editor (B-03, B-05, B-06)**
- Resolve manifest asset references against an explicit asset registry; reject traversal, unsupported schemes, oversized files, and untrusted redirects.
- Package local assets under a stable project-relative directory and rewrite references in generated HTML.
- Emit a dependency/attribution manifest; external resources must be clearly listed rather than silently claimed offline.
- Add selection and TransformControls for translate/rotate/scale; write changes back to the canonical scene graph and preserve undo/revision behavior.
- Cover context loss/restoration, renderer disposal, resize, WebGL unavailable, and mobile/reduced-quality fallback.

**WP-03 — Durable media rendering (B-07)**
- Keep request handlers short: enqueue job, return durable job ID, expose status/cancel/retry.
- Define worker contract, idempotency key, retry policy, timeout/resource budgets, and job lease/heartbeat.
- Render version-pinned storyboard frames; compose audio, narration, captions and transitions.
- Store output and metadata privately; verify MP4 container, codec, duration, dimensions, audio presence and subtitle sidecars.
- Do not report production-ready until a real worker environment is configured and an actual playable MP4 is produced.

**WP-04 — Learning experience (B-13)**
- Separate teacher authoring/answer-key view from student delivery.
- Render activity types through dedicated safe components: explanation, worked example, practice, reflection, quiz, worksheet, question bank, simulation and game.
- Define attempt schema, deterministic grading for supported item types, feedback rules, progress and retry behavior.
- Never expose correct answers in student HTML before submission; add tests that inspect rendered output and API payloads.
- Clearly label free-response/manual-review items that cannot be reliably auto-scored.

**WP-05 — External integrations (B-08, B-09)**
- Build provider adapters and mocked contract tests first.
- YouTube: OAuth state/PKCE, least-privilege scopes, encrypted server-side token storage, refresh/revoke, resumable upload, processing poll and duplicate prevention.
- Canva: verify current API availability and allowed product use before implementing; only expose capabilities supported by the authorized API.
- No credentials, OAuth secrets, or access tokens may be committed to source control or browser bundles.
- Without authorized app credentials and test accounts, mark the integration **Blocked external**, not complete.

**WP-06 — Multi-user and tenant isolation (B-10)**
- Define workspace, membership, role and project ownership data model.
- Enforce authorization on every project, revision, asset, job and integration endpoint; do not rely on UI hiding.
- Add owner/admin/editor/viewer/student capability matrix and deny-by-default checks.
- Add cross-workspace IDOR tests and audit events for sensitive operations.
- Preserve existing single-admin behavior during migration; do not silently convert or expose existing private data.

### 12.20.3 Parallelization and integration policy

- WP-01 owns CI/test configuration and is the initial gate.
- WP-02 and WP-04 may proceed in parallel after the manifest/asset/learning contracts are frozen.
- WP-03 may build its worker interface in parallel, but integration waits for versioned storyboard and asset contracts.
- WP-05 is adapter-first and must not block local product functionality.
- WP-06 is a separate security-sensitive workstream; schema and authorization changes require dedicated regression coverage.
- Commit directly to `main` as requested. Avoid simultaneous writes to the same file; serialize shared-file integration and re-check the branch head before each write.
- Do not deploy to Vercel unless explicitly instructed.

### 12.20.4 Release gates

1. **Code gate:** typecheck, unit tests, API contract tests and production build pass.
2. **Browser gate:** Playwright core journeys pass in CI; browser/WebGL failures are reported separately by capability.
3. **Package gate:** exported ZIP integrity and offline behavior pass with included local assets; external dependencies are listed.
4. **Provider gate:** Gemini, Blob, YouTube and Canva each have separately recorded live smoke-test evidence or an explicit external blocker.
5. **Media gate:** worker produces a playable MP4 from a pinned project revision and output is verified.
6. **Learning gate:** teacher/student separation, scoring, feedback and answer-key protection pass.
7. **Security gate:** multi-user cross-tenant tests, asset authorization and token handling pass.
8. **Release gate:** docs, CI evidence, known limitations and deployment decision are recorded. No deployment occurs as part of this roadmap update.

### 12.20.5 Current baseline — do not overstate

At the start of this execution plan:
- Latest verified main commit is `d4f219e7185540974e2dcf038f794d7ef73ab084`.
- CI #183 (`49100195971`) completed successfully with API helper tests, TypeScript and Vite production build.
- The existing code includes project manifest, HTML editing/export, learning artifact authoring, scene authoring/GLB pipeline, storyboard authoring and a legacy migration endpoint.
- CI #183 does not prove Playwright browser behavior, live Blob persistence/migration, live Gemini generation, offline ZIP media completeness, TransformControls behavior, WebGL device recovery, MP4 rendering, YouTube/Canva connectivity, or multi-user isolation.
- No production deployment is part of this execution and no external credentials are assumed to exist.

**Completion policy:** update this section after each work package with commit SHA, CI run, named tests, external smoke-test evidence, and remaining blockers. Never change a blocker to closed solely because an implementation file or UI control exists.

## 12.21 Marathon execution log — 13 December 2026

This log records actual repository changes after the 12.20 plan. It does not close blockers unless the stated evidence gate is met.

### Completed code changes

- Roadmap execution plan committed as `e046ad31bd6ed43fb185592f49b4156da751ff8e`; CI #184 passed (run `49101227207`).
- ZIP writer now accepts `string | Uint8Array` entries and copies binary payloads without text re-encoding. Commit `a10ea7d3ffd7f3979f487e5fd2b2b69af3d3b025`; CI #185 passed (run `49101300417`).
- Added a binary-preservation test for non-UTF8 bytes in ZIP output. Commit `de7f4b713a77a42739be16d47b42d915e4f73ea8`; CI #186 passed (run `49101314217`).
- Added `@playwright/test`, a Chromium Playwright configuration, and a protected-login-shell browser smoke test. Commits: `e616ed6eb996caf61425fce481b309391a6fa6d8`, `145907541c25a6e78d96227bf1324fd128aa44f4`, `c31d32ae7093fd734c9d91988466056fc57df2b6`.
- CI workflow now has a separate Chromium browser E2E job. Commit `8f99a350163ccaef476348486022866b548c08b1`; workflow run `49101361080` was queued at the time this log was written. Do not mark browser E2E tested until this run completes successfully.

### Blocker status after these changes

| Blocker | Updated status | What remains |
|---|---|---|
| B-01 | Implemented, not live verified | Authenticated Blob CRUD/revision and migration dry-run/live smoke test |
| B-02 | Implemented, not live verified | Gemini provider smoke tests for all three generation endpoints |
| B-03 | Partial implementation | Binary ZIP primitive is ready and tested; collect/authorize assets, rewrite references, dependency/attribution report and offline browser test remain |
| B-05 | Open | TransformControls direct manipulation and browser tests not implemented |
| B-06 | Implemented in runtime code, not browser/device tested | Real context loss/restore and device/fallback tests |
| B-07 | Open / external infrastructure | Durable worker, queue, encoder and playable MP4 output |
| B-08 | Blocked external | OAuth app, consent and authorized YouTube test channel |
| B-09 | Blocked external | Canva developer API access and credentials |
| B-10 | Open / architecture and security work | Workspace identity, role enforcement and cross-tenant tests |
| B-11 | Partial implementation | Initial Chromium smoke test added; core editor workflows and authenticated test fixtures remain |
| B-13 | Partial implementation | Teacher authoring exists; student player, durable attempts, scoring and feedback remain |

### Important verification boundary

CI #184–#186 passed the existing API helper tests, TypeScript typecheck and Vite build, including the new ZIP binary test. They did not verify real Blob/Gemini credentials, browser behavior, GLB/WebGL, MP4 rendering, YouTube, Canva, or multi-user authorization. The Playwright workflow is a new gate and its result must be recorded separately.

### Next execution order

1. Confirm CI #187–#190 and correct any Playwright workflow/configuration failures.
2. Expand Playwright coverage to editor and export workflows using deterministic authenticated test fixtures; do not weaken production authentication for tests.
3. Implement manifest asset registry/asset packaging and safe relative URL rewriting.
4. Implement scene selection and TransformControls with manifest synchronization.
5. Implement student player and scoring/attempt model.
6. Define worker deployment contract and build media worker separately from short-lived API handlers.
7. Complete provider adapters only when authorized external credentials are supplied; otherwise keep them visibly blocked.
8. Implement workspace/role authorization only with a complete cross-endpoint access matrix.

All future status changes must include commit SHA and a passing test or live smoke-test reference. No Vercel deployment has been initiated.

## 12.22 Further marathon progress — 13 December 2026

### Additional implementation

- **B-03 — GLB asset package inclusion:** website ZIP export now fetches each referenced private scene asset through the authenticated `/api/assets?id=...` endpoint, preserves the binary bytes, and includes `scene/scene-manifest.json`, `scene/assets-manifest.json`, and `scene/ASSETS.txt`. Asset registry paths are relative to the scene directory. Commits: `36d158e15f7cfbbe3c051df2c89e07a5e7b03636`, `d8d41bbec88c047832ffefa34968d460ad6b4118`, `79ee69a7db8aa350e09c17b37b14f0416c2b10c4`.
- **B-05 — Scene gizmo:** added click selection and Three.js `TransformControls` with translate/rotate/scale modes; transform values are written back to the scene manifest when dragging ends. Commits: `6270219040c0b0b4b232615dc97e2f2613a2a962`, `3e46ac88153e5d20244979765c12d195d3cd54e0`, `cccd33bc34d8a8974b04e43cefad60673c9026df`. A TypeScript event typing issue was found in CI and corrected in `c47c6eefee02e1606bb2c2b4460a6449b50d94f9`. The fix still requires a green CI run and real browser/WebGL interaction test before B-05 can be called tested.
- **B-11 — Browser coverage:** the protected login smoke test passed in CI #190 (run `49101361080`); the authenticated HTML editor/preview smoke test passed in CI #192 (run `49101550321`). The editor test was expanded to exercise translate/rotate/scale mode selection in commit `4d76945bed2a097ccb48c7c6fe9bee2fe6460595`; its workflow result is pending.

### CI evidence and correction history

- CI #191 passed (run `49101435293`), including the browser smoke job.
- CI #192 passed (run `49101550321`), including the authenticated HTML editor and preview browser test.
- CI #193 passed (run `49101649942`), including API helper tests, typecheck and build after GLB package inclusion.
- CI #194 passed (run `49101726251`), including typecheck/build and browser smoke test after asset-path correction.
- CI #195–#197 exposed a TypeScript issue in the TransformControls event and, on an earlier intermediate commit, the not-yet-wired SceneStudioPanel props. The final mainline correction is commit `c47c6eefee02e1606bb2c2b4460a6449b50d94f9`; CI #199 and later head verification must be checked before claiming green status.
- The new transform-mode browser assertion is in commit `4d76945bed2a097ccb48c7c6fe9bee2fe6460595`; CI #200 is the relevant verification run.

### Updated blocker classification

| Blocker | Current classification | Remaining acceptance evidence |
|---|---|---|
| B-01 | Code implemented; live storage unverified | Authenticated live Blob CRUD/revision and migration dry-run/idempotency |
| B-02 | Code implemented; live provider unverified | Gemini page, learning and section-regeneration smoke tests |
| B-03 | ZIP and GLB inclusion implemented; partial | Live private-asset download, offline package open, media completeness and dependency report |
| B-05 | Gizmo implementation present; verification pending | Green current-head CI plus real WebGL select/drag/rotate/scale and manifest persistence test |
| B-06 | Runtime recovery code present; verification pending | Real context loss/restore and browser/device fallback test |
| B-07 | Not implemented as durable production pipeline | Worker/queue/encoder host and verified playable MP4 |
| B-08 | External blocker | Google OAuth client, consent and authorized YouTube test account |
| B-09 | External blocker | Canva API access, developer app and credentials |
| B-10 | Not implemented | Workspace/role schema, endpoint enforcement and cross-tenant test matrix |
| B-11 | Partial and improving | Expand beyond smoke tests to save/reopen/export, assets, GLB and full learning flows |
| B-13 | Partial | Student player, durable attempts, scoring, feedback and student/teacher data separation |

**Current-head rule:** At the time this section is written, do not infer the result of CI #199 or #200 from earlier runs. Re-check their final conclusions and jobs before release. No Vercel deployment or external provider operation has been performed.

## 12.23 Verified checkpoint after TransformControls correction — 13 December 2026

- **CI #199** passed on commit `c47c6eefee02e1606bb2c2b4460a6449b50d94f9` (run `49101946940`). API helper tests, TypeScript typecheck, Vite build, and browser E2E job all succeeded. This verifies the corrected TransformControls event typing and the connected SceneStudioPanel props.
- **CI #200** passed on commit `4d76945bed2a097ccb48c7c6fe9bee2fe6460595` (run `49102063711`). It includes the expanded Playwright check that switches the gizmo mode between translate, rotate and scale, in addition to the login/editor/preview smoke tests.
- The intermediate CI #195–#198 failures were from commits before the final event-type correction; they are retained in the log for traceability and are superseded by the green current implementation checks above.
- The documentation-only CI run for this checkpoint is separate and must not be treated as a replacement for #199/#200.

### Updated verified status

| Blocker | Verified state as of this checkpoint |
|---|---|
| B-03 | ZIP binary support and private GLB packaging code pass typecheck/build. Live private asset retrieval and independent/offline 3D package verification remain open. |
| B-05 | TransformControls code and translate/rotate/scale mode UI are implemented; #199 and #200 pass. Actual pointer selection, gizmo dragging, transform persistence after reload, and WebGL/device coverage are not yet covered by browser tests. |
| B-11 | Playwright login, authenticated editor, preview, and transform-mode selector checks pass. Full save/reopen, private asset, export-download, and learning workflows remain to be added. |

**Do not close B-03, B-05, or B-11 completely until the remaining acceptance evidence above is produced.** The current verified commits are code/CI evidence only; no Vercel deployment, live Blob operation, Gemini provider smoke test, MP4 render, YouTube/Canva connection, or multi-user test was performed.


## 13. Full audit reconciliation and marathon execution plan — 13 December 2026

This section records the repository audit performed against `main` at commit
`25b6c7e3ebdd2f65dc4cdf0c20ae22637c1ec033`. It supplements sections 12.20–12.23
and preserves the historical execution log. It does not retroactively upgrade
older implementation claims to live-verified status.

### 13.1 Audit baseline and evidence

- Canonical branch: `main`; no new branch is part of this execution.
- Latest inspected source commit: `25b6c7e3ebdd2f65dc4cdf0c20ae22637c1ec033`.
- CI #202 (run `49102358395`) completed successfully. Both `validate` and
  `browser-e2e` jobs passed for the roadmap checkpoint.
- CI #199 and #200 also passed. Their browser coverage verifies login shell,
  authenticated editor/preview smoke path, and translate/rotate/scale mode
  selection. It does not establish actual pointer drag, persisted transform
  after reload, GLB offline execution, or device WebGL recovery.
- Repository status inspection reported a failing Vercel status context with
  a build-rate-limit upgrade URL. GitHub Actions success and Vercel deployment
  status are distinct. No Vercel deployment is authorized in this plan.
- No open pull request or open issue was returned by the audit query.
- Audited code/documentation includes README, ARCHITECTURE, ROADMAP,
  AI_GATEWAY, Project Manifest and AI normalizers, HTML renderer, ZIP writer,
  scene components, project/assets/jobs/auth APIs, AI/TTS endpoints, package
  scripts, Playwright configuration/specs, and GitHub Actions workflow.

### 13.2 Reconciled product capability matrix

Use the evidence labels defined in section 5. The following is the audit state,
not an assertion of production readiness.

| Capability | Audit status | Verified evidence | Remaining gap |
|---|---|---|---|
| Project Manifest v1 | Implemented / tested | Typed structure and validation tests | Schema evolution, provenance, asset/output lifecycle and migration compatibility |
| HTML renderer | Implemented / tested | Safe text escaping, standalone HTML and multi-file route tests | Rich component registry, forms/interactions, responsive QA, accessibility, browser-opened export |
| HTML Studio | Implemented / partially tested | Page/section editing, reorder, draft recovery/undo per roadmap, browser smoke | Full create/edit/save/reopen/download journey, richer visual controls and route UX |
| ZIP writer | Implemented / tested | ZIP structure, path rejection, binary byte-preservation tests | Full project asset/dependency inclusion and extracted offline open |
| Private GLB packaging | Implemented / partially tested | Authenticated asset fetch path and binary packaging code | Live private asset fetch and offline scene load verification |
| Three.js Scene Studio | Implemented / partially tested | Scene editor and gizmo-mode UI checks | Actual pointer selection/drag, transform persistence/reopen, GLB lifecycle and device testing |
| WebGL lifecycle | Implemented / unverified | Runtime context status/recovery code recorded in prior audit | Context loss/restore and fallback browser/device tests |
| Project persistence | Implemented / unverified | Private Blob API and revision/ETag code | Authenticated live create/read/update/history, race/idempotency, recovery and operational smoke |
| Asset persistence | Implemented / unverified | Private Blob APIs and binary upload path | Live access control, integrity, limits, ownership and expiry/retention tests |
| Gemini generation | Implemented / unverified | Protected endpoints and strict normalizers | Live provider tests, output-quality fixtures, quotas, usage and retry behavior |
| TTS/voiceover | Implemented / unverified | WAV/SRT helpers and protected endpoints | Live generation, persisted playable asset, long-job behavior and subtitle sync |
| Learning authoring | Implemented / tested | Learning artifact schema/normalizer and teacher-facing authoring | Specialized activity experiences, curriculum/source quality and student-safe delivery |
| Student player | Not complete | Learning HTML export exists | Dedicated learner UI/API, answer-key separation, scoring, attempts and progress |
| Video rendering | Not implemented as durable pipeline | Storyboard/voiceover authoring | Queue, dedicated worker, encoder, resumability, valid MP4 and A/V QA |
| Multi-user | Not implemented | Single-administrator session | Workspace, memberships, roles, ownership and cross-tenant enforcement |
| YouTube | External / not implemented | Roadmap target only | OAuth, channel identity, resumable upload, processing and remote verification |
| Canva | External / not implemented | Roadmap target only | Confirmed API capability matrix, app authorization and live operation |
| Production deployment | Not verified | No deployment performed in this audit | Vercel rate-limit resolution and deployment acceptance |

### 13.3 Additional audit findings and engineering controls

1. **Legacy and canonical scene models:** `src/services/manifest.ts`
   validates a legacy learning/scene manifest while
   `src/domain/project-manifest.ts` defines the current project contract.
   Keep the legacy validator only for import/migration compatibility. New
   features, APIs, and editors must use Project Manifest v1. Add explicit
   adapter tests; do not silently mutate or remove legacy records.

2. **Single-admin versus multi-user boundary:** current authenticated project,
   asset, job, and AI APIs are administrator-scoped. This is not tenant
   authorization. Do not add a role selector or UI-only workspace switch as
   a substitute. Model workspace and ownership, then enforce them on every
   resource endpoint before enabling real multi-user access.

3. **Learning answer-key exposure:** the teacher artifact contains
   `correctAnswer` and explanation values. Student delivery must be generated
   by an explicit server-side projection that strips keys before submission.
   Grading must happen server-side against the authoritative artifact.
   Add tests that inspect API responses and generated student HTML for answer
   leakage, including nested activity questions.

4. **HTML execution boundary:** the current static renderer escapes project
   text and emits script-free HTML. Preserve this safe baseline. Interactive
   components require a reviewed component registry and isolated preview;
   never concatenate model-generated executable JavaScript into the host app.
   Add CSP/preview-origin tests before accepting arbitrary scripts or embeds.

5. **ZIP offline completeness:** binary ZIP support and GLB packaging are
   source-level milestones, not proof of an offline-complete project. The
   package builder must resolve referenced assets through an allowlisted asset
   registry, verify returned bytes against recorded checksums, rewrite only
   known local references, include license/attribution and dependency reports,
   and reject path traversal, unsupported schemes, oversized payloads and
   untrusted redirects. Extract and open the package in a browser without an
   authenticated app session.

6. **Revision and artifact provenance:** each artifact must name the exact
   manifest revision and input checksums. Saving a revision must not leave
   a current pointer referencing partially written revision data. Add
   failure-injection/race tests around revision write, current-pointer update,
   and ETag conflict. Never run an unreviewed legacy migration against live
   user data.

7. **Provider operations:** mock contract tests are separate from live smoke
   tests. Record provider, model, operation, timestamp, request correlation,
   outcome, persisted asset/job identity and sanitized error classification.
   Secrets and tokens must remain server-side. Do not expose provider keys or
   tokens in `VITE_*`, generated HTML, browser storage or logs.

8. **Rendering infrastructure:** do not run long MP4 encoding inside short-lived
   API routes. API submits a version-pinned idempotent job; a separate durable
   worker acquires a lease, heartbeats progress, checkpoints/retries safely,
   handles cancellation, and writes validated artifacts to private storage.

9. **CI reliability:** keep unit/contract/typecheck/build and browser E2E as
   separate jobs. Use deterministic fixtures; do not weaken production
   authentication to make Playwright pass. Add artifact retention for useful
   screenshots/traces on failure, but do not store secrets or personal data.

### 13.4 New cross-product blocker B-12

B-12 is the **Universal Product Acceptance Matrix**. It is a cross-cutting
release blocker, not a replacement for B-01–B-11 or B-13.

Scope:
- Five web/product families: website/landing page, portfolio/catalog,
  dashboard/report, documentation/interactive article, and learning module.
- Six distinct 3D scene families across multiple domains, as specified in
  section 2.3.
- At least two languages and unrelated subject/audience fixtures for learning.
- Generate, validate, edit, preview, persist, reopen, export and independently
  open representative artifacts.
- Negative cases: malformed AI JSON, unsupported asset references, unsafe
  URLs, missing assets, stale revisions, failed providers and offline mode.

Exit evidence: a committed fixture matrix, named automated tests, browser traces
for core journeys, and a result report mapped to each family. A generic build
pass or one solar-system demo does not close B-12.

### 13.5 Revised work packages and dependency order

The WP-00–WP-07 plan is the execution baseline for the next marathon. It
reorders work around contracts and usable end-to-end capability.

| WP | Workstream | Blockers | Parallel policy | Exit gate |
|---|---|---|---|---|
| WP-00 | Audit reconciliation, contracts, security/test baseline | B-01, B-10, B-11, B-12 | First; shared contracts serialized | Current-head baseline, API/resource matrix, risk register and tests recorded |
| WP-01 | Universal HTML, preview, ZIP and asset pipeline | B-03, B-04, B-11, B-12 | Parallel with WP-02 after manifest contract freeze | Five output families generate/edit/save/reopen/export/open offline |
| WP-02 | Project/asset persistence and Gemini/TTS verification | B-01, B-02 | Parallel with WP-01; provider live tests separately gated | CRUD/revision/race and live provider smoke evidence |
| WP-03 | Three.js scene authoring and WebGL QA | B-05, B-06 | After manifest/asset contract freeze | Select/drag/transform/save/reopen/GLB/fallback acceptance |
| WP-04 | Teacher-to-student learning runtime | B-13, B-12 | Parallel after learning contract is frozen | Student-safe delivery, deterministic score, feedback and persisted attempts |
| WP-05 | Durable MP4 worker and media pipeline | B-07 | Worker contract may start early; storyboard integration after schema freeze | Playable MP4 with validated audio/captions/duration/metadata |
| WP-06 | Multi-user workspace and tenant isolation | B-10 | Threat model early; implementation serialized with identity/resource contracts | Cross-tenant authorization matrix and IDOR tests pass |
| WP-07 | YouTube/Canva adapters and release operations | B-08, B-09 | Adapter-first; never blocks core product | Authorized provider operation verified or explicitly blocked external |

#### WP-00 — Immediate baseline tasks

- Add a checked-in API inventory with method, authentication, resource,
  owner/workspace scope, input validation, side effects and test reference.
- Add a security matrix for project, revision, asset, job, AI, and provider
  operations.
- Freeze current Project Manifest v1 shape; make schema evolution an explicit
  later migration instead of changing the version in-place.
- Define a learner-safe projection contract without changing teacher artifact
  persistence.
- Add deterministic representative fixtures and explicit mock/live test tags.
- Capture current CI status for the exact head commit before source changes.

#### WP-01 — HTML/export vertical slice

- Extend the existing typed section/component registry incrementally.
- Add contract fixtures for five unrelated project families.
- Test HTML text escaping, metadata, keyboard/navigation structure and empty
  or malformed content.
- Build route files, dependency report, asset map and attribution manifest.
- Verify local asset checksums and preserve binary bytes.
- Add extraction plus offline browser test; do not call export complete from
  ZIP-header tests alone.
- Ensure generated package never requires the admin cookie.

#### WP-02 — Persistence/AI vertical slice

- Test unauthenticated requests (401), invalid input (400), duplicate create
  (409), missing record (404), stale revision (409), and provider failure.
- Test ETag conflict and the case where revision storage succeeds but current
  pointer update fails; provide reconciliation/cleanup semantics.
- Verify private asset ownership and project linkage before cross-user access
  exists.
- Add isolated live-smoke scripts that are opt-in and never part of secretless
  pull-request CI.
- Verify each endpoint separately: project generation, learning generation,
  section regeneration, TTS and voiceover.

#### WP-03 — Three.js vertical slice

- Use real browser pointer interactions, not only select-option assertions.
- Assert transform values change, save, reopen, and remain stable within a
  numerical tolerance.
- Verify object selection, deselection, hierarchy, parent references and
  transform controls cleanup/disposal.
- Exercise GLB upload, download, package inclusion and independent browser load.
- Test WebGL context loss/restore and fallback without WebGL support.

#### WP-04 — Student learning vertical slice

- Define learner payload types that do not contain answer keys or teacher-only
  explanations.
- Implement a student-facing renderer for explanation, practice, quiz,
  worksheet and game activity types incrementally.
- Submit responses to a server-side grading path; never accept client-reported
  scores as authoritative.
- Persist attempt ID, learner/workspace/project/revision, responses, score,
  feedback, completion and timestamps.
- Label short-answer/manual-review items until reliable rubric-based grading
  exists.
- Test answer leakage in HTML source, API JSON, browser DOM and downloadable
  student packages.

#### WP-05 — Video vertical slice

- Freeze a render-job contract with manifest revision, storyboard revision,
  input asset checksums and output profile.
- Implement durable enqueue/status/cancel/retry APIs only after queue selection.
- Implement worker lease/heartbeat, idempotency, backoff, checkpointing and
  failure recovery.
- Render deterministic test frames, compose audio/captions, encode MP4 and
  validate with independent media inspection/playback.
- Keep worker deployment separate from Vercel API hosting.

#### WP-06 — Multi-user security vertical slice

- Define workspace, user membership and role capabilities before migrations.
- Enforce workspace ownership in every project/revision/asset/job endpoint.
- Add deny-by-default policies and cross-tenant IDOR tests.
- Keep existing admin usable while an explicit migration plan is prepared.
- Do not enable multi-user UI until server authorization passes.

#### WP-07 — Provider/release vertical slice

- Verify current YouTube/Canva approved API capabilities and scopes before
  implementing interfaces.
- Use OAuth state/PKCE where applicable, secure server-side token handling,
  revocation and audit.
- Use a private/sandbox channel and verify remote processing before success.
- Record Canva limitations honestly if the desired import/export operation is
  not supported by authorized APIs.
- Production deployment remains a separate approved gate and is not part of
  this execution plan.

### 13.6 Parallel execution and repository safety rules

- Continue on `main` only; do not create feature branches or PRs for this
  work unless the owner later changes this instruction.
- Refresh the exact branch head and the target file blob SHA before every
  write. Never overwrite a newer file version.
- Serialize writes to shared files, particularly Project Manifest,
  architecture, roadmap, and CI workflow.
- Keep workstream changes small enough to identify the failing check and
  revert safely.
- Every code commit must include the tests for its behavior or explicitly
  explain why the behavior is externally blocked.
- Do not run Vercel deployment or promote any environment.
- Do not perform destructive database/storage migration or delete stored data.
- Do not run live provider operations without configured credentials and a
  safe test account.
- Never mark external-blocked work as done to make a progress dashboard appear
  complete.

### 13.7 Definition of done and reporting format

Every blocker closure must record:
1. Exact commit SHA.
2. GitHub Actions run URL and conclusion for that commit.
3. Test names and scope (unit, API contract, browser, device, live provider).
4. For live operations: provider, timestamp, sanitized result and persisted
   operation/asset/job identity.
5. Remaining limitations and any user-side dependency.

Every marathon update must report:
- Completed work and commit evidence.
- CI workflow and job-level status.
- New blockers discovered and severity.
- Next immediately executable tasks.
- External dependencies that cannot be simulated honestly.

A successful CI validates only its declared tests. It is not a substitute for
live storage/provider, actual GPU/device, media-playback or production
deployment evidence.

### 13.8 Execution checkpoints

- **Checkpoint A — WP-00:** API/resource inventory, security matrix, baseline
  fixtures and manifest compatibility tests.
- **Checkpoint B — WP-01/WP-02:** HTML export and persistence/AI vertical
  slices with reproducible tests.
- **Checkpoint C — WP-03/WP-04:** real 3D interaction and learner-safe player.
- **Checkpoint D — WP-05/WP-06:** worker/media and multi-tenant security.
- **Checkpoint E — WP-07:** provider verification and approved release review.

Do not skip a checkpoint because another parallel workstream reports progress.



### 13.9 WP-00 implementation progress — 13 December 2026

- Added `docs/API_INVENTORY.md` with route/method/auth/resource/side-effect
  inventory and a current-versus-target resource authorization matrix.
  Commit: `4ba86b757f6a1cb7f3e7388e6399c4bce2f0861a`.
- Added a typed learner-safe projection helper
  `projectLearningForStudent` to Project Manifest domain code. It copies
  learner-visible fields and strips `correctAnswer` and `explanation`
  from both assessment questions and nested activity questions.
  Commit: `662607f4865fe4927e8b32243fbc8295bbb7b8ee`.
- Added unit tests for top-level and nested answer-key stripping and to
  confirm projection does not mutate the teacher artifact.
  Commit: `ffc15d59304014182e0cc8d5b6f8b1fd71e873bb`.
- These are source/documentation milestones only until CI for the latest
  head passes. The projection helper is not yet wired to a student API or
  player; B-13 remains open.
- No migration, Vercel deployment, live Blob operation, Gemini operation,
  YouTube upload, or Canva operation was performed.

**Next tasks:** run current CI; if green, add deterministic cross-family HTML
fixtures and export-package offline tests. Then implement a dedicated
student-delivery endpoint only after the projection contract is tested.


### 13.10 WP-00 / WP-01 execution update — 13 December 2026

- Learner-safe projection is implemented and has a passing source/type/build
  checkpoint on commit `662607f4865fe4927e8b32243fbc8295bbb7b8ee` (CI #204).
- The first learner projection test run failed because its assertion treated
  a valid learner option value as a leaked answer key. The assertion now checks
  only forbidden property names; fix commit
  `eb48dd0f1dbcf19756ac2cddeb9b6a299a78e444`.
- Five generic product-family fixtures (website, portfolio, catalog,
  dashboard, report) were added to the HTML renderer tests in commit
  `f8ad32e8a58617e559c33b89e37f318b9d02b513`.
- The first fixture used an over-escaped script-tag detection regex. It was
  corrected to match actual script tags in commit
  `c49fca4ca522d83d92450052d281ee3e45272c4e`.
- CI #205 exposed the learner assertion failure and is superseded by the fix.
  CI #208–#212 were pending/queued at the time of this update. Do not infer
  their outcome from earlier commits; verify the latest head.
- The five-family ZIP smoke test currently checks archive signatures and the
  presence of generated HTML entries. It is not yet an actual extraction plus
  browser-open test. B-03 and B-12 remain open.
- No Vercel deployment, live Blob operation, Gemini/TTS operation, database
  migration, YouTube upload, or Canva operation was performed.

**Immediate next actions:** verify the latest CI head, then add a real
archive extraction/offline-open browser journey. Continue the student player
only after its data-read authority and server-side grading boundaries are
specified and covered by tests.

### 13.11 Additional offline safety tests — 13 December 2026

- Expanded ZIP path safety tests to cover absolute paths, nested traversal,
  backslash traversal, empty path segments and the 500-entry ceiling.
  Commit: `43aba396d7dfe8d124098864d7e4755cab3011b2`.
- Expanded learner projection coverage across quiz, worksheet, question-bank
  and game activity types, asserting nested answer keys and teacher-only
  explanations are absent. Commit:
  `f0540513511b81c05db762140a6f82263ed7536c`.
- These are test additions only; the latest CI result must be checked before
  marking them tested. No application data or storage was changed.


### 13.12 CI queue and latest source checkpoint — 13 December 2026

- CI #208 (run `49103889152`) passed both `validate` and `browser-e2e`
  for learner projection assertion correction commit
  `eb48dd0f1dbcf19756ac2cddeb9b6a299a78e444`.
- CI #209 (run `49103906636`) passed both jobs for the five-family HTML
  fixture commit `f8ad32e8a58617e559c33b89e37f318b9d02b513`.
- CI #205 remains a recorded failure for its original incorrect assertion.
  The later #208 and #209 passing runs cover the corrected learner assertion
  and HTML family fixture independently.
- CI #214–#223 were queued/pending in GitHub Actions at this inspection and
  returned no job records yet. These runs cover ZIP path-safety tests,
  learner activity nesting tests, asset integrity implementation/tests, and
  audit documentation updates. They must not be marked PASS until job
  conclusions are available.
- Latest source changes include exact private-asset record/path validation
  and byte-size/SHA-256 verification before a stored asset is returned.
  The corresponding tests call the production validation/checksum helpers.
- No live Blob read/write, Gemini/TTS operation, Vercel deployment, migration,
  YouTube upload or Canva operation was performed.

**CI handling:** stop expanding the source diff until the queued validation
jobs have reported. When runners start, inspect `validate` and
`browser-e2e` separately; fetch failed job logs and fix only evidenced
regressions. Do not infer a failure or success from the pending state.


### 13.13 CI queue correction and offline ZIP browser acceptance — 13 December 2026

- Replaced `concurrency.queue: max` with `cancel-in-progress: true` for
  the Edu3D CI workflow. This prevents stale commit validations accumulating
  behind a long queue; the newest commit for a ref is the release-relevant run.
  Commit: `dc407605054d564d2e0625beaf0f2fc53d1fc236`.
- GitHub cancelled stale queued runs #213–#224 after the concurrency change.
  The older completed passing evidence remains #208/#209/#210/#211; the
  current-head run must still pass both `validate` and `browser-e2e`.
- Added a browser acceptance test that clicks the actual ZIP export control,
  captures the download, parses the generated STORE archive, checks the
  extracted `index.html` and README, then opens the extracted HTML in the
  browser without an application session or external requests.
  Commit: `f18ace565368a72f360bcbf6fe1e4ec45485c522`.
- This closes the missing test implementation for the offline ZIP journey;
  it is not considered passed until the new CI run succeeds.
- No Vercel deployment or live external provider/storage operation was run.


### 13.14 Offline ZIP browser-test correction — 13 December 2026

- CI #227 passed API helper tests, TypeScript typecheck and production build.
- Browser E2E exposed a strict-locator ambiguity in the new offline ZIP test:
  the generated document correctly contains both a page `h1` and a header
  `h2` with the project title. The archive download and HTML extraction
  reached the browser assertion; the failure was in the test selector, not
  in ZIP generation or HTML rendering.
- Correct the assertion to target the page-level `h1` specifically, then
  rerun the full current-head CI before treating offline browser acceptance
  as closed.


### 13.15 Manifest identity-integrity hardening — 13 December 2026

- Tightened Project Manifest validation to reject duplicate source IDs, scene IDs,
  scene asset references, learning activity IDs, and learning-question IDs across
  lesson activities and the assessment collection.
- Added a regression fixture that submits colliding identifiers across these
  resource types and asserts that each collision is rejected.
- Implementation commit: `f1ffbc5efc08963edc92bbb4f46ed8db7f38ba3f`.
- Regression-test commit: `8b5c29d40df5b97b20aa45ff5e49071b9e51d7a4`.
- This hardens manifest referential integrity; it does not establish live asset
  existence, learner identity, workspace authorization, or provider readiness.
- CI for the latest `main` head is required before this item is marked Tested.

**Still blocked by architecture/external prerequisites:** student assignment and
attempt APIs require an authoritative learner identity and server-side grading
contract; multi-user access requires workspace membership and ownership migration;
video needs a separately deployed durable worker; YouTube/Canva require approved
API access and OAuth; live Blob/Gemini/TTS checks require configured credentials
and a safe test account. Do not substitute mocks for those live acceptance gates.


### 13.16 CI closure and 3D selection/inspector synchronization — 13 December 2026

- CI run #232 passed on commit `39771dc5da226ad435302f8215cda9ff3e9da5f6`:
  both `validate` (API helper tests, TypeScript typecheck and production build)
  and `browser-e2e` completed successfully. Run:
  https://github.com/koenbroto25/edu3d-studio/actions/runs/49105691324
- Fixed a 3D editor workflow gap: selecting a rendered object in the Three.js
  canvas now updates the shared selected-node state used by the inspector,
  object dropdown and object list. Deselecting the canvas clears the selection;
  adding/importing/removing objects keeps selection synchronized.
- Relevant implementation commits: `061c352404acb81443966b2a5a3492d2874ab56a`,
  `f00cdf0272d493ce88048d4d0f8730f6f1b28df7`,
  `fb3277353c9f624f9febdbfb6aa44f89211d8a08`,
  `120c441752e2f2daa16206a4ed42f9e53a1a2cf9`, and
  `0cc3d97326b949c598c83b8f35a14489becd7549`.
- The 3D selection synchronization change is awaiting a complete CI run on its
  final commit. Do not treat the cancelled intermediate runs as passing.
- This is not yet proof of pointer-driven gizmo transform persistence, GLB
  round-trip, all six scene families, WebGL context recovery, or device/GPU
  compatibility. Those remain WP-03 acceptance work.

**Current release boundary:** offline ZIP acceptance and manifest identity
validation have passing CI evidence. The editor selection synchronization is
implemented but awaiting latest-head CI. Student identity/grading, workspace
isolation, durable video rendering, provider OAuth/live operations and
production deployment remain open; no external service or deployment was
modified in this work.

## 13.17 Product direction correction — HTML + Three.js, no LMS/student identity

**Decision status: authoritative from 13 December 2026. This section supersedes earlier roadmap language and backlog items wherever they imply that Edu3D Studio must become an LMS or student-management system.** Historical execution notes remain as records of what was previously considered; they are not current scope.

### Product boundary

- The product is a creator studio for generating complete HTML materials and interactive experiences. Three.js is the native engine for 3D scenes, simulations, spatial explanations, and interactive visualizations.
- HTML is the universal output/container. Text, images, diagrams, media, forms, quizzes, and Three.js scenes can coexist in one generated material.
- Not every topic needs a 3D scene. Use Three.js where it adds explanatory or interactive value; use semantic HTML/CSS for the rest.
- The exported HTML/ZIP is the product consumed by learners. It must open without a learner account, student identity, LMS, assignment API, grading backend, or live project database.
- Interactive quiz/practice state can be calculated and stored locally in the browser (for example, localStorage) or exported as a local result file. Do not represent local results as verified, centrally recorded grades.
- Any answer key embedded in a standalone HTML file is inspectable by a technically capable user. This is acceptable for self-practice/formative learning; secure examinations and authoritative grading are explicitly outside core scope.

### Backend boundary

Keep backend functionality only where it materially helps the creator:

1. Creator/admin authentication for access to the authoring studio, if needed.
2. Server-side AI calls (Gemini or another configured provider), keeping API secrets out of the browser and exported files.
3. Optional private project and asset storage, revision history, and synchronization for the creator.
4. Optional TTS or media-generation calls, with the resulting files packaged into the export.

The exported runtime must not call protected project, asset, AI, student, assignment, attempt, or grading endpoints. Resolve required assets at export time and package them locally wherever licensing and size allow. If an external dependency is unavoidable, list it clearly and provide a graceful offline/failure state.

### Remove from core scope

- Student accounts, student identity, class rosters, learner enrollment, and student profile management.
- LMS features, assignment distribution, remote learner attempts, centralized progress dashboards, and authoritative gradebooks.
- Multi-tenant student authorization or student-specific RLS/API work.
- A server-side student player or student grading service as a prerequisite for HTML export.

These are not blockers. They should not be implemented unless the product owner explicitly changes the product direction later. Existing creator/admin login and optional project storage are separate and may remain.

### Revised execution priority

| Priority | Work | Acceptance |
|---|---|---|
| P0 | Keep one canonical project/scene contract and creator workflow | Create/open project, edit content and scene, save/reopen without losing state |
| P0 | Complete HTML generator and renderer | Generate valid responsive HTML from a brief/manifest; escape unsafe content |
| P0 | Complete Three.js scene editor/runtime | Add/select/edit/transform objects; save/reopen scene; render robustly |
| P0 | Portable export | Standalone HTML or ZIP with required assets, libraries, fonts, audio and models; no creator session required to open |
| P1 | Interactive learning components | Local quiz/practice feedback, animation controls, hotspots, guided steps, optional local progress |
| P1 | Export QA | Open exported files in a clean browser context; test mobile, offline/local assets, no API calls to the authoring backend |
| P2 | Optional narration/media | Generate or import audio and package it with HTML; video only if separately prioritized |
| P3 | Optional publishing integrations | YouTube/Canva only after the HTML export workflow is reliable and there is a concrete use case |

### Current workstream corrections

- B-10 (multi-user/workspace roles) is **out of core scope**, not a release blocker. Keep single-creator/admin access; do not build multi-role identity architecture for learners.
- B-13 (student player, answer-key projection, server grading, learner attempts) is **out of core scope**. Keep teacher/creator authoring and client-side self-practice in the generated HTML.
- Any WP-04 student runtime and WP-06 multi-user tenant implementation are **cancelled/deferred indefinitely** under the current product definition.
- B-03 asset packaging, B-04 editor/browser acceptance, B-05/B-06 Three.js editor and runtime QA, and B-11 browser/E2E coverage remain relevant because they directly affect the creator workflow and independent HTML output.
- B-07 video worker, B-08 YouTube, and B-09 Canva are optional future capabilities; they must not delay the HTML + Three.js core.
- No migration or destructive data operation is required to adopt this product direction. Preserve existing project/job data and compatibility adapters.

### Required release test

For each representative project, export the material and open it in a fresh browser context with no Edu3D Studio login/session. Verify that content, local interactions, Three.js scene, and packaged assets work; verify that no student identity or authoring-backend request is required. Record any external dependency explicitly. A project that only works inside the editor is not a completed export.

### Implementation update — 13 December 2026

- Fixed the previously one-way scene selection flow: the shared selected node ID now flows from the inspector into the Three.js canvas, and the transform gizmo attaches to the inspector-selected object. Canvas selection continues to update the shared state. Commits: 67883d039dfc9dfb547ffe8920d4734b54c6b4dd and e9e7f6359916aced616fac79cf5909c3eedf1623.
- This is implemented in source; it is not marked tested until the latest GitHub Actions run completes successfully.
- No deployment, provider operation, or production data migration was performed.

## 13.18 Core vertical-slice implementation — HTML + Three.js export, practice, and browser QA

**Update: 13 December 2026.** This records the implementation state after the four P0 workstreams were advanced. Evidence labels distinguish code from CI and real-device verification.

### Workstream 1 — Portable HTML and asset export

- The HTML renderer now emits responsive static HTML from validated Project Manifest content. It escapes project text and does not execute AI-provided JavaScript.
- Learning practice and assessment questions are rendered as local browser interactions. Multiple-choice, true/false, and short-answer responses are checked in the exported page; feedback and score are displayed locally. No attempt or score is transmitted to a server. This is formative self-practice, not a secure exam or authoritative gradebook.
- Multi-page ZIP output uses relative routes and always contains a root `index.html`, including when all authored routes are nested.
- GLB export now includes only referenced assets. Each asset is checked for GLB 2.0 header/length, JSON chunk validity, unsafe IDs, allowed content type, size limits, and external buffer/image references. Assets are packaged at stable relative paths and recorded with SHA-256 checksums.
- The ZIP includes a local Three.js 0.182.0 module, GLTFLoader, the Three.js MIT license, a runtime manifest with checksums, scene manifest, viewer page, and asset registry. The viewer imports only bundled modules and assets after export.
- Full project/3D export is the ZIP. The single-file HTML button is deliberately labelled as content-only because separate GLB assets and module files require the ZIP package.
- Exported module-based 3D viewer must be opened through a local static HTTP server (the README gives Windows and macOS/Linux commands). This avoids browser `file://` restrictions on ES modules. After export, runtime loading requires no CDN or application API.

### Workstream 2 — Three.js editor and transform persistence

- Canvas selection and inspector selection share one controlled node ID. Inspector selection attaches the transform gizmo to the corresponding object; blank-canvas selection clears it.
- Selection changes no longer tear down and recreate the WebGL renderer. Renderer lifecycle is isolated from the controlled selected-node effect.
- Gizmo completion now persists position, Euler rotation, and scale through the immutable `applySceneNodeTransform` domain helper. Only the selected node changes; the original scene object is not mutated.
- Scene changes continue through the existing App state and local draft persistence path; project manifest save/reopen retains the scene contract.
- Automated domain regression covers immutable transform persistence. Real GPU/WebGL visual interaction and a physical GLB import/edit/save/reopen cycle still require device-level acceptance.

### Workstream 3 — Exported interactive runtime

- Exported HTML includes local self-practice interactions for learning artifacts. Results are explicitly session/browser-local and are not represented as server-recorded grades.
- ZIP exports include a standalone scene viewer, local Three.js/GLTFLoader modules, GLB assets, asset manifest, SHA-256 metadata, and license attribution.
- GLB files containing external non-data buffer/image URIs are rejected rather than silently producing a broken offline package.
- The ZIP README now documents how to serve the package locally and open the scene viewer without internet access.

### Workstream 4 — Browser acceptance and regression coverage

- Added a browser acceptance journey that downloads the ZIP, extracts its files, serves the extracted directory on localhost, opens the exported home page, follows the 3D viewer link, and checks that the viewer loads local modules/scene manifest without failed network requests.
- The E2E fixture intercepts the CDN only during export to simulate obtaining the pinned runtime files. The extracted viewer then loads from the local package; the test does not fetch the CDN at runtime.
- The headless browser fixture intentionally throws at WebGLRenderer construction after local modules are imported, to verify graceful WebGL-unavailable feedback and offline module loading. It does **not** prove actual GPU rendering.
- Added unit coverage for local practice generation, GLB integrity/asset registry/checksum, external GLB dependency rejection, root index generation, and immutable scene transform persistence.
- CI concurrency was changed to keep an in-progress run alive and allow the latest pending commit to run, rather than repeatedly cancelling validations during a rapid implementation sequence.

### Current evidence and remaining acceptance

| Capability | State at this update | Remaining gate |
|---|---|---|
| Safe HTML renderer and five product-family fixtures | Implemented; existing regression coverage | Latest full CI confirmation |
| Local learning practice/feedback | Implemented; unit-tested | Browser interaction against generated learning artifact |
| Multi-route ZIP and root index | Implemented; unit-tested | Latest full CI confirmation |
| GLB asset package, SHA-256 and external dependency checks | Implemented; unit-tested with synthetic GLB fixtures | Test with representative real-world GLB files and maximum-size boundary |
| Bundled Three.js/GLTFLoader/license and viewer | Implemented in source; browser acceptance added | Latest E2E result; verify pinned CDN package fetch succeeds in real export session |
| Controlled selection and immutable gizmo transform persistence | Implemented; domain-tested | Real WebGL/GPU test for translate/rotate/scale, save/reopen, and GLB scene |
| Exported HTML/ZIP opened without Edu3D session or runtime internet | Browser acceptance added | Latest E2E result; physical browser/device confirmation |

**CI evidence — 13 December 2026:** GitHub Actions run #270 passed on commit `aa08e119ade52b474ffe1d4509ae567cc459f575`. Both `validate` (API helper/unit tests, TypeScript typecheck, production build) and `browser-e2e` passed. The browser test downloads and extracts the ZIP, checks bundled runtime SHA-256 values, serves the package locally, opens the home page and viewer, and verifies there are no failed or external runtime requests. The test uses a controlled WebGL-unavailable stub after local modules load; it proves offline packaging/module loading and graceful fallback, not actual GPU rendering.

**Release qualification:** automated CI gates for the four workstreams are green. Do not call the Three.js visual/device acceptance fully closed until a real browser/device test records actual WebGL rendering, gizmo translate/rotate/scale, GLB load, and save/reopen with representative real models.

### Explicitly outside this completion claim

- No Vercel deployment or live provider call was performed.
- No production data migration or user data mutation was performed.
- A full secure exam, student account, LMS, server-side grading, MP4 worker, YouTube, and Canva are outside the current core product direction.
- The standalone single-file HTML export does not embed the separate Three.js viewer or GLB files; use the complete ZIP export for a project containing 3D assets.

## 13.19 Regression found during P0 continuation — 13 December 2026

### Self-practice unanswered-question grading correction

- Re-audited the exported learning-practice script after the 13.18 checkpoint and found that its radio-input lookup fell back to the first radio option when no option was selected. A skipped multiple-choice question could therefore be counted as correct if the first option matched the answer key.
- Corrected the lookup to use only a checked radio input, or the dedicated text input for short-answer questions. An unanswered multiple-choice question now resolves to an empty response and is graded incorrect.
- Added a regression test that executes the generated practice script with a DOM fixture representing an unanswered radio group. The fixture deliberately models the browser behavior where a generic radio selector returns the first option, ensuring the previous bug would fail the test.
- Implementation commit: `ecef0db893628e46935e478d319b285294c2ddae`.
- Regression-test commit: `e71ffaf90d7a428e27b3f35076a167a13c580ebd`.
- CI #272 passed on the implementation commit: API helper/unit tests, TypeScript typecheck, production build, and browser E2E.
- CI #273 passed on the regression-test commit: both `validate` and `browser-e2e` jobs succeeded. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49112446288

### Updated P0 continuation status

| Item | State | Remaining evidence |
|---|---|---|
| Exported self-practice skipped-question handling | Implemented and tested | Add a browser-level interaction check against a generated learning artifact |
| ZIP + bundled Three.js runtime | Implemented and CI-tested | Test with representative real GLB models and verify actual WebGL rendering |
| Gizmo translate/rotate/scale persistence | Implemented and domain-tested | Actual pointer drag, save/reopen and real WebGL browser/device acceptance |
| Offline export with no authoring session/API | Automated browser acceptance passed | Physical browser/device confirmation remains outside CI |

### Next execution order

1. Add a browser-level test that exercises the exported learning practice UI, including unanswered and answered questions, using deterministic learning fixtures.
2. Expand GLB package boundary tests for malformed JSON/chunks, exact per-file/total size limits, and checksum consistency; keep tests bounded and synthetic.
3. Add a real-browser WebGL acceptance procedure and capture the exact device/browser/model evidence when a physical browser session is available. Do not claim this gate from the current WebGL-unavailable stub.
4. Keep MP4 worker, YouTube, Canva, student identity/LMS, and multi-user workspace outside the current P0 completion path, as specified in section 13.17.

No deployment, live provider operation, database migration, or production data mutation was performed in this continuation.

## 13.20 Browser acceptance for exported learning practice — 13 December 2026

### Browser finding and correction

- Added a Playwright journey that creates a learning artifact through a deterministic mocked AI endpoint, downloads the standalone HTML, opens it from an isolated local static server, answers one true/false question, leaves one multiple-choice question unanswered, and verifies local feedback/score with no external requests.
- CI #275 exposed a real product defect: the HTML preview/export useMemo constructed a Project Manifest without copying `learningArtifact` into `manifest.learning`. The authoring panel displayed the learning artifact, but the exported HTML therefore omitted the practice module.
- Fixed the preview/export manifest construction to include `manifest.learning = learningArtifact` whenever an artifact exists.
- The browser test now verifies the actual exported HTML behavior, rather than only inspecting generated markup.
- Browser test commit: `57e8d2646ba0284a3b1fa315cd75fc32cc42a3e4` (CI #275 failed at the expected missing-practice assertion; run `49112671163`).
- Correction commit: `79cc09353740c8a9e512cab82bd097d1fc1fd2a2`.
- CI #276 passed on the correction commit. Both `validate` and `browser-e2e` jobs completed successfully. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49112809198

### Updated P0 evidence

| Item | State | Remaining evidence |
|---|---|---|
| Self-practice skipped-question grading | Implemented; unit regression passed | Browser journey now verifies skipped and answered questions |
| Learning artifact → standalone HTML export | Implemented; browser E2E passed in CI #276 | Add short-answer interaction case and mobile viewport check |
| ZIP + bundled Three.js runtime | Implemented; offline package browser test passed in prior CI | Representative real GLB files and actual WebGL render |
| Scene gizmo transform persistence | Implemented; domain helper and selector tests passed | Pointer-driven drag, saved/reopened transforms, representative GLB |
| Offline exported HTML without creator session/API | Browser E2E passed | Physical browser/device confirmation remains |

### Additional CI observation

- The CI dependency-install step reported **4 high-severity npm audit findings**. This is an unresolved dependency-security review item, not evidence that the application is exploitable and not a reason to run a blind `npm audit fix`.
- Next audit action: retrieve the full advisory/package paths, identify direct versus transitive dependencies and available patched versions, then apply only compatible updates with regression coverage. Keep this work separate from the P0 learning/export behavior.

### Next execution order

1. Add a short-answer practice interaction and a narrow/mobile viewport assertion to the learning export browser journey.
2. Triage the four npm audit findings from the exact lockfile; patch only after confirming compatible versions and affected code paths.
3. Expand GLB malformed-chunk and exact size-boundary tests.
4. Record real-browser/device evidence for WebGL rendering, gizmo dragging, GLB loading and save/reopen when an actual GPU/browser session is available.

No Vercel deployment, live provider operation, database migration, or production data mutation was performed in this continuation.

## 13.21 GLB boundary hardening and dependency audit closure — 13 December 2026

### GLB validation hardening

- Reworked GLB validation to inspect the complete chunk stream rather than stopping at the first JSON chunk.
- The validator now rejects truncated chunk headers, chunk lengths that are not 4-byte aligned, chunk boundaries beyond the file, non-JSON first chunks, duplicate JSON chunks, invalid JSON roots, and metadata that does not declare `asset.version: "2.0"`.
- Buffer/image URI collections must have the expected array/object shape. External non-data URIs remain rejected because this export packages only the GLB file itself.
- Added synthetic boundary tests for malformed chunk length, wrong chunk ordering, duplicate JSON, missing GLB asset version, exact 25 MiB single-file size, exact 45 MiB aggregate size, and over-limit rejection.
- CI #290 passed on the test/validator commit `775a834516ceb74532e0fd87d20c6a75b9a33b6a`: 65/65 API/helper/service tests, TypeScript typecheck, production build, and browser E2E all passed. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49114329894

### Dependency vulnerability remediation

- CI audit isolated four high-severity findings in the production dependency tree. The dependency path was `@vercel/blob@2.9.0 → @vercel/oidc@3.8.10 → @vercel/cli-config@0.3.1 → zod@4.1.11`.
- The Zod advisory is GHSA-mrhx-c7xc-m3w5 (CVSS 7.5, memory-exhaustion condition for oversized constrained collections): https://github.com/advisories/GHSA-mrhx-c7xc-m3w5
- Registry metadata confirmed `@vercel/cli-config@0.3.6` uses patched `zod ^4.6.6`; `@vercel/oidc@4.0.6` also points to cli-config 0.3.6 but would require a major OIDC override.
- Applied the narrower patch-series override `"@vercel/cli-config": "0.3.6"` in `package.json`, leaving `@vercel/blob` and `@vercel/oidc` at their existing compatible versions.
- CI #292 verified the resulting tree as `@vercel/blob@2.9.0 → @vercel/oidc@3.8.10 → @vercel/cli-config@0.3.6 (overridden) → zod@4.6.7`.
- Full dependency audit: 0 vulnerabilities. Production dependency audit: 0 vulnerabilities.
- CI #292 passed on commit `8ae774fd9663a303dd1abef31af003a22ce7e118`: dependency audit, 65/65 tests, TypeScript typecheck, production build, and browser E2E all succeeded. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49114571884

### Remaining real-device acceptance protocol

Automated tests do not exercise actual GPU rendering or physical pointer-driven gizmo movement. The remaining device-level acceptance must record:

1. Browser/version, operating system, GPU/driver, viewport size, project commit, and the SHA-256/size of each representative GLB model.
2. Select an object from the scene hierarchy and from the canvas; verify both selections remain synchronized.
3. Drag translate, rotate, and scale gizmos. Confirm inspector values and the canonical scene transform update after drag completion.
4. Save the project, reload it in a fresh editor session, and verify all three transforms are unchanged.
5. Export the project ZIP, serve it using the README local-server instructions, disconnect network access, and verify the representative GLB loads and renders in the bundled viewer.
6. Capture screenshots and browser console/network results. Record failures as blockers; do not infer GPU success from the CI WebGL-unavailable stub.

### Remaining repository-level follow-ups

- `package-lock.json` is not currently tracked in `main`; CI runs `npm install` and resolves the declared ranges at run time. The audit is clean for the resolved tree, but a committed lockfile plus `npm ci` is still required for fully reproducible installs.
- Real-device WebGL, pointer gizmo drag, representative GLB import/edit/save/reopen, and offline rendered output remain manual acceptance gates.
- No Vercel deployment, database migration, external provider operation, or production data mutation was performed.

## 13.22 Software WebGL acceptance investigation — 13 December 2026

- Added a separate Playwright acceptance path that packages the actual installed Three.js 0.182.0 and GLTFLoader modules (not the fallback stubs), opens the exported viewer, and expects a rendered canvas.
- Configured Chromium with ANGLE/SwiftShader flags to attempt software WebGL in CI. This is an automated software-rendering check, not a substitute for a physical GPU/browser acceptance.
- First run #294 failed: the exported viewer remained at `Memuat scene…` for 15 seconds; the four other browser tests passed. This indicates the module/runtime initialization path has not yet been verified by this new test.
- Added browser console, page-error, failed-request and HTTP-status diagnostics to the next run.
- CI #296: `validate` passed (including 65/65 tests, typecheck, build, and clean dependency audit); `browser-e2e` was still in progress at the time of this roadmap update. Do not mark the software WebGL test passed until the completed run and captured diagnostics confirm it.
- Next action: inspect the browser diagnostic output, fix the module/import-map or runtime initialization cause, and rerun. If SwiftShader is unsupported on the runner, keep this check as an explicitly unsupported environment rather than weakening the assertion.
- The existing offline ZIP test with WebGL deliberately unavailable remains a separate graceful-fallback test and must continue to pass.

### Follow-up diagnosis and packaging correction

- CI #296 completed with `validate` passing and `browser-e2e` failing only on the new real-runtime WebGL case; the other four browser tests passed.
- Captured diagnostics identify the exact missing relative imports: `/vendor/three.core.js` (imported by Three.js core) and `/utils/BufferGeometryUtils.js` (imported by GLTFLoader). The viewer remained at `Memuat scene…` because these files were absent from the ZIP.
- Corrected `buildSceneAssetPackage` to bundle both modules at the relative paths expected by Three.js 0.182.0 and include their sizes/SHA-256 digests in `scene/runtime-manifest.json`. The runtime signature validator now checks the core revision marker and GLTF utility export.
- Updated package unit fixtures and Playwright's real-runtime route to supply both dependencies. The browser ZIP acceptance also asserts their presence.
- Implementation commits: `616e06f1124520ff185f9d4ea276694183b85adb`, `4946eb4104b1be93b2fb46fd4baf6d337ff0eeb0`, `557ef990c6017d589d42dc074cb137b823577e64`, and `987ed12efb6eebc3aad4d9333571fb5262b718c9`.
- CI #301 for the corrected package was queued/pending at the time of this update. Its result is not yet known; the software WebGL test remains unverified until that run completes.


## 13.23 CI recovery and transform persistence browser coverage — 13 December 2026

### CI #302–#307 reconciliation

- CI #302 failed in both jobs because the runtime-signature guard correctly rejected the test fixture for `vendor/three.core.js`; the fixture did not export the expected `REVISION` marker. The browser job also timed out waiting for the ZIP download because its fallback core fixture failed the same guard before export could complete.
- Updated both core fixtures in unit tests to export `REVISION = "182"` (commit `3fe13086201ee3de994de614df3267c6735bb364`). CI #303 then passed `validate` but its offline ZIP browser test still failed because the Playwright fallback fixture retained the old empty export.
- Updated the E2E fallback fixture to match the pinned Three.js 0.182.0 runtime signature (commit `9d74ebf4087bc63cddcc39b63264fcbc3c5991e7`). CI #304 passed both `validate` and `browser-e2e`. This confirms the unit fixture and fallback offline ZIP path now satisfy the runtime package validator.
- Added a browser-level regression for scene inspector transform persistence: edit position X, rotation Y, and scale Z; verify the canonical scene stored in `localStorage`; reload the editor; and verify all three values are restored (commit `10d53a710fb9af7c9e382bf2e3ca73338dd85387`).
- CI #305 passed `validate` but the new browser test exposed an ambiguous Playwright locator: `Rotasi Y` also matched `Kecepatan rotasi Y`. The application behavior was not the cause; the test selector was insufficiently exact.
- Changed both the input and post-reload assertion to target the exact `Rotasi Y` spinbutton (commits `88f401013a465e9957b273ef9d2e0f701883f194` and `1920b6c0086c7aab16c2fbac0645508b5e0d227a`). CI #307 is the verification run for the final exact-locator test and must be green before this browser gate is marked passed.

### Updated completion matrix

| Work item | Current evidence | Remaining gate |
|---|---|---|
| Three.js runtime module packaging | Bundles `three.module.js`, `three.core.js`, `GLTFLoader.js`, `BufferGeometryUtils.js`, and MIT license; sizes/SHA-256 recorded | Keep CI #307 green; actual GLB rendering remains device acceptance |
| Offline ZIP export and local viewer | CI #304 passed the offline ZIP/browser path after fixture alignment | CI #307 final regression confirmation |
| Scene inspector transform persistence | Browser test now exercises position, rotation, scale, localStorage persistence and editor reload | CI #307; physical gizmo drag still separate |
| Gizmo translate/rotate/scale by pointer | Domain transform persistence covered | Actual pointer drag on real WebGL browser/device |
| GLB asset validation | Synthetic malformed chunk, URI, per-file and aggregate boundaries covered | Representative real-world GLB import/edit/export test |
| Dependency audit | CI #292 recorded 0 full-tree and 0 production vulnerabilities | Reconfirm in current CI |
| Reproducible dependencies | `package-lock.json` remains absent; CI still uses `npm install` | Generate and commit a real npm lockfile, then change CI to `npm ci` |
| Physical GPU/device acceptance | Protocol described in section 13.21 | Requires an actual browser/device/GPU session and representative GLB file |

### Environment limitations and release qualification

- Attempted to clone the repository and generate the lockfile locally, but the execution container has no DNS/network access to GitHub (`Could not resolve host: github.com`). No fabricated or hand-written lockfile was committed. The lockfile task remains open until it can be generated by npm in a network-enabled, trusted repository environment.
- Actual pointer-driven gizmo movement and physical GPU rendering cannot be honestly certified from a remote source-code review or the WebGL-unavailable fallback test. The CI software-WebGL test remains separate from the required physical device acceptance.
- The inspector persistence E2E verifies the editor's saved scene state and reload path; it does not simulate TransformControls pointer dragging.
- No Vercel deployment, external provider operation, database migration, or production data mutation was performed.

### Immediate next actions

1. Verify CI #307. If it fails, inspect the exact browser log and correct the test or product defect without weakening assertions.
2. Keep the lockfile follow-up open until npm can generate it in a network-enabled trusted environment; then commit `package-lock.json`, switch CI install commands to `npm ci`, and rerun all gates.
3. Complete the documented physical acceptance: select a scene node, drag translate/rotate/scale gizmos, verify inspector values, save/reopen, export ZIP, disconnect network, and confirm a representative GLB renders. Record browser, OS, GPU/driver, model checksum, screenshots and console/network results.
4. Do not mark product/device acceptance fully closed until the physical acceptance evidence exists.

No deployment, migration, production data mutation, or live provider operation was performed in this continuation.


### Addendum — CI #307 result and latest release qualification

- CI #307 passed on commit `1920b6c0086c7aab16c2fbac0645508b5e0d227a`: `validate` and `browser-e2e` both succeeded. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49117786089
- The browser suite now includes the scene inspector save/reload test for position X, rotation Y and scale Z. The first attempt exposed a test-only strict-locator ambiguity; the exact spinbutton locator correction is included in the passing run.
- The software-WebGL viewer test is included in the passing browser suite. This establishes rendering in the CI Chromium software-WebGL environment; it does not replace physical GPU acceptance.
- CI #308 passed both `validate` and `browser-e2e` for the first section 13.23 roadmap revision. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49117833635. The latest roadmap addendum below records this verified result; its documentation-only CI is tracked separately.
- Current state: source/runtime packaging, offline ZIP path, dependency audit, unit tests, typecheck/build, software-WebGL browser path, and inspector persistence browser path are verified by passing CI. Remaining non-CI gates are the physical gizmo pointer-drag/device test and a representative real GLB import/edit/export/save-reopen workflow. The npm lockfile remains a reproducibility follow-up because the current execution environment cannot reach GitHub/npm to generate it safely.


### Final status reconciliation — 13 December 2026

- CI #308 passed both jobs for the section 13.23 roadmap update: API/helper tests, dependency audit, TypeScript, production build, and browser E2E. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49117833635
- CI #307 remains the direct code verification for the new transform inspector persistence browser test and passed both jobs.
- CI #309 validates the intervening roadmap reconciliation. The next source change should not be made merely to chase a new run number; use its result as the current documentation validation.
- Release qualification remains conditional on the explicitly external physical-device acceptance and a committed npm lockfile. These are not reported as completed.

## 13.24 Latest CI verification and lockfile recovery — 13 December 2026

### CI progress

- CI #310 passed on commit `02462f3687d89ae20151fd6ba60d473a6fc34245`. Both `validate` and `browser-e2e` completed successfully. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118011700
- To resolve the missing-lockfile blocker without inventing dependency metadata, a temporary CI step captured the exact `package-lock.json` produced by the successful runner-side `npm install`.
- CI #311 passed on commit `17cf390842852aef4cb4f4967d9d8e88fc2e6b4a`. Both `validate` and `browser-e2e` completed successfully. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118676693
- The runner-generated lockfile was recovered from artifact `npm-lockfile-17cf390842852aef4cb4f4967d9d8e88fc2e6b4a`. It is npm lockfile version 3, contains 163 package entries, and has SHA-256 `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`. The resolved tree includes Three.js 0.182.0, `@vercel/cli-config` 0.3.6, and Zod 4.6.7.
- The temporary artifact-upload step was removed in commit `c31124a988cc7244ee11997f91ad50bc854b2739`; the workflow is back to its original minimal shape. The generated lockfile itself is not yet tracked in `main`, and CI has not yet been switched to `npm ci`. Do not mark reproducible installs complete until that exact file is committed and both CI jobs pass using `npm ci`.

### Updated acceptance matrix

| Work item | Current evidence | State / remaining action |
|---|---|---|
| CI validation and browser E2E | CI #310 and #311 both passed `validate` and `browser-e2e` | Tested |
| Dependency resolution artifact | Actual runner-generated npm lockfile recovered; SHA-256 recorded above | Generated, not yet committed |
| Reproducible dependency install | No `package-lock.json` in `main`; workflow still uses `npm install` | Open: add the recovered lockfile, change both jobs to `npm ci`, rerun CI |
| Three.js software WebGL | Browser E2E passes with Chromium software WebGL | Tested in CI; not physical GPU certification |
| Scene inspector persistence | Browser E2E verifies position, rotation, scale persistence across reload | Tested in CI |
| TransformControls pointer drag | Source includes translate/rotate/scale controls and drag completion persistence | Open: actual pointer drag must be exercised and captured |
| Representative GLB workflow | GLB parser boundaries and bundled runtime are tested with synthetic fixtures | Open: import a representative real GLB, edit, save/reopen, export, and verify offline rendering |
| Physical device acceptance | Procedure remains documented in section 13.21 | Open: requires a real browser/device/GPU session and recorded environment/evidence |

### Remaining closure actions

1. Add the recovered runner-generated `package-lock.json` to `main` without modifying its contents; verify the committed file hash matches the SHA-256 above.
2. Change both CI install steps from `npm install` to `npm ci`; require both `validate` and `browser-e2e` to pass.
3. Run the documented physical acceptance using a representative GLB on a real device/browser: pointer-drag translate, rotate, scale; confirm inspector and saved transforms; reload; export ZIP; disconnect network; verify the GLB renders. Record browser/OS/GPU/driver, model checksum, screenshots, and console/network evidence.
4. Keep the product release qualification conditional until items 1–3 have evidence. CI success alone does not close the physical acceptance gate.

No Vercel deployment, database migration, production data mutation, or live provider operation was performed.

## 13.25 Closure verification — 13 December 2026

### CI state after section 13.24

- CI #312 passed both `validate` and `browser-e2e` after removing the temporary lockfile-artifact upload step. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118871790
- CI #313 passed both jobs for the section 13.24 roadmap update. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118905632
- The current workflow remains free of the temporary artifact-upload step. It still uses `npm install` in both jobs because the repository does not yet contain `package-lock.json`.

### Verified lockfile handoff

- The recovered file is present in the working session as `/mnt/data/edu3d-package-lock.json`.
- Verified SHA-256: `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`.
- Verified npm lockfile version 3, 163 package entries, 76,363 bytes.
- This proves a trustworthy lockfile artifact exists. It does not prove it is committed to `main`; the repository tree and CI workflow still show no tracked lockfile and no `npm ci` gate.
- Do not enable workflow write permissions or add an auto-committing workflow as a workaround without explicit authorization. Use a normal repository contents write with the verified file, then update both install steps to `npm ci`.

### Remaining release gates — not marked complete

1. **Lockfile commit and deterministic CI:** add the exact verified file above to `main`, verify its hash after fetching from GitHub, replace both `npm install` commands with `npm ci`, and pass both CI jobs.
2. **Pointer-driven transform acceptance:** the current browser suite verifies inspector input persistence and software-WebGL rendering, but does not yet provide evidence of dragging the real TransformControls translate/rotate/scale gizmos.
3. **Representative real GLB acceptance:** the current tests validate parser rules and runtime packaging with fixtures. A representative real GLB still needs import, edit, save/reopen, ZIP export, and offline viewer verification.
4. **Physical device/GPU acceptance:** cannot be certified by GitHub Actions software rendering. Record a real browser/OS/GPU/driver session and evidence before declaring physical acceptance complete.

No Vercel deployment, database migration, production data mutation, or live provider operation was performed.

## 13.26 Latest verified CI and closure status — 13 December 2026

### CI verification

- CI #314 completed successfully on commit `23c2bc34a10e71423762b5d48953bde367f19b99`. Both `validate` and `browser-e2e` jobs passed. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49119578500
- This is documentation/roadmap verification; it does not change the open release gates below.
- CI #312 and #313 also completed successfully, with both jobs passing in each run.

### Remaining gates — still open

1. **Reproducible dependency install:** the verified npm lockfile artifact (SHA-256 `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`) is available outside the repository, but is not tracked on `main`. Both CI jobs still use `npm install`. Commit the exact artifact, verify its hash from GitHub, change both jobs to `npm ci`, and require both jobs to pass. Do not fabricate or regenerate dependency metadata from an unverified environment.
2. **Pointer-driven TransformControls:** existing E2E verifies inspector transform persistence, but there is no passing evidence yet for actual pointer dragging of translate, rotate, and scale gizmos.
3. **Real GLB end-to-end acceptance:** parser fixtures are covered, but a representative real GLB still needs import, edit, save/reopen, ZIP export, and offline render verification.
4. **Physical browser/device acceptance:** software WebGL in CI is not physical GPU certification. Record browser, OS, GPU/driver, model checksum, screenshots, and console/network evidence from a real device session.

### Scope and release decision

- CI #314 is green; automated CI gates are currently healthy.
- Product/device acceptance and deterministic-install acceptance remain conditional until the evidence above is committed and verified.
- No Vercel deployment, database migration, production data mutation, external provider operation, or GitHub Actions write-permission expansion was performed.

## 13.27 Deterministic install and full CI backtest — 13 December 2026

### Lockfile and install reproducibility

- Retrieved the exact lockfile generated by successful CI #311 and committed it as `package-lock.json`.
- Verified artifact SHA-256 before commit: `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`.
- GitHub main now contains npm lockfile version 3 with 163 package entries and 76,363 characters/bytes.
- The recovery workflow's `npm ci` install passed with the exact file. The same session also passed `npm audit --audit-level=high`, `npm test`, `npm run typecheck`, `npm run build`, Chromium installation, and all 6 Playwright E2E tests (including offline ZIP/viewer and software-WebGL coverage).
- Both install steps in `.github/workflows/ci.yml` now use `npm ci`; no `npm install` step remains in that workflow.
- CI #319 passed both `validate` and `browser-e2e` on commit `6413850104c7547ccb5a8f6c3d2d5c4ab90d9b37`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49121248362
- CI #320 passed both jobs after the one-time recovery workflow was removed, on commit `d4f39cef1d390ccb9a5696cef770075c67661155`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49121256397
- The temporary one-time recovery workflow has been deleted. Its temporary `contents: write` permission is no longer present in the repository.

### Remaining acceptance gates

1. **TransformControls pointer drag:** now covered by passing Chromium software-WebGL E2E. Real pointer drags for translate, scale, and rotate each changed the selected node transform and survived save/reload; see section 13.28.
2. **Representative GLB workflow:** GLB parser validation and runtime package integrity are covered by tests. A representative real GLB still needs import, edit, save/reopen, ZIP export, and offline render verification.
3. **Physical browser/device acceptance:** CI software WebGL does not certify physical GPU/device behavior. Record browser, OS, GPU/driver, model checksum, screenshots, and console/network evidence from a real device session.

### Scope and release decision

- Deterministic dependency installation and the automated CI suite are now verified green.
- Do not mark full product/device acceptance complete until the pointer-drag, representative real GLB, and physical-device evidence above are recorded.
- No Vercel deployment, database migration, production data mutation, or external provider operation was performed.

## 13.28 Pointer-driven transform backtest — 13 December 2026

### Verified results

- Added browser E2E coverage that uses actual pointer events against the rendered Three.js TransformControls gizmos, then verifies the resulting scene manifest in localStorage and after a page reload.
- **Translate gizmo:** passed in CI #326 on commit `3eb5f027e294ef3307bc7b08c8f733f7d789e42e`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49121930891
- **Scale gizmo:** passed in CI #327 on commit `33cc214a9bb605f269bfe9138b6cb77d95433794`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49122121479
- **Rotate gizmo:** passed in CI #329 on commit `f435200afe119fbf75c82a2572283bfb1496bf20`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49122327775
- CI #329 passed both `validate` and `browser-e2e`. The browser test suite now includes all three pointer-driven transform paths alongside the prior scene inspector persistence, software-WebGL, learning practice, ZIP export, and offline viewer checks.
- Earlier pointer-test iterations exposed a locator ambiguity and incorrect post-reload selection assumption; those test issues were corrected. The final run is green and the assertions still require actual transform values to change.

### Remaining acceptance gates

1. **Representative real-world GLB:** the generated GLB 2.0 fixture now passes import, edit, save-state, ZIP export, and offline rendering (section 13.29). A representative external model with typical geometry/material/texture complexity remains open.
2. **Physical device/GPU:** the browser pointer and rendering tests run in GitHub Actions Chromium with software WebGL. They do not certify physical GPU drivers, touch input, or a real target device. Record browser, OS, GPU/driver, model checksum, screenshots, and console/network evidence from a physical device session.

### Release status

- Automated dependency install, unit/API, typecheck, production build, browser E2E, offline export, software-WebGL, and translate/rotate/scale pointer-drag acceptance are green.
- Full release/device acceptance remains conditional on the representative real GLB workflow and physical-device evidence.

## 13.29 GLB import-to-offline-export backtest — 13 December 2026

### End-to-end result

- Added a valid embedded-buffer GLB 2.0 triangle fixture and exercised the editor upload flow through the authenticated asset API fixture.
- The real Three.js `GLTFLoader` loaded the imported model in the editor without a GLB runtime error.
- Changed the imported node's X position to 1.5 and verified the updated scene manifest.
- Exported the complete website ZIP and verified:
  - `scene/assets/fixture-glb.glb` contains the exact uploaded GLB bytes.
  - `scene/scene-manifest.json` references the bundled relative asset URI and preserves the edited transform.
  - `scene/assets-manifest.json` contains the matching SHA-256 checksum.
- Extracted the ZIP into a temporary local server, disconnected the test flow from external resources, opened the offline scene viewer, and verified the viewer reported `Scene siap`, rendered a canvas, and made no failed or external network requests.
- CI #336 passed both `validate` and `browser-e2e`; all 10 Playwright tests passed in 26.8 seconds. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49123435574

### Qualification

- This closes the automated GLB 2.0 import, edit, save-state, package-integrity, ZIP export, and offline viewer path for a valid generated fixture.
- It does **not** replace acceptance with a representative real-world GLB model containing typical geometry/material/texture complexity. That remains an explicit final acceptance gate.
- Physical GPU/device acceptance remains separate; CI uses Chromium software WebGL.

### Current automated baseline

- Deterministic npm install: `npm ci`.
- Dependency security audit, unit/API tests, TypeScript typecheck, and production build: passing.
- Browser E2E: 10/10 passing, including translate/rotate/scale pointer drags, transform persistence, learning practice, offline ZIP/viewer, and GLB import/edit/export/offline render.


## 13.30 Full repository re-audit and roadmap refinement — 13 December 2026

### Audit scope and method

Re-read the current `main` versions of `README.md`, this roadmap, `docs/API_INVENTORY.md`, `docs/AI_GATEWAY.md`, `package.json`, `.github/workflows/ci.yml`, and the key project, asset, job, and AI-generation API handlers. The source audit is code-derived; it does not substitute for live Vercel Blob, Gemini, browser-on-physical-device, OAuth, or production deployment checks.

### Confirmed implementation and test evidence

- Product direction is a creator-facing universal HTML/web studio with Learning and Three.js as first-class capabilities. Exported learning content must remain independent of creator login, LMS enrollment, or a live application backend.
- README and source establish a React 19 / Vite 7 / TypeScript / Three.js application, Project Manifest v1 validation, private Blob-backed project persistence/revision records, legacy-job migration endpoint, HTML editor/preview/export, structured Gemini project and learning generation routes, manifest-driven Three.js scene editing, GLB import, storyboard editing, and private asset/job APIs.
- CI workflow runs `npm ci`, dependency vulnerability reporting, API/unit tests, TypeScript checks, production build, and Playwright browser E2E. GitHub Actions run #338 for the audited commit completed successfully.
- The latest recorded browser acceptance is 10/10 Playwright tests, including pointer-driven translate/rotate/scale, learning practice, ZIP/offline viewer, and generated GLB import/edit/export/offline rendering. Treat this as automated test evidence, not physical-device acceptance.
- `package.json` reports version `0.3.0`; it is a package version, not a declaration that all roadmap capabilities are complete.

### Confirmed gaps and blockers

**B-01 — Resource authorization is authentication-only (P0 / release blocker for multi-user).**

The current `authorized(req)` gate verifies an administrator session or configured API token. The audited `api/projects.ts`, `api/assets.ts`, and `api/jobs.ts` handlers do not resolve a user/workspace principal and enforce ownership or membership on each resource. Project listing, project-by-ID reads/updates, asset listing/reads, and job listing/reads/updates therefore do not demonstrate tenant isolation. An asset's optional `projectId` metadata is not an authorization policy. Do not enable general multi-user access until server-derived identity, workspace membership, per-resource authorization, workspace-scoped listing, and cross-workspace IDOR tests cover every method and resource identifier. Keep the current product explicitly single-admin until then.

**B-02 — Live private storage acceptance is outstanding (P1).**

Private Blob helpers and integrity checks have automated coverage, but API inventory explicitly leaves live project persistence/revision and asset upload/read integrity smoke tests outstanding. Execute controlled non-production or explicitly isolated live tests; verify private access, bytes, SHA-256, ETag conflict behavior, pagination, and cleanup. Do not use real user content as test fixtures.

**B-03 — Real model/device acceptance remains outstanding (P1).**

The GLB fixture proves the automated import/edit/package/offline-viewer path, not compatibility with a representative external model. Obtain a lawful representative GLB with realistic geometry, PBR materials, textures, and file size; record checksum and expected behavior. Separately test a physical desktop/mobile device with actual GPU/driver and touch input. Record browser/OS/GPU, model checksum, screenshots, console/network outcomes, frame behavior, and fallback behavior.

**B-04 — HTML safety and accessibility breadth needs explicit closure (P1).**

Existing rendering and export tests do not by themselves certify a complete security/accessibility posture. Add a focused review and regression matrix for untrusted text/URLs, script and event-handler injection, embeds, external resource policy, preview isolation/CSP, keyboard-only navigation, semantic structure, focus management, contrast, responsive layouts, and graceful no-WebGL behavior. Do not weaken the current structured-data boundary by executing arbitrary AI-generated code.

**B-05 — AI live quality and usage controls are not verified (P1/P2).**

The project and learning endpoints call Gemini and normalize structured output, but source existence is not a successful live provider operation. Verify configured credentials without exposing them; test timeout, malformed JSON, refusal, quota/rate limit, retry, cost/usage accounting, and quality across unrelated briefs. Learning acceptance must check answer correctness, curriculum claims only when supplied, source traceability, age/audience suitability, and that answer keys are not exposed in student-facing output.

**B-06 — Video rendering is not implemented as a durable worker (P2).**

Storyboard editing, TTS/voiceover WAV composition, and job metadata storage exist. A durable MP4 render queue/worker with checkpointing, cancellation, retries, resumability, media validation, and artifact integrity is not established. Do not label job metadata persistence as background execution or advertise MP4 generation as available until end-to-end worker acceptance passes.

**B-07 — YouTube and Canva are not live integrations (P2).**

No verified OAuth round trip, token refresh, resumable YouTube upload, remote processing confirmation, or authorized Canva operation is evidenced by the inspected source. Confirm current provider API availability and scopes before implementation; test with an explicitly authorized account and non-public/test visibility. Persist only verified remote IDs/statuses and never fabricate success URLs.

**B-08 — Branch governance and production deployment evidence (P1).**

The CI workflow is configured for pushes and pull requests to `main`, but the inspected workflow file does not prove that GitHub branch protection or required status checks are enabled. Confirm repository rulesets/branch protection, require the intended validation jobs, and prevent unreviewed direct changes where practical. CI #338 success does not prove that a production deployment exists or is healthy; record deployment evidence separately.

### Revised phase mapping and exit gates

| Priority | Work package | Required deliverables | Exit gate |
|---|---|---|---|
| P0 | Authorization foundation | Explicit single-admin operating boundary; server-derived principal; workspace/project ownership model; authorization helpers; workspace-scoped queries; audit events | Positive and negative tests for project, revision, asset, job, and AI operations; cross-workspace IDOR suite passes. No multi-user claim before this gate. |
| P1 | Core product acceptance | Live Blob smoke tests; representative GLB; physical device/GPU; HTML security/accessibility review; live Gemini quality tests | Evidence bundle recorded with exact commit, test scope, environment, checksums and results. |
| P2 | Universal HTML + Learning breadth | Five varied web/application families; multiple subjects/levels/languages; provenance and answer-key controls; targeted regeneration and export regression | Browser acceptance and content-quality matrix pass without domain-specific code changes. |
| P3 | Durable Video Studio | Version-linked storyboard schema; queue and worker; MP4 composition/encoding; cancellation/retry/resume; media QA and checksums | Repeatable MP4 from a fixed manifest revision, validated playback/audio/captions, and worker recovery tests. |
| P4 | Publishing integrations | Provider capability/scope registry; YouTube OAuth/upload/remote verification; Canva only for proven API operations | Real authorized smoke test for each claimed capability; revoke/expiry/quota/retry paths pass. |
| P5 | Workspace and production operations | Role matrix; collaboration; backup/restore; retention; rate limits; observability; incident/recovery runbooks | Isolation, recovery, load, security, and operational acceptance all pass. |

P0 authorization is a gate for multi-user/workspace release, not a reason to block the currently single-admin authoring workflow if it is intentionally operated as a single-admin system. P1 acceptance items may proceed in parallel only with isolated test data and no bypass of access controls.

### Immediate execution checklist

1. Confirm GitHub ruleset/branch protection and required checks for `main`.
2. Add tests that explicitly document current single-admin behavior and prevent accidental exposure of the product as multi-user; then implement the ownership model before multi-user release.
3. Run live Blob smoke tests for project create/read/update/history and asset upload/read/list, including checksum and concurrency checks.
4. Complete representative GLB and physical GPU/touch acceptance.
5. Complete HTML security/accessibility review and expand the regression suite.
6. Run live Gemini project/learning generation tests with a representative quality matrix and verified error handling.
7. Keep MP4 worker, YouTube, Canva, and multi-user collaboration marked incomplete until their respective exit gates are met.
8. Update this same roadmap after each evidence-backed checkpoint; do not create parallel roadmap documents or new branches solely for tracking.

### Audit conclusion

The current repository has meaningful automated progress: the universal HTML editing/export path, structured learning generation, and a substantial manifest-driven Three.js workflow are implemented, with CI #338 green and 10/10 recorded browser tests. It is **not yet accurate to call the whole product final or production-ready**. The highest-risk architectural gap is authentication without resource ownership/tenant authorization; the clearest remaining product acceptance gaps are live storage/provider checks, representative GLB/physical GPU testing, and HTML safety/accessibility breadth. Video rendering, YouTube/Canva publishing, and multi-user workspace remain future work rather than completed features.



## 13.31 P0 authorization foundation — implementation and CI acceptance — 13 December 2026

### Source changes committed to `main`

- Added `api/_lib/authorization.ts` with a single principal-resolution boundary. Signed administrator sessions resolve to the bootstrap admin principal; the server API token resolves to a separate service principal. Neither identity nor workspace is accepted from client-supplied ownership fields.
- Defined the current explicit operating boundary as `workspace:single-admin`. This is intentionally a one-workspace deployment, not a multi-tenant claim.
- Extended Project Manifest v1 with optional server-owned `ownerId` and `workspaceId` fields. The API stamps these fields at creation and preserves the stored values during updates.
- Scoped project list, direct read, revision history, and update operations to the resolved workspace. Revision history first verifies access to the parent current manifest.
- Scoped asset list and binary reads. Uploads stamp ownership, and an upload that supplies `projectId` must reference an existing valid project in the principal workspace.
- Scoped job list, direct read, and updates; new jobs receive server-stamped ownership.
- Switched protected AI model/generation/regeneration/TTS/voiceover routes and legacy migration to the shared principal resolver. TTS and voiceover outputs receive workspace ownership metadata.
- Kept legacy records without workspace metadata in the current default workspace for backward compatibility. This fallback is safe only while the deployment remains single-admin and must be migrated/removed before adding any non-admin principal.

### Tests and CI evidence

- Added `api/_lib/authorization.test.mjs` covering API-token service identity, signed admin identity, cross-origin mutation rejection, workspace mismatch denial, legacy single-admin fallback, and server-side ownership stamping.
- Extended `src/services/project-manifest.test.mjs` to validate valid and malformed scope metadata.
- GitHub Actions **Edu3D CI #365** passed for commit `3310b6291966a61799d44ed44e5e5d8c4672c2c6`:
  - `npm ci`: pass.
  - Dependency audit: 0 vulnerabilities reported in this run (full and production scopes).
  - API/unit tests: **69/69 pass**.
  - TypeScript: pass.
  - Production build: pass.
  - Playwright browser E2E: **10/10 pass**.
  - Both `validate` and `browser-e2e` jobs: success.
- Two intermediate CI failures were diagnosed and corrected before this green run: explicit `.ts` module extension was required for Node's test runner, and the asset list filter needed a nullable type guard before sorting.

### P0 completion assessment

**Implemented and CI-tested for the existing single-admin deployment.** Resource access now has an explicit server-derived workspace boundary rather than relying on authentication alone.

**P0 is not fully closed for multi-user release.** The repository still has no verified end-user identity provider, persisted workspace membership, project-level membership/role capabilities, or a second authenticated workspace principal. Unit tests prove the workspace predicate rejects a foreign workspace, but they are not a substitute for route-level IDOR tests against a real second principal. Do not enable ordinary-user signup or describe the application as tenant-isolated.

### Remaining P0 gates

1. Select and integrate a verified user identity provider; do not infer identity from request body, headers, or client storage.
2. Persist workspace membership and role/capability assignments.
3. Replace the legacy-default workspace fallback with an auditable migration of all existing projects, revisions, jobs, and assets.
4. Add route-level cross-workspace IDOR tests for every project, revision, asset, job, AI, and provider-connection operation, including every supported HTTP method.
5. Run isolated live Blob tests for project create/read/update/history, asset upload/read/list, and ETag conflict behavior.
6. Verify GitHub branch protection/ruleset and required status checks; this could not be confirmed from the available repository source and CI evidence.

### Next action

Keep the application single-admin while closing the identity-provider and membership design. In parallel, execute live Blob smoke tests and prepare the route-level authorization test harness. Only after those gates pass may the multi-user/workspace release status change.


## 13.32 Neon Auth integration discovery and dependency gate — 13 December 2026

### User decision

- The user approved Neon Auth as the identity provider for Edu3D Studio.
- Migration requirement: preserve the existing administrator login/session as a recovery path until Neon Auth login, API token verification, administrator mapping, and resource authorization have passed end-to-end acceptance. Do not remove or silently replace the current admin login during the transition.
- Continue operating on `main`; no Vercel deployment is authorized by this approval.

### Verified repository state

- The current login endpoint is `POST /api/auth/login`, which validates the server-side `EDU3D_ADMIN_PASSWORD` and issues an HMAC-signed `edu3d_session` cookie. The UI checks this session and currently presents an administrator-only login.
- Protected API handlers resolve the existing signed administrator cookie or server API token through `api/_lib/authorization.ts`.
- The application currently has no Neon Auth client SDK dependency or Neon Auth URL configured in the checked-in `.env.example`.

### Verified Neon account state and blocker

- The connected Neon account listing returned only `PKE-export-platform` and `PKE-export-platform-legacy-migration-source`; a search for `edu3d` returned no project.
- Neither PKE project is an acceptable target for Edu3D authentication. No Neon Auth provisioning, schema creation, OAuth/email setting change, or database migration was performed.
- Neon Auth requires a specific Neon project and branch. Without an Edu3D-owned target project, its Auth base URL/JWKS URL and branch identity cannot be safely determined. This is an external configuration dependency, not a code defect.

### Integration design confirmed from Neon documentation

- Use Managed Better Auth (`auth_provider: better_auth`) rather than the legacy Stack Auth integration.
- React client obtains the Managed Better Auth session JWT and sends it to Edu3D API as a Bearer token.
- Server verifies the JWT signature using the branch's Neon Auth JWKS endpoint and validates issuer/expiry before deriving the immutable subject. Never accept a user ID, role, or workspace from request JSON or untrusted headers.
- Map the verified Neon Auth subject to an application user and workspace membership record. Bootstrap the existing administrator explicitly; do not infer administrator privilege solely from email text or first-user status.
- Preserve the existing admin session during staged rollout. Disable legacy login only after an explicit cutover decision and successful recovery-path test.

### Work not yet performed

- Neon Auth is **NOT PROVISIONED** for Edu3D; no project/branch target exists in the connected Neon account.
- No frontend auth SDK, server JWT/JWKS verifier, membership schema, admin identity mapping, or route-level second-principal IDOR suite has been committed as part of this discovery checkpoint.
- No credentials, redirect domains, SMTP settings, OAuth providers, users, or database schemas were changed.

### Required next action / acceptance gate

1. Create or connect the dedicated Neon project for Edu3D Studio and identify its intended production branch. Do not reuse either PKE project.
2. Once the dedicated project appears in the connected Neon account, inspect its branch and existing schema, then provision Managed Better Auth on that branch only.
3. Configure trusted application origins and the selected sign-in method; email verification/reset must be live-tested before enabling ordinary sign-up. Social OAuth is optional and must not be treated as mandatory.
4. Implement the React auth client, server-side JWT/JWKS verification, persistent user/workspace membership, and explicit bootstrap-admin mapping while retaining the old login as a temporary recovery path.
5. Migrate legacy resources through an auditable, idempotent backfill; remove the legacy default-workspace fallback only after all records are accounted for.
6. Add route-level cross-workspace IDOR tests for every project, revision, asset, job, AI, and provider-connection operation using two independently authenticated users.
7. Run CI and isolated auth UAT. Do not claim multi-user readiness or deploy until sign-in, verification, reset, logout, session expiry, admin recovery, and negative authorization tests pass.

**Checkpoint status: DESIGN CONFIRMED / IMPLEMENTATION BLOCKED ON DEDICATED EDU3D NEON PROJECT.** This is not a claim that Neon Auth has been integrated or that P0 multi-user authorization is closed.


## 13.33 Dedicated Neon project and Managed Better Auth provisioned — 13 December 2026

### Provisioning result

- Created a dedicated Neon project **`edu3d-studio`** in the existing Neon organization, separate from both PKE projects.
- Project ID: `lucky-block-98939555`; region: `aws-ap-southeast-1` (Singapore); PostgreSQL: 18.
- Created the default `main` branch: `br-silent-math-bi6f2bam`, default database `edu3d`, owner role `edu3d_owner`. Branch state is `ready`.
- Neon Managed Better Auth provisioned on this branch using `better_auth`. The managed schema `neon_auth` now contains the Better Auth account, invitation, JWKS, member, organization, project_config, session, user, and verification tables.
- Neon Auth base URL: `https://ep-autumn-waterfall-bi4i5s53.neonauth.c-5.ap-southeast-1.aws.neon.tech/edu3d/auth`.
- JWKS URL: `https://ep-autumn-waterfall-bi4i5s53.neonauth.c-5.ap-southeast-1.aws.neon.tech/edu3d/auth/.well-known/jwks.json`.
- Auth application display name set to **Edu3D Studio**.

### Application database foundation created

Created and verified these tables in the new `edu3d` database:

- `public.workspaces`: workspace identity, slug, and lifecycle status.
- `public.workspace_memberships`: Neon Auth user to workspace mapping, role, membership status, and inviter; references `neon_auth.user`.
- `public.project_memberships`: per-project role and status, constrained to an existing workspace membership.
- `public.auth_audit_events`: append-oriented authentication/authorization event record structure.
- Created the initial `Edu3D Studio` workspace (`edu3d-studio`) with UUID `1fd74cb7-94af-4b1e-947a-34953af91f08`.

### Auth configuration

- Email/password sign-in enabled.
- Email verification required; OTP verification configured; verification email enabled on sign-up and sign-in.
- Sign-up remains enabled, but a new account has no application workspace membership by default and must be denied application API access until explicitly assigned.
- Password-reset revokes existing sessions.
- Neon shared email sender is currently configured. Deliverability and actual inbox verification have **not** been tested; do not treat email as live-accepted yet.
- Trusted origins are still empty. Localhost is currently allowed by Neon Auth. Add only verified Edu3D deployment origins before browser integration/UAT; do not guess the Vercel hostname.
- No social OAuth provider is required or configured by this step.

### Operational constraints and verification

- The account rejected a requested custom compute suspend interval; project creation succeeded using the account default.
- The account maximum history retention is 21,600 seconds (6 hours); project was created at that maximum.
- Project and branch are separate from PKE. No PKE schema, data, or configuration was changed.
- No admin user has been created or mapped yet. No existing admin password/session was changed.
- No Vercel environment variables were modified and no deployment was triggered.
- Branch is currently not protected; GitHub ruleset/Neon branch protection still needs a separate governance decision.

### Current status and next implementation steps

**Neon infrastructure: PROVISIONED. Application identity integration: NOT YET IMPLEMENTED.**

1. Implement the Neon Auth React client and API token retrieval using the supported Managed Better Auth SDK.
2. Implement server-side JWT signature/issuer/expiry verification against the exact JWKS URL above. Keep the HMAC admin login available as recovery until cutover acceptance.
3. Resolve verified Neon user IDs to active workspace membership and project capability. A verified login without membership must not grant access.
4. Create and explicitly assign the existing administrator identity only after the user confirms the email address to bootstrap; do not infer the account from email or automatically grant the first registrant owner rights.
5. Configure verified trusted origins and verify OTP delivery, sign-in, reset, session revocation, logout, and session expiry.
6. Backfill existing Blob project/job/asset ownership into the new workspace only after an inventory and dry-run; the new database is not yet connected to legacy Blob resources.
7. Add two-user route-level IDOR tests, then run CI. Do not claim multi-user release readiness or deploy before these gates pass.

**Checkpoint status: DEDICATED DATABASE + NEON AUTH PROVISIONED; CLIENT/SERVER INTEGRATION AND LIVE EMAIL UAT REMAIN OPEN.**


## 13.34 Database branch governance — strict no-new-branch rule — 13 December 2026

### Mandatory user instruction

**NEONDB MUST NOT HAVE ANY ADDITIONAL BRANCH CREATED, FOR ANY REASON.**

This is a hard project constraint, not a preference or temporary guideline:

- The dedicated Neon project `edu3d-studio` must use its existing default production branch `main` only (`br-silent-math-bi6f2bam`).
- Do not create a Neon branch for development, testing, preview, staging, migration rehearsal, backup, experimentation, CI, recovery, or any other purpose.
- No exception is permitted, including an urgent fix or a request to parallelize work. If an operation or workflow requires an additional Neon branch, stop that operation and redesign it to work against the existing `main` branch safely.
- Do not create a branch automatically through a console, API, migration tool, CI workflow, or application integration.
- Before any Neon operation that could create a branch, inspect its arguments and explicitly ensure that it targets the existing project and existing `main` branch. Never use a branch-creation action.
- Run schema changes on the existing `main` branch only, with reviewed SQL, transaction boundaries, idempotency where appropriate, pre-change inventory, and post-change verification. Do not use a second branch as a migration rehearsal.
- Testing must use isolated schemas, clearly prefixed synthetic records, rollback/cleanup procedures, or disposable test fixtures within the existing branch. It must not require another Neon branch.
- Keep GitHub work on the repository's existing `main` branch as already instructed; do not create new Git branches either.

### Required controls and acceptance

1. Treat `edu3d-studio/main` as the sole permitted Neon branch for all future work.
2. Every database task must record the exact project ID and branch ID it targets before execution.
3. Review CI, scripts, documentation, and developer instructions for commands or automation that implicitly create Neon branches; disable or remove those paths.
4. Do not create a branch to satisfy a tool's default workflow. If the tool cannot operate on the existing branch, report the limitation and use a supported alternative.
5. Periodically list branches for project `lucky-block-98939555` and verify that no additional branch has appeared. Any unexpected branch is an incident to investigate, not permission to create more branches.

**Status:** POLICY RECORDED / ENFORCEMENT REVIEW REQUIRED. At this checkpoint, the provisioned Neon project has one known branch, the default `main`. This note does not claim that automatic branch creation has already been technically disabled at the Neon account level.


## 13.35 Neon Auth application integration — repository preflight — 13 December 2026

### Source inspection after the database-branch policy was recorded

- Re-inspected `package.json`, `package-lock.json`, `src/App.tsx`, `src/services/orchestrator.ts`, `api/auth/login.ts`, `api/auth/session.ts`, `api/_lib/http.ts`, `api/_lib/authorization.ts`, the authorization tests, and `.github/workflows/ci.yml` on `main`.
- The browser still uses the legacy administrator-password form and the `/api/auth/login` HMAC session. The shared API principal resolver accepts only the existing admin session or server API token.
- `package.json` does not yet declare a Neon Auth SDK or a direct PostgreSQL client. `jose` appears in the lockfile transitively but is not a direct dependency; do not rely on a transitive package for production JWT verification.
- The new Neon workspace and membership tables exist, but the application has no configured runtime database connection or code that reads those memberships. Provisioned tables alone do not authorize an application user.
- Targeted repository search did not surface a Neon branch-creation call. This is not a completed repository-wide scan; CI/scripts and the wider source tree still need explicit review for implicit branch creation.

### Official Neon integration contract checked

- Current Neon package guidance identifies `@neon/auth` as the maintained auth package; the older `@neondatabase/auth` package is deprecated. Do not introduce the deprecated package.
- Managed Better Auth uses the SDK's email sign-in/sign-up/session methods. The browser obtains a short-lived JWT and sends it to the application API as a Bearer token.
- The API must verify JWT signature against the exact Managed Auth JWKS endpoint and validate issuer and expiry before using the immutable `sub` as the Neon user ID.
- The server must then query `public.workspace_memberships` and require an active membership. A verified Neon identity with no active membership must receive 403; sign-up must never automatically grant workspace access or administrator privileges.
- References checked: Neon Auth SDK repository/package guidance (`https://github.com/neondatabase/neon-pkgs`), Managed Better Auth authentication flow (`https://neon.com/docs/auth/authentication-flow`), and Neon JWT verification guidance (`https://neon.com/docs/compute/functions/authentication`).

### Inputs and technical dependencies still required

1. The user must confirm the exact email address that should become the explicitly bootstrapped Edu3D Super Admin. No administrator identity is inferred from previous accounts or from the first registrant.
2. The user must confirm the exact browser origin/domain used by Edu3D. Add only that verified origin to Neon Auth trusted domains; do not guess a Vercel URL. Localhost can be configured separately for local development if needed.
3. Add the maintained `@neon/auth` client dependency and a supported direct server database connection dependency, with the package lock regenerated and CI validated. Do not hand-edit dependency integrity metadata.
4. Configure encrypted runtime variables for the Auth base URL, JWKS URL, and server-only database connection. Never expose the database connection string or private credentials to the browser.
5. Implement JWT/JWKS verification, membership resolution, explicit bootstrap-admin assignment, and role enforcement while preserving the legacy HMAC administrator login as a tested recovery path.
6. Backfill legacy Blob resources through an auditable dry-run and idempotent execution before removing the legacy default-workspace fallback.
7. Add route-level two-user IDOR tests across every protected resource route and method; verify OTP delivery, sign-in, sign-out, expiry, reset/revocation, and unauthorized/no-membership denial.

### Work performed and boundaries

- This checkpoint is source/configuration inspection and integration-contract research only. No application code, dependency manifest, Auth trusted-domain setting, user account, membership, or database schema was changed in this preflight.
- No Vercel environment variables were changed and no deployment was triggered.
- Neon branch policy remains absolute: all future DB operations must target only project `lucky-block-98939555`, branch `br-silent-math-bi6f2bam` (`main`). Never create a Neon branch for any purpose.

**Checkpoint status: PREFLIGHT COMPLETE / APPLICATION INTEGRATION NOT YET IMPLEMENTED.** The missing administrator email and verified app origin are user inputs; the package/connection dependencies and code integration remain implementation work. Do not label Neon Auth as integrated until the acceptance gates above pass.


## 13.36 Trial identity and deployment constraints — user confirmation — 13 December 2026

### Confirmed by user

- Designated Edu3D Studio Super Admin email: `koenbroto@gmail.com`.
- The application has no production/custom domain yet and remains in trial.
- Use localhost for trial development where supported by the existing Neon Auth configuration. Do not invent or register a Vercel deployment URL as a trusted origin.
- Vercel deployment is explicitly deferred until the application and integration are mature. Do not trigger Vercel deployment/build promotion as part of this work; avoid consuming deployment quota.
- Keep all implementation and documentation changes on the existing GitHub `main` branch.

### Consequences for the implementation

1. Treat `koenbroto@gmail.com` as the explicitly designated Super Admin identity, but grant the privileged role only after Neon Auth has verified that exact account identity. Do not grant privilege merely because an incoming registration claims this email.
2. If the account does not yet exist, the user must complete Neon Auth sign-up and email OTP verification first. Then an operator-controlled, idempotent bootstrap action may map the verified Neon user UUID to the existing `edu3d-studio` workspace as owner/admin.
3. Keep trusted origins restricted to supported localhost trial origins for now; no guessed Vercel origin and no wildcard origin.
4. Do not change Vercel environment variables, deployment settings, or trigger a deployment. Record all required future production variables and trusted-origin configuration in this roadmap.
5. The no-additional-Neon-branch rule in section 13.34 remains absolute. All checks and database changes must target only the existing Neon `main` branch.

### Current status

**USER INPUTS RECEIVED / TRIAL MODE CONFIRMED.** Super Admin email is designated, but account existence, OTP delivery, and verified user UUID must be checked before privileged membership is assigned. Production domain and Vercel deployment remain intentionally deferred.


## 13.37 Super Admin identity and trial-origin verification — 13 December 2026

### Live Neon verification on the only permitted branch

Target was explicitly fixed before querying:
- Neon project: `lucky-block-98939555`
- Database: `edu3d`
- Branch: `main` / `br-silent-math-bi6f2bam`

Read-only verification results:
- `neon_auth.user` contains no account matching `koenbroto@gmail.com`.
- `public.workspace_memberships` contains no membership for that email.
- Neon Auth email/password sign-up is enabled; email verification is required and uses OTP.
- `allow_localhost=true`; `trusted_origins=[]`.
- Shared sender is `auth@mail.myneon.app` with sender name `Neon Auth`. Live inbox delivery is not yet verified.
- Branch inventory still returns exactly one branch: `main`.

### Trial identity policy

- `koenbroto@gmail.com` is the user-designated Super Admin email.
- It is a designated identity only; it is not yet an authenticated Neon user and has no workspace membership.
- Do not insert an owner/admin membership until the account exists and its email is verified. Then resolve the exact immutable Neon user UUID from `neon_auth.user` and perform an explicit, auditable, idempotent bootstrap membership assignment.
- Do not grant admin based solely on an email string supplied in a request, a client-side flag, or first registration.
- There is no production domain yet. Do not add guessed Vercel/custom origins. Localhost remains enabled for trial; localhost ports are pre-approved by Neon Auth when this setting is enabled.
- Vercel deployment, production environment setup, production trusted-origin registration, and promotion are explicitly deferred until the user approves after the app is mature.

### Implementation research and current blocker

- Rechecked current Neon Managed Auth guidance for the Vite/React integration. The supported auth-only client is `@neon/auth`; React uses `createAuthClient` with `BetterAuthReactAdapter()`. The SDK exposes email sign-up/sign-in, session retrieval, sign-out, and `authClient.token()`.
- The managed SDK issues short-lived EdDSA JWTs (15-minute expiry). The server must verify them using the exact branch JWKS URL and issuer derived from the Auth base URL, then independently resolve active workspace membership. A valid JWT is identity, not workspace authorization.
- Current upstream package manifest inspected at `neondatabase/neon-pkgs/packages/auth/package.json`: `@neon/auth` version `0.8.2`.
- Attempted to query the npm registry from the execution environment to install the package and regenerate the lockfile; the command timed out. Therefore no package manifest, lockfile, application source, or CI workflow was changed in this step. Do not hand-edit lockfile integrity/dependency metadata or add SDK imports before a reproducible lockfile can be generated and CI-tested.
- The app remains on its legacy HMAC admin login. It is not yet connected to Neon Auth. Preserve this recovery path until the new flow passes the complete test matrix.

### Next implementation sequence

1. In a network-enabled repository workspace, install `@neon/auth` using the package manager and commit the generated lockfile on the existing GitHub `main` branch only.
2. Add the trial sign-up/sign-in/OTP verification/session/sign-out UI for the designated Super Admin identity; show explicit pending/error states and do not imply successful signup until Neon confirms it.
3. Add server-side Managed Auth JWT verification against the branch JWKS and issuer. Never trust browser-supplied user/workspace/role identifiers.
4. Add a server-only database connection and membership resolver. Fail closed when there is no active membership.
5. After the user completes sign-up and OTP verification, perform the explicit Super Admin membership bootstrap for the exact verified Neon user UUID.
6. Add two-principal cross-workspace IDOR tests, resource ownership migration/backfill dry-run, and route-level auth tests. Keep legacy HMAC login as recovery until all gates pass.
7. Verify signup, OTP delivery, login, session restoration, logout, wrong-password handling, expiry, password reset/session revocation, no-membership denial, and authorized Super Admin access.
8. Only after all tests and user acceptance: prepare Vercel environment variables and production trusted origin. Deployment remains a separate, explicit approval step.

**Status: IDENTITY DESIGN CONFIRMED / USER ACCOUNT NOT YET REGISTERED / APPLICATION INTEGRATION BLOCKED ON REPRODUCIBLE SDK INSTALL AND LOCKFILE GENERATION.** No Vercel deployment was run and no additional Neon branch was created.



## 13.38 Latest progress audit and next-stage execution gate — 13 December 2026

### Repository and CI re-check

Audit performed against the existing GitHub `main` branch after checkpoint 13.37.

- Latest repository commit at audit time: `1b25e6c4f778c7983bb517b39746227fa5f7c96d` — `docs(roadmap): verify trial Super Admin and auth integration blockers`.
- Latest GitHub Actions run: **Edu3D CI #373**, commit `1b25e6c4f778c7983bb517b39746227fa5f7c96d`, completed with conclusion **success**.
- The consecutive roadmap/provisioning runs #366–#373 were all completed successfully on `main`.
- CI workflow currently executes `npm ci`, dependency audit reporting, API helper tests, TypeScript typecheck, production build, and Playwright browser smoke tests. A successful run proves only those automated scopes; it does not prove Neon Auth integration, OTP delivery, live Blob/Gemini operations, or deployment.
- `package.json` still has no `@neon/auth` dependency or direct PostgreSQL driver. `package-lock.json` contains no `@neon/auth` entry.
- `src/App.tsx` still restores the legacy admin session and presents the administrator-password login. `api/auth/login.ts` still issues the legacy HMAC session; `api/auth/session.ts` still validates that session. `api/_lib/authorization.ts` still resolves the single-admin/service-token principals and does not validate Neon JWTs or query workspace memberships.
- Latest read-only Neon check: designated admin account count **0**, membership count **0**. No privilege was assigned.
- Neon branch inventory: exactly one branch, `main` / `br-silent-math-bi6f2bam`, ready and default. No additional branch was created.
- Auth configuration remains email/password sign-up with mandatory OTP verification; `allow_localhost=true`; no trusted origins are configured; shared sender delivery has not been live-tested.
- No Vercel deployment, promotion, environment-variable mutation, or production-domain assumption was made.

### Updated status matrix

| Gate | Current status | Evidence / remaining condition |
|---|---|---|
| Main-branch roadmap and CI baseline | **PASS** | Latest CI #373 success. |
| Neon single-branch governance | **PASS (inventory)** | One branch only; policy remains mandatory. Repository-wide implicit-branch-creation scan is still required. |
| Dedicated Neon Auth infrastructure | **PROVISIONED** | Auth endpoint and JWKS configured; localhost allowed. |
| Designated Super Admin account | **BLOCKED / WAITING FOR USER SIGN-UP** | No matching Neon user and no workspace membership. |
| Browser Neon Auth sign-up/sign-in/OTP/session | **NOT IMPLEMENTED** | UI still uses HMAC admin password. |
| API JWT/JWKS verification | **NOT IMPLEMENTED** | No Neon bearer-token validation. |
| Database-backed membership authorization | **NOT IMPLEMENTED** | No runtime DB connection or membership resolver in application. |
| Cross-user / cross-workspace IDOR | **NOT ACCEPTED** | Requires a second verified identity and route-level denial/allow tests. |
| Legacy Blob ownership backfill | **NOT STARTED** | Inventory and dry-run required before migration. |
| Live OTP email delivery | **NOT VERIFIED** | Must be tested using the actual signup flow. |
| Vercel deployment | **INTENTIONALLY DEFERRED** | Trial mode; explicit user approval required later. |

### Next-stage work order (do not bypass gates)

1. Complete a repository-wide read-only scan of source, scripts, CI, and documentation for Neon branch-creation APIs/commands. Record exact findings. Do not invoke any branch-creation tool or workflow.
2. Resolve the reproducible dependency-install constraint. The prior npm registry request timed out; do not hand-edit `package-lock.json`. Use a network-enabled package-manager environment to add the maintained `@neon/auth` package and a supported direct server-side database driver, then regenerate the lockfile with `npm install` and validate with `npm ci`.
3. Implement the browser auth flow with explicit pending, OTP-required, success, and error states. Do not claim registration or login succeeded until the provider confirms it.
4. Implement API-side JWT verification (signature, issuer, expiry, audience where applicable) using the exact Managed Auth JWKS endpoint; never trust client-supplied user IDs, workspace IDs, or roles.
5. Implement server-only database access and fail-closed active-membership lookup. A valid JWT without active membership must be denied.
6. Keep the HMAC administrator login as a controlled recovery path until the Neon Auth flow passes its acceptance matrix. Do not let the legacy single-admin workspace fallback authorize a newly introduced non-admin principal.
7. Inventory Blob projects, assets, and jobs; produce an ownership backfill dry-run with counts and collision/orphan reporting. Do not mutate legacy ownership until the dry-run is reviewed and idempotency is proven.
8. Add automated tests for missing/invalid/expired JWT, unknown user, no membership, inactive membership, cross-workspace resource access, method/origin rules, service-token scope, and legacy recovery.
9. After the designated account has completed OTP verification, map its exact Neon user UUID to the existing workspace through an explicit, auditable, idempotent bootstrap. Never grant owner/admin on first registration.
10. Run full CI and the live trial acceptance matrix. Mark each gate PASS only with direct evidence. Production origin, Vercel variables, deployment, and promotion remain separate future approvals.

### Execution safety controls

- GitHub: existing `main` only; no new Git branches.
- Neon: project `lucky-block-98939555`, database `edu3d`, branch `br-silent-math-bi6f2bam` only. No migration-preparation, query-tuning, or other workflow that creates a temporary Neon branch may be used.
- Database changes, if later needed, must be reviewed and applied directly to the existing branch with explicit user authorization, transaction safety, and post-change verification.
- Vercel: read-only status inspection only; do not deploy, promote, or change project/environment configuration.
- Never expose database connection strings, passwords, signing secrets, or OTP values in source control or reports.

**Checkpoint status: CI BASELINE PASS / NEON AUTH APPLICATION INTEGRATION STILL BLOCKED / TRIAL DEPLOYMENT DEFERRED.** The next implementation gate is a reproducible dependency installation followed by the browser auth and server authorization work. A green CI run alone does not close these blockers.



## 13.39 Repository branch-creation audit and post-roadmap CI result — 13 December 2026

### Branch-creation audit

Read-only scan performed against the current `main` tree (79 tracked paths). Executable application/API source, tests, package manifests/lockfile, Vite/Playwright configuration, GitHub Actions workflow, environment example, README, integration notes, and operational documentation were inspected for branch-creation indicators, including `create_branch`, `branches.create`, `neonctl`, `prepare_database_migration`, temporary-branch helpers, and Neon branch API patterns.

- No branch-creation implementation or command was found in the inspected application code, tests, package scripts, CI workflow, or integration/configuration files.
- The only relevant branch references found were the explicit governance and audit instructions in this roadmap.
- This is a source-tree audit, not a provider-level permission lock. The connected Neon account/tooling may still technically expose branch creation; the operational prohibition remains absolute.
- No branch creation, migration-preparation workflow, query-tuning workflow, or branch-mutating operation was invoked.

### Post-update validation

- Roadmap update commit: `277c989b85225c090e49c94f67c30f330c14b48b`.
- GitHub Actions **Edu3D CI #374** ran for that exact commit on `main` and completed with conclusion **success**.
- Neon inventory was checked again after CI: exactly one ready/default branch remains, `main` / `br-silent-math-bi6f2bam`.

**Checkpoint status: ROADMAP UPDATE CI PASS / SOURCE SCAN FOUND NO BRANCH-CREATION PATHS / NEON SINGLE-BRANCH INVENTORY PASS.** This does not remove the outstanding Neon Auth implementation blockers in section 13.38.


## 13.40 Neon Auth application integration — implementation checkpoint, 13 December 2026

### Implemented on the existing main worktree

- Added maintained dependencies `@neon/auth` 0.8.2, `@neondatabase/serverless` 1.2.2, and direct `jose`; regenerated `package-lock.json`. Clean `npm ci` completed successfully.
- Replaced the password-only login screen with Neon Auth email/password sign-in, trial sign-up, OTP verification/resend, membership-pending messaging, and a legacy HMAC recovery path.
- Added server-side Managed Auth JWT verification using the JWKS endpoint, EdDSA-only signatures, issuer/expiry/subject validation, UUID subject validation, and cached remote JWKS.
- Added server-only PostgreSQL membership lookup against the provisioned workspace. Only active `owner` and `admin` memberships are admitted; editor/viewer/student roles remain denied until capability-level RBAC is implemented.
- Made Bearer tokens authoritative: invalid JWTs and verified identities without active owner/admin membership cannot fall back to the legacy HMAC cookie.
- Routed the generic AI generation endpoint through the same principal resolver and attached Neon JWTs to protected browser API calls.
- Updated environment documentation. Database credentials remain server-only; no secrets were committed or configured in Vercel.
- Confirmed the public Neon JWKS endpoint is reachable and publishes an Ed25519/EdDSA signing key. The actual JWT issuer still requires confirmation from a real authenticated session.
- No migration, data mutation, membership creation, or ownership backfill was performed.

### Local verification after clean install

- `npm ci`: **PASS**, 0 vulnerabilities.
- `npm run typecheck`: **PASS**.
- `npm test`: **76/76 PASS**, including JWT signature/issuer/expiry/subject rejection, membership role mapping, and invalid-Bearer no-fallback.
- `npm run build`: **PASS**; existing bundle-size warning remains non-blocking.
- `npm run test:e2e`: **10/10 PASS**.
- `npm audit --omit=dev`: **0 vulnerabilities**.
- `git diff --check`: **PASS**.

### Remaining live acceptance gates

1. Configure the real server-only `DATABASE_URL`; without it, membership authorization fails closed.
2. `koenbroto@gmail.com` has not registered through Neon Auth; no matching Neon user or workspace membership exists.
3. Real OTP email delivery and sign-up → OTP → sign-in have not yet been tested with a user-controlled mailbox.
4. Confirm the exact JWT `iss` claim from the first real Managed Auth session before finalizing `NEON_AUTH_ISSUER`.
5. After verified sign-up only, explicitly bootstrap the exact Neon user UUID as workspace owner/admin. Never promote the first registrant automatically.
6. Inventory legacy Blob ownership and complete a reviewed idempotent backfill before new principals access those resources.
7. Complete cross-user/workspace IDOR acceptance with at least two real identities and the role/capability matrix.

### Governance

- Only the existing GitHub `main` branch is used; no Git branch was created.
- Neon remains exactly one branch: `main` / `br-silent-math-bi6f2bam`. No Neon branch, migration, or data mutation was performed.
- No Vercel deployment, promotion, or environment mutation was performed.
- The ephemeral development sandbox is not an application deployment.

**Checkpoint: LOCAL AUTH INTEGRATION BASELINE PASS / LIVE AUTH + DATABASE ENVIRONMENT + SUPER ADMIN BOOTSTRAP STILL BLOCKED.**


## 13.41 GitHub CI acceptance result for Neon Auth integration — 13 December 2026

- Implementation commit: `5a33e8bb148532aad1768b1bf144ce4cfe94bd82`.
- GitHub Actions run **#376** for that exact commit completed with overall conclusion **success**.
- `validate` job: dependency installation, vulnerability report, API helper tests, TypeScript typecheck, and production build all **PASS**.
- `browser-e2e` job: Chromium installation, application build, and browser smoke tests all **PASS**.
- Local confirmation on the same implementation: `npm ci`, typecheck, `npm test` (76/76), build, `npm run test:e2e` (10/10), production dependency audit (0 vulnerabilities), and `git diff --check` all **PASS**.
- The preceding CI #375 had a transient browser job failure at the Chromium installation step only; its `validate` job passed. CI #376 reran the complete pipeline successfully, including Chromium installation and browser tests.
- The implementation commit updated only the existing `main` branch. No new Git branch was created.
- Neon branch inventory rechecked after CI #376: exactly one ready/default branch, `main` / `br-silent-math-bi6f2bam`.
- No Vercel deployment, promotion, environment mutation, Neon branch creation, migration, or database data mutation occurred.

### Final gate classification at this checkpoint

**PASS:** code-level Neon Auth UI integration, JWT verifier unit tests, owner/admin membership gate, invalid-Bearer no-fallback, CI validation, build, browser smoke tests, dependency audit, single-Neon-branch governance.

**NOT YET PASS:** real OTP delivery; actual user sign-up and JWT issuer confirmation; server-only `DATABASE_URL` runtime connectivity; verified Super Admin membership bootstrap; legacy Blob ownership backfill; multi-identity cross-workspace IDOR acceptance.

**Next action:** configure the private runtime database connection and have the designated Super Admin complete the Neon Auth sign-up/OTP flow. Only after those steps can the actual user UUID and JWT issuer be confirmed and the owner/admin membership be explicitly bootstrapped. Vercel deployment remains deferred until the complete live acceptance matrix passes and is separately approved.


## 13.42 — Vercel Hobby function-count refactor (2026-12-14)

**Scope:** Reduce the Vercel function inventory without changing the public AI API paths or weakening authorization.

- Consolidated the seven `/api/ai/*` endpoints behind one dynamic Vercel route, `api/ai/[action].ts`.
- Moved the seven original handler implementations to `src/server/ai/`; the router delegates to the same handlers, preserving their validation, authorization, HTTP methods, and response behavior.
- Public endpoint names retained: `generate-learning`, `generate-project`, `generate`, `models`, `regenerate-section`, `tts`, and `voiceover`.
- Function inventory is now **9** TypeScript API entrypoints (previously 15), within the Vercel Hobby limit of 12.
- Validation on the cloud sandbox: `npm run typecheck` PASS; `npm test` PASS; `npm run build` PASS. Build emits existing dependency annotation and large-chunk warnings only.
- No Neon schema/data changes; no new GitHub branch; no Production deployment or promotion.

**Remaining verification:** deploy a Preview from existing `main`, confirm Vercel reports READY and 9 functions, resolve Preview access protection for the owner, then test signup/OTP delivery end-to-end. Neon Auth account creation and OTP delivery are not claimed complete until verified directly.


## 13.43 — Preview deployment acceptance checkpoint (2026-12-14)

- Corrected refactor commit on existing `main`: `b23d1257227bb6ee0775dfba9db2b9bcd2b3edbf`.
- Cloud sandbox validation on that exact `main` snapshot: `npm run typecheck`, `npm test`, and `npm run build` all exited successfully.
- Vercel Preview deployment `dpl_7MgNcgHge77AiVqcVgEcvvwLaGbZ` reached **READY**. The previous Hobby-plan error for more than 12 Serverless Functions did not recur after consolidation; the source API entrypoint count is 9.
- Added the public `VITE_NEON_AUTH_URL` environment variable to **Preview only**. No private database URL, API token, session secret, or other secret was added to browser-visible configuration.
- Vercel SSO protection remains enabled. A user-scoped access grant was issued for the designated email; access requires the owner to authenticate with that Vercel identity.
- No Production deployment or promotion; no Neon schema/data mutation; no Neon branch creation; no GitHub branch creation.

**Still unverified:** browser signup completion, OTP email delivery, OTP verification, JWT issuer acceptance, `DATABASE_URL` runtime configuration, and owner membership bootstrap. These remain explicit live UAT gates; no account creation or OTP delivery is claimed.


## 13.44 — Neon Auth Preview runtime import failure (2026-12-14)

- Live signup successfully delivered an email OTP after the Preview origin was added to Neon Auth trusted origins. The user reached the email verification screen; this proves delivery, not verification or account activation.
- The subsequent browser request to `GET /api/auth/session` returned HTTP 500. Vercel runtime logs identified the exact startup failure: `ERR_MODULE_NOT_FOUND`, unable to resolve `/var/task/api/_lib/http` imported from `api/auth/session.js`.
- Root cause: ESM API handlers used extensionless relative imports for local modules; the Vercel Node.js runtime could not resolve them after TypeScript compilation.
- Corrective changes on the existing `main` branch: change auth route imports to explicit `.js` specifiers and align the authorization helper's internal relative imports with ESM output.
- Neon Auth trusted origin now includes the exact Preview deployment URL. Email/password signup with mandatory OTP remains enabled. No role, workspace membership, or Super Admin grant was created by this change.
- Required re-acceptance: clean install, typecheck, unit tests, production build, CI; new Preview deployment; verify `/api/auth/session` no longer crashes; request a fresh OTP and complete verification from the browser; confirm the resulting Neon user and membership state independently.
- Security note: the OTP displayed in the user's screenshot is considered exposed and must not be reused. No OTP or password is stored in this repository or roadmap.
- No new GitHub branch, Neon branch, schema migration, database data mutation, or Production deployment/promotion.

**Checkpoint: OTP EMAIL DELIVERY LIVE-VERIFIED / OTP VERIFICATION BLOCKED BY PREVIEW ESM MODULE RESOLUTION / FIX COMMITTED, REDEPLOY AND RE-TEST REQUIRED.**


### CI follow-up — 14 December 2026

- GitHub Actions run #385 for checkpoint commit `97ab28945d1755da60cf7f040c4574ff33bad954` completed **FAILURE**. The `browser-e2e` job passed (Chromium install, production build, browser smoke tests); the `validate` job failed at `npm test`, so typecheck/build steps in that job were skipped.
- Inspection of the test source identified the compatibility boundary: `authorization.test.mjs` imports TypeScript source files directly using `.ts` specifiers under Node's `--experimental-strip-types`. Changing those internal helper imports to `.js` breaks the test runtime even though Vercel API entrypoint imports need explicit runtime extensions.
- Corrected `api/_lib/authorization.ts` to retain its direct-TypeScript `.ts` imports. Explicit `.js` specifiers remain limited to the three deployed API auth route files.
- Follow-up commit: `ddb394292e18a41db65a3fe37b3fbbb9f2600487`. A new CI run is required; no pass is claimed until that run completes.

**Current gate: API auth route import correction committed / CI re-run pending / Preview redeployment pending.**


## 13.45 — Correct deployed Neon Auth helper resolution (2026-12-14)

- CI #386 (`ddb3942`) and #387 (`5011ccb`) both completed PASS: API helper tests, typecheck, build, and browser smoke tests.
- A real unauthenticated request to the newly built Preview `/api/auth/session` still returned HTTP 500. Vercel runtime logs provided the next precise root cause: `ERR_MODULE_NOT_FOUND`, missing `/var/task/api/_lib/neon-auth.ts` imported from `api/auth/session.js`.
- Corrective source changes: `api/auth/session.ts` now imports `neon-auth.js` and `authorization.js`; `api/_lib/authorization.ts` now imports its sibling helpers with explicit `.js` specifiers for Vercel's bundled ESM runtime.
- To preserve direct Node TypeScript source tests, added test-only loader `api/_lib/ts-source-loader.mjs` mapping relative `.js` specifiers to corresponding `.ts` source files when present; updated `npm test` to use this loader with Node type stripping.
- Relevant commits on the existing `main`: `c3e8a16`, `2ece57a`, `5aaa179`, `e92cc8a`.
- Preview build for `5011ccb` completed READY but runtime smoke test exposed the missing `.ts` import. New Preview deployment for `e92cc8a` was created as `dpl_2Jy54FbLPwma1LrqJRSz1Tgbrqjx`; at the time of this roadmap update it remains QUEUED. GitHub CI #391 for `e92cc8a` is also PENDING, so no pass is claimed for the latest loader change yet.
- Required closure: wait for CI #391; confirm Preview deployment READY; call `/api/auth/session` and verify it returns HTTP 200; inspect runtime logs for absence of module-resolution crashes; only then ask user to request a fresh OTP and complete verification. OTP displayed in earlier screenshot is exposed and must not be reused.
- Production remains untouched. No Neon schema/data changes, no new GitHub branch, no new Neon branch, and no role or workspace membership granted.

**Checkpoint: CI #386/#387 PASS / runtime ESM resolution failure identified and corrected in source / latest CI #391 and Preview redeployment pending.**


## 13.46 — CI PASS, Preview auth runtime wiring, and verified trial identity (2026-12-14)

- GitHub Actions run #392 for commit `82a224c935eadb15ec3026a223ea5d5bc19ae35f` completed **SUCCESS**. Both jobs passed: `validate` (dependency vulnerability report, API helper tests, TypeScript typecheck, production build) and `browser-e2e` (Chromium setup, build, browser smoke tests).
- Preview deployment `dpl_9MhiJLJPHi8AwwoBDsVhXynXyaqw` for the same commit is **READY** at `https://edu3d-studio-f563raajp-apphubsite.vercel.app`.
- Preview-only server environment wiring was added: `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, and `NEON_AUTH_ISSUER` (public endpoint/issuer configuration); `DATABASE_URL` was added as a sensitive Preview-only value. Production and Development targets were not changed.
- Created dedicated Neon Postgres role `edu3d_authz_reader` on the existing `main` branch. It is read-only and narrowed to SELECT on exactly `public.workspaces` and `public.workspace_memberships`; SELECT access to `public.auth_audit_events` was verified false. Default privileges were revoked so future public tables are not automatically readable by this role. The role connection URL is stored only as the encrypted Vercel Preview `DATABASE_URL`; its password is not recorded here.
- Read-only DB tests using `edu3d_authz_reader` passed for both required tables. Permission check: `can_read_workspaces=true`, `can_read_memberships=true`, `can_read_audit_events=false`.
- Neon Auth directory contains the designated trial user `koenbroto@gmail.com`: `emailVerified=true`, Better Auth role `user`, `banned=false`; one account row and one session row exist. This confirms OTP verification/account provisioning has completed. No workspace membership exists (count 0); no owner/admin membership or Super Admin grant was created. The user is authenticated at Neon Auth level but is not yet authorized for workspace resources.
- Live Preview smoke test after environment wiring: `GET /api/auth/session` returned HTTP 200 with unauthenticated state for a request without a bearer token; `authorizationAvailable=true`. No runtime errors were found for this deployment in the checked window. This does not yet prove a real browser bearer JWT is accepted by the API.
- Remaining acceptance gates: verify a real Neon-issued browser JWT against the configured issuer/JWKS on Preview; verify membership lookup returns denied until explicit workspace membership approval; after any authorized membership bootstrap, test owner/admin access and negative cross-workspace/unauthenticated cases. Do not assign membership automatically from email identity.
- No new GitHub branch, no new Neon branch, no schema migration, and no Production deployment/promotion. Existing single Neon `main` branch remains the target.

**Checkpoint: CI #392 PASS / Preview READY / Neon Auth email verified and account/session provisioned / least-privilege DB reader wired to Preview / real bearer-JWT acceptance and membership authorization remain open.**


## 13.47 — Trusted-origin alignment and roadmap CI re-acceptance (2026-12-14)

- Neon Auth configuration was re-read from the existing Neon `main` branch. Its authoritative `base_url` and `jwks_url` exactly match the Preview-only `NEON_AUTH_BASE_URL`, `NEON_AUTH_ISSUER`, and `NEON_AUTH_JWKS_URL` values configured for the app.
- Added the current Preview deployment origin `https://edu3d-studio-f563raajp-apphubsite.vercel.app` to Neon Auth trusted origins. The previous Preview origin was retained; no wildcard origin was added.
- Vercel Preview root returned HTTP 200 through the deployment fetch check. The Preview session endpoint continues to return HTTP 200 and `authorizationAvailable=true` when no bearer token is supplied.
- GitHub Actions run #393 for roadmap commit `e749db3` completed SUCCESS. The refreshed control-panel commit `867e2eef7a8f5241212beef5252bf3c4e35e8397` was then validated by CI run #394; both `validate` and `browser-e2e` completed SUCCESS.
- The Preview deployment currently tested remains `dpl_9MhiJLJPHi8AwwoBDsVhXynXyaqw`, READY on code commit `82a224c`; no Production promotion occurred.
- No workspace membership was inserted. The verified user remains Neon Auth role `user`, with no workspace authorization. The remaining live gate is a browser-originated Neon JWT request to `/api/auth/session`, followed by explicit authorization policy approval before any owner/admin membership assignment.

**Checkpoint: Neon Auth base/JWKS configuration aligned / current Preview trusted origin added / CI #394 PASS / Preview READY / workspace membership intentionally absent.**


## 13.48 — Trial login bearer-token handoff correction (14 December 2026)

**Observed acceptance failure:** the trial login screen continued to show “Sesi belum dapat diverifikasi oleh API Edu3D.” after sign-in. Source tracing established that `src/services/orchestrator.ts` obtains a bearer token through `getNeonAccessToken()` before calling `GET /api/auth/session`. The prior helper relied only on the SDK convenience method `getJWTToken()`; if that method returned an empty result while the current adapter session already held `session.access_token`, the API request was sent without a bearer token. The session endpoint then correctly reported an unauthenticated identity, and the UI displayed its generic verification message.

**Change committed to main:** `f44ed45a5c8c07c7b043b97adc73334edf6a73b5`. The token helper now tries `getJWTToken()` first and falls back to `adapter.getSession().data.session.access_token`, returning only a non-empty string. No token, password, OTP, or other credential is logged or exposed. This is a narrowly scoped client-side handoff correction; it does not grant workspace membership or elevate account roles.

**Verification state:** GitHub Actions run #396 was triggered for this commit and was still in progress at the time of this revision. Do not mark the fix CI-verified until the run and its required jobs complete successfully. After CI, create/inspect a Preview deployment and validate a real browser-originated session. The trial identity still has no active workspace membership; even a valid identity JWT must remain denied workspace access until a separately approved owner/admin bootstrap is completed.

**Safety and release boundary:** no database schema/data change, no Neon branch creation, no branch creation in GitHub, and no Production deployment or promotion. The only code target is the existing `main` branch.


## 13.49 — Preview frontend Neon Auth build-time configuration (14 December 2026)

**User-reported symptom:** the active trial page displayed “Neon Auth belum dikonfigurasi. Atur VITE_NEON_AUTH_URL untuk mode trial.”

**Configuration audit:** the Vercel project already contained `VITE_NEON_AUTH_URL` with the correct public Neon Auth base URL and Preview-only target. This is a public client configuration value, not a secret. The user's open Vercel Preview context pointed at an older deployment/commit (`5011ccb9...`), not the latest bearer-token fix. Vite embeds `VITE_*` variables at build time, so changing/confirming the project environment does not retrofit an already-built frontend bundle.

**Corrective action:** created a fresh explicit Preview deployment from GitHub `main` at code commit `f44ed45a5c8c07c7b043b97adc73334edf6a73b5`. Deployment ID `dpl_EqYbUFcaBmyDWiSjTXiTPtP8fsQ2`, URL `https://edu3d-studio-2t0x040ac-apphubsite.vercel.app`, state READY, target Preview. Inspected its served lazy frontend auth bundle and confirmed it contains the configured Neon Auth base URL. This validates that the client bundle now has the config value; it does not yet prove a browser login or API JWT acceptance.

**Release boundary:** this was an explicit Preview deployment only. No Production promotion, Neon schema/data change, membership grant, or role elevation was performed. Use this fresh Preview URL for the next browser acceptance test; do not use the older Preview deployment currently open in the Vercel panel.


## 13.50 — Neon Auth Invalid origin on current Preview (14 December 2026)

**UAT evidence:** browser screenshot showed Neon Auth `POST /sign-in/email` returning HTTP 403 and the UI displaying `Invalid origin`. The separate `/favicon.ico` 404 is unrelated to authentication.

**Root cause confirmed:** Neon Auth trusted-origin allowlist contained the two older Preview hostnames but did not contain the newly created Preview deployment hostname `https://edu3d-studio-2t0x040ac-apphubsite.vercel.app`. This is distinct from the Vite build-time `VITE_NEON_AUTH_URL` configuration, which had already been verified in the new bundle.

**Fix applied:** added the exact current Preview origin to Neon Auth trusted origins using the Neon Auth configuration API. Re-read configuration and verified the new origin is present alongside the two existing entries. No wildcard origin was added.

**Next acceptance gate:** retry sign-in from the current Preview URL. Confirm the `Invalid origin`/403 response is gone; then verify session/JWT acceptance and workspace authorization separately. A successful sign-in alone does not confer workspace membership or Super Admin privileges.


## 13.51 — Live JWT issuer mismatch found and corrected in Preview (14 December 2026)

**Evidence from user-supplied DevTools request:** `GET /api/auth/session` includes an Authorization Bearer header. The token claims show a valid UUID subject, `emailVerified=true`, `alg=EdDSA`, and an issuer equal to the Neon Auth host origin (no `/edu3d/auth` path). The request was made within the token's validity window. This rules out missing frontend bearer-token injection for this request.

**Confirmed configuration defect:** Preview `NEON_AUTH_ISSUER` was configured as the SDK base URL ending in `/edu3d/auth`, while the live JWT `iss` claim is the host origin only. `jose.jwtVerify(..., { issuer })` therefore rejects the otherwise valid token. This explains why `/api/auth/session` returned HTTP 200 with an unauthenticated status and the UI showed the generic session-verification warning.

**Correction applied:** upserted Preview-only `NEON_AUTH_ISSUER` to the exact host origin from the JWT `iss` claim. `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `VITE_NEON_AUTH_URL`, and Production variables were not changed. Triggered a fresh Preview redeployment from `main` commit `f44ed45a5c8c07c7b043b97adc73334edf6a73b5`: deployment `dpl_6A6pkU9jUQU2iAjXxj8p1z1hRPBp`, URL `https://edu3d-studio-7cd9t6lxg-apphubsite.vercel.app`. Build was still in progress at the time of this entry; do not treat as READY until rechecked.

**Security response:** the user inadvertently included an active Neon Auth bearer JWT and a Vercel access cookie in a DevTools paste. Do not quote, reuse, or log their values. Treat them as exposed and require sign-out/session revocation and fresh authentication before further UAT. No user role or workspace membership was changed.

**Remaining acceptance:** after Preview is READY and a fresh browser session is established, confirm `identityVerified=true` in the API response. Current account has no workspace membership, so `membershipActive=false` and `authenticated=false` remain the expected authorization result until an explicit membership bootstrap is approved. A verified identity must not be conflated with workspace authorization.


## 13.52 — Latest immutable Preview hostname added to Neon Auth trusted origins (14 December 2026)

**Why the prior UAT still showed HTTP 403 / `Invalid origin`:** the issuer-fix redeployment created a new immutable Vercel hostname, `https://edu3d-studio-7cd9t6lxg-apphubsite.vercel.app`. Neon Auth trusted origins still contained the earlier Preview hostnames, including the preceding `2t0x040ac` URL, but not this newly generated `7cd9t6lxg` origin. Thus the user tested a hostname that had never been allowlisted. This was a deployment-hostname allowlist gap, not evidence that the issuer correction failed.

**Fix applied and verified:** added the exact current deployment origin `https://edu3d-studio-7cd9t6lxg-apphubsite.vercel.app` to Better Auth trusted origins. Re-read Neon Auth configuration and confirmed the exact origin is present alongside the three prior explicit Preview origins. No wildcard was added. No redeployment is required for this allowlist-only change.

**Next UAT:** hard-refresh the exact `7cd9t6lxg` Preview URL and retry sign-in. Expected: the `Invalid origin` / 403 error should disappear. Then inspect `/api/auth/session` response for `identityVerified=true`. If the identity is verified but workspace membership is absent, keep workspace access denied pending explicit authorization approval.


## 13.53 — Explicit Super Admin owner bootstrap completed (14 December 2026)

**Approval:** the user explicitly approved assigning the verified account `koenbroto@gmail.com` as the primary Super Admin for the existing `edu3d-studio` workspace.

**Preflight checks:** confirmed exactly one matching Neon Auth user row; `emailVerified=true`, `banned=false`; confirmed workspace `edu3d-studio` exists and is active; confirmed no pre-existing membership row for this account/workspace; reviewed the membership role constraint and server authorization mapping. In this application, workspace membership role `owner` is accepted by `neonStateToPrincipal` as the workspace admin principal. The Better Auth global user role remains `user`; no global Neon Auth administrator privilege was granted.

**Production database change:** on the existing Neon `main` branch only, inserted an active `owner` membership for the verified account in workspace `1fd74cb7-94af-4b1e-947a-34953af91f08`. In the same SQL transaction, inserted audit event `workspace.owner.bootstrap` with outcome `success`, recording explicit approval, verified identity, single-workspace scope, and actor user ID. Transaction committed successfully.

**Post-change verification:** queried the database and confirmed exactly the expected membership: role `owner`, status `active`, matching verified email and workspace slug. Confirmed the audit event exists. Confirmed Neon Auth user remains `role=user`, `banned=false`, `emailVerified=true`. No other user, workspace, role, or membership was changed.

**Remaining acceptance:** sign out/in with a fresh Neon Auth session, then confirm the live `GET /api/auth/session` response returns `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, and `authenticated=true`. Then test owner-only dashboard access and a safe read/write smoke test. Do not call the bootstrap live-verified until the browser/API acceptance succeeds.

**Release boundary:** no GitHub branch created, no Neon branch created, no schema migration, and no Vercel Production deployment/promotion performed.


## 13.54 — Roadmap control-panel reconciliation after owner bootstrap (14 December 2026)

- Re-read the complete current `docs/ROADMAP.md` from `main`, the repository metadata, the current `.github/workflows/ci.yml`, recent commit history, and GitHub Actions run metadata.
- Current canonical repository branch is `main`. Latest head at this audit is `b6225d42035efda84267fcbd192a6e8676ebcaee` (`docs(roadmap): record approved workspace owner bootstrap`).
- GitHub Actions run #402 for that exact head completed `success`; run metadata confirms both required workflow jobs, `validate` and `browser-e2e`, completed successfully.
- Reconciled the top control panel, which was stale at audit 13 December / CI #394 and incorrectly said no owner membership existed. The detailed historical entry 13.53 is retained unchanged and remains the record of the approved Neon membership insertion and database post-check.
- Correct current authorization status: the active `owner` membership and `workspace.owner.bootstrap` audit event were verified in Neon on its existing `main` branch. This establishes the database membership bootstrap only. It does **not** establish that a fresh browser JWT is accepted by the current Preview API or that the owner dashboard works.
- Remaining owner acceptance: sign out/in to obtain a fresh session; verify browser-originated `GET /api/auth/session` returns `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, and `authenticated=true`; test owner-only dashboard access and a safe read/write smoke test.
- The latest recorded CI workflow at `.github/workflows/ci.yml` runs `npm ci`, API helper tests, typecheck, build and browser E2E. Its dependency audit step writes JSON reports but deliberately uses `|| true` for both `npm audit` commands. Therefore it is report-only, not a blocking security gate; review findings and establish a severity policy before release.
- No result from CI #402 proves real external GLB/device acceptance, live Gemini or Blob operations, YouTube/Canva authorization, durable MP4 worker operation, branch protection, or Production deployment.
- No code behavior, database data, Neon schema, Vercel environment, or deployment was changed by this documentation reconciliation.

**Checkpoint: roadmap synchronized to `main` head `b6225d4` / CI #402 PASS / database owner membership bootstrapped / browser owner acceptance OPEN / dependency audit non-blocking / Preview and Production acceptance remain separate gates.**


## 13.55 — R0 authorization hardening, API runtime repair, and live negative acceptance (14 December 2026)

- Closed the legacy shared-password fallback by requiring explicit `EDU3D_ALLOW_LEGACY_ADMIN_SESSION=true`. The default is deny. The legacy `/api/auth/login` route returns HTTP 410 unless explicitly opted in; `/api/auth/session` no longer treats a legacy cookie as authenticated by default. The general `authorized()` helper applies the same opt-in gate.
- Added automated tests proving: legacy cookie denied by default; legacy recovery works only under explicit opt-in; invalid Bearer token cannot fall back to a cookie; active owner/admin membership is required; editor/viewer/inactive/unverified identities are denied; server stamps owner/workspace fields; two principals in different workspaces cannot read each other's resources; Neon workspace principals cannot inherit legacy unscoped resources; and legacy login/session endpoints are closed by default.
- Restricted `api/migrate-legacy-projects` to an admin principal in the configured primary Edu3D workspace. It cannot be invoked by a service principal or an admin from another workspace.
- Changed CI dependency checks from report-only commands with `|| true` to blocking `npm audit --audit-level=high` and `npm audit --omit=dev --audit-level=high`. CI #413 passed both audits.
- Live deployment testing exposed a Vercel Node.js ESM failure that CI had not caught: API handlers imported local modules without explicit `.js` extensions. The failure affected `/api/projects`, `/api/jobs`, and `/api/assets` with `ERR_MODULE_NOT_FOUND`. Corrected relative import specifiers across API routes and server-side AI handlers.
- GitHub Actions run #413 for commit `c6f82774da62af999f77b42c1129037ec41c844d` completed SUCCESS: dependency security gate, API helper tests, typecheck, build, and Chromium browser E2E all passed.
- Created explicit Preview deployment `dpl_5ZDEhZQCqfubVXTHzKvXTVYHAfFp`, READY at `https://edu3d-studio-q4nw4k26r-apphubsite.vercel.app`, from the exact CI-verified commit. Confirmed the lazy frontend auth bundle embeds the Preview Neon Auth base URL.
- Live unauthenticated checks against that Preview deployment returned: `GET /api/auth/session` → HTTP 200 with `authenticated=false`; `GET /api/projects`, `/api/jobs`, `/api/assets`, and `/api/ai/models` → HTTP 401. This proves the handlers load in Vercel and deny anonymous access; it does not prove an authenticated owner JWT is accepted.
- The current Neon Auth trusted-origin allowlist contains four older explicit Preview origins and does not contain the new `q4nw4k26r` hostname. Do not ask the user to sign in on this new immutable hostname until the exact origin is added. The available Neon integration in this session can read trusted origins but does not expose a trusted-origin update action.
- Vercel Git integration automatically created Production-target deployments for commits pushed to `main`. The current Production-target deployment is READY, but the production environment does not contain `VITE_NEON_AUTH_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `NEON_AUTH_ISSUER`, or the least-privilege `DATABASE_URL` used by Preview. The Production frontend therefore is not an accepted login environment. No explicit Production promotion action was performed; Vercel's Git integration assigned Production target/aliases automatically.
- GitHub repository `/rulesets` returned an empty list. Classic branch-protection endpoint returned 403 `Resource not accessible by integration`; branch protection and required-check enforcement remain unverified and require owner-level settings access.
- Neon `main` was checked read-only: workspace `edu3d-studio` is active with one active owner/admin membership; role `edu3d_authz_reader` is not superuser and can read only the workspace/membership tables among the checked tables, with audit-event SELECT denied.
- No Neon schema migration or database write was made during this R0 pass. The earlier explicit owner membership bootstrap remains the only database data mutation recorded in this sequence.

**Checkpoint: R0 code hardening and live anonymous-denial checks PASS / CI #413 PASS / API ESM runtime fixed / owner browser JWT acceptance BLOCKED until Preview origin is added to Neon Auth trusted origins / second real principal and private Blob ownership tests OPEN / GitHub branch protection unverified / Production auth configuration not ready.**


## 13.56 — Production auth and least-privilege database configuration (14 December 2026)

- Reconciled Production runtime configuration against the known-good Preview trial. Added Production-only `DATABASE_URL` using the existing Neon `edu3d_authz_reader` role on Neon main; it is stored as a Vercel sensitive variable and was not exposed in this roadmap. The role is non-superuser and its verified table privileges are SELECT only on `public.workspaces` and `public.workspace_memberships`; SELECT on project memberships and auth audit events is denied.
- Verified the least-privilege role can query the active `edu3d-studio` workspace membership and sees the expected active owner membership.
- Production already had matching `VITE_NEON_AUTH_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, and `NEON_AUTH_ISSUER` values aligned with the same Neon Auth service used by Preview. Neon Auth trusted origins include `https://edu3d-studio.vercel.app`.
- Triggered a fresh Production redeployment from `main` commit `fab3e0d5238248de1645480abf70dcf9f7092376` after adding the database variable. Deployment `dpl_HyVFKd9MEvYfaTwCxHVy6kQUoHPj` at `https://edu3d-studio-r74zoi9zf-apphubsite.vercel.app` reached `READY`; Vercel assigned the primary alias `https://edu3d-studio.vercel.app` with no alias error.
- Build log confirms TypeScript/Vite production build completed. Remaining non-blocking build warnings: oversized main JS chunk and npm install-script allowlist warning.
- Production release is now configured and deployed, but final positive browser acceptance remains open: sign in with a fresh verified Neon Auth session and confirm `/api/auth/session` reports identity and active owner membership, then verify owner dashboard and a safe authenticated read/write operation. Anonymous runtime denial checks from the earlier R0 acceptance remain valid; do not mark full authenticated UAT complete until the live browser check passes.
- No schema migration, new Git branch, or user/membership mutation was made in this pass.

**Checkpoint: Production environment variables aligned with Preview / least-privilege DB reader verified / Production deployment READY and primary alias assigned / authenticated owner browser acceptance OPEN.**


## 13.57 — Main Production owner login confirmed and next release gates (14 December 2026)

- User confirmed that sign-in to the Main Production application at https://edu3d-studio.vercel.app now succeeds. This closes the previously open user-reported login availability gate from section 13.56.
- Production environment remains configured with the same Neon Auth service as Preview and the sensitive Production DATABASE_URL backed by the existing least-privilege edu3d_authz_reader role. The role's verified scope remains SELECT on public.workspaces and public.workspace_memberships only.
- Production deployment dpl_HyVFKd9MEvYfaTwCxHVy6kQUoHPj was confirmed READY and assigned the primary alias https://edu3d-studio.vercel.app. A subsequent documentation-only commit triggered the normal Git Production build; that deployment was still BUILDING at the time of this entry. The already READY deployment above remains the last directly confirmed release carrying the auth/database environment configuration.
- CI run #414 for the prior roadmap baseline passed. CI run #415 for this roadmap update was still in progress at the time of recording; do not claim it passed until rechecked.
- Evidence boundary: the successful login is confirmed by the user. No browser trace or API response was supplied in this turn, so the exact post-login claims (identityVerified, membershipActive, membershipRole, authenticated) and owner API authorization are not independently evidenced here. Do not silently mark the owner dashboard, data read/write, or full UAT gates as passed based on login alone.

### Next execution order

1. Close Production owner acceptance: with the user's successful live session, verify GET /api/auth/session returns the verified identity and active owner membership; verify the owner dashboard loads; run a harmless authenticated read and a controlled create/update/delete round-trip on a disposable test record, then verify cleanup and audit behavior. Confirm anonymous requests and a non-owner principal remain denied.
2. Tenant-isolation acceptance: use a second explicitly authorized test principal in a separate workspace; prove cross-workspace reads/writes are denied for projects, jobs, assets, and private Blob/object access. Keep test data synthetic and remove it after the test.
3. Private storage and asset lifecycle: test authenticated upload, metadata ownership, download authorization, cross-workspace denial, deletion/cleanup, and object retention against the live storage provider. Do not infer this from mocked unit tests.
4. External integration acceptance: test the actual configured Gemini provider and key, and document the availability/authorization state for YouTube and Canva integrations. A passing local build or mocked test is not proof of live provider connectivity.
5. Media pipeline acceptance: prove the MP4 render/export worker runs durably beyond a request lifecycle, reports progress, handles retry/failure, and stores output privately with correct owner/workspace authorization.
6. Release governance: verify GitHub main branch protection / required checks and review the current dependency audit results. The branch-protection API access limitation recorded in 13.54 remains unresolved unless verified through repository owner settings. Keep Production deploys tied to successful CI and avoid unverified manual promotion.
7. UX and operational readiness: perform role-based walkthroughs (owner/admin/editor/viewer/student), check empty/loading/error states, responsive layouts, and recovery flows; add monitoring/alerts and a rollback checklist before broad rollout.

Priority: execute gate 1 first, then tenant isolation and private storage (gates 2–3); these are the critical authorization/data-protection checks. External providers, durable media processing, and release governance follow. Do not label the product fully production-accepted until these live gates have evidence.

**Checkpoint: USER CONFIRMED MAIN PRODUCTION LOGIN SUCCESS / Production auth + least-privilege DB configuration deployed / exact session claims, owner dashboard and authenticated data round-trip still need evidence / tenant-isolation, live integrations, durable media worker and branch protection remain open.**


## 13.58 — P0 acceptance re-audit after Main Production login (14 December 2026)

**Latest verified source and release**
- Canonical branch remains `main`; no new branch was created.
- Roadmap/source commit checked: `546e320e83f12710adb6f1af8d62528cd907c16e`.
- GitHub Actions run **#416** for that exact commit completed **SUCCESS**.
- Vercel Production deployment `dpl_G8RHAtraJrcm8Q64AsxFZT31SzA3` is **READY**, built from that commit, and its aliases include `https://edu3d-studio.vercel.app`. No alias error was reported.
- Vercel documents that commits to the configured production branch can automatically create/promote Production deployments; the observed Production target and alias are consistent with this behavior. This is deployment evidence, not a substitute for authenticated application acceptance.

**P0 checks completed in this audit**
- Read the deployed Production `GET /api/auth/session`: HTTP 200, `authorizationAvailable=true`, anonymous identity correctly remains unauthenticated.
- Read the deployed Production `GET /api/projects`, `/api/jobs`, and `/api/assets` without credentials: all returned HTTP 401 `Unauthorized`. This confirms the current production handlers are reachable and deny anonymous access.
- Re-read the authorization implementation: Neon JWT identity must verify; active workspace membership must exist; only `owner` and `admin` membership roles map to the application admin principal; write requests also enforce same-origin. Project and asset reads filter by workspace ownership.
- Queried Neon `main` through the restricted `edu3d_authz_reader` role: exactly one active membership was returned for the configured `edu3d-studio` workspace, with role `owner`; workspace status is active.
- Re-read Neon Auth configuration: the primary Production origin `https://edu3d-studio.vercel.app` is in the explicit trusted-origin list; email/password authentication and email verification are enabled.
- Production runtime error scan for the latest 30 minutes returned no error logs. A separate aggregated 24-hour error group reported five `Application exited with code 1` occurrences on `/api/auth/session`, all attributed to an older deployment `dpl_CHEAZFsCL4wtAu8LUG869eafRuNK`; the 30-minute log query for current Production returned no matching error/fatal entries. Vercel Hobby retention prevented a 24-hour individual-log query, so do not infer that the older group belongs to the current deployment.

**P0 remains OPEN — evidence that cannot be generated from an anonymous server-side probe**
1. User-reported login success is recorded, but the connected deployment fetch cannot reuse the user's browser session. Therefore the authenticated browser response has not been independently observed with `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, and `authenticated=true`.
2. Owner dashboard and authenticated data read/write round-trip have not been executed with the user's live browser session.
3. Cross-workspace live IDOR denial and private Blob ownership/download denial have not been exercised using a second valid principal in a different workspace. Automated authorization tests do not replace this live two-principal acceptance.
4. GitHub branch protection / required-check enforcement remains unverified because the repository protection API previously returned 403 and no ruleset was visible. CI passing does not itself prove branch protection is enforced.

**P0 disposition:** code-level authorization, CI, deployment readiness, owner membership record, and anonymous-denial checks are verified. Do **not** mark P0 fully closed until the authenticated owner session and live two-principal/private-storage tests are evidenced, and branch protection is confirmed or explicitly accepted as a governance exception.

**Single remaining owner-session evidence request:** from the already signed-in Main Production browser, inspect the response body (not request headers) for `GET /api/auth/session` and share only the JSON fields listed above; do not share Authorization headers, cookies, JWTs, OTPs, or other credentials. Then perform a harmless owner dashboard read and a disposable test-record round-trip with cleanup. A second authorized test principal/workspace is still required for the live tenant-isolation test.

**Checkpoint: CI #416 PASS / Production deployment READY and primary alias active / Neon owner membership verified / anonymous API denial PASS / no current 30-minute error logs / authenticated owner acceptance, live cross-workspace + private Blob acceptance, and branch protection verification remain OPEN.**


## 13.59 — P0 progress recheck and release reconciliation (14 December 2026)

**Fresh status recheck**
- Re-read the complete canonical roadmap before continuing. Its P0 closure conditions from section 13.58 remain controlling; no prior open acceptance item is silently downgraded.
- CI run **#417** for commit `e14c00329bc1e3cc58dc44dc3a4fd8907de26fed` has now completed with conclusion **SUCCESS**.
- Vercel Production deployment `dpl_A7zeCA9z56ptMCjNjASCktwVHrND`, built from that exact `main` commit, has now reached **READY**. It has no alias error and the production aliases include `https://edu3d-studio.vercel.app`.
- The Vercel status check attached to the same commit is now **success**.
- Repeated live anonymous probes against the primary Production alias: `GET /api/auth/session` returned HTTP 200 with `authenticated=false`, `identityVerified=false`, `membershipActive=false`, and `authorizationAvailable=true`; `GET /api/projects` returned HTTP 401. These are expected anonymous outcomes, not a test of the user's authenticated browser.
- Re-queried Neon `main` with the restricted read-only authorization role: the configured active workspace still has exactly one active membership, role `owner`; workspace is active.
- Re-read Neon Auth configuration: the primary Production origin remains trusted; email/password and email verification remain enabled. The shared Neon Auth email provider now reads successfully as `auth@mail.myneon.app`; no provider secrets were retrieved or exposed.
- Re-read frontend token handling and API authorization code. The frontend obtains a Neon access token and attaches it as a Bearer token to API calls; the server verifies JWT issuer/signature and resolves active workspace membership before issuing the application admin principal. The frontend transitions to signed-in only after the API's authorization status is positive.
- Re-read `api/jobs.ts`, `api/projects.ts`, and `api/assets.ts`: each route resolves a principal before serving requests; persisted jobs/projects/assets are stamped with ownership; GET/PATCH paths check workspace membership/ownership. Asset download requires a principal and checks the asset metadata workspace before returning bytes.

**Progress since section 13.58**
- The previous CI and deployment uncertainty is now closed: CI #417 PASS and the latest roadmap commit is deployed READY to Production.
- Production anonymous denial and Neon owner membership were reconfirmed.
- No new code, schema migration, membership mutation, branch, or destructive storage operation was introduced in this recheck.

**P0 still not fully closed**
1. The connected Vercel fetch executes without the user's browser session. It cannot independently observe the signed-in browser's `/api/auth/session` response or exercise owner-only dashboard interactions. User-reported login success remains recorded, but authenticated owner claims and a real owner data round-trip are still not evidenced in the connected test context.
2. No second valid principal in a separate workspace is available in the current test evidence. Live cross-workspace IDOR denial for projects/jobs/assets and private Blob download remains open.
3. GitHub `main` branch protection / required-check enforcement remains unverified: rulesets endpoint returned an empty list and branch protection endpoint returned HTTP 403 `Resource not accessible by integration`. This is an access limitation, not proof that protection is absent.
4. Current build still emits a non-blocking main JavaScript chunk warning (~935 kB minified). This is a performance follow-up, not an authorization P0 blocker.

**Next execution**
- Keep current Production release in place; do not create a new branch or alter live owner data to simulate user activity.
- Obtain only the sanitized JSON body from the already signed-in browser's `GET /api/auth/session` response (never request or accept cookies, bearer tokens, OTPs, or request headers). Then complete a harmless owner dashboard read and a disposable record create/update/delete with cleanup.
- Provision/use a second explicitly authorized test identity and a separate test workspace only through an approved, non-production test setup; execute cross-workspace negative tests and private object download denial without touching real user data.
- Have a repository owner verify branch protection and required checks in GitHub settings, or explicitly record an approved governance exception. The connected integration cannot inspect that setting.
- After these acceptance results, revise the P0 disposition; until then retain status **IMPLEMENTED / CI PASS / PRODUCTION READY / ANONYMOUS DENIAL PASS / AUTHENTICATED AND TWO-PRINCIPAL ACCEPTANCE OPEN**.

**Checkpoint: CI #417 PASS / Production deployment for commit e14c003 READY / primary alias active / Neon owner membership reconfirmed / anonymous API denial PASS / authenticated owner read-write, live two-principal private-storage isolation, and branch-protection evidence still OPEN.**


## 13.60 — P0 latest CI/Production recheck and explicit closure tasks (14 December 2026)

**Latest exact-commit release evidence**
- Rechecked canonical `main` commit `cbce7d51bbea5dae6387393c47d95056f6ac5567`.
- GitHub Actions run **#418** (run ID `49275430700`) completed with conclusion **SUCCESS**.
- GitHub combined commit status for this SHA reports the Vercel check **success**.
- Vercel Production deployment `dpl_DuZZJyDjhRwAT9m4g8Vuf1TAu24o` was confirmed **READY**, built from the same commit, with aliases `https://edu3d-studio.vercel.app`, `https://edu3d-studio-apphubsite.vercel.app`, and `https://edu3d-studio-git-main-apphubsite.vercel.app`; `aliasError=null`.
- Fresh unauthenticated requests against the primary alias returned: `GET /api/auth/session` → HTTP 200 with `authenticated=false`, `identityVerified=false`, `membershipActive=false`, `authorizationAvailable=true`; `GET /api/projects`, `GET /api/jobs`, and `GET /api/assets` → HTTP 401 Unauthorized.
- No new code change, migration, membership mutation, second test identity, workspace, or storage mutation was made during this recheck.

**P0 work that is complete from the connected environment**
1. Rechecked the latest CI run and Vercel status against the exact same commit.
2. Confirmed the latest Production deployment is READY and the primary alias is attached.
3. Repeated the anonymous access-denial probes on that current primary alias.
4. Kept the P0 boundary evidence-based: anonymous denial is not misreported as authenticated owner acceptance.

**Explicit tasks requiring the user / repository owner**
1. **Owner browser session proof:** open `https://edu3d-studio.vercel.app` in the browser where the owner is already signed in. In DevTools → Network, select `GET /api/auth/session` and share only its JSON response body. Expected fields: `authenticated=true`, `identityVerified=true`, `membershipActive=true`, `membershipRole="owner"`, and `authorizationAvailable=true`. Do not share request headers, cookies, Authorization values, JWTs, OTPs, passwords, or screenshots containing them.
2. **Owner functional check:** in that same browser, confirm the owner dashboard loads and perform one harmless authenticated read. If a disposable test record workflow is available, create/update/delete only a clearly synthetic test record and confirm it is cleaned up. Report the visible result and any error text; do not use real project data as test data.
3. **Second-principal isolation test:** provide/authorize a second test identity and a separate test workspace through a safe test setup. This is required to prove cross-workspace project/job/asset access is denied and private Blob/object downloads cannot cross workspace boundaries. Do not create this principal or mutate Production data without explicit authorization and a safe isolated setup.
4. **GitHub governance check:** as repository owner, open GitHub repository Settings → Rules → Rulesets and Settings → Branches. Verify that `main` requires the intended CI checks and disallows unreviewed direct changes as appropriate. Send the enabled rule names and required-check names, or explicitly approve recording a governance exception. The connected GitHub integration cannot inspect classic branch protection (403), and the rulesets query returned no visible rules; this is an access limitation, not proof that protection is absent.

**Current P0 status**
- **PASS:** CI #418; Production deployment READY for exact commit `cbce7d51`; primary alias active; anonymous session response and anonymous project/job/asset denial.
- **OPEN — user browser evidence:** authenticated owner session claims and owner dashboard/data read-write acceptance.
- **OPEN — controlled second identity:** live cross-workspace IDOR and private Blob/object denial.
- **OPEN — repository owner:** branch protection / required-check verification or an approved governance exception.
- The non-blocking large JavaScript bundle warning remains a performance follow-up, not a P0 authorization gate.

**Checkpoint: latest CI and Production deployment are aligned and PASS; anonymous denial PASS; P0 is not closed until the three explicitly assigned acceptance/governance tasks above have evidence.**

## 13.61 — Authenticated Production owner browser evidence received (14 December 2026)

**Evidence supplied by the user from the signed-in Production browser**
- The response body for `GET /api/auth/session` is:
  - `authenticated=true`
  - `role=admin`
  - `identityVerified=true`
  - `membershipActive=true`
  - `membershipRole=owner`
  - `authorizationAvailable=true`
- The accompanying DevTools Network screenshot shows successful HTTP 200 fetch requests named `get-session`, `session`, `projects`, `jobs`, and `assets` while the application displays an Admin Session.
- This is direct user-provided browser evidence that the Production browser session is authenticated, the Neon identity is verified, the active owner membership is resolved, and the session endpoint authorizes the owner principal. The visible 200 statuses for projects/jobs/assets establish successful HTTP responses in that browser, but response bodies and request methods were not supplied; do not infer successful data mutation or full CRUD from these statuses alone.

**P0 status update**
- **CLOSED/PASS:** owner browser session identity and active owner membership proof.
- **PARTIAL/PASS:** owner-facing projects/jobs/assets requests return HTTP 200 in the signed-in browser; payload correctness and operation semantics still need confirmation.
- **OPEN:** harmless owner data read and controlled synthetic create/update/delete round-trip with cleanup; live second-principal cross-workspace IDOR and private Blob/object denial; GitHub `main` branch protection/required-check verification or approved governance exception.
- The prior anonymous-denial tests remain valid and are complementary; they prove unauthenticated callers are denied, while this new evidence proves the signed-in owner session is accepted.

**Next user acceptance tasks**
1. In the signed-in Production app, confirm the Projects, Jobs, and Assets views actually render the expected records (or a valid empty state), not just HTTP 200.
2. If the app has a disposable test workflow, create one clearly synthetic test record, update it, then delete it; confirm cleanup. Do not use real teaching/project data.
3. Arrange an authorized second test identity and isolated second workspace for cross-workspace negative tests. Do not use or mutate real user data.
4. Verify `main` branch rules in GitHub Settings → Rules → Rulesets and Settings → Branches; report the required CI checks or approve an explicit governance exception.

**Checkpoint: Production owner session identity and membership are now LIVE VERIFIED from the user's browser; resource endpoint HTTP 200 statuses are visible but not yet semantically inspected; full P0 remains open for safe owner write/cleanup, two-principal isolation/private Blob, and branch governance.**

## Product vision lock — source-to-learning-experience production engine (14 December 2026)

**This is the product direction, not a claim that the full pipeline is already implemented.** The reference implementation and dossier are [CADAS G04-M01](https://github.com/saintmi/cadas-video-production/tree/main/production/chapters/mathematics/sd/g04-m01). Edu3D Studio must evolve beyond a generic HTML generator into an AI-directed multimedia learning production engine. The user expresses the desired learning outcome in ordinary language and can optionally add raw materials/references. The system, not the user, derives and manages the production settings.

### Reference-derived production model (G04-M01)
G04-M01 separates three key source dossiers:
- `references.md`: pinned authoritative sources, source mapping, scope boundaries, prerequisite context, and verification status.
- `raw-materials.md`: academic content, competencies, worked examples, methods, questions/answer keys, misconception patterns, hints, feedback, and student/teacher separation.
- `thematic-concept.md`: student-facing theme/story, character and conflict, session plan, video design, interactive practice mechanics, art direction, and accessibility requirements.
Its `chapter.json` links these dossiers and records chapter scope, production state, session architecture, and approval/audit gates.

For G04-M01 specifically, the student experience is themed as **“Operasi Arsip Rahasia: Buka Kode Kota Numeria”**. It maps scanner/rack/ordering/decomposition mechanics to number reading, place value, compare/order, and composition/decomposition. It plans three online session segments (6 + 5 + 6 minutes) plus one manual Teacher Clinic for this chapter. These are chapter-specific planning decisions and must not be generalized as fixed counts for every subject or chapter.

The chapter delivery invariant is: video demonstration embedded in the same integrated HTML lesson → a different guided HTML task immediately afterwards → staged hints → explanatory feedback → independent practice → transfer task. A teacher clinic uses saved evidence for diagnosis and intervention. Teacher answer keys/rubrics remain private and are removed from the student projection. Game rewards are motivational, not evidence of mastery. Timers are not used for initial concept introduction. The design also requires mobile/touch/keyboard support, visible focus, reduced-motion alternatives, captions/transcripts, and visual explanations that do not rely on color alone.

**Reference readiness caveat:** the G04-M01 README records the chapter as academic DRAFT/HOLD: final MP4/audio and verified YouTube publication are unavailable; academic audit/approval and other release gates remain outstanding. Its CI PASS is technical evidence only, not academic approval or a media release. Edu3D must preserve this distinction.

### Required end-to-end user journey
1. **One natural-language request:** user describes the goal, learners, desired outcome, constraints, and quality expectation in one prompt. Optional source intake accepts text, PDF/document, image, audio, URL, and structured chapter files where technically supported. Missing details are inferred conservatively and surfaced as draft assumptions, not forced into a settings form.
2. **AI source analyst:** extract and inventory all raw materials; identify source authority, version/commit, page/section anchors, rights/attribution and missing sources; distinguish facts, source statements, teacher-authored additions, and AI proposals.
3. **AI instructional architect:** create a traceable learning blueprint: scope/crosswalk, learning objectives, prerequisites, concept sequence, worked examples, assessment blueprint, misconceptions, differentiated practice, transfer tasks, and teacher-only answer/rubric data.
4. **AI thematic/art director:** propose an age-appropriate coherent theme, story, characters, visual system, interaction mechanics and accessibility plan. Each mechanic must serve a learning objective; visuals and gamification cannot substitute for conceptual evidence.
5. **AI production planner:** derive lesson/session segmentation, scripts, storyboards, shot lists, narration, captions, asset requirements, interactive HTML activities, question banks, hints/feedback and export/package plan. Session counts/durations are generated from the source scope and validated workload rules; never hardcode G04-M01's 3+1 schedule across all topics.
6. **Parallel production pipeline:** generate structured lesson content, safe HTML/Three.js scene data, student activities and question data, video/audio assets when provider capability is enabled, thumbnails/illustrations, and teacher resources. All artifacts share a single versioned chapter/project manifest and stable IDs.
7. **Automated QA and repair:** run schema/source traceability checks, item/answer verification, prerequisite and scope checks, answer-key leakage checks, cross-artifact ID/link/timing consistency, HTML sanitization/security, mobile/browser/accessibility checks, captions/media integrity and export reproducibility. Repair bounded failures automatically, rerun tests, and preserve logs.
8. **Integrated student experience:** deliver a single responsive learning module with video and transcript/captions, lesson content, embedded 2D/3D visualizations, guided practice, hint ladder, explanatory feedback, independent questions, transfer assessment, progress/resume and offline-capable export where feasible.
9. **Teacher/author review and release:** show a clean preview and a concise QA/review summary. Keep teacher keys/rubrics private. Release labels must distinguish generated draft, source-verified, academically reviewed, media-QA passed, approved and published. Human approval and real learner/pilot evidence are never fabricated by AI.
10. **Natural-language revision:** user can request "make it simpler", "change the theme", "add a simulation", "make the video shorter", or "add more challenging transfer questions". The AI updates only affected artifacts, revalidates dependencies and preserves prior revisions.

### UX contract — user must not configure the production system
- Primary interface is a single prompt/source drop-zone and a clear **Create learning experience** action.
- No required manual fields for output type, HTML structure, scene manifest, camera, model name, video count, technical format, prompt templates, or AI pipeline steps.
- Subject, grade, curriculum, audience, lesson count, theme, video segmentation, and output selection are auto-detected or proposed from user prompt and source dossier. Show assumptions only when materially uncertain and let the user correct them conversationally.
- Advanced controls belong in an optional collapsed expert/admin area, not the standard creation flow.
- Gemini API keys, model fallback, token budget, provider routing, retries, media tooling and storage are operator-managed server configuration. Users must never paste keys into the creation UI.
- The UI should communicate progress in meaningful production stages (source analysis → learning design → theme/storyboard → content/media generation → QA/repair → preview), with actionable errors rather than technical stack traces.
- The first useful result should be a complete reviewable draft; the system must not imply a final video exists until a real media asset has been rendered and passed media QA.

### Edu3D current-state gap (based on inspected main source)
- Current code has separate Gemini-backed `generate-project` and `generate-learning` endpoints, `regenerate-section`, TTS/voiceover handlers, a project manifest with HTML/learning/Three.js/video/YouTube output targets, and a safe student learning projection that strips answer keys/explanations.
- The current `generate-project` contract accepts title, brief, kind and audience, then asks Gemini only for 1–6 HTML pages using a narrow set of safe section types. It does not analyze chapter source dossiers or orchestrate a complete learning/video/interactive package.
- `generate-learning` separately requires title, brief, subject and grade and returns structured lessons/activities/questions; it does not on its own produce the G04-style source dossier, thematic concept, session delivery map, video assets, or integrated student chapter package.
- Current `HtmlStudioPanel` asks users to fill title, output kind, audience and brief; the learning flow separately asks subject, grade and optional curriculum. This is the wrong default UX for the requested vision.
- `.env.example` includes server-side `GOOGLE_API_KEY_1` and `GOOGLE_API_KEY_2`; their existence in the example file is not evidence that Production credentials are configured, reachable, quota-healthy, or successfully used. Verify provider readiness through a protected server-side health/generation test without exposing keys.
- Current project manifest can describe several output targets, but target types alone do not prove that full video production, durable rendering, captions, session orchestration, or release QA exists.

### Implementation workstreams and acceptance gates
| Workstream | Required implementation | Acceptance evidence |
|---|---|---|
| W1 Natural-language intake | Unified prompt + multi-source upload; AI intent/context extraction; assumption detection | User can provide one plain-language brief and optional source files; no mandatory technical settings |
| W2 Source dossier engine | Versioned sources, raw-material extraction, thematic concept and source mapping | Reproducible dossier with source anchors, provenance, rights and unresolved-source flags |
| W3 Learning design | Objectives, prerequisites, scope, methods, worked examples, misconceptions, question/answer blueprint, hint/feedback ladder, transfer | Every student-facing element maps to objective/source or is labeled original; answer verification and leakage tests pass |
| W4 Theme/story/art direction | Coherent learner narrative, visual language, interaction-to-objective mapping | Theme and mechanics remain consistent across lessons, video and HTML; age/accessibility review passes |
| W5 Multimedia planning and production | Per-session script/storyboard, shot list, narration, captions, media generation/rendering and playlist/package | Actual playable media files, duration, caption synchronization, media QA; no placeholder claimed complete |
| W6 Interactive learning runtime | Integrated HTML player with lessons, Three.js/2D, practice, hints, feedback, quiz, transfer and progress | Browser tests prove the whole learner journey, mobile/touch/keyboard/reduced-motion and safe offline export |
| W7 Orchestration and resilience | Durable jobs/queue, dependency graph, stage progress, retries, cancellation, checkpoint/resume, partial repair | Jobs survive request lifecycle, retry safely, show real progress and retain deterministic artifact lineage |
| W8 QA, governance and release | Academic/source checks, technical/accessibility/media QA, teacher/student separation, approval and release manifest | Fail-closed gates, reproducible evidence, role separation, no release on HOLD/PENDING gates |
| W9 Natural-language revision | Change request planning and dependency-aware regeneration | Targeted edits preserve unaffected artifacts and re-run impacted QA only |
| W10 Operator-managed AI | Gemini model discovery/default/fallback, key rotation, quota/error telemetry, server-side key security | Protected live provider smoke test + actual generation evidence; no secret in client bundle/logs |

**Non-negotiable release invariant:** technical CI PASS, AI JSON validity, or successful HTML rendering must never automatically imply source validity, academic approval, video/media availability, student outcome efficacy, or publication approval. Use explicit states and evidence references for each.

**Product direction locked:** Edu3D Studio is an AI-operated source-to-learning-experience production system. The user is a learning-product requester/reviewer, not a production technician.

## 13.62 — First implementation sprint: unified AI learning-experience blueprint (14 December 2026)

**Scope completed in code on `main`; verification is pending against the latest commit.** This is the first vertical slice toward the product vision in the preceding section.

### Changes committed
- Added `src/domain/learning-experience.ts`: strict normalization and validation for the composite learning-experience output. It validates the learning artifact through the existing normalizer, requires a source dossier and thematic concept, enforces three staged hints per session, bounds video/session counts and durations, checks unique IDs and validates video references.
- Added `src/server/ai/generate-experience.ts`: authenticated Gemini endpoint that accepts one natural-language production prompt and optional raw source text, then requests a structured package containing:
  - learning objectives, lessons, activities, questions and teacher-side answer explanations;
  - source scope, source basis, assumptions and verification needs;
  - thematic premise, learner role, guide character, visual direction and objective-linked interaction mechanics;
  - per-segment video plan and narration outline;
  - session delivery with distinct guided activity, independent practice, transfer task, three staged hints, explanatory feedback and evidence.
- Registered `POST /api/ai/generate-experience` through the existing `/api/ai/[action]` router. The endpoint uses the existing Neon principal authorization and server-side Gemini key rotation; it does not accept provider credentials from the browser.
- Added `generateLearningExperience` to `src/services/orchestrator.ts`.
- Added an AI Learning Experience Factory section to `HtmlStudioPanel`: one natural-language instruction, optional pasted raw-material text (up to 30,000 characters), and a single generation action. The generated blueprint populates the existing learning artifact and video storyboard draft, and displays the thematic concept, source assumptions/verification needs, interaction mechanics, video plan, and session flow.

### Exact code commits
- `0ac7162d669048667d12613507ab540cef2f1d65` — learning experience domain validator.
- `3aa11f42a957462f4355da7208c44363c7bc0448` — generation endpoint.
- `caf6904a198a98d835b45a7894bec5eadde4ceea` — API route registration.
- `c7979b3e1691b959a4a8db731693dbd91c62d2bd` — client service.
- `c9687c40a6363f300aa1102a74f976dded9c49d5` — initial UI.
- `c0beb62c79728cf99fe435683b22a9c59a3930d7` and `64dd5a96ef1076fe1e457208c78730bffd9a3ed9` — corrected server import paths.
- `47d9597656866d13969d76cab1e130e5c8e4c965` — raw-material text intake in UI.

### Verification state at this checkpoint
- Earlier CI run #427 exposed a TypeScript import-path error in the first endpoint revision. That path was corrected in a subsequent commit; do not count #427 as passing.
- Latest commit under validation: `47d9597656866d13969d76cab1e130e5c8e4c965`.
- CI run #429: queued/pending at the time this checkpoint was written. No PASS claim.
- Vercel Production deployment for the same commit: queued at the time this checkpoint was written. No READY or live-route claim.
- No authenticated live Gemini generation has yet been executed through this new endpoint. No media file has been rendered by this feature.

### Known remaining work — do not treat this slice as full vision completion
1. Run CI/typecheck/build and repair every failure; then verify the matching Vercel deployment and live authenticated route.
2. Add automated unit/contract tests for malformed output, duplicate IDs, missing video references, incorrect hint counts, answer leakage and untrusted source prompt injection.
3. Persist the composite dossier/theme/delivery metadata in a versioned project manifest; current UI stores the LearningArtifact and video storyboard in existing manifest fields, while the full composite blueprint is presently in client state.
4. Replace the old mandatory title/output-kind/audience/subject/grade form as the default creation experience. The new prompt-first section is additive at this stage; the legacy editor remains visible.
5. Add file intake and extraction for PDF/DOCX/PPTX/images/URLs with page/section provenance, rights and source anchors. Current first slice accepts pasted text only; it does not claim file parsing.
6. Add durable production job orchestration with stage-level progress, checkpoint/resume, retries and dependency-aware repair. A synchronous generation request is not a production queue.
7. Connect storyboard to actual video/audio generation and rendering, captions/transcripts, media integrity and playable asset storage. A generated storyboard is not a video.
8. Integrate a dedicated student runtime for embedded media, 2D/3D visualization, interactive questions, staged hints, feedback, progress/resume and student/teacher separation.
9. Implement fail-closed source, academic, accessibility, browser, media and release QA with evidence manifests and human approval gates.

**Checkpoint:** first source-to-learning blueprint vertical slice has been committed to `main`. CI #429 and its Production deployment are pending. The full multimedia production engine is still in progress; actual video rendering, durable orchestration, source-file extraction, full student runtime and persisted composite manifest remain open.


## 13.63 — Persisted learning blueprint and contract-test sprint (14 December 2026)

### Delivered on canonical `main`
- Extended `ProjectManifest` with optional `learningExperience` so the complete source dossier, thematic concept, video plan, delivery plan, and release-gate state can travel with the saved project rather than existing only in transient UI state.
- Added a manifest validation guard for the composite blueprint and its fail-closed release-gate invariant: all four gates must remain `pending` when a draft is saved. This does not mark academic or media approval.
- Updated the Studio panel to restore the composite blueprint when a saved project is opened, clear it when starting a new project, and include it in project-manifest saves and local draft recovery.
- Added domain contract tests covering valid normalization, forced-pending release gates, incorrect hint count, missing video references, duplicate IDs, and invalid video duration. Added the domain test glob to the CI test command.

### Commits
- `2be8d0bbf3ee5e43604a30483b86cd7a98e29d2d` — add composite blueprint field and manifest guard.
- `11379da236d95cc381b0048cd9caefee9e6ec9f1` — initial UI restore/save wiring.
- `7b92e6e8c081a4e5a88cd101dfe61f9772fccaf3` — complete manifest/local-draft persistence wiring.
- `cfdd763643c9ec4f0cfe592d2bceb1f8cc24bea4` — add blueprint contract tests.
- `6cc7ecf9e6836d329435ad519014ac4063978cbc` — include domain contract tests in `npm test`.

### Live and CI evidence at the start of this sprint
- CI #430 for roadmap commit `94110f47a4c964084d1eeecb44f9ac4017516393`: SUCCESS; both `validate` and `browser-e2e` jobs passed, including dependency security gate, API helper tests, typecheck, build and browser smoke tests.
- Vercel deployment `dpl_3zDy8NybQ1bAUGFF9Hnzpc8zeoBY` for that same commit: READY.
- Deployment root returned HTTP 200 with the Edu3D Studio HTML shell.
- `GET /api/ai/generate-experience` returned HTTP 405 and `Allow: POST`, confirming the route is deployed and method-restricted. This is not proof of an authenticated Gemini generation; that still requires a signed-in browser session and successful provider call.
- CI for the newly added persistence and contract tests has not yet been observed at the time this section is written. Do not treat the new sprint as verified until the latest main commit's CI is green.

### Remaining gaps and next marathon queue
1. Verify the latest CI on `main`; fix type/test/build failures before expanding scope.
2. Add explicit persistence round-trip tests for `learningExperience`, including project create, read, revision update and old manifests without the optional field.
3. Add student projection tests proving answer keys and teacher explanations never enter learner-facing HTML/runtime exports; audit generated pages because the current HTML conversion path must not leak teacher-only material.
4. Implement robust source intake for PDF/DOCX/PPTX/images and URL extraction with per-page/section provenance, attribution/rights and source-anchor validation. Pasted text alone is not the completed source engine.
5. Replace the additive factory UI as the default learning-creation flow with prompt-first intake; keep technical controls in an advanced/editor area.
6. Add durable stage orchestration with job records, retry/idempotency, cancellation, checkpoint/resume and honest stage-level progress.
7. Connect the storyboard to actual audio/video rendering, captions/transcripts, playable asset storage and integrity checks. A storyboard is not a media deliverable.
8. Build the learner runtime with integrated content, media, 2D/3D interaction, guided practice, staged hints, feedback, assessment, transfer task and progress/resume.
9. Add source/academic/accessibility/media/release QA evidence and role-separated teacher approval; all release gates remain fail-closed.
10. Run an authenticated production smoke test for the new endpoint without exposing or requesting bearer tokens, cookies or provider secrets in chat.

**Checkpoint:** the full blueprint now has a path into the durable project manifest and local draft recovery, and focused validator contract tests have been added. This sprint remains pending CI verification. No claim is made that file parsing, video rendering, durable job orchestration, the complete student runtime, or release approval is finished.


## 13.64 — CI repair and learner answer-key isolation (14 December 2026)

### Roadmap alignment
This sprint follows the existing W3 (Learning Design) and W8 (QA, governance and teacher/student separation) acceptance gates. It also closes the immediate verification blocker from 13.63 before moving deeper into source ingestion or media production. The sequence is intentional: persist the teacher blueprint, prove learner-safe projection, then expand intake and production.

### CI #436 failure and repair
- CI #436 (run `49292680881`) failed at TypeScript typecheck/build. API helper tests passed (84 tests), but the new domain test file was included in the application TypeScript compilation, Node test typings were not configured, a deliberately invalid hint fixture used an unsafe tuple cast, and the manifest validator did not narrow `releaseGates` before reading its keys.
- Corrected the test layout to JavaScript `.test.mjs` executed by the Node test runner, removed the TypeScript test file from the application compilation path, and retained the five contract cases in the domain test glob.
- Narrowed the release-gate object before reading its properties.
- Follow-up CI #440 for commit `fa74b0689f17dab2c27b26489e8418489087fb9d`: dependency security gate, API helper tests, typecheck and build passed. Browser E2E was still running at the last observation. This is a partial green result, not a complete CI PASS.

### Security issue found and fixed
- Audit of `src/services/html-renderer.ts` found that static learner HTML included `correctAnswer` and teacher `explanation` in DOM data attributes, then used browser-side JavaScript to grade responses. This exposed the answer key to anyone inspecting the exported HTML, despite the separate learner projection helper.
- Removed answer and explanation data attributes and removed client-side self-grading from the static export. The student package still displays the questions and answer controls, but now tells learners to submit/discuss their work with a teacher for review. Static offline HTML cannot securely conceal an answer key while also performing trusted grading entirely in the same browser; trusted automatic grading belongs in an authenticated server/runtime path.
- Added `src/services/html-renderer-security.test.mjs` to assert that prompts remain visible while known answer keys, explanations and teacher-only data attributes do not appear in the learner HTML.
- The learner-safe export change is committed separately and must pass CI before it is considered verified.

### Commits in this continuation
- `d04f5f826f1f7bfe8c8b16a175c5a934288e8f25` — move contract tests to JavaScript test runner.
- `041cd5a00b2edc2ee5d5e3da3f1341c63af1c449` — update the test command glob.
- `e8186ef081c3935d8d7187004a73bca8b6392028` — narrow manifest release-gate validation.
- `fa74b0689f17dab2c27b26489e8418489087fb9d` — remove TypeScript test from application compilation.
- `fbaf116bc697a4f8e37064ac24af6d71c59f44b3` — remove answer-key leakage from student HTML export.
- `5cc07e27428d938a7df07be4959447965e57f14f` — add learner HTML leakage regression test.

### Next work, still ordered by the roadmap
1. Verify full CI including browser E2E for the latest commit; repair any failures and update this checkpoint with final evidence.
2. Add server persistence round-trip tests for blueprint create/read/revision and backward compatibility for manifests without `learningExperience`.
3. Keep teacher answer keys only in teacher-authorized views and introduce a trusted grading endpoint/runtime before restoring automatic scoring for students.
4. Implement source file intake and extraction with page/section provenance, attribution, rights and source anchors.
5. Convert prompt-first intake into the default creation flow.
6. Implement durable job orchestration with retry/idempotency, cancellation and checkpoint/resume.
7. Implement actual video/audio rendering and caption QA; storyboard alone remains a planning artifact.
8. Build integrated student runtime and accessibility/browser evidence.
9. Maintain fail-closed source, academic, media and teacher approval gates.

**Checkpoint:** the latest observed validate/build jobs passed on CI #440, but its browser E2E was still running; the answer-key isolation fix and regression test were committed after that run and therefore require a newer CI run. No claim is made that the latest security change has passed CI, nor that static HTML has trusted automatic grading.


## 13.65 — CI follow-up and regression alignment (14 December 2026)

### CI progress checked
- CI #443 (run `49293654522`) completed with failure in API helper tests; 82 of 85 tests passed.
- The three failures were all outdated assertions in the static HTML renderer tests after the intentional security change:
  1. A broad `/4000/` assertion matched an unrelated substring in rendered HTML rather than a specific answer payload.
  2. A legacy test expected the former local auto-grading button/score behavior, which was intentionally removed because it exposed answer keys in learner HTML.
  3. A legacy test expected browser-side grading feedback and answer-bearing DOM data, also intentionally removed.
- The renderer's intended behavior remains: learner prompts/options are exported, answer keys and teacher explanations are not embedded, and completion is acknowledged without claiming a trusted score.
- Updated regression tests to assert the new security contract and preserve prompt/option visibility. Follow-up commit: `0ed8b91fb30f91745ee08cac8bd395c6e9d5a835`.
- CI #446 (run `49294552781`) was queued/pending for that commit at the time of this update. No green claim yet.

### Work performed during this continuation
- Inspected the private Vercel Blob-backed project CRUD endpoint. It validates the entire manifest on create/update and validates stored manifests on read; the composite blueprint is therefore covered by the manifest validator at the persistence boundary.
- Confirmed that the static HTML export was a separate learner delivery path and required its own explicit security regression test; the domain-level learner projection alone did not protect that export.
- No database schema change or destructive storage migration was needed for this work.

### Next marathons
1. Complete CI #446 and fix any remaining test, typecheck, build or browser E2E failures.
2. Add project API persistence tests for create/read/revision round-trip of `learningExperience`, including legacy manifests where the optional field is absent. Test through mocked private Blob operations and principal authorization; do not write synthetic data to production user storage.
3. Add a server-authorized grading workflow so students can submit answers without shipping teacher keys to the browser; keep the current static export as teacher-reviewed practice.
4. Implement controlled source file intake and extraction (PDF, DOCX, PPTX, images and URLs), including MIME/size validation, malware-safe handling, page/section anchors, rights/attribution and source provenance.
5. Convert the prompt-first factory into the default creation path while preserving an advanced editor for technical controls.
6. Add durable production job state, idempotency, retry, cancellation and checkpoint/resume.
7. Connect storyboard to actual audio/video rendering, captions/transcripts, asset storage and media QA.
8. Complete integrated learner runtime, accessibility and teacher approval/release gates.

**Checkpoint:** the CI #443 failures were traced to three stale renderer tests, not to the typecheck/build path. Those assertions have been updated. CI #446 is pending; the latest answer-key isolation work is not yet declared verified.


## 13.66 — Blueprint persistence round-trip regression coverage (14 December 2026)

### CI #443 → #446 follow-up
- CI #443 failed with 3 stale HTML renderer assertions after the deliberate removal of client-side answer-key grading. The failure report identified:
  - a broad numeric regex that matched unrelated output;
  - an expectation for the removed local auto-grading button/score;
  - an expectation for answer-bearing DOM data and old feedback text.
- Updated the renderer tests to reflect the security contract: questions/options remain available to learners, teacher keys/explanations are absent from exported HTML, and completion does not claim a score.
- Corrected the regression fixture so teacher-only explanation text is unique and cannot be confused with visible question text.
- CI #446 was queued when last checked; the latest renderer-test correction and roadmap update generated subsequent runs. Do not infer a pass from queued state.

### Persistence coverage added
- Added `src/domain/project-manifest-learning-experience.test.mjs`.
- Test 1 creates a complete normalized learning blueprint, assigns it to a project manifest, validates it, JSON-serializes/deserializes it (the same representation boundary used by private Blob storage), validates the restored manifest and checks that thematic metadata and pending release gates survive.
- Test 2 confirms backward compatibility: legacy manifests with no optional `learningExperience` still validate.
- This is a manifest serialization/validation round-trip test. It does not replace a full API integration test against mocked Vercel Blob `POST/GET/PATCH` or a production storage write.
- Test commit: `4714585e2ae6f1dac3ff77f39d6eb4e9c4a6e14d`.

### Current verification
- CI #448 (run `49294765093`) was queued/pending for the persistence-test commit at the time this section was written.
- The security change is implemented, but it remains subject to passing the latest CI and browser E2E.
- No production deployment or authenticated Gemini generation is claimed for these newest commits.

### Next execution queue
1. Poll CI #448 and its successor for full API tests, typecheck, build and browser E2E; fix failures before expanding.
2. Add API-level tests around private Blob project create/read/revision update using isolated mocks, including authorization and optimistic revision conflict behavior.
3. Add server-authorized grading submission with role-checked teacher key retrieval and no answer material in learner responses.
4. Build source intake with strict file type/size validation and extraction adapters for PDF, DOCX, PPTX, images and URLs; attach page/section provenance, source attribution/rights and unresolved verification flags.
5. Make prompt-first intake the default user journey.
6. Implement durable production jobs, checkpoint/resume, retries, cancellation and idempotency.
7. Implement real video/audio render, captions/transcripts and media QA.
8. Integrate the student runtime, accessibility tests and fail-closed academic/teacher release workflow.

**Checkpoint:** manifest-level persistence round-trip and legacy compatibility tests are now committed. API-level Blob persistence tests and all later production workstreams remain open; CI #448 is pending.


## 13.67 — Learner-safe renderer regression and browser backtest (14 December 2026)

### Perbaikan berdasarkan CI #449
- Memperbaiki security assertion yang sebelumnya melarang substring `4000`, padahal nilai tersebut memang merupakan opsi jawaban yang harus tetap terlihat oleh siswa. Pengujian kini memastikan opsi tetap tampil, sementara jawaban asesmen yang tidak ditampilkan sebagai opsi dan metadata kunci jawaban tidak ikut diekspor.
- Memperbarui assertion sanitasi HTML agar memverifikasi bahwa payload XSS dibuang dan tidak dieksekusi, bukan mewajibkan payload berbahaya dipertahankan sebagai teks.
- Memisahkan visibilitas opsi `Air` dari pemeriksaan kebocoran answer key. Opsi tetap tampil, sedangkan atribut/data jawaban guru tetap dilarang.
- Memperbarui browser E2E agar menguji alur siswa yang benar: mengisi latihan, menyelesaikan formulir, menerima pesan untuk menyerahkan/mendiskusikan pekerjaan dengan guru, dan tidak menerima skor atau umpan balik penilaian lokal.
- Tidak mengembalikan client-side grading atau answer key ke HTML siswa.

### Backtest dan verifikasi
- Menjalankan ulang GitHub Actions pada commit perbaikan: API/helper tests, typecheck, build dan browser E2E.
- Penerimaan sprint mensyaratkan seluruh job wajib selesai sukses; kegagalan Vercel rate-limit dicatat terpisah dari hasil validasi aplikasi.
- Tidak ada data produksi, private Blob, atau Neon yang diubah oleh pengujian renderer ini.

**Status:** perubahan pengujian dan browser acceptance diperbarui. Hasil backtest final menunggu GitHub Actions untuk commit ini; tidak ada klaim PASS sebelum run selesai.


## 13.68 — Pause automatic Vercel Git deployments and close renderer backtest (14 December 2026)

### Deployment quota protection
- Menambahkan `vercel.json` dengan `git.deploymentEnabled: false` untuk menghentikan deployment otomatis yang dipicu push/PR dari Git pada semua branch. Deployment manual tetap menjadi jalur eksplisit bila diperlukan.
- Percobaan mengubah deployment policy lewat Vercel Project API ditolak dengan `403 pro_plan_required`; deployment policy API hanya tersedia pada paket Pro/Enterprise. Karena itu konfigurasi repository (`vercel.json`) dipilih sebagai mekanisme yang didukung dan tidak mengubah konfigurasi produksi/domain/secret.
- Catatan penting: konfigurasi repository berlaku setelah commit ini diproses oleh integrasi Vercel; verifikasi bahwa check Vercel tidak lagi memulai build otomatis dilakukan pada event Git berikutnya. Menonaktifkan otomatisasi tidak menghapus kuota yang telah terpakai dan tidak menjamin waktu reset kuota; reset mengikuti periode/batas Vercel.

### Backtest renderer
- CI #450 (run `49301174510`, commit `970b43b36c9b184712ed6ed6eb92ae6e352cabe0`) selesai: job `validate` PASS (dependency security gate, API/helper tests, typecheck, build) dan job `browser-e2e` PASS (install Chromium, build aplikasi, browser smoke tests).
- Satu status check eksternal `Vercel` tetap FAILURE dengan pesan deployment rate limited; ini bukan kegagalan unit/API/typecheck/build/browser. Deployment otomatis kini dinonaktifkan di repository agar event Git berikutnya tidak memicu build Vercel.
- PR #1 memuat renderer assertions, browser E2E, roadmap, dan konfigurasi Vercel. PR belum digabung saat checkpoint ini ditulis.

### Next actions
1. Pastikan run CI baru yang dipicu pembaruan PR tetap lulus dan verifikasi tidak ada deployment Vercel otomatis baru.
2. Merge PR #1 setelah required checks yang relevan lulus; jangan mem-bypass ruleset.
3. Verifikasi `main` berisi perubahan dan hapus branch kerja sementara setelah merge.
4. Lanjutkan API-level private Blob CRUD/revision tests dengan mock terisolasi; jangan menulis data uji ke storage produksi.
5. Lanjutkan pengujian isolasi workspace menggunakan identitas kedua yang sudah tersedia, tanpa meminta kredensial/OTP dan tanpa operasi destruktif.

**Checkpoint:** CI #450 seluruh job aplikasi PASS; Vercel deployment check gagal karena limit dan kini sedang ditangani dengan mematikan Git auto-deploy. PR #1 masih terbuka; `main` belum memuat perubahan PR ini.


## 13.69 — CI #452 green and learner projection regression coverage (14 December 2026)

### Verification
- CI #452 (run `49302156392`, PR head `c66b9a1227ee66b7cfddb7e041cd3e6a3288149c`) completed successfully:
  - `validate`: dependency security gate, API/helper tests, TypeScript typecheck and production build all PASS.
  - `browser-e2e`: Chromium setup, application build and browser smoke tests all PASS.
- The green run verifies the six-commit PR head before the additional learner-projection unit test below. The new test requires its own follow-up CI run.
- The PR merge attempt was rejected by GitHub with HTTP 405 because repository rules require approval from someone other than the last pusher. No ruleset bypass was attempted. The code remains on the PR branch and is not yet active on `main`.

### Additional regression coverage
- Added `src/domain/project-learning-student.test.mjs` to verify answer keys and teacher explanations are removed from both nested lesson activities and assessment questions.
- The test also verifies the learner projection copies arrays so learner-side mutation cannot alter teacher source data.
- This is domain-level projection coverage. It does not substitute for an authenticated API test or a browser test using two real workspace identities.

### Vercel auto-deployment guard
- Vercel project `edu3d-studio` accepted an Ignored Build Step command that exits successfully for Git-triggered builds and allows non-Git/manual CLI deployments to continue.
- Repository `vercel.json` also sets `git.deploymentEnabled: false` on the PR branch.
- The Vercel project read-back still shows the existing READY deployment and domains. No production deployment was created by the configuration update.
- Treat Git auto-deploy as configured off, but continue to verify deployment history after future Git events; do not use a new production deployment as a test.

### Remaining critical work
1. Run CI for the newly added learner-projection test and repair all failures.
2. Obtain independent approval for PR #1, then merge without bypassing repository rules. If the second account is not connected to the review workflow, the repository owner must approve from that account.
3. Add isolated API-level tests for private Blob project POST/GET/PATCH/history, ownership stamping, cross-workspace denial, revision conflicts and malformed manifests. Tests must mock Blob operations and never write to production storage.
4. Exercise authenticated workspace isolation using the second account after the code is merged; do not ask for or transmit passwords, OTPs, cookies or bearer tokens in chat.
5. Convert prompt-first intake to the default user flow; implement validated file/URL extraction with page/section provenance, rights and attribution.
6. Add durable generation jobs with idempotency, retry, cancellation and resume.
7. Connect storyboard to actual audio/video rendering, captions, playable assets and media QA.
8. Complete learner runtime and role-separated teacher review. Academic/source/media/teacher release gates remain fail-closed.

**Checkpoint:** CI #452 is fully green for its commit. The new learner-projection test is added but pending CI. PR #1 is blocked by mandatory independent approval. API Blob integration tests, real second-identity UAT, source extraction, durable jobs, rendered media and full learner runtime remain unfinished; no application-final or production-release claim is made.


## 13.70 — Reconciliation applied and initial F0/F1 remediation (14 December 2026)

### Roadmap reconciliation
- Added the authoritative reconciliation section at the top of this roadmap, based on the independent Edu3D reconciliation report.
- Consolidated the product definition: creator-authored standalone HTML/ZIP, Three.js as the visual/interactive engine, and offline learner runtime without student accounts or server-side grading in the core product.
- Added the CR-01..CR-25 blocker register and dependency-aware F0–F7 plan.
- Explicitly distinguished main CI #449 failure from PR #1 CI #452 success. PR CI is not evidence that main is green.
- Preserved historical execution notes below the authoritative section.

### Source changes on the existing PR branch (not yet on main)
- Sanitized Gemini generation, TTS and voiceover provider errors: provider response bodies are no longer echoed to clients; stable messages are returned and status/model diagnostics are logged server-side.
- Added media-signature validation for PNG, JPEG, WEBP, WAV, MP3, MP4 and GLB uploads; API rejects a declared media type that does not match the uploaded bytes with HTTP 415.
- Added unit coverage for matching and mismatching file signatures.
- Removed the unrelated `cadas-voice-studio-main.zip` archive from the repository branch and added it to `.gitignore`.

### Changed files
- `docs/ROADMAP.md`
- `src/server/ai/generate.ts`
- `src/server/ai/tts.ts`
- `src/server/ai/voiceover.ts`
- `api/_lib/assets.ts`
- `api/assets.ts`
- `api/_lib/assets.test.mjs`
- `.gitignore`
- Deleted `cadas-voice-studio-main.zip`

### Verification and release status
- Earlier PR CI #452 passed for PR head `c66b9a1227ee66b7cfddb7e041cd3e6a3288149c). It does not cover the changes in this section.
- The roadmap reconciliation and new source changes require a fresh CI run on the resulting PR head. Do not claim tests passed until that run completes.
- These commits are on the already-existing PR branch `fix/learner-safe-renderer-backtest`; they are not yet on `main`.
- No Vercel deployment, production database write, Blob write, or migration was performed.
- PR #1 still requires independent approval under repository governance. No ruleset bypass was attempted.

### Next execution
1. Verify fresh CI for this exact PR head; fix all test/typecheck/build/browser failures.
2. Complete F1 rate limiting and CSP/security-header work with separate studio/export policies and compatibility tests.
3. Make prompt-first the default creation flow and remove misleading dead controls.
4. Add isolated private Blob API POST/GET/PATCH, ownership and revision-conflict tests.
5. Merge PR #1 only after independent approval; then verify main CI and the auto-deploy guard.


## 13.71 — Post-remediation checkpoint (14 December 2026)

- Latest roadmap update on the existing PR branch: `0f49bddfab6bae4de14c3410d6e2ba8d0caaaee8`. The source remediation commits are listed below.
- Included source commits: provider error sanitization (`522ca80`, `667ee83`, `c4623f1`); unrelated archive removal and ignore rule (`4be1463`, `1ee0389`); media signature validation and API enforcement (`fcbeb67`, `8946672`); media-signature regression tests (`d503ca5`).
- Main remains at `99bd0e592ba43422db8a94ffd3b1a45b811cae82`; main CI #449 remains failed until PR #1 is independently approved and merged.
- PR CI #456 completed successfully for the earlier reconciliation-only commit `b1f247b11029681e5855826fadc03c90694af0c0`. It does **not** cover the later security/storage source changes listed above.
- No CI run was returned for the latest remediation head at this checkpoint. Therefore provider sanitization, magic-byte validation, and their new tests are **IMPLEMENTED / TEST PENDING**, not TESTED.
- Direct update to `main` was rejected by GitHub repository rules: “Changes must be made through a pull request.” The work is therefore staged on the already-existing PR #1 branch; no new branch was created and no ruleset was bypassed.
- No deployment, production DB mutation, private Blob write, or migration was performed.

**Next gate:** obtain independent PR approval, merge PR #1 without bypass, then run/verify CI against the resulting exact `main` SHA. If the latest PR head has not triggered CI, a repository owner must trigger the workflow through the normal GitHub Actions path; do not count CI #456 as verification of later commits.

---

# AUDIT FOLLOW-UP — 15 DECEMBER 2026

**Scope:** Independent audit findings supplied on 15 December 2026, reconciled against the current GitHub PR branch and hosted CI. This entry supersedes older status statements only where the exact commit and evidence below are newer.

## Verified repository and CI state

- Main remains at `99bd0e592ba43422db8a94ffd3b1a45b811cae82` in the audited comparison; its recorded push CI run `49294847078` failed.
- PR #1 targets `main`; its observed head at audit time was `993c4cf7e0b6ac122ea1195b07f4ef601fd19cdd`, with 37 commits and merge state `blocked`. Branch protection / independent review remains a merge gate.
- Hosted PR CI run `49388874614` for `993c4cf7` completed successfully. This run is distinct from earlier successful run `49341668639` for `1f8f9c44`.
- The provider-error regression test was strengthened: `api/_lib/provider-errors.test.mjs` imports the actual `classifyProviderError`, `throwProviderError`, and `isProviderError` helper from `api/_lib/provider-error.ts`. The helper is shared by generate, TTS, and voiceover handlers. This supersedes the earlier contract test that duplicated hard-coded messages and regexes.
- The first attempt at this helper test used TypeScript casts in a `.mjs` file and failed CI. Commit `993c4cf7` removed the invalid syntax; hosted PR CI then passed. Do not describe the failed intermediate attempt as a current failure.

## Audit findings retained as open until independently resolved

1. **Database schema reproducibility:** the independent audit found no versioned SQL migration files in the repository, while runtime code queries `workspaces` and `workspace_memberships`. Add a baseline only after read-only schema introspection of the actual Neon database; do not invent DDL or apply production changes as part of this task.
2. **Authorization model:** current owner/admin role mapping and single configured workspace do not establish per-user project isolation. Product must explicitly choose single-admin trial scope or implement and test resource ownership / multi-teacher isolation before claiming multi-tenant readiness.
3. **Lint/static analysis:** no lint script or ESLint CI gate was present in the audited package/workflow. Add a minimal compatible lint gate after reviewing current source conventions and ensure it runs in CI.
4. **Repository hygiene:** unrelated `cadas-voice-studio-main.zip` was identified at repository root on the audited main commit. It is absent from the current PR branch (fetch returned 404), so do not create a redundant deletion commit there. Verify its status again after PR merge.
5. **Bundle size:** the independent audit measured a 939.03 kB main JS chunk on its audited source. Re-measure after lazy-loading auth and Three.js editor; do not claim a reduction without build evidence.
6. **Source ingestion:** PDF/DOCX/PPTX/URL ingestion remains unimplemented in the audited source. Treat each adapter as a product deliverable with bounded parsing, MIME/size checks, provenance, and tests.
7. **Multimedia and collaboration:** YouTube, Canva, durable MP4 rendering, and collaboration remain core product commitments under the vision above. Current audit found no live integration/worker implementation; do not mark these complete based on UI, data model, mocks, or credentials alone.
8. **Learner grading:** exported learner HTML intentionally avoids answer-key disclosure and local trusted grading. A trusted grading path remains a separate capability requiring server-side answer-key protection.

## Execution order and acceptance evidence

- **F0:** get the corrected PR reviewed and merged through normal branch protection; add lint and blocking CI coverage. A green PR run does not make main green before merge.
- **F1:** inspect live Neon schema read-only; record a versioned baseline migration only after matching actual DDL; decide and test the ownership model with at least two distinct principals. No production migration is authorized by this roadmap entry.
- **F2:** lazy-load auth and Three.js editor; add one non-text source-ingestion adapter with provenance and malformed/oversized input tests; verify bundle size from CI output.
- **F3+:** implement durable job orchestration, MP4 rendering, YouTube/Canva provider workflows, collaboration, and learner runtime against the multimedia product vision. Use explicit external-provider and worker-hosting dependencies; no placeholder is considered live functionality.

## Release decision

**NOT READY for production.** The successful PR CI is evidence for the exact tested PR commit only. It does not resolve merge approval, production deployment, live Neon/Blob acceptance, multi-principal authorization, browser/device UAT, or the unimplemented multimedia and collaboration capabilities. Vercel automatic deployment remains disabled; no deployment or production database/storage mutation is authorized by this audit.


# AUDIT FOLLOW-UP — ZEN AI SESSION 2 RECONCILIATION — 15 DECEMBER 2026

## Verified status
- PR #1 remains OPEN and unmerged.
- Commit 8f116bd1632cb89157dd64f3e6ddc62e424ecf61 is present on the PR branch.
- The latest audited branch HEAD is 9776eabbda8662e7875539892069773aeed8c88a (roadmap reconciliation commit).
- GitHub Actions run 49389805067 for that HEAD completed SUCCESS: validate and browser-e2e both succeeded. This verifies the branch snapshot at that SHA, including its ancestors; it does not establish a live YouTube integration or production deployment.
- Vercel automatic Git deployment remains disabled in vercel.json. No deployment, Neon mutation, migration, or private Blob write was performed.

## Additional implementation findings from review

### Learner/export CSP — IMPLEMENTED, SECURITY REVIEW REQUIRED
- The regular learner HTML renderer emits a CSP meta element. Its policy includes default-src 'self', script-src/style-src with 'unsafe-inline', connect-src 'none', object-src 'none', base-uri 'self', frame-ancestors 'none', and form-action 'none'.
- The current CSP tests mostly assert that directive strings occur in the constant; they do not verify browser enforcement or all export entry points.
- Important limitation: frame-ancestors is not enforced when delivered through a CSP meta element. Therefore the current meta tag does NOT prove anti-framing/clickjacking protection for downloaded static HTML. Server response headers are required for that control; static offline files need a separately documented threat model.
- renderProjectSiteFiles also creates a fallback index.html when no root page exists, and the generated Three.js scene viewer is a separate HTML document. These paths must be audited for consistent policy and compatibility. The current evidence does not prove every exported HTML entry point has CSP.
- 'unsafe-inline' is a deliberate compatibility compromise for renderer-authored inline practice code, but weakens script-src against any future HTML injection. Prefer nonces/hashes or externalized trusted scripts where feasible; do not claim strict CSP while it remains.
- Do not add restrictive Studio-wide CSP until actual Neon Auth, YouTube, Canva, media, and Three.js origins and flows are inventoried and browser-tested.

### YouTube adapter — CONTRACT/MOCK ONLY, NOT LIVE
- src/domain/youtube-adapter.ts explicitly labels the integration PLANNED / NOT LIVE VERIFIED; actual Google OAuth client, consent configuration, and authorized channel are absent.
- The mock implementation has a tenant-scope mismatch: completeOAuth stores the connection under the hard-coded key 'mock-workspace', and upload reads that same key, while getConnectionState/disconnect accept arbitrary workspaceId values. The current interface also does not carry workspace identity through OAuth completion or upload. This is insufficient evidence for per-workspace isolation.
- The mock's completeOAuth only rejects a mismatched state when expectedState is truthy; it can accept completion without a prior initiateOAuth call. Authorization code is not validated, as expected for a mock, but tests must not be described as validating real OAuth security.
- Before implementation, revise the contract to bind OAuth state and workspace identity end-to-end, reject missing/expired/replayed state, and test two workspaces for isolation. Keep credentials/tokens server-side. Then implement a real provider adapter only after OAuth credentials and a test channel are available.

## Required next work
1. Fix and test learner export CSP coverage across normal pages, fallback index, and scene viewer; distinguish browser-enforced response-header controls from meta-supported directives. Add browser tests that assert actual behavior rather than regex-only presence.
2. Correct YouTube adapter workspace scoping and OAuth state lifecycle in the contract/mock; add two-workspace isolation and missing/replayed-state tests.
3. Add Studio CSP only after enumerating required origins and proving auth, Three.js, media, YouTube, and Canva flows still work.
4. Continue Canva adapter contract, MP4 render-job contract, and distributed rate-limit design as separate tested workstreams; none is live/production-ready yet.
5. Keep PR #1 behind normal independent review and repository branch protection. Do not merge or bypass governance.

## Release status
NOT READY for production. CI is green for the audited branch SHA, but the CSP coverage/enforcement gaps, YouTube mock contract defects, external integration credentials, MP4 worker, collaboration, and live UAT remain open. Vercel deployment remains intentionally disabled pending explicit authorization.


# MARATHON IMPLEMENTATION — 15 DECEMBER 2026

## Changes in this implementation batch — CI pending
1. Learner export CSP: apply a meta-compatible policy to every generated HTML file (including fallback index and scene viewer); allow same-origin fetch for local Three.js scene manifest. frame-ancestors was removed from meta CSP because browsers ignore it there; hosted anti-framing remains the responsibility of HTTP response headers. Inline script/style allowance remains a compatibility compromise.
2. YouTube mock contract: workspace scope is passed through OAuth initiation, completion, and upload; state is required, workspace-bound, expires, and is single-use. Tests cover cross-workspace access, expiry, replay, and disconnect scope. This is not live Google OAuth.
3. Studio CSP: deliberately not enabled because actual Neon Auth, media, YouTube, Canva, and Three.js origins have not been verified against a browser run. Existing API-only CSP remains unchanged.
4. Canva adapter contract/mock and workspace isolation test added. Live OAuth and provider API calls remain unimplemented.
5. MP4 render-job contract/mock added: per-workspace idempotency, workspace-scoped reads, bounded output profile, monotonic progress, and guarded terminal transition. Production durable queue, worker, private output storage, and signed downloads remain unimplemented.
6. Distributed rate-limit interface and in-memory test double added. It is not distributed enforcement; production needs an atomic shared store adapter and multi-instance tests.

No production deployment, Neon mutation, migration, or Blob write was performed. Automatic Vercel deployment remains disabled. CI must pass on the exact new head before these changes are marked TESTED. PR #1 still requires independent review and normal branch protection. Product release remains NOT READY.


## CI remediation note — 15 December 2026
- First CI attempt for the implementation batch (run 49392725522, initial head 1ea6c74c) failed in unit tests and browser build because the generated Three.js viewer template literal had an invalid opening delimiter.
- Corrected the viewer HTML string delimiter in commit 163a480b6816084cb30aaebe9599bc592d4cf38b and added explicit TypeScript result annotations in the YouTube mock in commit 29d7dd193a05721d68617c5c8235f9e57e75945f.
- CI for the corrected HEAD has not yet been returned by GitHub at this checkpoint. Do not mark this implementation batch TESTED until validate and browser-e2e pass on the exact current HEAD.


## MP4 WORKER IMPLEMENTATION — 15 DECEMBER 2026

- Added `worker/mp4-worker.mjs`: a separate Node worker process using Neon Postgres row-lock claiming (`FOR UPDATE SKIP LOCKED`), worker leases/heartbeats, bounded retries, FFmpeg subprocess execution without a shell, private Blob output, temporary-file cleanup, and shutdown handling.
- The first rendering profile produces a storyboard title-card MP4 (H.264/yuv420p) from the versioned project storyboard. It does **not yet** render Three.js scene frames, synthesize narration, mix audio, or burn captions; those remain subsequent worker capabilities, not implied by this first functional slice.
- Added `api/mp4-render.ts` for authenticated, workspace-scoped enqueue/status operations. It snapshots the exact project revision/storyboard into the durable queue and uses workspace-scoped idempotency.
- Added unapplied schema `db/migrations/20261215_mp4_render_jobs.sql`. It is committed only; no database migration was executed. The worker must not be started until this schema is reviewed and applied in an isolated database.
- Added `npm run worker:mp4` and worker contract tests.
- Runtime requirements: Node.js 22+, FFmpeg with libx264 and drawtext enabled, a compatible font file, `DATABASE_URL`, and `BLOB_READ_WRITE_TOKEN`. Run as a persistent worker service/container, not as a Vercel request function.
- Security/consistency gates: workspace ID and manifest revision are rechecked before rendering; only private output is written; request payload is bounded; output MP4 signature and size are checked.
- Status: IMPLEMENTED IN REPOSITORY; CI NOT YET VERIFIED; DATABASE MIGRATION NOT APPLIED; WORKER NOT RUN; NO MP4 ARTIFACT GENERATED.
- Known next increments: durable cancellation endpoint, signed/private download route, actual scene-frame renderer, narration/audio mix, captions, quota enforcement, and isolated end-to-end acceptance with FFmpeg.


### MP4 worker hardening follow-up — 15 December 2026

- Latest worker hardening commit: `195aaee8e5bb7ed82f0967050952bff3524d686f`.
- Corrected FFmpeg text/concat newline handling; queue claiming now uses `LIMIT 1 FOR UPDATE SKIP LOCKED`; failed jobs release their lease and use bounded exponential retry delay.
- PR #1 head at this update: `195aaee8e5bb7ed82f0967050952bff3524d686f`. GitHub returned no Actions workflow run and no commit status for this exact SHA. Therefore worker/API tests, TypeScript, build and browser CI remain **UNVERIFIED**.
- No FFmpeg process was run, no MP4 file was generated, no migration was applied, and no Vercel deployment was started.


- Queue API follow-up: reuse of an idempotency key with a different project/revision/render payload now returns HTTP 409 rather than silently returning an unrelated existing job. Commit: `c977971b94c7a71f85ebbfd014c8048e6c7e1199`.


### MP4 lifecycle and CI remediation — 15 December 2026

- Added queued-job cancellation in `DELETE /api/mp4-render?id=...`. Cancellation is intentionally limited to queued jobs; processing-job cancellation returns HTTP 409 until cooperative FFmpeg termination is implemented.
- Added `GET /api/mp4-render-download?id=...`: requires an authenticated principal, workspace-owned succeeded job, canonical workspace/job output path, private Blob read, recorded byte-length match, MP4 `ftyp` signature, and attachment response.
- Added lifecycle contract tests in `api/mp4-render-lifecycle.test.mjs`.
- Hardened worker request validation to strict UUID project IDs and positive integer manifest revisions.
- CI run #498 / `49438810122` failed on earlier head `f311a7b2...`: 2 CSP tests used invalid Project Manifest fixtures; TypeScript errors in the Canva and MP4 mock adapters. These are corrected in commits `e7330904...`, `3a33c13e...`, and `473cd3a4...`.
- CI run #499 / `49453741769` was triggered for `473cd3a4...`; it was in progress at last check. Subsequent lifecycle changes are newer than that run and do not yet have CI evidence.
- Current implementation remains a storyboard title-card renderer. It does not yet capture actual Three.js scene frames, mix narration/audio, generate captions, or cooperatively stop a running FFmpeg process.
- No database migration has been applied, no worker process has been started, no MP4 has been generated, and no Vercel deployment or production write has occurred.


### MP4 worker lifecycle completion increment — 15 December 2026

- Added `DELETE /api/mp4-render?id=...` for workspace-scoped cancellation of queued jobs. Processing jobs return 409 because FFmpeg process cancellation is not yet cooperative; this avoids falsely reporting a running job as cancelled.
- Added `GET /api/mp4-render-download?id=...` for authenticated downloads. It checks job ownership, succeeded status, canonical private Blob path, recorded size, and MP4 container signature before returning an attachment.
- Added `api/mp4-render-lifecycle.test.mjs` contract tests for cancellation and download authorization.
- Tightened worker validation to strict UUID project IDs and positive integer manifest revisions.
- CI run #499 (`49453741769`) proved browser build and browser smoke tests PASS, but `validate` still failed one CSP test because the nested-route fixture dropped required `content.tags`. Fixed by preserving the rest of the valid content object in commit `2f9e0e2e26b9504b701c7ea40be69bb369d291c1`.
- Latest commit after lifecycle additions and this roadmap note requires fresh CI. No CI PASS is claimed for that exact HEAD until both jobs complete.
- Current MP4 renderer still emits storyboard title cards, not animated Three.js scene captures; narration/audio mixing, caption generation, and running-job cancellation remain outstanding.
- No migration applied, no worker started, no MP4 artifact generated, no production DB or Blob write, and no Vercel deployment.


### MP4 cooperative cancellation checkpoint — 15 December 2026

- Processing-job DELETE now records `cancel_requested_at` and returns HTTP 202; queued jobs still transition immediately to cancelled.
- Worker heartbeat/progress checkpoints detect the cancellation request and mark the owned processing job cancelled, releasing its lease. A final pre-upload check prevents a cancelled render from being published to private Blob storage.
- Cancellation is cooperative at storyboard-segment boundaries: an FFmpeg segment already executing is allowed to finish (maximum configured shot duration 120 seconds) before the worker observes the request. Immediate subprocess termination is still outstanding.
- Migration `20261215_mp4_render_jobs.sql` now includes the nullable cancellation timestamp. It remains unapplied; existing environments must apply the complete migration before running the updated API/worker.
- Actual Three.js scene-frame capture, narration/audio mix, captions, render quota enforcement, and isolated end-to-end MP4 acceptance remain open. No worker, database, Blob, or deployment operation was run.


### Three.js MP4 frame-rendering increment — 15 December 2026

- Added `worker/threejs-frame-renderer.mjs`, a headless Chromium + Three.js renderer that renders deterministic PNG frames at the requested output dimensions/FPS, applies scene-node transforms and `rotationSpeed` over timeline time, and feeds those frames to FFmpeg as an H.264 shot segment.
- MP4 worker now resolves storyboard `sceneId` against the same revision-locked manifest. A missing scene fails the job rather than silently substituting a title card. Shots without `sceneId` retain the title-card path.
- Initial renderer supports native primitive geometry and lights. GLTF nodes are explicitly rejected with `GLTF_SCENE_CAPTURE_NOT_SUPPORTED` until private GLB asset retrieval/package support is implemented. Browser runtime requires Playwright Chromium plus WebGL/SwiftShader; provision and verify this in the persistent worker image.
- Frame cap is 18,000 per shot to bound CPU/disk use. This does not replace a global render quota or queue concurrency policy.
- Automated contract test added. This is repository implementation only until CI and isolated FFmpeg/Chromium acceptance pass. No database, Blob, worker runtime, or deployment was touched.

- Runtime dependency follow-up: Playwright is promoted to a production dependency so a worker installed with production dependencies can launch Chromium. The persistent worker image must still install the matching Playwright Chromium browser and system libraries (the CI browser install step is not a worker-image provisioning step).


### Three.js worker hardening — 15 December 2026

- Hardened Chromium lifecycle: browser launch failures now still close the local HTTP server; browser cleanup is guarded; page exceptions are captured and propagated from the render loop rather than thrown from an asynchronous event callback.
- Added an aggregate ceiling of 18,000 scene frames per MP4 job (in addition to the per-shot ceiling), preventing a multi-shot storyboard from multiplying the full frame budget. This applies only to Three.js scene shots; title-card-only requests retain their existing duration limit.
- Corrected the temporary title-card text file permission mode to numeric 0o600.
- Added worker contract assertions for the aggregate frame budget and renderer cleanup.
- Commits: renderer f6fd037af8acee90b1adc04e7dbdc7e552610ea1; worker 3f24622f58483fad9a14f532c7fe788bdc8c0c19; tests 1a974463561567796f7c3cc9cd3dfdd290f99a49.
- Status: IMPLEMENTED; fresh CI for the updated head is pending verification. Tests are contract-level; no real Chromium/FFmpeg MP4 acceptance has been performed.
- Still outstanding: GLTF scene capture, narration/audio mix, captions, immediate FFmpeg subprocess termination, isolated worker-image provisioning and end-to-end acceptance. Migration remains unapplied; no worker, Neon, Blob, or Vercel deployment action was performed.


### GLTF worker integration — 15 December 2026

- Added local Three.js GLTFLoader module serving and import-map resolution; model bytes are served only from the worker's in-memory asset map on the loopback HTTP server. No arbitrary remote URL fetch is used.
- MP4 worker now resolves GLTF node asset IDs against the scene asset allowlist, loads private asset manifests from the canonical UUID namespace, verifies exact path/type/workspace ownership, enforces 25 MiB per-asset and 45 MiB aggregate limits, checks byte length and SHA-256, and validates GLB 2.0 header/JSON metadata.
- GLB JSON is rejected when buffers/images reference external URIs; this first worker integration accepts self-contained GLB assets only.
- Added static contract tests for workspace scope, checksum, external-resource rejection, aggregate size limit, and local loader usage.
- Commits: renderer `bfeb02584756a3de16ca4dc1d286a39f7878cefc`, import-map `ce3af665af951034265f5d6218bf500072fc4251`, worker `3a1fb80b96683652f9c395e89afac456eb1afba7`, tests `e2e113858373e531d6e6e6bb9a7e32d2d65888aa`.
- Status: IMPLEMENTED; CI and browser/FFmpeg execution acceptance pending. No actual private Blob asset was read during this change; all asset checks are code-path implementation only.
- Remaining: verify GLTFLoader module resolution against installed Three.js version in a real Chromium worker, add runtime fixture tests with a valid tiny GLB, implement audio/narration and SRT captions, and direct FFmpeg child-process cancellation. Migration remains unapplied; worker not started; no production DB/Blob writes or Vercel deployment.


### GLTF rendering and active FFmpeg cancellation — 15 December 2026

- Implemented private GLB asset loading for storyboard scenes using the existing canonical private Blob namespace. The worker verifies UUID identity, exact manifest/object paths, `model/gltf-binary`, workspace ownership, byte count, SHA-256, GLB 2.0 header/JSON chunk, and self-contained resource references. Limits: 25 MiB per asset and 45 MiB per scene shot's asset set.
- Added a loopback-only asset route and locally served Three.js GLTFLoader with an import map; GLTF models are attached to their scene nodes before frame capture. No external URL or CDN is required for GLB loading.
- Added owner cancellation polling during render. FFmpeg subprocesses now receive an AbortSignal and are terminated when cancellation is requested, the job lease/status is lost, or the cancellation watcher cannot verify state. This closes the earlier segment-boundary-only cancellation gap for FFmpeg execution. Chromium frame capture remains cooperative through its progress callback.
- Added contract tests for private asset scope/integrity and active FFmpeg cancellation. Commits: GLTF renderer `bfeb02584756a3de16ca4dc1d286a39f7878cefc`, import map `ce3af665af951034265f5d6218bf500072fc4251`, GLB worker loader `3a1fb80b96683652f9c395e89afac456eb1afba7`, GLTF tests `e2e113858373e531d6e6e6bb9a7e32d2d65888aa`, FFmpeg cancellation `275aa50c3e07d5766cd29540814bbde80dc599e0`, fail-closed watcher `c8b6cf2dd617baf7a8e89c41ded37d0e01b2df66`, cancellation tests `cd64e100c57dbfb3ab18efd37cde90bf9ab70434`.
- Status: IMPLEMENTED; exact-head CI and real browser/FFmpeg acceptance still pending. Contract tests do not prove GLTFLoader runtime resolution or actual model rendering. No private Blob was read/written, no worker started, no migration applied, and no Vercel deployment performed.
- Remaining: runtime fixture test using a valid tiny GLB; audio/narration generation and mix; SRT caption generation and optional burn-in; ffprobe/media playback acceptance; persistent worker image provisioning and isolated end-to-end test.


- GLTFLoader dependency follow-up: Three.js r182's GLTFLoader imports `BufferGeometryUtils.js` from its sibling utils directory. The worker now serves that module through an explicit loopback-only route as well; a contract assertion covers the dependency. This prevents a missing relative module from being mistaken for successful GLTF support. Source reference: Three.js r182 loader dependency noted in the upstream GLTFLoader source comparison. Runtime browser acceptance remains pending.


### Storyboard narration audio integration — 15 December 2026

- Extended the canonical storyboard shot contract with optional `audioAssetId` (UUID) and manifest validation. The existing authenticated Gemini TTS/voiceover endpoints can produce private WAV assets; the worker consumes an explicitly attached asset reference and does not call the TTS provider itself.
- MP4 worker retrieves each WAV from the canonical private asset namespace, verifies workspace ownership, exact paths/type, byte length, SHA-256, RIFF/WAVE signature and a 15 MiB per-clip cap. Temporary WAV files are written with restrictive permissions and removed with the job workspace.
- Each segment now has a consistent AAC audio stream: verified narration WAV is resampled and padded to the shot duration; shots without narration receive a silent audio stream so concat-copy has consistent stream layout. FFmpeg subprocess cancellation remains wired through AbortSignal.
- Added contract tests for audio reference validation, private asset integrity and audio stream mixing. Commits: manifest `582020d35bd104a5a1fc7543117a2031b6d66e16`, worker private WAV retrieval `86be7f22a186ea483473321da2e95b6475fc7a81`, MP4 mix `121d3fc1a86d785ac361b7239f4cbafb4277c71a`, tests `589b86a74e3232e90cb3a2afb71339203df743cf`.
- Status: IMPLEMENTED; CI and actual FFmpeg audio/video mux acceptance pending. No TTS request, private Blob read/write, worker execution, DB migration, or deployment was performed.
- Remaining: SRT sidecar generation/download and optional burn-in (subject to FFmpeg libass availability), real tiny-GLB browser fixture, ffprobe and playback validation, worker image provisioning, and isolated full-pipeline acceptance.


### CI diagnosis and repair — 15 December 2026

- GitHub Actions run #526 (`49457255859`) completed: `browser-e2e` SUCCESS; `validate` FAILURE. The failing cause was a syntax error in the newly added GLTFLoader utility-path contract assertion (`Invalid regular expression flags`); the application build and 131 other test cases in that run completed before the worker test module parse failure.
- Replaced the malformed regular-expression assertion with a literal path inclusion assertion in commit `58e9ddef0bcf508f2c7c665450e2e6d7e8b6b0d6`.
- The failing run was on earlier head `74a13074215fc4d34fecd0ca3e17d40c74f6cb01`, before the latest audio integration. A fresh CI run for the corrected current head is required; no passing CI claim is made for the latest source yet.


## CI FOLLOW-UP — 15 DECEMBER 2026

- PR #1 CI run #533 / run ID `49457557650` executed against the previous branch head. `browser-e2e` passed; `validate` failed in the API helper test stage before typecheck/build could run.
- The failure was isolated to `worker/mp4-worker.test.mjs`: after the earlier replacement of the first GLTF utility-path regex assertion with a literal `includes` assertion, a second malformed regex assertion remained on the following line. Node 22 parsed it as `SyntaxError: Invalid regular expression flags`. The run reported 131 passing tests and one failing test module.
- Removed the stale duplicate regex assertion while retaining the literal path assertion. Fix commit: `419ca4c0dfa25be313d62353681093cf587fb850`.
- The browser E2E job on run #533 passed. The API helper test job is expected to rerun on the new exact head; typecheck and build were skipped after the test failure, so neither is currently verified for this commit.
- Current branch comparison before this fix: 118 commits ahead of `main`, zero behind. PR #1 remains open and unmerged. Independent review and repository branch protection remain in force.
- Next gate: verify fresh CI for commit `419ca4c0dfa25be313d62353681093cf587fb850`; if green, inspect review feedback and continue with actual renderer/FFmpeg acceptance fixtures, SRT sidecar delivery, and worker runtime packaging. Static contract tests alone do not prove a GLB-to-MP4 render.
- No Vercel deployment, production Neon migration, production Blob write, or worker execution was performed.


## GLTF RUNTIME WIRING REVIEW — 15 DECEMBER 2026

- Follow-up source inspection found a runtime defect not caught by the static contract test: the renderer instantiated `GLTFLoader` without importing it, and the import map did not map the `three/addons/` namespace used by the Three.js loader utility dependency.
- Added the explicit `GLTFLoader` module import and `three/addons/` import-map prefix mapping to the renderer page. Added contract assertions for both. Commits: renderer `e0462a2bb6cc6754471673145337972f42689ba4`; test `7899208c79dc9087f0fbdd15671cbf009bcdec81`.
- This is a code-level correction only. The worker has not yet been executed with Chromium/SwiftShader and a real GLB fixture; GLTF runtime acceptance remains unverified until a browser render test passes.
- Exact-head CI has not yet reported for the new commits. The previous run #533 / `49457557650` remains failed because of the malformed test regex subsequently removed in `419ca4c0dfa25be313d62353681093cf587fb850`. Its browser E2E job passed, but validate stopped before typecheck/build.
- Next: run fresh CI for the current head, then add a minimal valid GLB browser fixture that proves loader import, addon dependency resolution, asset fetch and rendered canvas output. Continue with ffprobe/audio/subtitle acceptance only after that runtime foundation is demonstrated.


### GitHub Actions Chromium provisioning — 15 December 2026

- PR CI run #542 / run ID 49524215069: browser-e2e passed. The validate job passed dependency security gate but failed two GLTF runtime acceptance tests because Playwright Chromium was not installed in the validate runner; the local workstation had Chromium, explaining the local 149/149 pass versus CI 147/149.
- Added an explicit `npx playwright install --with-deps chromium` step to the validate job before `npm test`, matching the browser provisioning already present in browser-e2e. This is CI environment provisioning only; no application behavior changed.
- Exact-head rerun is required. Typecheck/build were skipped on run #542 after test failure. No Vercel deployment, Neon migration, production Blob access, or merge performed.


### Exact-head CI green and subtitle delivery closure — 15 December 2026

- Exact branch head `ffa8d896d056187b936fa47915caf483466bd79e` completed PR CI run #543 / run ID `49526313833`: both `validate` and `browser-e2e` SUCCESS. The validate job completed Chromium provisioning, dependency security gate, API helper tests, TypeScript typecheck, and production build. Browser E2E smoke tests also passed.
- This closes the earlier Chromium-missing CI blocker. Local acceptance had 149/149 tests; CI now confirms the browser-backed GLTF tests run in the hosted validate runner as well.
- Source review found the worker already writes an SRT sidecar beside the private MP4, but there was no authenticated download endpoint. Added `api/mp4-render-subtitles.ts` to derive the SRT path only from a succeeded, workspace-owned render record; require principal authentication; read only private Blob content; cap payload size; validate UTF-8/SRT cue structure; and return no-store attachment headers.
- Added lifecycle security contract test for subtitle retrieval. New endpoint still requires CI on its exact commit and UI wiring/real private-Blob acceptance; do not classify subtitle delivery as live-verified yet.
- Remaining media acceptance: verify ffprobe metadata and actual MP4 playback/audio duration, SRT sidecar round-trip and download in isolated test storage, optional libass burn-in only when available, and persistent worker image/runtime provisioning. No worker was started, no Neon migration or production Blob write/read was performed, and no Vercel deployment was triggered.
- PR #1 remains open and unmerged; preserve independent review. No merge or production mutation is authorized by this update.


### Storyboard-to-render queue UI — 15 December 2026

- Connected the storyboard editor to the authenticated MP4 render API: save the canonical project revision first, enqueue a 720p/30fps render with an idempotency key, poll job status, request cancellation, and expose MP4/SRT downloads only after the job reports succeeded.
- UI explicitly tells the user that a worker must be running; queue submission is not represented as a completed render. All requests use same-origin credentials and status reads disable caching.
- This closes the missing creator-side queue controls at source level. Exact-head CI and browser E2E are required; no production DB/Blob operation or Vercel deployment was performed.
- Remaining acceptance: isolated DB migration/application and worker deployment plan, actual ffmpeg/ffprobe playback and audio-duration tests, SRT download round-trip, and live creator workflow. Production mutation and deployment remain separately gated.


### SRT builder unit acceptance — 15 December 2026

- Added executable tests for SRT timestamp formatting (including hour rollover), cumulative timeline alignment, sequential cue numbering, title fallback, blank-cue omission without timeline drift, whitespace/control-character normalization, and invalid/empty input rejection.
- Tests are included by the existing `worker/*.test.mjs` test glob. Exact-head CI is pending; no production Blob or worker execution is implied by these unit tests.


### Persistent MP4 worker image definition — 15 December 2026

- Added a dedicated worker Dockerfile based on the Playwright 1.57.0 Ubuntu Noble image to match the locked npm Playwright version and provide Chromium/browser dependencies for Three.js frame capture.
- Installs FFmpeg/ffprobe and DejaVu Sans, installs production dependencies only, copies only the worker runtime, excludes secrets/build artifacts via `.dockerignore`, and runs as the image's unprivileged `pwuser`.
- Added a Dockerfile contract test. This is a reproducible image definition, not a claim that the image has been built, pushed, or deployed. Runtime secrets (DATABASE_URL and BLOB_READ_WRITE_TOKEN) must be injected by the eventual worker host's secret manager, never baked into the image.
- Remaining before activation: build and scan the image in CI, verify Chromium/SwiftShader and ffprobe inside the built image, apply the render-job migration only in an explicitly authorized isolated database, then run isolated end-to-end media acceptance. No worker host provisioned, no migration applied, no private Blob operation, and no Vercel deployment.

## MARATHON GAP AUDIT — 15 DECEMBER 2026 (CI #550 VERIFIED)

### Exact-head CI evidence

- PR #1 head: `c4d2bd4a23e16c85d216ff0d5467af1587d3c14a`.
- GitHub Actions run #550 / run ID `49533621927`: `success`.
- `validate`: SUCCESS. Job log confirms dependency security gate, API/helper test suite **155/155 passed**, TypeScript typecheck, and production build.
- `browser-e2e`: SUCCESS. Job log confirms **10/10 Playwright tests passed**.
- Build still reports a Three.js chunk of approximately 549 kB (above the configured 500 kB warning threshold); this is a non-blocking performance optimization, not a failed build.
- This CI run verifies the configured checks on the exact current head; it does not run a Docker build, MP4 output probe/playback, real private-Blob round-trip, database migration, or a persistent worker host.

### Current MP4 pipeline implementation review

- Present in branch: authenticated render enqueue/status/cancel API; workspace-scoped idempotency; durable queue migration SQL; separate Node worker; row-level queue claim with `FOR UPDATE SKIP LOCKED`; lease/heartbeat; bounded retry; FFmpeg invocation; Three.js frame capture and private GLB/WAV reads with checksum and workspace checks; private MP4 output; SRT sidecar builder and authenticated download endpoint; storyboard UI polling/cancel/download controls.
- Tests present: worker lifecycle source-contract checks, GLTF browser rendering using a small local GLB fixture, SRT timeline/sanitization unit tests, API lifecycle checks, Dockerfile contract checks. The GLTF runtime acceptance test exercises Chromium rendering of PNG frames; it is not a full MP4 mux/playback test.
- **Important static/runtime gap:** `worker/mp4-worker.mjs` creates a worker-scoped `Pool` at module initialization and imports it even for standby/test import. The image's `npm ci --omit=dev` is valid only if all runtime imports (including `@neondatabase/serverless` and `@vercel/blob`) remain production dependencies; the lockfile/package manifest must be treated as the source of truth.
- The CI workflow does not include Docker buildx build, image vulnerability scan, container smoke test, ffprobe, or MP4 playback verification.
- Render worker image exists only as a Dockerfile. No build/push/provisioning/runtime evidence is recorded.
- Migration `db/migrations/20261215_mp4_render_jobs.sql` exists but is unapplied. It must only be tested against a disposable isolated database. Do not point test execution at Neon Production.
- The worker's SRT sidecar is best-effort: its failure is caught and logged while the job can still be marked succeeded. The UI/download endpoint must therefore tolerate a missing subtitle and clearly distinguish MP4 success from optional sidecar availability.
- The subtitle endpoint infers SRT pathname from a succeeded workspace-owned render row and validates UTF-8/cue prefix; a live private-Blob round-trip remains outstanding.
- The worker's source currently uses ffmpeg to mux video/audio and checks MP4 `ftyp` after output; this is not a substitute for `ffprobe` stream/duration checks or decoding playback.
- Confirm output timing edge cases: per-shot video duration, WAV duration/padding, AAC encoder delay, concatenation stream compatibility, final duration tolerance, and cancellation while encoding/uploading.

### Updated blocker register

| ID | Priority | Status | Closure evidence required |
|---|---|---|---|
| E3D-01 | P0 | PASS | CI #550 exact head: 155/155 API/helper tests; typecheck/build; 10/10 browser E2E. |
| E3D-02 | P1 | OPEN | Build worker image with pinned inputs; record image digest; verify non-root user, ffmpeg, ffprobe, Chromium/SwiftShader, runtime dependency imports. |
| E3D-03 | P1 | OPEN | Scan built image (e.g. Trivy or equivalent); triage OS and npm findings; retain machine-readable report and fail on agreed severity threshold. |
| E3D-04 | P1 | OPEN | Isolated DB migration apply + schema verification + rollback/disposable-db proof; no Production target. |
| E3D-05 | P1 | OPEN | End-to-end worker acceptance with synthetic project/fixture and isolated Blob: enqueue → claim → render → private MP4/SRT writes → succeeded → authenticated downloads → cleanup. |
| E3D-06 | P1 | OPEN | ffprobe verifies H.264/AAC streams, dimensions, frame rate, duration; decode/playback succeeds; compare audio/video duration within documented tolerance. |
| E3D-07 | P1 | OPEN | Test cancellation in queued and processing states, duplicate idempotency requests, two concurrent workers, lease expiry/retry, restart recovery, and upload failure. |
| E3D-08 | P1 | OPEN | Verify actual private Blob MP4/SRT readback, SHA/length/container, workspace isolation and cleanup lifecycle. |
| E3D-09 | P1 | OPEN | Provision persistent worker host with managed secrets, health/heartbeat monitoring, restart policy, concurrency/quotas and runbook. |
| E3D-10 | P1 | OPEN | Validate auth/owner + second-principal isolation, CSP for Studio/export, shared rate limiting and runtime response headers in a separate authorized test environment. |
| E3D-11 | P2 | OPEN | Reduce/lazy-load Three.js chunk (currently ~549 kB); retain browser and offline compatibility checks. |
| E3D-12 | P2 | OPEN | Complete real YouTube/Canva provider workflows, collaboration, teacher/learner UAT and portable/offline package acceptance according to phases 5–7. |

### Marathon work order

1. Add a dedicated worker-image workflow that builds (without pushing/deploying) the image, records its digest, runs a container smoke test, checks ffmpeg/ffprobe/browser availability, and scans the image. Keep it independent of Vercel deployment.
2. Add a separate acceptance script/container harness for ffprobe and decode/playback on synthetic, deterministic MP4 fixtures. Check video/audio streams, codec, dimensions, frame rate and duration; test narration and silent-shot mixes.
3. Build an isolated acceptance harness for the render worker using a disposable PostgreSQL/Neon test database and isolated private object storage. Refuse to run if environment identifiers indicate Production or if required disposable credentials are missing.
4. Apply the migration only to that isolated test database; verify constraints/indexes and exercise concurrent claims, cancellation, idempotency, retry and stale-lease recovery.
5. Execute full worker → private MP4/SRT → API download lifecycle and verify ownership boundaries with two principals/workspaces.
6. Add operational deployment configuration/runbook for a persistent worker, including secret manager injection, health checks, graceful shutdown, restart and resource limits. Do not provision or activate a paid/production host without explicit authorization.
7. Continue Phases 2, 4, 6 and 7 gaps (auth/isolation, CSP, distributed rate limiting, collaboration, learner accessibility/offline and full UAT) with exact acceptance evidence.
8. Update this roadmap after every work group with changed paths, commit SHA, CI run, artifacts, test results and remaining blockers.

### Governance and safety boundaries

- PR #1 remains open and unmerged; independent review is still required. No merge or branch protection bypass.
- Vercel automatic Git deployment must remain disabled; do not invoke Vercel deploy/production promotion.
- Do not apply the MP4 queue migration to Neon Production.
- Do not read/write/mutate production private Blob data for testing.
- No persistent worker host activation or paid infrastructure changes without separate explicit approval.
- A source assertion, Dockerfile, green CI, configured credential or mock does not count as live integration evidence.

### Worker image CI workflow status — 15 December 2026

- Added `.github/workflows/mp4-worker-image.yml` in commit `3685691a8beaead1cd0025d7c0bc318844b71aec` to build without publishing, verify non-root execution and runtime binaries/imports, standby smoke-test, and scan the local image.
- First workflow attempt `49537347762` failed during workflow setup because `aquasecurity/setup-trivy@v0.2.3` could not be resolved. This was a workflow action reference failure; Docker build did not start.
- Replaced the unavailable action reference with the pinned Trivy container `aquasec/trivy:0.67.2`; corrected the shell line continuation. Follow-up commit: `8dd24a25c1d2c5972d695ad916122aad9fe0bdf8`.
- Follow-up worker-image job `49537447735` was observed in progress at the last check: runner setup and checkout succeeded; Buildx setup was in progress; Docker build/runtime smoke/scan were not yet completed. Do not claim image acceptance PASS until all steps conclude successfully on this head (or a later exact head).
- PR #1 remains open and unmerged. At latest metadata refresh it is mergeable=true, 139 commits ahead and 0 behind main; no independent review submissions or inline review threads were returned. No merge was performed.
- Vercel remains untouched; no Neon migration, production Blob operation, persistent worker provisioning, or deployment was performed.

### Worker image acceptance findings — follow-up, 15 December 2026

- Run `49537447735` and subsequent run `49537510888` successfully built the Docker image and passed runtime binary checks, including non-root user, FFmpeg, ffprobe and production imports for Neon serverless + Vercel Blob.
- Both runs then failed at the worker standby smoke test. The exact runtime exception was a JavaScript `SyntaxError: Invalid or unexpected token` in `worker/mp4-worker.mjs` around the retry handler: a literal escaped newline sequence had been committed into executable source. This was a real worker startup defect, not an infrastructure failure.
- Corrected the retry handler in commits `6256d2d0d947da83664b0a59003b526fc056df09` and `440591944d0d70613ed5c6109f99766311c7d22a`; the current fetched source now has normal JavaScript line breaks. The final correction is the source of truth.
- Added deterministic synthetic H.264/AAC generation, ffprobe metadata inspection and full decode-to-null step to the image workflow. It does not use production assets or credentials.
- Latest head `440591944d0d70613ed5c6109f99766311c7d22a` has a queued `worker-image` check at last observation (run `49542991620`). No PASS is claimed until build, non-root/runtime imports, synthetic MP4 probe/decode, standby startup and Trivy scan all pass.
- The image workflow's Trivy command was simplified to one shell line to avoid YAML block continuation ambiguity.
- New acceptance evidence: Docker image build itself has succeeded twice, and runtime binaries/imports have succeeded twice. Outstanding: worker standby smoke, synthetic MP4 probe/decode, vulnerability scan.
- The standalone worker uses a top-level Neon Pool and requires DATABASE_URL + BLOB_READ_WRITE_TOKEN even in disabled/standby mode. The smoke test supplies dummy values and the disabled flag; it must never open a real database connection.
- No Neon migration, private Blob operation, worker host provisioning, Vercel deployment, PR merge, or production data mutation was performed.


## MP4 WORKER RETEST — 15 DECEMBER 2026 (FOLLOW-UP)

- Rechecked worker image acceptance run `49542991620` and the subsequent run `49543045741`. Both successfully built the image, verified non-root execution, confirmed Node/npm/FFmpeg/ffprobe and Neon/Blob imports, and generated/probed/decoded a synthetic H.264 + AAC MP4 fixture.
- Both runs failed at worker standby startup because `worker/threejs-frame-renderer.mjs` imported `@playwright/test`, a devDependency intentionally excluded by the production image's `npm ci --omit=dev`. The error was `ERR_MODULE_NOT_FOUND` from `/app/worker/threejs-frame-renderer.mjs`.
- Corrected the runtime import to `playwright` (production dependency): commit `ac95c9fc10c132b9af382e7cfa2d3b0c17254806`.
- Strengthened the synthetic fixture step to assert H.264 video, AAC audio, 640x360 dimensions, and minimum duration before decode: commit `69517c30f58ca7c4d06c2cbcab92db452611deea`.
- **Current acceptance state:** fix committed; a new CI result is still required. Do not mark MP4 worker image acceptance PASS until standby startup and Trivy HIGH/CRITICAL scan both complete successfully.
- Existing Edu3D CI on prior head `1dfd1d3ce551c53565c7ab1d14b42bdee617d875` was PASS (run `49543045462`, #560). Re-run on latest head is pending verification.
- PR #1 remains OPEN and UNMERGED. No Vercel deployment, Neon Production mutation, private Blob Production access, migration application, or paid worker provisioning was performed.


## REAL THREE.JS IMAGE ACCEPTANCE GATE — 15 DECEMBER 2026

- Follow-up worker image runs `49543643451` (#11) and `49543686174` (#12) were observed while Docker Buildx/image build was still in progress; logs were not yet available from GitHub at that check. Do not infer a pass from a running build.
- Added `worker/acceptance-smoke.mjs`: launches the production Playwright Chromium runtime, renders a real Three.js scene with lights and a rotating sphere, and asserts that two captured frame files are valid PNGs.
- Added a dedicated Docker-image CI step to execute this smoke test before worker standby and Trivy. This tests the browser/WebGL rendering dependency rather than only importing packages or generating an unrelated FFmpeg fixture.
- Commits: `4c5246c43bf5d611d25f20c3744f7a1d7e0d3683` (smoke harness), `4212d1eb8c8b3ff72716004e80b28add372e793c` (CI integration).
- Acceptance remains pending until a run on the latest branch head passes real scene capture, worker standby, and Trivy HIGH/CRITICAL scan. No production services or deployments were used.


## CI SHELL ASSERTION FIX — 15 DECEMBER 2026

- Edu3D CI run `49543873614` (#564) completed successfully: both `validate` and `browser-e2e` PASS, including dependency security gate, tests, typecheck, build, Chromium installation, and browser smoke tests.
- MP4 worker image run `49543873589` built the image and passed runtime/non-root checks, but failed before the new Three.js scene test because the synthetic MP4 assertion used single quotes inside the outer single-quoted `sh -lc` script. This was a CI shell-quoting defect, not an FFmpeg codec failure.
- Corrected the Node assertion quoting in commits `c35981b94e09b51b854f3277963d39d641419e65` and `7802f94fda0c179e8e10433fd5dcf004186b5ca7`; the latter leaves escaped double quotes for the container shell. A new worker acceptance run is required to verify the fix.
- No deployment, production database/storage mutation, migration application, or paid worker provisioning.


## MULTI-SHOT MP4 PIPELINE ACCEPTANCE — 15 DECEMBER 2026

- Added `worker/mp4-pipeline-acceptance.mjs`, which imports the actual exported `renderMp4` function in worker-disabled mode, encodes two storyboard shots with generated audio tracks, concatenates them, and asserts MP4 signature, H.264/AAC streams, 1280x720 dimensions, and expected total duration via ffprobe.
- Added this real multi-shot encode/probe test to the Docker image acceptance workflow after the real Three.js scene capture test and before standby/Trivy.
- Commits: `841da7ca125f6e5f8e2b38a1f89120687b394540` (pipeline harness), `ed15d6e1c3d009d52c525981d0a63f0628f95abc` (workflow step).
- Latest prior worker run `49544246846` was still building Docker image when checked; no result is inferred from its in-progress status. The new pipeline harness requires a fresh run on the updated worker workflow.
- CI #564 completed PASS for both validate and browser-e2e. No Production resources or Vercel deployment touched.


## PLAYWRIGHT IMAGE VERSION ALIGNMENT — 15 DECEMBER 2026

- Worker image run #19 / `49544357056` built successfully, passed non-root/runtime import checks and synthetic H.264/AAC fixture generation/probe/decode.
- Real Three.js browser capture then failed before rendering because the Docker base image pinned Playwright `1.57.0`, while the installed production `playwright` package resolved to `1.66.0`; Playwright requires the browser image and package versions to match.
- Updated `worker/Dockerfile` to `mcr.microsoft.com/playwright:v1.66.0-noble` in commit `97acbfe10416a7908d8f708f49c64680422c50ad`. This changes only the CI-built image definition; no image is published.
- The multi-shot MP4 pipeline, standby smoke, and Trivy scan were skipped by fail-fast after the browser mismatch. They remain OPEN until a fresh run passes.
- PR #1 remains open/unmerged. Vercel automatic deployment remains disabled; no deployment, Neon Production mutation, Production Blob access, migration, or paid worker provisioning.


## WORKER ACCEPTANCE FOLLOW-UP — 15 DECEMBER 2026

### Verified results from Worker Image Acceptance #21 (`49544905541`)
- Docker image build: PASS.
- Non-root runtime and required binaries/imports: PASS.
- Synthetic H.264/AAC fixture probe and decode: PASS.
- Real Three.js scene capture in headless Chromium: PASS.
- Real multi-shot MP4 render and ffprobe assertions: PASS.
- Worker standby smoke: PASS.
- Trivy HIGH/CRITICAL gate: FAIL; 22 HIGH findings, 0 CRITICAL, all reported against bundled npm `tar` 7.5.22 (the base image's npm installation), with fixed versions indicated by the scanner.
### Verified results from Edu3D CI #572 (`49544905594`)
- Browser E2E job: PASS.
- Validation job: 154/155 tests passed; the sole failure was a stale test assertion expecting Playwright image `v1.57.0` after the image was intentionally aligned to `v1.66.0`.
### Corrective commits
- `8f36c235ad3a1087a6043897641ac40a17601216`: update Docker image version assertion to v1.66.0.
- `ee9bc80f3dd15cc4a90ebca65f130154d47aa27d`: refresh the base image's global npm to latest before installing production dependencies, targeting the vulnerable npm-bundled `tar` dependency. The Trivy gate remains authoritative; do not suppress findings or lower severity.
- Awaiting fresh CI and worker image runs before closing these gates.
### Still not production-accepted
- No live disposable PostgreSQL + private Blob end-to-end worker lifecycle has been run. Unit tests and image-level render tests do not establish queue/database/Blob integration.
- No production deployment, production database mutation, production Blob access, migration application, paid worker provisioning, or PR merge is authorized by this workstream.
- YouTube/Canva provider authorization and publishing flows remain dependent on external credentials and provider-side verification; UI placeholders are not accepted as live integrations.


- Follow-up correction: the first Playwright version assertion edit over-escaped the dots in the regex. Corrected in `a081f826daeb2b476ba5f365c24e86c6cf0db258`; the exact-head CI after this correction is required.


### Worker correctness hardening — cancellation/lease race
- Code audit found a race at finalization: a processing job could receive a cancellation request or lose its lease after the pre-upload check but before the success update. The prior final update was fenced only by `locked_by`, so it could overwrite a cancellation request.
- Updated `updateJob` to require the job still be `processing`, have no `cancel_requested_at`, and retain the worker lease. A failed fenced update now distinguishes owner cancellation from lease loss and fails closed.
- Added a regression contract test in `worker/mp4-worker.test.mjs`.
- Commits: `f898665c50604ad1527f01002aa8b76678bbc061` and `7a17f5377b8950c3a83639a57546eebf9a1b9513`.
- This correction requires exact-head CI and worker acceptance; it does not replace a disposable database/Blob race test. If a cancellation arrives after MP4 upload but before finalization, the private object may remain orphaned and needs a future cleanup/reconciliation policy; it remains inaccessible through the succeeded-only download endpoint.


### Trivy remediation iteration
- Worker Image Acceptance #23 (`49545819060`) confirmed all runtime/render/standby acceptance steps PASS, but Trivy still found the same 22 HIGH findings in the global npm installation even after npm was upgraded. The finding path was `/usr/local/lib/node_modules/npm/node_modules/...`; updating npm did not remove the affected bundled package.
- Corrective approach: npm is build-time tooling only. The worker runtime executes Node directly, so the Dockerfile now removes the global npm package and npm/npx launchers after `npm ci --omit=dev`. The workflow no longer expects npm to be present at runtime. Added a Dockerfile contract assertion for removal.
- Commits: `328f97a0c16630b18820517969e0d35b3ae6f773`, `c5b2d6ce0e5d29147550d9da61179c604321f578`, `5d7bce88e19152bbd748bc2880bdcae0551f8add`.
- The new Trivy scan must confirm the findings are actually absent. Do not lower the severity threshold, add ignore rules, or claim the gate passed before evidence.


## VERIFIED CI AND CANCELLATION ARTIFACT CLEANUP — 15 DECEMBER 2026

### Exact-head verification before this work
- Edu3D CI #581 / run `49546341949` completed SUCCESS on `5a076c162089e2656f29b1f9382aa674f1e4c5c6`: validation and browser-e2e jobs both completed successfully, including API helper tests, TypeScript typecheck, application build, dependency security gate, and Chromium browser smoke tests.
- MP4 Worker Image Acceptance #30 / run `49546341969` completed SUCCESS on the same SHA: Docker image build, non-root/runtime checks, synthetic H.264/AAC fixture probe/decode, real Three.js Chromium render, real multi-shot MP4 render/ffprobe checks, standby smoke, and Trivy HIGH/CRITICAL gate all passed.
- These are verified results for SHA `5a076c1`; subsequent commits below require fresh CI and worker-image acceptance.

### Cancellation artifact cleanup implementation
- Worker commit `0836085e582bafb6b0f1d1452df606edfa405266` imports the private Blob delete operation and adds deterministic cleanup for the job's MP4 and SRT paths.
- Cleanup is attempted only after the current worker successfully commits the fenced terminal transition to `cancelled` with its matching lease and a non-null owner cancellation request. The SQL returns the cancelled row; only a returned row authorizes deletion.
- A worker that has lost its lease does not delete either artifact, avoiding deletion of output potentially owned or rewritten by another worker.
- Cleanup failures are logged for later reconciliation. The job remains terminal and inaccessible through succeeded-only download endpoints; a durable periodic orphan reconciliation process is still not implemented.
- Test commit `3293bc818a115ce96e66eca4adc65181088e90e9` adds a regression contract for the lease-fenced deletion rule.
- Status of this implementation: COMMITTED; TEST PENDING until CI completes on the new head.
- No disposable PostgreSQL/private Blob lifecycle test has been run yet. No Production database, Production Blob, migration, Vercel deployment, paid worker host, or PR merge was touched.

### Next acceptance gates
1. Run full Edu3D CI on the exact latest head, including the new worker cleanup regression.
2. Run MP4 Worker Image Acceptance on that same head; require Trivy HIGH/CRITICAL gate to remain clean.
3. Add an isolated integration test with mocked Blob deletion and a disposable database to prove cancellation, lease loss, and cleanup-failure behavior.
4. Implement durable orphan reconciliation only after its ownership/age rules are explicit and tested; never delete based solely on a deterministic pathname while a job may be processing or retried.
5. Complete disposable PostgreSQL + private Blob queue lifecycle acceptance before calling the worker operationally ready.


### Follow-up correction and CI tracking
- Corrected the SRT suffix expression in the cleanup helper so it replaces the literal `.mp4` extension (not a backslash-prefixed sequence): commit `6576401b6aa34483d0c3d0b59abee27b087fb25f`.
- CI #582 / run `49547755567` and Worker Image Acceptance #31 / run `49547755335` were started for the preceding implementation head `3293bc8`; both were still running at the time of the next poll and do not verify the suffix correction.
- CI #583 / run `49547804762` and Worker Image Acceptance #32 / run `49547804795` started on the roadmap-updated head `f821128`; they likewise predate the final suffix correction.
- A fresh workflow run on the final head, including this roadmap update, is required before marking cancellation cleanup tested.


## CANCELLATION CLEANUP TEST FAILURE AND REPAIR — 15 DECEMBER 2026

### CI finding
- Edu3D CI #582 / run `49547755567` failed in API helper tests: 156/157 passed. The new cleanup regression test asserted a comment phrase that differed from the actual comment wording; this was a brittle test-contract failure, not a runtime worker failure.
- Browser E2E in that run passed. Dependency security gate passed. Typecheck/build were skipped due to fail-fast after the test failure.
- Worker Image Acceptance #31 / run `49547755335` completed SUCCESS for the worker image/runtime/render/Trivy gates, but it predates the later helper extraction.
- Edu3D CI #585 and Worker Image Acceptance #34 were still running when last polled; their exact-head verification must be refreshed after the commits below.

### Improved cleanup implementation
- Extracted deterministic private artifact deletion into `worker/render-artifact-cleanup.mjs`, with an injected Blob delete function and logger. This enables executable unit tests without Production Blob access.
- The helper validates the exact `edu3d/renders/<workspace>/<job-uuid>.mp4` namespace, attempts both MP4 and SRT deletion, continues after an individual failure, and returns explicit deleted/failed results.
- Worker invokes this helper only after its database update successfully wins the fenced transition to terminal `cancelled`. A worker that loses its lease cannot enter this deletion path.
- Added executable tests for: successful two-sidecar deletion, continuing after one deletion failure, rejecting out-of-namespace paths without deletion, and verifying the worker's fenced invocation.
- Commits: `38b23f0589464fec0dabf3c5c73c5d8e87f3dea1`, `e8a5216e842894601b2173d11f4e50d74db7cdf2`, `8602250b095f7284c8d2b960c4f5ddfa292b7fd3`, `5934e1bd6277047c3bc2c2df1e4dab0215d8f7e5`.
- Status: implementation and executable tests committed; fresh CI and worker image acceptance required.

### Still open
- Disposable PostgreSQL + private Blob full queue lifecycle test remains unrun.
- Durable periodic orphan reconciliation remains unimplemented; cleanup failures are logged and returned but no Production deletion or scheduled cleanup is authorized.
- No Vercel deployment, Neon Production mutation, Production Blob access, migration application, paid worker provisioning, or PR merge.


## EXACT-HEAD CI FOLLOW-UP — 15 DECEMBER 2026

- Edu3D CI #590 / run `49548357366` ran against PR merge commit `ba0d71434892379bf50b221352805df31dff9530`, which includes branch head `f71333fe125daa04fa08c5265d40b563ad5c4ff8`. Browser E2E and dependency security gate passed; API helper tests failed 159/160. The sole failure was another brittle source-comment assertion in `worker/mp4-worker.test.mjs` expecting the phrase `A worker that has lost its lease must never delete either artifact`; the implementation had already moved the lease safety rule into the extracted cleanup helper and its executable tests. Typecheck/build were skipped by fail-fast.
- Worker Image Acceptance #39 / run `49548357354` passed on branch head `f71333f`: image build, non-root/runtime, synthetic H.264/AAC probe/decode, real Three.js Chromium capture, multi-shot MP4/ffprobe, standby, and Trivy HIGH/CRITICAL gate all passed.
- Removed the stale comment-wording assertion. The regression test continues to verify that cleanup is called only after the fenced cancellation update returns a row; helper tests separately verify both artifact deletions, partial failure handling, and namespace validation.
- This is a test-only correction. Await exact-head Edu3D CI and Worker Image Acceptance before marking the latest source fully accepted. No merge, Vercel deployment, Neon Production change, Production Blob access, migration, or paid worker provisioning.


## CI #591 GREEN + DISPOSABLE QUEUE LIFECYCLE TEST — 15 DECEMBER 2026

### Exact-head CI verification
- Edu3D CI #591 / run `49549393636` completed SUCCESS on branch head `f24224666ae5e199f8226b6a940c0783c19981b5`: validate job passed dependency security gate, all API helper tests, TypeScript typecheck and production build; browser-e2e passed Chromium browser smoke tests.
- MP4 Worker Image Acceptance #40 / run `49549393703` completed SUCCESS on the same SHA: Docker build, non-root/runtime checks, synthetic H.264/AAC probe/decode, real Three.js Chromium render, multi-shot MP4/ffprobe, standby smoke and Trivy HIGH/CRITICAL gate all passed.
- The stale comment-dependent assertion was removed; the cleanup contract remains tested through executable helper tests and the fenced-call contract.

### New isolated PostgreSQL lifecycle gate
- Added `worker/mp4-worker-db.integration.test.mjs`. It provisions a uniquely named schema inside a disposable PostgreSQL database, applies the repository queue migration into that schema, runs lifecycle SQL checks, and drops the schema in a `finally` block.
- Covered: workspace-scoped idempotent enqueue, row-claim/attempt increment, heartbeat/progress fencing, cancellation winning over success finalization, terminal cancellation transition, retry release, lease-expiry requeue, stale-owner finalization rejection, new-owner success, exhausted-attempt terminal failure, and idempotency-key isolation between workspaces.
- Added the `worker-lifecycle-integration` CI job using an ephemeral PostgreSQL 16 service. It runs only against the disposable service database and does not read any Neon Production credentials or data.
- Commits: `260f58798d2a6402258b01efb0138a72e13bc04c` (integration test) and `29fc13c5adf804d4c137e1626d29b90cebc89090` (CI service job).
- **Status: implementation committed; lifecycle integration job is pending a run on the updated head.** This test validates the migration and queue SQL contract against PostgreSQL, but it is not yet an end-to-end test of the worker process with a real private Blob provider.

### Remaining acceptance work
1. Require the new PostgreSQL lifecycle job and all existing CI/worker image gates to pass on one exact latest SHA.
2. Add isolated private Blob provider acceptance for upload/readback, MP4/SRT sidecar visibility, cancellation cleanup and failure reconciliation. Do not use Production Blob credentials.
3. Add durable orphan reconciliation only with explicit age, job-state, workspace-scope and lease-safety rules; current cleanup failures are logged but not durably queued for retry.
4. Exercise API download authorization and ensure only succeeded jobs expose private output; keep cancellation, failed and cross-workspace outputs inaccessible.
5. No deployment, Neon Production mutation, Production Blob access, migration application, paid worker provisioning or PR merge.


## WORKER LIFECYCLE RACE HARDENING — 15 DECEMBER 2026

- Code review of the new queue lifecycle scenarios identified two cancellation races not covered by the earlier happy-path checks:
  1. A cancellation could arrive just before a failed render released its lease; the old retry-release update did not require `cancel_requested_at IS NULL`, so it could requeue work that the owner had cancelled.
  2. If a cancellation request existed when a worker lease expired at the retry limit, stale-lease recovery could mark the job `failed`, preventing any worker from claiming it to complete terminal cancellation and cleanup.
- Updated failed-job release to be fenced by `status='processing'`, the current worker ID, and `cancel_requested_at IS NULL`. If the update loses because cancellation arrived, the worker follows the cancellation finalization path; if it loses the lease, it does not mutate the job.
- Updated stale-lease recovery so cancellation-pending jobs return to the queue immediately even when the normal retry budget is exhausted. Claiming such a job does not consume another render attempt; the new lease owner finalizes cancellation before reading project assets or starting FFmpeg.
- Added source-contract tests and extended the disposable PostgreSQL lifecycle test for cancellation-vs-retry and cancellation-vs-expired-lease-at-max-attempts.
- Commits: `f991eea4cd671544efbe9b427b75192ba3dea663`, `578acfa6a61a72f6b5c2138dfc5e892bcdeba3bc`, `45a0ae820dd52d4c45043af94bcb98b6b4d33a6f`, `d21359b7013a3400a933f6abf640e0abf0cee5d3`, `462051f604530a24477dd186b7674c3c8f19d8f9`.
- Status: code and tests committed; exact-head CI, disposable PostgreSQL execution, and worker image acceptance are pending. No Production DB/Blob access or migration execution was performed.


## DISPOSABLE POSTGRESQL TEST FIX — 15 DECEMBER 2026

- Edu3D CI #595 on `f991eea` reported one failure in the disposable lifecycle test, not in application build or browser tests: the assertion concatenated nullable `locked_by` with text. PostgreSQL returns NULL for the whole concatenation, so psql emitted an empty string even though the job was correctly queued and its attempt count retained.
- Corrected the assertion to use `COALESCE(locked_by, '')`, preserving the intended verification of `queued:1:` after retry release.
- Commit: `dfc1da93d6c0fbe4e354ba5ba132bb45856fe2dc`.
- Status: correction committed; latest-head lifecycle integration, complete CI, and worker image acceptance remain pending. The isolated service DB was automatically discarded after the failed run; no persistent or Production database was touched.


## LIFECYCLE TEST ASSERTION FOLLOW-UP — 15 DECEMBER 2026

- Edu3D CI #602 confirmed the previous nullable-owner assertion was fixed; the test advanced further and failed only at the new expired-cancellation claim assertion because its expected tab separator was double-escaped. PostgreSQL returned the correct UUID, tab, and unchanged attempt count (3); the test expected the literal characters backslash+t.
- Corrected the expected string to contain the actual tab character escape. This is a test assertion correction; worker lifecycle logic is unchanged by this commit.
- Commit: `1a4350b7932be51d600cfbe9ed237997d39d4fed`.
- Status: fresh exact-head CI and worker image acceptance are required. In CI #602, the validate and browser-E2E jobs were still running when the lifecycle job exposed this assertion failure; no full CI pass can be claimed yet.


## SECOND POSTGRESQL LIFECYCLE ASSERTION CORRECTION — 15 DECEMBER 2026

- Edu3D CI #602 / run `49550697441` on `e9b3c44013d59fa8d31406a82613ed995406f3a0`: browser E2E, dependency security, API helper tests, typecheck and application build passed. The disposable PostgreSQL lifecycle job progressed through migration, enqueue, claim, retry, lease expiry and cancellation scenarios, then failed at the cancelled-expired-job claim assertion because the expected delimiter contained a literal backslash plus `t`, while psql correctly emitted an actual tab.
- Corrected the expected value to use the JavaScript tab escape. Commit: `7ca065fbe402628c860ee11362276bb29daf0ae3`.
- This is another assertion formatting correction; the earlier lifecycle steps in the same PostgreSQL run passed up to the failing assertion. The corrected latest-head lifecycle rerun is pending.
- Worker Image Acceptance #51 on `e9b3c44` has passed image build, non-root/runtime, synthetic H.264/AAC, Three.js Chromium, multi-shot MP4/ffprobe and worker standby; Trivy scan is still in progress at this record. Do not call the worker image gate complete until Trivy concludes.
- No production database, private Production Blob, Vercel deployment, migration application, paid worker provisioning or PR merge.


## EXECUTION UPDATE — 15 DECEMBER 2026 — CURRENT PR HEAD VERIFICATION

- Verified PR #1 head: `72c8481bb280b3b911da8b6736817439f565fc88` on `fix/learner-safe-renderer-backtest`; PR remains OPEN and UNMERGED.
- **Edu3D CI #605 / run `49551124050`: SUCCESS** on that exact head SHA. `validate` passed dependency security gate, API helper tests, TypeScript typecheck and production build; `browser-e2e` passed Chromium browser smoke tests; `worker-lifecycle-integration` passed against its disposable PostgreSQL service.
- **MP4 Worker Image Acceptance #54 / run `49551124034`: SUCCESS** on the same exact head SHA. Docker image build (not published), non-root/runtime checks, synthetic H.264/AAC probe, real Three.js Chromium rendering, multi-shot MP4 render/ffprobe, standby smoke test and Trivy HIGH/CRITICAL gate passed.
- The earlier #604/#53 results on `7ca065f...` are superseded by these exact-head results. No known failing CI jobs remain for the verified head at this check.
- This verifies automated CI and the isolated queue lifecycle contract only. It does **not** prove a real Vercel Blob private upload/readback round-trip, production-like MP4/SRT download authorization, durable orphan reconciliation, live auth/workspace isolation UAT, or actual YouTube/Canva provider authorization.
- No Neon Production or private Blob Production data was read or modified; no Vercel deployment was triggered; no worker image was published; no paid persistent worker was provisioned; PR #1 was not merged.
- **Next acceptance blockers:** implement and test a provider-backed isolated Blob round-trip and failure/recovery path; verify MP4/SRT download authorization and cross-workspace denial; design durable orphan reconciliation; complete live auth/owner and second-workspace UAT in an isolated environment; obtain independent PR approval. Do not label the product release-ready until the relevant end-to-end gates have evidence.
- Because this roadmap update creates a new commit, rerun CI and Worker Image Acceptance against the resulting new head before treating the documentation commit as fully verified.


## WORKER FAILURE-ARTIFACT CLEANUP HARDENING — 15 DECEMBER 2026

- Found a failure window: after a successful private MP4 upload, a later database finalization failure could cause the job to be released for retry while leaving deterministic MP4/SRT sidecars behind.
- Updated `worker/mp4-worker.mjs`: after `releaseFailedJob` successfully returns (its SQL update is fenced by job ID, worker ID, processing state and no pending cancellation), the same lease owner attempts deterministic MP4/SRT cleanup using the existing namespace-validating helper.
- Cleanup failure is non-fatal to the worker loop and logs an orphan candidate for later reconciliation. A worker whose release loses the lease does not invoke cleanup, preventing deletion of artifacts belonging to a newer lease owner.
- Added a regression contract test in `worker/mp4-worker.test.mjs` asserting cleanup ordering and separate stale-lease handling.
- Commits: `0900a8f9db7476e5c39815d6133c0ae09cff4274` (worker change), `9161bac059a61fd39be3faa74212a0d52438e912` (test).
- Status: IMPLEMENTED; CI PENDING on the resulting head. This is best-effort cleanup, not durable orphan reconciliation. A persistent reconciler still requires a safe inventory/ownership design and isolated Blob-provider acceptance tests.


## MP4 ACCEPTANCE BLOCKER FOLLOW-UP — 15 DECEMBER 2026

- Corrected the retry-artifact regression assertion to use literal source-position checks instead of an incorrectly escaped regular expression. The previous exact-head CI #610 failure was isolated to this assertion; browser E2E and disposable PostgreSQL lifecycle jobs passed. Follow-up commits: `6a877c65dc7ba2387912da975c70c515f1780f13` and `d9d6122aff061b9d1647e66acc2670a88db2ba93`.
- Added an opt-in provider-backed private Blob acceptance script and manual GitHub Actions workflow. It uses a dedicated secret `EDU3D_BLOB_ACCEPTANCE_TOKEN`, explicit operator confirmation, unique disposable fixture paths, private upload/readback byte comparisons, and best-effort fixture deletion. It must not use a Production Blob token. Added runbook: `docs/BLOB_PROVIDER_ACCEPTANCE.md`.
- The Blob workflow guard was corrected to avoid referencing the secrets context directly in a job-level `if`, and the YAML trigger key was quoted. A prior workflow run failed before creating jobs; no provider operation was executed and no Blob credentials were exposed. The workflow still needs a manual run with the dedicated isolated token to prove provider connectivity.
- Added `docs/MP4_ACCEPTANCE_UAT.md` with explicit two-workspace download authorization and live Neon Auth UAT procedures. Existing tests cover authorization mapping and cross-workspace ownership contracts, but no live test identities or isolated Neon Auth credentials were available in this execution.
- Durable orphan reconciliation remains NOT IMPLEMENTED. A schema-only draft was deliberately removed rather than leave an unused migration that the worker did not consume. Current cleanup remains best-effort; do not apply any cleanup migration or claim this blocker closed.
- Current blocker status:
  1. Provider-backed Blob round-trip: harness committed; execution PENDING dedicated isolated token + manual dispatch.
  2. MP4/SRT authorization: existing contract tests and workspace-scoping code present; full provider-backed HTTP UAT PENDING.
  3. Durable orphan reconciliation: OPEN; requires atomic enqueue, lease-safe retry worker, and disposable-PostgreSQL tests.
  4. Live auth/workspace UAT: runbook and unit-level two-workspace checks present; live UAT PENDING isolated Neon Auth identities.
- No PR merge, Vercel deployment, Neon Production mutation, Production Blob access, migration application, or paid worker provisioning.
- Do not label the MP4 feature release-ready until the four gates have successful execution evidence on one exact latest SHA.

## MP4 FOUR-BLOCKER MARATHON UPDATE — 15 DECEMBER 2026

### Implemented in this branch

- Durable orphan reconciliation is now implemented in db/migrations/20261215_mp4_render_artifact_cleanup.sql and worker/mp4-worker.mjs.
  - Failed render release, cancellation finalization, and stale render-lease recovery enqueue deterministic MP4/SRT cleanup records transactionally with the fenced state transition.
  - Cleanup claims use FOR UPDATE SKIP LOCKED; completion and retry updates are fenced by cleanup task ID and worker ID.
  - MP4/SRT deletion is idempotent and retries use bounded exponential backoff. Exhausted attempts and exhausted stale leases become failed with a recorded error.
  - Render retries are blocked while an earlier cleanup task is pending, processing, or failed. The worker refuses to start with EDU3D_MP4_CLEANUP_QUEUE_ENABLED=true if the cleanup migration is missing.
  - Enable only after applying 20261215_mp4_render_jobs.sql followed by 20261215_mp4_render_artifact_cleanup.sql in the target isolated environment. The feature flag is intentionally not enabled in any Production environment by this branch.
- Added disposable PostgreSQL integration coverage for cleanup enqueue records, claim/retry, stale-owner fencing, successful completion, exhausted cleanup lease recovery, and blocking a render while cleanup is unresolved.
- MP4/SRT download validation is centralized in api/_lib/mp4-render-download-policy.mjs with typed declarations and unit tests for cross-workspace denial, non-succeeded states, malformed paths/IDs, and unsafe output sizes. Both download handlers use this policy and retain private Blob reads plus secure response headers.
- Neon Auth now accepts an optional x-edu3d-workspace-id selector. The requested workspace is never trusted by itself: the server verifies the signed user identity and active owner/admin membership for that exact workspace. If no selector is sent, the configured/default workspace remains in effect.
- Added an opt-in two-user/two-workspace Neon Auth UAT script and a manual workflow_dispatch job on Edu3D CI. It checks two positive memberships and both cross-workspace denials without printing tokens.
- Added an opt-in private Blob round-trip script and manual workflow. It uses a dedicated non-production token, unique synthetic MP4/SRT objects, byte-for-byte readback, and cleanup in a finally block.

### Automated verification evidence

- Edu3D CI run 49559268231 on SHA 74083bacedc56bc9e96c5216f5c6b9ff7c812efc: SUCCESS. API helper tests, dependency security gate, TypeScript typecheck, build, browser E2E, and disposable PostgreSQL lifecycle/cleanup integration all passed. The optional live Neon Auth UAT job was skipped because isolated UAT secrets and workspace variables were not configured.
- MP4 Worker Image Acceptance run 49559268253 on the same SHA: image build, non-root/runtime checks, synthetic H.264/AAC probe, real Three.js Chromium rendering, multi-shot MP4/ffprobe, and standby smoke test passed; Trivy HIGH/CRITICAL scan was still running when this note was authored. Do not mark the worker image gate PASS until the Trivy job concludes.
- These results are for the exact SHA shown above; any subsequent commit requires fresh exact-head CI. No image was published.

### Remaining external acceptance dependencies

1. Private Blob provider round-trip: harness is implemented, but the manual run still requires the operator to create a disposable Blob store, add EDU3D_BLOB_ACCEPTANCE_TOKEN, and dispatch Isolated Blob Provider Acceptance with I_CONFIRM_ISOLATED_BLOB_STORE. No provider token was available here; no Production Blob was accessed.
2. Full MP4/SRT HTTP authorization UAT: policy and endpoint contract tests pass in CI. Full provider-backed HTTP round-trip and two-identity cross-workspace API UAT still require the isolated Blob and Neon Auth credentials/identities.
3. Durable orphan reconciliation: implementation and disposable PostgreSQL integration tests are present and passing in CI. Still require a staged isolated migration rehearsal plus provider-backed delete/retry evidence before enabling the worker feature flag in a deployed environment.
4. Live Neon Auth/workspace UAT: script and manual CI job are ready. Requires secrets EDU3D_AUTH_UAT_BASE_URL, EDU3D_AUTH_UAT_JWKS_URL, EDU3D_AUTH_UAT_ISSUER, EDU3D_AUTH_UAT_DATABASE_URL, EDU3D_AUTH_UAT_USER_A_TOKEN, EDU3D_AUTH_UAT_USER_B_TOKEN, and variables EDU3D_AUTH_UAT_WORKSPACE_A_ID, EDU3D_AUTH_UAT_WORKSPACE_B_ID. Use only a disposable Neon Auth/database environment and then manually dispatch Edu3D CI with I_CONFIRM_DISPOSABLE_NEON_AUTH.

### Safety and release boundary

- PR #1 remains OPEN and UNMERGED.
- No Vercel deployment, no Production Neon migration, no Production Blob access, no worker image publication, no paid worker provisioning, and no production environment-variable changes.
- Do not label MP4 production-ready until isolated Blob round-trip, provider-backed HTTP authorization, staged durable-cleanup migration/provider rehearsal, live Neon Auth UAT, and exact-head CI/Worker Acceptance all have recorded PASS evidence.

## ISOLATED BLOB ACCEPTANCE HARNESS HARDENING — 15 DECEMBER 2026

- Review of the manual isolated Blob workflow found that fixture deletion failures were logged but did not fail the workflow. This could produce a false-positive acceptance result with orphaned test objects.
- Updated `worker/blob-provider-acceptance.mjs`: successful acceptance now requires byte-for-byte private MP4/SRT readback **and** successful deletion of every uploaded fixture. Cleanup errors cause a non-zero exit; if an earlier upload/readback step fails, already-uploaded objects are still cleaned up before the original error is surfaced.
- Added `worker/blob-provider-acceptance.test.mjs` regression checks for cleanup-failure reporting, cleanup after a later operation fails, explicit isolated-store confirmation, and production-runtime refusal.
- Updated `docs/BLOB_PROVIDER_ACCEPTANCE.md` with operator recovery steps for a failed cleanup.
- Commits: `5c5ca631a630469d6114b9059ecb27412cdbfe6f` (initial strict cleanup), `6636a3562e5118825845e02e4ebe7ddfbf017b20` (SRT fixture escaping correction), `161721716a46fbb44cc3169fc87dc2eecc1236b0` (regression tests), `2ee5e0858008da78accb6b49a1411fbbc1a457f0` (runbook).
- **Status: IMPLEMENTED; exact-head CI pending.** The Blob provider workflow remains manual and has not been dispatched because no dedicated isolated Blob token is available. No Blob operation was performed.
- The latest verified CI/worker runs remain on earlier head `7b7c19bc49cd479c1126d5a2d6321f197f01db83`: Edu3D CI `49559724441` PASS (validate, browser E2E, disposable PostgreSQL lifecycle; live auth UAT skipped); MP4 Worker Image Acceptance `49559724596` PASS including Trivy. These are not evidence for the new commits.
- No Neon Auth UAT, Production database/storage operation, Vercel deployment, worker publication, paid worker provisioning, or PR merge was performed.


## MERGE READINESS AUDIT — 15 DECEMBER 2026

- PR #1 remains open and unmerged. Current audit scope: 70 changed files; 266 commits ahead of `main`; branch was not behind `main` at audit start.
- Restored the previously uploaded `cadas-voice-studio-main.zip` archive to the PR branch because the earlier ignore/removal change conflicted with the owner's explicit request to retain the source archive in this repository.
- Fixed a correctness gap in MP4 completion: the worker previously swallowed private SRT sidecar upload errors and still marked the job `succeeded`, although the UI exposed an SRT download link. SRT upload is now required before success; upload failure follows the normal failed-job cleanup/retry path.
- Added a regression test ensuring render success cannot be recorded before successful SRT upload.
- The two MP4 migrations create private server-side queue tables without granting table privileges to PUBLIC. API access remains server-side and workspace-filtered; do not expose database credentials or table access to browsers. A separate role/grant/RLS review is still required before any database rollout.
- Confirmed `vercel.json` sets Git deployment automation to disabled. No Vercel deployment was performed.
- Confirmed the worker image workflow builds locally in CI with `push: false`; it does not publish the image.
- Confirmed the isolated Blob workflow requires the dedicated `EDU3D_BLOB_ACCEPTANCE_TOKEN` secret and an explicit confirmation input. The secret is configured by the repository owner; no token was read or exposed by this audit.
- Exact-head CI and worker-image checks must be rerun after the latest commits. Earlier PASS runs on `6635998` do not certify the newer branch head.
- Live isolated Blob round-trip, live two-user/two-workspace Neon Auth UAT, and HTTP-level MP4/SRT authorization UAT remain external acceptance gates. No Production database/storage operation, migration, deployment, or worker provisioning was performed.
- PR #2 adds the same manual Blob workflow to the default branch. This is a distinct operational prerequisite: GitHub generally exposes manual `workflow_dispatch` only when the workflow definition exists on the default branch. Keep PR #2 open until the owner chooses whether to merge this minimal workflow-enablement PR first; do not close it as redundant. PR #1 remains the full implementation PR.


---

## AI support architecture and Gemini quota strategy — 15 December 2026

**Status:** Research and code-level audit addendum. This section extends the product vision above and is the current authority for AI automation design. It does not claim that all proposed AI capabilities are implemented or live-verified.

### 1. Evidence-based code audit

The current source inspected on this branch establishes:

- `src/server/ai/generate.ts` exposes an authenticated text-generation endpoint. It accepts a caller-selected model name after a syntactic safety check, uses `:generateContent`, bounds prompt/system-instruction sizes, limits output tokens, and returns model/text/finish reason.
- `src/server/ai/tts.ts` and `src/server/ai/voiceover.ts` use the Gemini Interactions endpoint for TTS. Both restrict TTS models to `gemini-3.8-flash-lite-tts` and `gemini-3.8-flash-tts`, restrict voice names, and persist generated WAV assets privately. Voiceover parses SRT and limits cue/group counts.
- `api/_lib/http.ts` discovers `GOOGLE_API_KEY` and numbered variants, rotates among configured keys, and retries other keys for authentication, quota, transient provider, and network failures.
- The roadmap branch already identifies Learning Studio live Gemini quality/credential acceptance as open.

**Gaps and risks requiring implementation/audit:**

1. There is no evidence in the inspected generation endpoint of a central task-to-model router, model capability registry, prompt version registry, structured JSON schema validation, token budgeting, project-level usage accounting, or explicit AI job orchestration.
2. The generic text endpoint permits any syntactically safe model identifier supplied by the caller. Replace this with a server-side task allowlist and route policy; callers should select a task/profile, not arbitrary provider model IDs.
3. Text generation uses the legacy `:generateContent` endpoint, while TTS uses `/v1beta/interactions`. Google documentation now identifies Interactions API as its default interface for new agent/model integrations (June 2026). Plan a tested migration of text generation to Interactions API; do not perform a blind endpoint swap.
4. Key rotation improves resilience only when keys genuinely belong to independently configured projects with separate quotas. Gemini rate limits are project-scoped, not key-scoped. Multiple keys in the same project do **not** multiply RPM, TPM, or RPD. Do not create or rotate keys to evade quota limits.
5. Retry logic must distinguish 429 quota exhaustion from transient network/5xx failures. Rotating through keys in the same project after a quota 429 wastes requests and does not restore quota. Add bounded exponential backoff, jitter, Retry-After handling where provided, a project-level circuit breaker, and a queued retry-after-reset state.
6. TTS is a distinct quota/cost domain from text generation. The TTS endpoints and pricing/availability must be verified in the exact Gemini API project before enabling high-volume voiceover. Do not assume text free-tier allowance covers audio generation.
7. Free-tier data handling requires a privacy review. Do not send learner names, account identifiers, sensitive records, private classroom data, or other identifying information to a free-tier model. Use synthetic/anonymized test material until the applicable data terms and deployment tier are approved.

### 2. Gemini model selection and routing policy

**Primary low-cost text model for the free-tier prototype:** `gemini-3.5-flash-lite` (stable/GA model identifier). Google describes it as optimized for high-volume, low-latency, cost-sensitive and agentic tasks. The published Gemini Developer API pricing material lists standard input/output as free of charge on the Free Tier. This is the default candidate for routine Edu3D tasks, subject to the actual project quota shown in AI Studio.

Use it for:
- brief normalization and project metadata extraction;
- curriculum/topic classification and tagging;
- outline, lesson-section and storyboard first drafts;
- scene/shot JSON drafting and schema repair;
- subtitle cleanup, translation, title/description/metadata drafts;
- simple content transformations and low-risk quality checklists.

**Quality escalation candidate:** `gemini-3.8-flash` only when a task needs deeper reasoning, multi-step planning, or complex multimodal analysis and only after the exact project’s AI Studio quota and pricing page confirm access. Keep it out of routine background calls so it does not consume scarce capacity. If unavailable on the Free Tier, do not silently fall back to a paid model.

**Compatibility candidate:** `gemini-2.5-flash` may be retained temporarily for comparison/regression where the project shows Free Tier availability. It is not the preferred new integration target when a stable current model is available. Avoid preview/experimental model IDs in production routing.

**TTS:** Current source uses `gemini-3.8-flash-lite-tts` and `gemini-3.8-flash-tts`. Keep the Lite TTS model as the first candidate for short synthetic voice tests, but gate all real usage behind a quota/billing preflight. Public pricing sources differ in how they surface free-tier TTS availability; Google Cloud Text-to-Speech pricing lists Gemini 3.8 TTS free usage as unavailable. Therefore classify TTS as **NOT CONFIRMED FREE** until the exact Gemini API project's AI Studio rate-limit and billing screens and a small approved test establish otherwise. Never assume it is covered by the text model's free allowance.

**Do not use image/video generation models as a free-tier assumption.** Image and video generation may be paid-only or have separate modality quotas. For the free prototype, use existing/local licensed assets, procedural Three.js geometry, and text-generated scene specifications. Enable image/video model calls only after a separately approved cost and quota check.

### 3. Free quota: what can and cannot be promised

Gemini limits are measured per project and can include requests per minute (RPM), input tokens per minute (TPM), and requests per day (RPD). RPD resets at midnight Pacific Time. Limits vary by model, account/project, and can change. Google does not publish one universal daily token allowance that can safely be promised for every free project.

A Google AI Developers Forum response dated 11 December 2026 specifically states that `gemini-3.5-flash-lite` and `gemini-3.1-flash-lite` use the project's Free Tier RPM/TPM/RPD counters, shared between Interactions and GenerateContent. One example project showed 15 RPM, 250,000 input TPM, and 500 RPD for `gemini-3.1-flash-lite`; this is an account-specific example, **not a guaranteed quota for Edu3D**. The same forum response says `gemini-3.1-flash-lite` is scheduled for shutdown on 7 May 2027 and recommends `gemini-3.5-flash-lite` for new work.

**Required owner-side verification:** open Google AI Studio → the exact project used by Edu3D → Rate limits / Usage and record the live model-specific RPM, input TPM, output constraints (if shown), RPD, billing tier, and current usage. Do not paste the API key into GitHub issues, source files, logs, or chat. The application must not infer quota from a model name.

### 4. Quota-preserving execution policy

Adopt these initial conservative application controls, then tune them from observed AI Studio metrics:

- Default concurrency: 1 request per project; allow at most 2 only after observing stable quota headroom.
- Application pacing: no more than 10 requests/minute for the primary Flash-Lite model until the project's actual RPM is verified.
- Daily application budget: initially cap at 60% of the live RPD shown in AI Studio; reserve the remainder for manual testing and recovery. If quota is not visible, fail closed to a small configurable test budget rather than assuming a number.
- Token budgets: count/estimate input tokens before dispatch when supported; keep system instructions concise; send only the context needed for the current task; cap output by task schema.
- Cache deterministic inputs/outputs by project revision, task type, prompt version, model ID and normalized input hash. Do not reuse output after its dependencies change.
- Batch related short operations into one structured request where quality allows; do not split a single task into many tiny calls.
- Use deterministic code for file checks, scene validation, rendering, audio assembly, ZIP creation, permissions, retries and cleanup. Reserve AI calls for semantic work.
- On 429, respect provider retry information, pause the affected project/model queue, and surface quota exhaustion. Do not cycle keys in the same project.
- Add an owner-configurable hard daily request/token budget and a kill switch. Paid fallback is disabled by default and requires explicit owner approval.
- Log model ID, task, prompt version, input/output token usage when returned, latency, status, retry count and estimated cost. Never log API keys or full private learner content.

### 5. AI workflow ownership by module

| Module | AI responsibility | Deterministic responsibility | Acceptance evidence |
|---|---|---|---|
| Project Assistant | Normalize brief; infer missing production fields | Validate required fields and project state | Valid brief JSON; no invented source facts |
| Curriculum/Learning Designer | Draft learning objectives, explanation and checks | Schema, age/grade bounds, answer-key privacy | Subject/grade/language test set; educator review |
| Script Generator | Narration and on-screen text | Duration/length limits and revision graph | Fact/reading-level review; script-to-scene traceability |
| Storyboard | Scene/shot/transition proposal | Timing arithmetic and manifest validation | Every script segment mapped to a scene |
| Scene Designer | Three.js scene specification | Three.js object creation, bounds, asset loading | Valid manifest and renderable deterministic scene |
| Asset Assistant | Asset descriptions, prompts, alt text | License/provenance, file signature and size validation | Asset provenance and safe file tests |
| Animation Assistant | Motion/transition parameters | Timeline execution and frame scheduling | Reproducible scene timeline |
| Voice/TTS | Voice style and optional speech generation | WAV validation, duration, cue timing, private storage | Audio format and SRT synchronization tests; quota proof |
| MP4 Worker | Optional render-plan assistance | Queue, worker, render, retry, cancellation, cleanup | Existing worker acceptance plus provider-backed tests |
| AI Quality Control | Semantic review of accuracy, clarity and alignment | File integrity, duration, codecs, HTML/CSP/security checks | Rubric results plus deterministic test suite |
| HTML/Interactive Studio | Content/interaction specification | Sanitization, CSP, accessibility and export packaging | Browser E2E, accessibility and security tests |
| Publishing Assistant | Metadata, chapter and description drafts | OAuth, user authorization, upload and publish state | Provider-authorized sandbox round-trip; human approval |

### 6. Implementation phases and gates

**AI-P0 — Safe foundation**
1. Add a central `ai/model-registry` and task-based model router. Default text task route: `gemini-3.5-flash-lite`.
2. Replace arbitrary client model selection with a server-side task/profile allowlist.
3. Add structured-output schemas and validation for brief, learning content, script, storyboard and scene specifications.
4. Add prompt registry/versioning, token budgets, usage ledger, quota-aware queue, bounded retry/backoff, cache and kill switch.
5. Move text generation from `:generateContent` to Interactions API after contract tests; keep compatibility tests for existing clients.
6. Add unit tests proving no key leakage, no paid fallback, no cross-project quota assumptions, and correct 429 handling.

**AI-P1 — End-to-end content pipeline**
1. Connect Project Assistant → Learning Designer → Script → Storyboard → Scene Specification using versioned project artifacts.
2. Add dependency invalidation: changing source/learning objectives invalidates dependent script/storyboard/voice/render artifacts.
3. Add source attribution and uncertainty markers; AI must not fabricate citations or curriculum requirements.
4. Require educator approval before a generated lesson is marked ready for export.

**AI-P2 — Multimedia**
1. Validate TTS availability and quota independently; then implement short-clip and full narration acceptance.
2. Integrate storyboard/scene specifications with the existing MP4 queue and worker contract.
3. Add semantic video/audio review alongside deterministic media probes.
4. Add image/video generation only after a separate quota/cost/privacy approval.

**AI-P3 — Production operations**
1. Add per-workspace budgets, rate limits, usage dashboards and alerts.
2. Add model-version regression set and prompt evaluation suite.
3. Add provider outage fallback, but only to an explicitly approved eligible model; never silently upgrade to paid usage.
4. Complete data retention, privacy and learner-safety review before using real student data.

### 7. Definition of done

AI automation is not complete until:
- each AI task has a named model, prompt version, input/output schema, token budget and owner;
- model calls are server-side and authenticated;
- no client can choose an arbitrary model or bypass budgets;
- free-tier exhaustion pauses queued work safely and does not trigger billing;
- multiple API keys in one project are not treated as additional quota;
- every generated artifact is versioned and traceable to its inputs;
- schema-invalid or unsafe output is rejected before execution;
- deterministic tests cover retry, timeout, 429, provider outage, duplicate jobs and stale artifacts;
- quality acceptance includes educator review and traceable examples;
- live Gemini tests use synthetic/anonymized content and record the exact model/project quota evidence.

### 8. Research references

- Google Gemini API model catalog: https://ai.google.dev/gemini-api/docs/models
- Google Gemini API rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Google Gemini API pricing: https://ai.google.dev/gemini-api/docs/pricing
- Google Gemini API billing: https://ai.google.dev/gemini-api/docs/billing
- Google Gemini API overview / Interactions API: https://ai.google.dev/gemini-api/docs
- Google AI Developers Forum, Free Tier Interactions v1 quota applicability (9–11 December 2026): https://discuss.ai.google.dev/t/gemini-free-tier-interactions-v1-quota-applicability/211328
- Google Cloud Text-to-Speech pricing (Gemini TTS modality pricing and free usage status): https://cloud.google.com/text-to-speech/pricing

**Research caveat:** quotas are project-specific and dynamic. Model availability and prices can change; verify the exact project in AI Studio before enabling any workflow. The roadmap recommendation is a routing policy, not a promise of a fixed daily allowance.


## AI API key pool and round-robin execution policy — 15 December 2026

### Owner-mandated operating requirement

The AI runtime MUST use round-robin scheduling across the configured pool of **152 Google AI Studio API keys**, reported by the owner as originating from nearly **140 distinct Google AI Studio projects**. This requirement supersedes the earlier conservative single-project assumptions (including a global 10 RPM pacing rule or a 60% daily-request cap). Do not collapse the pool into one project-level quota bucket.

### Key-pool architecture

- Load all configured keys from the existing secret configuration; never commit keys, print them, return them through diagnostics, or include them in logs.
- Maintain a stable, deterministic round-robin cursor over eligible key records. Each outbound AI request selects the next eligible key; concurrent workers must advance the cursor atomically so requests do not all select the same key.
- Preserve key-to-project identity as non-secret metadata where available. The scheduler must treat keys from distinct projects as separate quota domains; keys belonging to the same project share that project's effective quota and must not be counted as independent quota capacity.
- Do not assume that 152 keys means 152 independent quota pools. The owner-reported project count is approximately 140; actual project grouping must be derived from configured metadata or safely verified without exposing credentials.
- A failed request may be retried against the next eligible key only for retryable failures and within a bounded retry budget. Do not retry non-idempotent operations blindly.
- On HTTP 429 or provider quota exhaustion, apply cooldown/backoff to the affected key and, where project identity is known, to the affected project quota domain. Continue round robin with other eligible projects. Do not repeatedly cycle through sibling keys from the same exhausted project.
- On authentication/permission errors, quarantine the affected key pending validation; do not silently delete or permanently discard it. On transient network/5xx errors, use bounded exponential backoff with jitter.
- Re-admit cooled-down keys automatically after their cooldown window, with health state retained for observability.
- Provide an operator-controlled pause/disable switch and a safe configuration reload path. Never silently disable round robin or fall back to a single key.

### Required telemetry and safeguards

Record non-secret key identifiers, project grouping identifiers (non-secret), selected model/task, latency, status class, retry count, cooldown/quarantine transitions, and aggregate token/request usage where the provider returns it. Never log API key values, authorization headers, raw learner prompts, or sensitive learner data.

Expose pool health metrics: configured/eligible/cooling/quarantined key counts, distinct known project count, requests per project, 429/auth/transient error rates, retry exhaustion, and per-model usage. Avoid claiming the pool is healthy solely because the key count is 152.

### Model and quota policy

- Keep `gemini-3.5-flash-lite` as the default high-volume text model unless the owner-approved configuration selects another supported model.
- Keep task-to-model allowlisting and capability checks; key rotation must not bypass model availability, terms, or project-level quota restrictions.
- Do not silently switch to a paid model or paid fallback. TTS, image, and video generation retain separate capability and pricing controls.
- Remove earlier roadmap guidance that imposed a fixed global RPM ceiling or a fixed percentage of one project's RPD. Capacity should be governed by per-project scheduling, provider responses, bounded retries, and owner-configurable safeguards.
- The system must remain resilient if some keys are invalid, revoked, exhausted, or temporarily unavailable; the usable pool is the currently eligible set, not the configured count.

### Acceptance criteria (AI-KEY-POOL)

1. Unit tests prove deterministic round-robin distribution across eligible keys, including concurrent cursor advancement.
2. Tests prove keys sharing a project are grouped for quota cooldown and are not treated as independent quota pools.
3. Tests prove 429 on one project moves work to a different eligible project without repeatedly retrying sibling keys from the exhausted project.
4. Tests prove authentication failures quarantine only the affected key unless project-level evidence requires broader quarantine.
5. Tests prove automatic cooldown recovery, bounded retries, retry exhaustion behavior, and safe handling of an empty eligible pool.
6. Tests prove logs and telemetry never contain key material, authorization headers, or raw learner content.
7. Integration tests use mocked provider responses and synthetic key metadata; no live secret values are required in CI.
8. Operational documentation explains how to configure the 152-key pool and project grouping using existing secret storage, without exposing key values.

### Implementation status

**IMPLEMENTED / TESTED — 16 December 2026.** The project-aware round-robin key pool is implemented in `api/_lib/gemini-key-pool.ts` and wired into `api/_lib/http.ts#fetchGemini`. All eight AI-KEY-POOL acceptance criteria are covered by `api/_lib/gemini-key-pool.test.mjs` (20 tests) and `api/_lib/http.test.mjs` (10 tests), using mocked provider responses and synthetic key metadata — no live secrets required in CI. Commits: `d416378` (pool module), `9df518b` (fetchGemini rewire + tests), `ab9aad0` (operator documentation in `docs/AI_KEY_POOL.md` and `.env.example`). Local verification on the exact pushed head: 193 tests / 192 pass / 0 fail / 1 skipped, typecheck pass, build pass, npm audit 0 vulnerabilities, browser E2E 10/10. Live credential validation (loading the real 152 keys, verifying project grouping in AI Studio, and exercising the pool against the live Gemini API) remains an operator-side action; no key should be pasted into chat or committed to Git. See `docs/AI_KEY_POOL.md` for configuration, tuning, observability, and owner actions.


## Visual production engines: Motion Graphics, Blender, Three.js, and Hybrid Studio — 16 December 2026

### Product decision and user experience

Edu3D Studio supports two primary delivery families: **interactive web experiences (HTML)** and **rendered video (MP4)**. The initial creation flow remains deliberately simple:

1. Learning material / topic.
2. Learning approach: conventional/direct explanation, story-based, game-based, visual exploration, experiment/simulation, comic/quest, or a mixed approach.
3. Output template: Auto (recommended), interactive lesson, educational video, 3D animation, presentation, mini-game, comic, or learning module.

An optional **Visual Production Style** setting is available as Auto by default. Advanced users may explicitly select Motion Graphics, Blender 3D, Interactive 3D (Three.js), or Hybrid Studio. Do not force beginners to choose a rendering engine before generation. Auto mode recommends a production route based on the learning objectives, material, interaction requirements, target output, performance constraints, and available worker capabilities.

The UX must distinguish three independent concepts:
- **Learning approach**: how the learner experiences and understands the material.
- **Template/output format**: the structure and delivery form of the artifact.
- **Production engine/style**: how visuals and motion are created and rendered.

This separation prevents confusing choices and allows the same learning design to be delivered through different engines.

### Supported production engines

| Engine / mode | Primary responsibility | Output / integration |
|---|---|---|
| Motion Graphics | Typography, diagrams, icons, charts, transitions, kinetic typography, 2D explainer sequences | HTML/SVG/Canvas and rendered video |
| Blender 3D | High-quality 3D scenes, objects, characters, lighting, camera animation, simulation, offline rendering | Rendered frames/video and reusable 3D assets |
| Three.js Interactive 3D | Browser-native interactive 3D, manipulable objects, spatial demonstrations, interactive scenes | HTML/WebGL experience |
| Hybrid Studio | Compose two or more production engines within a unified timeline and scene plan | HTML interactive project and/or MP4 |

Preferred free/open-source technology candidates:
- Blender for 3D creation and offline rendering (GPL; verify distribution obligations for any bundled or modified components).
- Three.js for browser 3D (MIT).
- Motion Canvas for code-driven motion graphics (MIT; verify project fit and current maintenance before adoption).
- Standard web technologies (HTML, CSS, SVG, Canvas) for lightweight motion and presentation.
- FFmpeg for media assembly, transcoding, and muxing (license obligations depend on the exact build configuration; verify the deployed binary and enabled codecs).

"Free software" does not mean zero operating cost. Rendering consumes compute, memory, storage, electricity, and worker capacity. All fonts, textures, models, audio, plugins, and downloaded assets must have documented usage rights compatible with the intended distribution. The project must not label third-party assets "free" or "royalty-free" without verifying their actual licenses.

### Engine selection and orchestration

The AI must not generate an entire bespoke rendering codebase for every request. It should produce a versioned, validated **Production Specification** describing scenes, assets, timing, camera, animation, narration, captions, interactions, and engine capabilities. Deterministic adapters translate this specification into engine-specific jobs.

High-level workflow:

1. Material understanding and learning-objective extraction.
2. Pedagogical and creative direction.
3. Storyboard and scene specification.
4. Production engine recommendation (Auto) or validation of the user's explicit engine choice.
5. Engine-specific job generation through deterministic adapters.
6. Asset/license validation and preflight.
7. Rendering / browser build.
8. Unified composition: timeline, narration, audio, subtitles, transitions, and encoding as applicable.
9. Automated quality checks and preview.
10. User approval, revision, and artifact packaging.

The production planner must understand engine capability boundaries. For example, browser interactions belong in the Three.js/web runtime; Blender output is primarily rendered media or exported assets, not automatically an interactive browser experience. Hybrid mode may combine Blender-rendered sequences with Three.js interactive scenes and Motion Graphics overlays, but must define timing, resolution, color, camera, and asset hand-off contracts.

### Blender full production capability

Blender is a first-class production path, not merely an asset generator for Three.js. The roadmap target includes a complete MP4 path:
- Generate or select a validated Blender scene specification.
- Run Blender headlessly on an isolated worker with pinned Blender version and approved Python scripts.
- Validate scene, dependencies, output resolution, frame range, and resource budget before rendering.
- Render to an isolated job directory with progress, cancellation, timeout, and retry controls.
- Assemble frames/audio/subtitles with the media composition pipeline.
- Validate the final MP4 (container, codec, duration, dimensions, audio/subtitle expectations, and successful playback probe).
- Store artifacts privately with workspace-scoped access, retention, and cleanup.
- Never execute untrusted generated Python or Blender project files on the application host; isolate worker execution and restrict filesystem/network access.

Blender worker acceptance must cover deterministic fixtures, cancellation, retry/idempotency, resource exhaustion, artifact privacy, cleanup, and an end-to-end synthetic MP4. Live production credentials are not required for CI.

### Motion Graphics production capability

Motion Graphics is a priority early production path because many educational topics benefit from clear diagrams, labels, charts, typography, and concise animated explanations without full 3D rendering. Build reusable, data-driven components and templates rather than generating arbitrary code for every scene. The same validated scene/timeline specification should support browser preview and deterministic video rendering where feasible.

### Production profiles and cost controls

- Auto is the default and selects the least complex engine that meets the learning and output requirements.
- Motion Graphics is preferred for diagrammatic, text-led, chart-led, and lightweight explainer content.
- Three.js is preferred when the learner must manipulate or explore objects in the browser.
- Blender is preferred for cinematic 3D sequences, detailed object animation, and scenes that need offline rendering.
- Hybrid is selected when a meaningful learning benefit justifies the extra orchestration and render cost.
- Users may override Auto, but the UI should explain trade-offs in rendering time, interactivity, output type, and worker availability.
- Engine choice must not silently trigger paid AI services. Local/open-source rendering is distinct from Gemini API usage and has its own compute budget.

### Acceptance criteria (PRODUCTION-ENGINES)

1. UX tests prove learning approach, output template, and production engine are separate settings, with Auto as the beginner-friendly default.
2. Production Specification schema validates engine-neutral scene intent and engine-specific capability requirements.
3. Motion Graphics can produce a browser preview and a validated video artifact from a deterministic fixture.
4. Three.js can produce an accessible, workspace-scoped interactive HTML artifact with interaction tests.
5. Blender worker can render a deterministic fixture to MP4 in an isolated environment and pass media validation.
6. Hybrid composition can combine at least two engine outputs with aligned timing and validated hand-offs.
7. Tests cover unsupported engine capabilities, unavailable workers, resource limits, cancellation, retries, idempotency, cleanup, and private artifact access.
8. Asset provenance records license/source metadata; CI rejects fixtures or bundled assets with missing or incompatible license metadata where applicable.
9. No generated Blender Python, scene file, or arbitrary render script executes on the application host.
10. User can regenerate a selected scene without rebuilding unrelated scenes, while preserving learning objectives and continuity constraints.

### Implementation priority

- **PE-0 — Contracts and UX:** engine-neutral Production Specification, engine capability registry, Auto recommendation contract, separate UX dimensions, asset provenance schema.
- **PE-1 — Motion Graphics:** reusable 2D components, preview, deterministic export, media validation.
- **PE-2 — Three.js:** interactive scene adapter, HTML packaging, accessibility and browser tests.
- **PE-3 — Blender worker:** isolated headless rendering, MP4 pipeline, resource/cancellation/privacy tests.
- **PE-4 — Hybrid Studio:** synchronized composition across engines, unified preview/timeline, partial scene regeneration.

### Status and scope note

This section records the approved product direction and target acceptance criteria; it does not claim that all four engines are already implemented or production-ready. Each engine remains pending until repository code, CI evidence, and end-to-end acceptance tests demonstrate the relevant capability. The use of Blender, Three.js, Motion Canvas, and FFmpeg is a proposed free/open-source stack subject to license, maintenance, security, and deployment verification before adoption.

---

## MARATHON BACKTEST AND ISOLATED UAT STATUS — 16 DECEMBER 2026

**Verified code HEAD:** `23b13bf6a02449d9e0f3c5049364147e7a0ba82e`

### Automated verification
- Edu3D CI run [49699730826](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730826): `validate`, `browser-e2e`, and `worker-lifecycle-integration` SUCCESS.
- `auth-workspace-uat` in that run: SKIPPED; it is not a passing live identity/workspace test.
- MP4 Worker Image Acceptance run [49699730753](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730753): `worker-image` SUCCESS, including synthetic media probe, Three.js Chromium render, multi-shot MP4 probe, standby smoke, and Trivy scan.
- Executor-reported local checks: 198 tests / 197 PASS / 0 FAIL / 1 SKIP; typecheck PASS; build PASS; npm audit 0 vulnerabilities; browser E2E 10/10.
- The reported PE-3 Blender lifecycle remains mocked; do not describe this as live Blender render-to-MP4 acceptance.

### Current disposition
**READY FOR ISOLATED UAT — NOT READY FOR PRODUCTION RELEASE.**

### Remaining gates
1. Isolated Neon Auth UAT with two distinct principals and two workspaces, including cross-workspace denial.
2. Isolated private Blob upload/download round-trip and unauthorized-access denial.
3. Provider-backed MP4/SRT HTTP authorization, ownership, cancellation, retry, and cleanup checks.
4. Secret-safe Gemini key-pool/project-group validation with synthetic prompts and no paid fallback.
5. Independent security review and PR #1 diff review.
6. Owner authorization remains required for merge, deployment, worker publication/provisioning, Production migration/writes, and paid API usage.

### Documentation
- Detailed test/CI evidence: `docs/BACKTEST_REPORT.md`.
- Gate checklist and isolated UAT sequence: `docs/RELEASE_READINESS.md`.
- Update these records after each UAT run or code-changing commit with exact SHA, run IDs, evidence, and remaining blockers.


---

## SYNTHETIC ACCEPTANCE RECHECK — 16 DECEMBER 2026

**Verified PR head:** `bd20926247c225ea43c93fa93235fad31c1bb427`

- Edu3D CI [run #700](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807208): validation, browser E2E, and disposable PostgreSQL worker lifecycle all SUCCESS; live auth UAT SKIPPED.
- MP4 Worker Image Acceptance [run #148](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807169): worker-image SUCCESS.
- Synthetic test coverage exercises JWT verification, workspace authorization boundaries, worker lifecycle and cleanup, plus generated MP4 pipeline acceptance.
- Live Neon Auth, private Blob provider round-trip, Gemini live credentials, and provider-backed Production HTTP tests remain external acceptance gates. No Production credentials or data were used in this run.
- This recheck does not authorize PR merge, deployment, Production migration/writes, worker publication, or paid API use.


---

## INTEGRATION MARATHON UPDATE — 16 DECEMBER 2026

**Integration candidate:** branch `feat/blender-real-render-acceptance`, commit `d7cae9911dfd16331712631c55b4e2866fc2cf9b`.

### Parallel audit disposition

- PR #3 is the strongest integration spine identified in this audit: it contains the AI task/model/prompt registries, structured output validator, AI orchestrator and generation pipeline, project-aware Gemini key pool, engine-neutral Production Specification, Motion Graphics/Three.js/Blender/Hybrid adapters, and the PostgreSQL-backed MP4 worker lifecycle.
- Edu3D CI [run #722](https://github.com/koenbroto25/edu3d-studio/actions/runs/49719649406) passed `validate` and `browser-e2e` on the exact PR #3 head. This is automated/synthetic evidence, not live provider, Neon Auth, Blob, or production-worker acceptance.
- PR #1 and PR #3 have substantially overlapping implementation histories. PR #3 is 28 commits ahead and 2 behind PR #1; do not merge both wholesale. PR #3 contains the additional Blender render acceptance path and is the current integration candidate pending review of the two divergent commits.
- PR #9's simpler in-memory cursor implementation is not the preferred key-pool implementation: PR #3 already contains a richer project-aware pool with same-project quota grouping, bounded retries, transient backoff, telemetry redaction, pause/resume, and synthetic 152-key tests. PR #9 should not be merged over it.
- PR #7's Blob-backed workflow state machine is not a substitute for the MP4 worker's PostgreSQL lease/claim lifecycle. Review whether any task-graph semantics are needed, but do not duplicate the job queue or treat Blob JSON as a durable distributed queue.
- PR #6 and #8 are overlapping roadmap-only branches. Consolidate their useful decisions into this canonical roadmap rather than merging multiple versions of the same document.

### Gemini pool runtime boundary

The project-aware key pool is implemented and unit/mocked-integration tested. Its cursor, cooldowns, quarantine, telemetry, and usage state are process-local in-memory state. They are concurrency-safe within one Node.js runtime but are **not globally coordinated across isolated serverless instances**. A shared coordinator requires a separately reviewed durable store and infrastructure decision. Do not claim global round-robin fairness or cross-instance cooldown from the current implementation.

The request adapter now distinguishes 403 failure classes: quota-shaped 403 responses cool down the affected project domain; explicit invalid-key 403 responses quarantine only that credential; unrelated model/project permission 403 responses return immediately without retrying or quarantining the key. HTTP 429 and 401 retain their quota/auth handling respectively.

### Remaining acceptance gates

1. Re-run exact-head CI after this classification and documentation hardening.
2. Review and reconcile the two divergent commits between PR #1 and PR #3; do not blindly merge either branch.
3. Confirm the AI usage ledger and key-pool state remain documented as per-runtime, and decide separately whether distributed coordination is worth its database/operational cost.
4. Keep live Neon Auth two-principal UAT, private Blob round-trip/denial, live Gemini credential validation, real worker deployment, and production release authorization OPEN.
5. No NeonDB Production migration/write, deployment, worker publication, or paid API call is authorized by this code/documentation update.


### AI Studio workflow wiring — 16 December 2026

The multi-stage AI pipeline is exposed through authenticated `POST /api/ai/generate-pipeline` and connected to the editor as **AI Studio · Konten + 3D + QA**. The existing one-step HTML generator remains available as **Draft HTML cepat**. The route restricts model selection to verified free models, limits the request to 256 KiB, binds quota accounting to the authenticated workspace, and returns a validated Project Manifest with generated HTML and Three.js scene when all stages pass.

The pipeline preserves prior artifacts for targeted regeneration and automatically reruns downstream review after content/scene regeneration. Generated scene nodes are constrained to supported Three.js primitives and normalized before manifest validation.

**Idempotency limitation:** the request trace identifier is a SHA-256 digest, but the AI usage ledger and stage cache remain in-memory within a single API invocation. Repeating the same request in a different serverless invocation is not durably deduplicated. A shared idempotency store remains a separate infrastructure task and must not be claimed complete.

**Verification:** current integration head is `68c737edfcb29d79a62bc5d9deed508600128299`; the subsequent UI/AI pipeline increment is under CI validation. Do not treat the earlier CI run as evidence for these later commits.


### Latest integration correction — 16 December 2026

The earlier historical model recommendation that names `gemini-3.5-flash-lite` as the default must now be read as a **candidate only**. Runtime routing requires `verificationStatus === "verified"` for both implicit and explicit model selection. Until a successful live `/models` verification is recorded, the verified free fallback `gemini-2.5-flash` is selected; the candidate cannot be selected by a normal request. This supersedes older roadmap paragraphs that described the candidate as the active default.

Current integration branch head: `964219f24b59aa6196277cbf323fd32d50e4b32e`. CI run #749 is queued for this exact commit. The immediately preceding run #747 exposed two test-only issues (a malformed mock response fixture and an assertion that still expected the unverified candidate); the current head contains corrections. Browser E2E also exposed a hidden native `<option>` locator assertion; the test now checks the visible page-title input value instead.


## Integrated marathon status — 16 December 2026

**Integration branch:** `feat/blender-real-render-acceptance`  
**Current head:** `eeae421a3c2d800988e24ae91623412e2f18776d`  
**Integration PR:** [#3](https://github.com/koenbroto25/edu3d-studio/pull/3)

### Verified
- AI Studio is wired to authenticated `POST /api/ai/generate-pipeline`; the editor exposes a multi-stage generation action and retains the quick HTML draft path.
- Project kind, learning subject/grade, curriculum, and source material are passed to the generation pipeline; brief and source sizes are bounded before model execution.
- Generated HTML and Three.js scene are normalized and validated as a Project Manifest. QA verdict/findings are surfaced in the editor.
- Unverified Gemini candidates are not used implicitly or explicitly. The verified free fallback is used until live verification marks a candidate verified.
- Edu3D CI #757 passed on `d289992`; CI #756 passed on `a043686`. CI #758 is queued for the exact current head.
- Blender real-render acceptance #35 passed on `a043686`, producing and probing an MP4 using Blender. This is an isolated CI test, not Production deployment.
- Disposable PostgreSQL worker lifecycle integration passed.

### Still open / release boundaries
- AI Studio currently runs synchronously in the API request. It is not yet a durable AI job queue with cross-invocation checkpoints or idempotency. The MP4 worker queue is separate.
- Gemini rotation/cooldown state is process-local; no globally coordinated serverless key-pool store exists.
- RLS and role-boundary remediation is blocked: the isolated Neon audit found six tables with RLS disabled/no policies and `edu3d_owner` has `BYPASSRLS`.
- Neon Auth two-principal UAT is skipped; private Blob round-trip and live Gemini provider acceptance remain unrun.
- YouTube/Canva publishing is not live verified.

No NeonDB Production migration, Production deployment, or provider-secret change was made. Historical roadmap paragraphs describing the unverified Gemini candidate as a default are superseded by the verified-model gate documented in the latest AI model registry section.


### Verification refresh — 16 December 2026

The current code head `eeae421` has full CI SUCCESS in run #758 and real Blender MP4 acceptance SUCCESS in run #37. Worker image run #190 has passed image build, non-root/runtime binary verification, synthetic H.264/AAC, real Three.js headless render, multi-shot MP4, and standby. Only the pinned Trivy scan remains pending. The earlier full worker image run #188 also completed SUCCESS on `a043686`.

These results are CI acceptance only. The RLS/role boundary, Neon Auth two-principal UAT, private Blob provider round-trip, live Gemini provider smoke test, and durable AI generation queue remain open.


### Worker image acceptance closed — 16 December 2026

Run #190 completed SUCCESS on `eeae421`. The pinned Trivy scan passed; the worker image was built and tested but not published. Combined with Blender real-render acceptance #37 and CI #758, the media worker's isolated CI acceptance is green. This still does not constitute a Production deployment or a live project-specific render.


## Exact integration verification refresh — 16 December 2026

**Integration branch:** `feat/blender-real-render-acceptance`  
**Verified HEAD:** `93fcb10c436ebb3f65ca0f8bb51b591ea85529ba`  
**Integration PR:** [#3](https://github.com/koenbroto25/edu3d-studio/pull/3)

### Exact-HEAD CI results

- [Edu3D CI #762](https://github.com/koenbroto25/edu3d-studio/actions/runs/49746782548): SUCCESS — validation (dependency security gate, API helper tests, TypeScript typecheck, production build), browser E2E, and disposable PostgreSQL worker lifecycle all passed. Auth workspace UAT was SKIPPED.
- [Blender Real Render Acceptance #41](https://github.com/koenbroto25/edu3d-studio/actions/runs/49746782400): SUCCESS — isolated worker image build, real Blender MP4 render, and ffprobe verification.
- [MP4 Worker Image Acceptance #194](https://github.com/koenbroto25/edu3d-studio/actions/runs/49746782384): SUCCESS — image build without publication, non-root/runtime binary checks, synthetic H.264/AAC probe, Three.js headless render, multi-shot MP4 pipeline, worker standby, and pinned Trivy HIGH/CRITICAL scan.

The multi-shot pipeline acceptance now uses Three.js so the end-to-end multi-shot test does not start Blender repeatedly in one container. Blender is covered by its separate real-render acceptance workflow. This is an isolation of CI responsibilities, not a removal of Blender support.

### Still open — not release ready

- RLS/role boundary: six inspected tables lack RLS policies; `edu3d_owner` has `BYPASSRLS`. Runtime role separation and two-principal database-level isolation remain unimplemented/unverified.
- Neon Auth live two-principal/two-workspace UAT: SKIPPED.
- Private Blob provider round-trip: not run.
- Live Gemini credential/model acceptance: not run.
- AI Studio remains synchronous in one API request; usage ledger, stage cache, and idempotency remain process-local. Durable AI generation queue/checkpoint/recovery is not implemented.
- YouTube/Canva live OAuth/publishing: not verified.

A design baseline and acceptance plan is recorded in [docs/AI_DURABLE_QUEUE_RLS_PLAN.md](AI_DURABLE_QUEUE_RLS_PLAN.md). It does not authorize Production changes.

No NeonDB Production migration/write, Vercel deployment, worker image publication, provider-secret change, or paid API usage was performed. PR #3 remains open and unmerged. Do not call the application Production-ready until the outstanding security and live-provider gates have evidence.


### Verification refresh — 16 December 2026 (AI queue schema groundwork)

**Integration PR:** [#3](https://github.com/koenbroto25/edu3d-studio/pull/3)  
**Latest code head after CI path correction:** `9f4522530dce6a952bed37e7d8e071a59b996402`

- Edu3D CI #769: validation, dependency security gate, API helper tests, typecheck, production build, and browser E2E passed. The disposable MP4 queue lifecycle test passed. The new AI queue schema test initially failed before applying SQL because its relative migration path resolved to the wrong directory. The test path was corrected in commit `9f4522530dce6a952bed37e7d8e071a59b996402`; exact-head rerun evidence is still pending and must pass before the schema acceptance is considered green.
- [MP4 Worker Image Acceptance #201](https://github.com/koenbroto25/edu3d-studio/actions/runs/49747992900): SUCCESS — image build, non-root/runtime checks, H.264/AAC fixture, Three.js headless render, multi-shot MP4, standby, and pinned Trivy scan. Image was not published.
- [Blender Real Render Acceptance #48](https://github.com/koenbroto25/edu3d-studio/actions/runs/49747992821): SUCCESS — real Blender MP4 render and ffprobe verification.
- Durable AI schema groundwork exists (job/idempotency/lease/checkpoint tables and disposable PostgreSQL test), but no durable AI worker or submit/status/cancel API has been implemented. This is not an accepted or production-ready queue yet.

Release blockers remain: non-BYPASSRLS runtime roles and workspace RLS, two-principal Neon Auth UAT, private Blob provider round-trip, live Gemini acceptance, durable AI worker/API lifecycle, and live YouTube/Canva publishing. No Production DB mutation, deployment, provider-secret change, paid API usage, worker image publication, or external publishing was performed. PR #3 remains open and unmerged.


### Durable AI implementation progress — 16 December 2026

The AI generation schema foundation is now paired with a pipeline checkpoint-resume seam: successful stage values are returned directly by `GenerationPipeline`, rather than being recovered only from the in-memory `UsageLedger`. A fresh-orchestrator test now exercises continuation from saved classify/plan outputs into scene/review. This change is committed on PR #3 (initial code commit `afa6588`, restart test commit `7f50622`). The new exact-head CI run is queued/pending; do not count the test as PASS yet.

Still outstanding: durable PostgreSQL repository and worker, fenced lease/heartbeat/recovery, API submit/status/cancel, two-worker/restart/cancellation integration, trusted workspace context, non-BYPASSRLS runtime roles and RLS. No Production DB mutation or deployment is authorized/performed.


### Exact-head acceptance — 16 December 2026

**Verified code head:** `ff033b42e987c73c58a4a3aa9e5badae5cfef682`

- [Edu3D CI](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625632): SUCCESS — validation/security, API helper tests, typecheck, build, browser E2E, MP4 queue lifecycle and AI queue schema integration. Neon Auth UAT SKIPPED.
- [Worker Image Acceptance](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625669): SUCCESS — full isolated worker image acceptance and pinned Trivy scan; image not published.
- [Blender Real Render Acceptance](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625703): SUCCESS — real MP4 render and ffprobe.

The AI pipeline now emits each successful stage result through `onStageComplete`; a fresh-orchestrator test verifies resumption using prior classify/plan outputs. The AI job schema test also passes on disposable PostgreSQL. These are foundations only: no durable worker loop or submit/status/cancel API exists yet. RLS/runtime role remediation and live provider UAT remain blockers. No Production DB mutation, deployment, provider-secret change, paid API usage, worker image publication, or external publishing was performed.


---

## Superseding implementation status — 16 December 2026

**Current integration candidate:** `feat/blender-real-render-acceptance`  
**Verified exact HEAD:** `5858a64846554cfbf24f1c8e8a26a7a85dc75d0b`  
**PR #3:** OPEN / UNMERGED; base `main`.

### Latest exact-head acceptance

- [Edu3D CI #832](https://github.com/koenbroto25/edu3d-studio/actions/runs/49764422488): SUCCESS — API helper tests, typecheck, production build, Browser E2E, disposable PostgreSQL worker lifecycle integration all passed. Neon Auth UAT skipped by design.
- [Blender Real Render Acceptance #111](https://github.com/koenbroto25/edu3d-studio/actions/runs/49764422474): SUCCESS — real Blender MP4 render and ffprobe passed.
- [MP4 Worker Image Acceptance #264](https://github.com/koenbroto25/edu3d-studio/actions/runs/49764422527): SUCCESS — image build, runtime checks, H.264/AAC fixture, Three.js scene render, multi-shot MP4, standby, and pinned Trivy scan passed. Image not published.

### Durable queue hardening added

- Authenticated submit/status/cancel API and dedicated AI worker are implemented behind fail-closed flags and separate API/worker DB credentials.
- Queue RLS and separate API/worker group roles are present.
- Disposable PostgreSQL acceptance authenticates using temporary API/worker LOGIN roles; the exact-head integration test passed.
- RLS-hidden idempotency collisions map to generic HTTP 409.
- Lease recovery timeout is configurable and bounded; worker heartbeat cadence is capped relative to the lease timeout.

### Remaining work before production consideration

1. Real simultaneous two-worker PostgreSQL claim test.
2. Kill/restart worker at each stage and verify durable checkpoint resumption.
3. Validate request `projectId` ownership against the authenticated workspace.
4. Independent security review of the tenant-context mechanism: session custom settings `app.workspace_id` / `app.owner_id` can be forged by any session with arbitrary SQL access. Do not rely on GUC-based RLS alone against SQL injection or compromised runtime credentials.
5. Live two-principal Neon Auth UAT, private Blob round-trip, and synthetic live Gemini validation.
6. YouTube/Canva OAuth and publishing acceptance.

**Disposition: AUTOMATED CI GREEN; LIVE SECURITY/PROVIDER UAT INCOMPLETE; NOT READY FOR PRODUCTION.** No Production DB write/migration, deployment, provider-secret change, paid API usage, worker image publication, or external publishing was performed.


---

## Queue concurrency/recovery test update — 16 December 2026

Candidate code commit `6f4dfee0a5eb0bd6d3a1c545634ed9dbfe2d84d7` adds:
- Two simultaneous independent worker LOGIN sessions claiming two queued jobs with the production SKIP LOCKED SQL. Assertions require unique IDs and exact fixture coverage.
- Checkpoint persistence across stale-lease recovery, followed by reclaim/read using a worker LOGIN connection.

The previous exact-head code candidate `d9483b1` passed Edu3D CI #833, Blender #112, and MP4 Worker Image #265. CI for `6f4dfee` was pending/in progress when this note was written; do not treat previous results as validating these new tests.

Remaining release gates include actual worker process kill/restart, project ownership validation, tenant-context trust review, Neon Auth/Blob/Gemini live UAT, and publishing verification. Not production-ready.


## Latest exact-head acceptance — 16 December 2026

**Verified PR head:** `d51daa0ffe71f05ebdff54a0d904043a00fa8174` on `feat/blender-real-render-acceptance`; PR #3 targets `main` and remains OPEN / UNMERGED.

- [Edu3D CI #838](https://github.com/koenbroto25/edu3d-studio/actions/runs/49766412722): **SUCCESS** — dependency security gate, API helper tests (including the new concurrent worker claim and checkpoint-recovery assertions), typecheck, production build, Browser E2E, and disposable PostgreSQL worker lifecycle integration all passed. Neon Auth two-workspace UAT was **SKIPPED by design**.
- [Blender Real Render Acceptance #117](https://github.com/koenbroto25/edu3d-studio/actions/runs/49766412875): **SUCCESS** — real Blender render and media probe passed.
- [MP4 Worker Image Acceptance #270](https://github.com/koenbroto25/edu3d-studio/actions/runs/49766412677): **SUCCESS** — worker image build, non-root/runtime checks, H.264/AAC fixture, Three.js render, multi-shot MP4, standby, and pinned Trivy scan passed. Image was not published.
- The new PostgreSQL test now proves two independent worker LOGIN sessions claim distinct queued jobs concurrently, and a committed stage checkpoint survives stale-lease recovery and is readable after a new worker session reclaims the job.

### Remaining release blockers

1. Actual production worker process SIGKILL/restart acceptance with persisted checkpoint resumption; the new test validates independent DB sessions and lease recovery, not termination/restart of the long-running worker executable.
2. Validate request-supplied `projectId` against the authenticated workspace/project record before enqueue.
3. Independent security review of the custom PostgreSQL tenant settings `app.workspace_id` and `app.owner_id`; GUC-based RLS is not a boundary against arbitrary SQL execution using the runtime credential.
4. Live two-principal Neon Auth UAT, private Blob round-trip, and synthetic live Gemini acceptance remain unverified.
5. YouTube/Canva OAuth and publishing remain unverified.

**Disposition: EXACT-HEAD AUTOMATED CI AND MEDIA ACCEPTANCE GREEN; NOT READY FOR PRODUCTION.** No Production DB write/migration, Vercel deployment, provider-secret change, paid Gemini call, worker image publication, or external publishing was performed.


## Project ownership and real worker restart acceptance — 16 December 2026

**Verified code candidate:** `0b6e51545145ee64f40cebd4fa12f99cf8224b16` on `feat/blender-real-render-acceptance`.

### Implemented

- AI job submission now validates a supplied `projectId` against the private `edu3d/projects/<id>/current.json` manifest. The manifest must pass schema validation, contain the exact requested ID, and belong to the authenticated workspace. Missing, malformed, cross-workspace, or unreadable manifests fail closed with a not-found response. If no project ID is supplied, a new UUID is generated for the new job.
- Added unit tests for exact ID matching, workspace isolation, malformed manifests, and legacy unscoped-project behavior.
- Added an actual worker OS-process restart acceptance test using a disposable local PostgreSQL service and a temporary worker LOGIN role. The test starts the worker executable, kills the process after it reads a committed checkpoint, expires the dead lease, starts a new process, and verifies the production recovery loop reclaims the job and loads the same checkpoint. It asserts the completed stage is omitted from the remaining-stage list. The test pauses before provider work and makes no Gemini request.
- CI installs the standard PostgreSQL Node driver only for this disposable process test; production continues to use the Neon serverless driver.

### Exact-candidate automated acceptance

- [Edu3D CI #49776064304](https://github.com/koenbroto25/edu3d-studio/actions/runs/49776064304): **SUCCESS** — API helper tests, project ownership tests, dependency security gate, typecheck, production build, Browser E2E, PostgreSQL queue integration, and real worker process kill/restart/checkpoint-reload acceptance all passed. Neon Auth two-workspace UAT was **SKIPPED by design**.
- [Blender Real Render Acceptance #49776064381](https://github.com/koenbroto25/edu3d-studio/actions/runs/49776064381): **SUCCESS**.
- [MP4 Worker Image Acceptance #49776064348](https://github.com/koenbroto25/edu3d-studio/actions/runs/49776064348): **SUCCESS** — image build, non-root/runtime checks, H.264/AAC fixture, Three.js render, multi-shot MP4, standby, and pinned Trivy scan passed. Image was not published.

### Still open before production consideration

1. Independent security review and stronger tenant-context trust boundary. RLS currently consumes application-settable PostgreSQL custom settings `app.workspace_id` and `app.owner_id`; this is defense against omitted tenant predicates, not protection against arbitrary SQL execution using compromised runtime credentials.
2. Live two-principal Neon Auth UAT, private Blob round-trip, and synthetic live Gemini acceptance remain unverified.
3. YouTube/Canva OAuth and external publishing remain unverified.
4. The process restart test proves lease recovery and durable checkpoint reload/stage selection, not successful completion of the remaining AI stages against a live provider.

**Disposition: AUTOMATED CODE, MEDIA, QUEUE, PROJECT-SCOPE, AND WORKER-RESTART ACCEPTANCE GREEN ON THIS CODE CANDIDATE; NOT READY FOR PRODUCTION.** No Production DB write/migration, Vercel deployment, provider-secret change, paid Gemini call, worker image publication, or external publishing was performed.


## Signed tenant context and latest queue acceptance — 16 December 2026

**Verified code candidate:** `a68bb446441256a8a2df5f8d1f95667c332f2d37`.

### Security change

- Added migration `20261216_ai_generation_signed_tenant_context.sql`.
- API tenant context is now HMAC-SHA256 signed over the canonical payload `workspaceId + newline + ownerId`. The signing key is a 32-byte secret encoded as 64 hexadecimal characters in `AI_TENANT_CONTEXT_SECRET`.
- The matching 32-byte key is stored in `ai_generation_tenant_context_secret`; runtime API/worker roles cannot read this table.
- A pinned-search-path `SECURITY DEFINER` function validates both the transaction-local workspace/owner GUCs and the HMAC signature before the API RLS policy exposes or accepts a row.
- The API runtime fails closed with HTTP 503 when `AI_TENANT_CONTEXT_SECRET` is missing or malformed. Worker role access remains separately scoped to its queue-processing policy.
- PostgreSQL integration acceptance proves: a valid signature sees its own workspace rows; forged GUCs without a signature see no rows; a signature for another workspace is rejected; API cannot read the signing secret or worker checkpoints.

### Secret provisioning — required before enabling the live queue

1. Generate a new secret locally with `openssl rand -hex 32`. Do not paste it into source control, this PR, chat, or logs.
2. Configure that exact 64-character value as the server-side `AI_TENANT_CONTEXT_SECRET` environment variable.
3. After applying the migrations with a privileged database identity, provision the matching bytes in the application schema:

```sql
INSERT INTO ai_generation_tenant_context_secret (singleton, secret)
VALUES (true, decode('<same-64-character-hex-secret>', 'hex'))
ON CONFLICT (singleton)
DO UPDATE SET secret = EXCLUDED.secret, created_at = now();
```

4. Coordinate secret rotation between the database row and runtime environment. If either side is absent or mismatched, API queue access must remain unavailable; do not bypass the signature check.

No real secret has been generated or provisioned by this work. No production migration or deployment has been performed.

### Exact-candidate acceptance

- [Edu3D CI #49777590218](https://github.com/koenbroto25/edu3d-studio/actions/runs/49777590218): **SUCCESS** — dependency security gate, API helper/project-scope/HMAC tests, typecheck, build, Browser E2E, disposable PostgreSQL RLS/queue integration, and actual worker process kill/restart/checkpoint reload all passed. Neon Auth two-workspace UAT was **SKIPPED by design**.
- [Blender Real Render Acceptance #49777590162](https://github.com/koenbroto25/edu3d-studio/actions/runs/49777590162): **SUCCESS**.
- [MP4 Worker Image Acceptance #49777590155](https://github.com/koenbroto25/edu3d-studio/actions/runs/49777590155): **SUCCESS**, including pinned Trivy scan. Image was not published.

### Remaining release gates

- Provision the signing secret in a controlled live environment and run two-principal Neon Auth UAT.
- Complete private Blob round-trip and synthetic live Gemini acceptance.
- Verify YouTube/Canva OAuth and publishing flows.
- Obtain independent review of the SECURITY DEFINER/RLS migration and secret rotation procedure.

**Disposition: SIGNED-TENANT-CONTEXT, PROJECT-SCOPE, QUEUE, WORKER-RESTART, MEDIA, AND AUTOMATED CI ACCEPTANCE GREEN ON THIS CODE CANDIDATE; LIVE SECRET PROVISIONING AND PROVIDER UAT REMAIN OPEN. NOT READY FOR PRODUCTION.**


---

## Superseding execution update — 16 December 2026 (latest verified PR head)

**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `feat/blender-real-render-acceptance`  
**PR:** [#3](https://github.com/koenbroto25/edu3d-studio/pull/3) — OPEN / UNMERGED; base `main`  
**Exact verified HEAD:** `4bf63425bc832cf79cc3af18eec7b3256c542667`

### Exact-head automated acceptance

All three workflows completed successfully against the exact HEAD above:

- [Edu3D CI #49778162305](https://github.com/koenbroto25/edu3d-studio/actions/runs/49778162305): **SUCCESS**.
- [Blender Real Render Acceptance #49778162325](https://github.com/koenbroto25/edu3d-studio/actions/runs/49778162325): **SUCCESS**.
- [MP4 Worker Image Acceptance #49778162270](https://github.com/koenbroto25/edu3d-studio/actions/runs/49778162270): **SUCCESS**.

This exact-head acceptance covers the current validation/security and API test suite, typecheck, production build, Browser E2E, disposable PostgreSQL queue/RLS integration including worker process kill/restart and checkpoint reload, Blender real MP4 render/probe, and worker image acceptance including pinned vulnerability scanning. The worker image was built/tested but not published. These results are automated acceptance evidence, not live-provider or Production acceptance.

### Current implementation state

- AI submit/status/cancel API and dedicated worker lifecycle are implemented behind fail-closed configuration and separated API/worker database credentials.
- Queue lease fencing, heartbeat, checkpoint persistence, retry/recovery, concurrent claims, and real worker process restart/checkpoint reload have automated disposable-PostgreSQL acceptance.
- Supplied project IDs are checked against the private project manifest and authenticated workspace before enqueue.
- Tenant context is HMAC-SHA256 signed; the runtime cannot read the signing-secret table. Forged/mismatched tenant context and cross-workspace access are rejected by automated PostgreSQL tests.
- Blender real-render and MP4 worker-image workflows pass on this exact PR head.

### Release blockers — still not closed

| ID | Gate | Current state | Required closure evidence |
|---|---|---|---|
| R-01 | Signing-secret provisioning | NOT PROVISIONED / NOT LIVE VERIFIED | Owner provisions the same secret in a controlled runtime environment and privileged DB context; then verify safe startup and rotation. Never commit or disclose the secret. |
| R-02 | Neon Auth two-principal/two-workspace UAT | NOT RUN | Two real test principals prove login, ownership, isolation, and denied cross-workspace access in an isolated acceptance environment. |
| R-03 | Private Blob lifecycle | NOT LIVE VERIFIED | Authenticated create/read/update/delete or round-trip, checksum, ownership, and recovery acceptance against the configured private provider. |
| R-04 | Gemini provider acceptance | NOT RUN | Explicitly authorized synthetic low-cost provider test; verify configured model/key routing, failure behavior, usage accounting, and no paid fallback outside the approved limit. |
| R-05 | Independent security review | OUTSTANDING | Independent review of HMAC tenant-context migration, SECURITY DEFINER function/search path, grants, RLS policies, and secret rotation/recovery. |
| R-06 | YouTube and Canva integrations | NOT LIVE VERIFIED | Verify authorized OAuth scopes and a controlled non-publication workflow first; any external publishing requires separate explicit approval. |
| R-07 | Remaining-stage live worker completion | NOT VERIFIED | In isolated acceptance, prove a recovered worker can complete the remaining stages with a test provider and persist final artifacts; current restart test intentionally stops before provider work. |
| R-08 | PR governance and main | OPEN / UNMERGED | Independent PR review, owner approval, merge only after explicit authorization, then fresh required CI on resulting `main` SHA. |

### Next execution order

1. **Code-side audit (safe to continue now):** inspect queue/API/worker failure paths, tenant-context migration grants and function search path, secret rotation behavior, project manifest edge cases, and worker shutdown/recovery semantics. Add regression tests and update this roadmap with exact evidence.
2. **Acceptance harness:** add a deterministic test-provider lifecycle proving recovered work can finish remaining stages and persist output without calling Gemini. Keep all fixtures disposable and isolated.
3. **Review package:** prepare a concise security-review checklist and SQL/grant/RLS evidence for independent review; do not apply any Production migration.
4. **Owner-controlled live gates:** after the owner provisions the signing secret and explicitly authorizes an isolated environment, run Neon Auth two-principal UAT, private Blob round-trip, and bounded synthetic Gemini acceptance. Do not create or change secrets on the owner's behalf.
5. **Integration readiness:** verify YouTube/Canva authorization and non-publishing paths; publishing remains separately gated.
6. **Release governance:** obtain independent review and owner approval; only then consider PR merge. Re-run CI on the resulting main SHA. Deployment remains a separate explicit decision.

**Disposition:** EXACT-HEAD AUTOMATED CI, QUEUE/WORKER RESTART, BLENDER RENDER, AND MP4 IMAGE ACCEPTANCE GREEN. LIVE AUTH, SECRET PROVISIONING, PRIVATE BLOB, GEMINI, THIRD-PARTY INTEGRATIONS, AND INDEPENDENT SECURITY REVIEW REMAIN OPEN. **NOT PRODUCTION-READY.**

No Production database migration/write, Vercel deployment, provider-secret change, paid Gemini request, worker image publication, or external publishing was performed in this update.


## Parallel execution update — 16 December 2026 (worker completion and verifier hardening)

**Implementation branch:** `feat/blender-real-render-acceptance`  
**Latest implementation commit before this documentation update:** `502e5c7dc283c81cd9d2959a8839868bacb7d44f`  
**PR:** [#3](https://github.com/koenbroto25/edu3d-studio/pull/3), OPEN / UNMERGED.

### Work completed in this group

1. **Deterministic worker test-provider seam**
   - The worker can load a deterministic test orchestrator only when both `NODE_ENV=test` and `AI_WORKER_TEST_PROVIDER=deterministic` are set.
   - Production execution continues to instantiate the normal `GenerationPipeline` and normal orchestrator; the test provider is not selected by production configuration.
   - Added a fixed fixture that returns valid classify, learning-plan, scene, and review outputs without making network/provider calls.
   - Worker emits a structured `ai_worker_job_succeeded` event only after the repository's fenced success update completes.

2. **End-to-end process-restart acceptance strengthened**
   - The first worker process is still terminated after it reloads the persisted classify checkpoint.
   - The replacement worker now uses the deterministic provider to execute the remaining plan, scene, and review stages.
   - Acceptance asserts terminal `succeeded:100`, all four durable stage checkpoints, and a persisted successful pipeline result.
   - This extends the earlier restart test from proving recovery/stage selection to proving completion of the remaining pipeline with a test provider. It does not claim live Gemini acceptance.

3. **SECURITY DEFINER verifier search-path hardening**
   - Migration now discovers the schema where pgcrypto is actually installed and pins the verifier search path to `pg_catalog`, the target application schema, and that actual pgcrypto schema.
   - This avoids assuming that an already-installed pgcrypto extension resides in `public`.
   - Disposable PostgreSQL integration assertions now check that the verifier is SECURITY DEFINER, its search path is pinned to the discovered schemas, and PUBLIC has no EXECUTE grant.

### Commit sequence

- `ec77900eb85e2e9614ef2f13d2f2f4e87e89a0f7` — worker test-provider seam and post-finish event.
- `709b472055a8dde8f21918328d5b10f9a19919c5` — deterministic test-provider fixture.
- `dbfb6d0f9cf52a0a446840c3d677ff3efa9f313a` — worker process restart test now asserts full remaining-stage completion.
- `5fbe9223a6bb91564837866873e852e73f1ea07c` — pgcrypto schema discovery and pinned search path.
- `502e5c7dc283c81cd9d2959a8839868bacb7d44f` — verifier privilege/search-path assertions.

### Verification state at documentation time

- The files and commits were fetched back from GitHub and their intended changes were confirmed.
- GitHub workflow-run and combined-status lookups returned no run/status entries for implementation commit `502e5c7` at the time of this update. Therefore the new test and migration changes are **IMPLEMENTED; EXACT-HEAD CI PENDING / NOT VERIFIED**. Do not mark this work group PASS until the actual CI workflow reports success on the exact head.
- No local test execution is claimed in this record.

### Next parallel work queue

1. Obtain exact-head CI for the current implementation; diagnose and fix any test failure, then rerun all required workflows.
2. Audit AI queue API grants against every SQL statement used by enqueue, status, cancel, and worker lifecycle; add least-privilege regression tests.
3. Audit worker lease heartbeat, stale-lease recovery, cancellation races, retry exhaustion, and graceful shutdown; add deterministic tests for any uncovered race.
4. Review the signed-context migration under a non-superuser migration/owner fixture and test missing/mismatched secret fail-closed behavior.
5. Prepare independent review notes and owner-run live acceptance steps. Neon Auth, private Blob, and Gemini live gates remain blocked on controlled credentials/environment and explicit authorization.

**Current disposition:** IMPLEMENTATION ADVANCED; AUTOMATED ACCEPTANCE FOR THIS NEW WORK GROUP NOT YET VERIFIED. Prior exact-head CI remains valid only for its own recorded SHA. PR #3 remains open/unmerged; no Production migration/write, deployment, secret change, paid provider call, worker image publication, or external publishing was performed.


### Additional tenant-verifier negative coverage — 16 December 2026

Commit `08b7a1b23819fc179f9d19fa1a317b9ee0af1715` extends disposable PostgreSQL integration coverage to assert:
- An incorrect 64-hex HMAC signature cannot authorize a tenant.
- A valid signature for a different owner cannot authorize the current owner setting.
- Removing the database-side signing secret makes a previously valid signature fail closed; the disposable fixture restores its temporary secret before continuing.

This is implementation/test coverage only. Exact-head CI for the subsequent implementation and test commits must pass before acceptance is marked green. No live signing secret was created or provisioned.


## Exact-head acceptance — worker completion and tenant verifier hardening — 16 December 2026

**Verified PR head:** `773cd9662442a5fe41224d900febc82bce3d70c7`  
**PR #3:** OPEN / UNMERGED; base `main`.

All three workflows completed successfully on this exact head:

- [Edu3D CI #49780402650](https://github.com/koenbroto25/edu3d-studio/actions/runs/49780402650): **SUCCESS** — dependency security gate, API helper tests, TypeScript typecheck, production build, Browser E2E, disposable MP4 lifecycle, and disposable AI queue schema/RLS integration all passed. The live Neon Auth workspace UAT job was **SKIPPED by design**.
- [Blender Real Render Acceptance #49780402632](https://github.com/koenbroto25/edu3d-studio/actions/runs/49780402632): **SUCCESS** — isolated worker image build, real Blender MP4 render, and ffprobe verification passed.
- [MP4 Worker Image Acceptance #49780402637](https://github.com/koenbroto25/edu3d-studio/actions/runs/49780402637): **SUCCESS** — image build without publication, non-root/runtime binary checks, H.264/AAC fixture probe, Three.js headless render, multi-shot MP4, standby, and pinned Trivy scan passed. Worker image was not published.

The disposable PostgreSQL AI queue test passed the actual process restart path: first worker process was killed after loading a committed checkpoint; replacement worker reclaimed the expired lease, loaded the same checkpoint, ran the remaining plan/scene/review stages through the deterministic test-only provider, and persisted all four checkpoints plus `succeeded:100` and the final successful result. The test makes no Gemini/network request.

The same schema integration test passed SECURITY DEFINER/search-path/PUBLIC-grant assertions and negative cases for incorrect HMAC, a signature belonging to another owner, and a missing database-side signing secret. Expected permission-denied messages in the test log are negative assertions confirming API cannot read the secret table or worker checkpoints.

**Disposition:** NEW WORKER-COMPLETION AND TENANT-VERIFIER HARDENING ACCEPTED BY EXACT-HEAD AUTOMATED CI AND MEDIA WORKFLOWS. Live Neon Auth, private Blob, Gemini, YouTube/Canva, and independent security review remain open. **NOT PRODUCTION-READY.** No Production DB mutation, deployment, secret provisioning, paid provider request, worker image publication, or external publishing was performed.


### Independent security review package prepared — 16 December 2026

Added [`docs/AI_QUEUE_SECURITY_REVIEW.md`](AI_QUEUE_SECURITY_REVIEW.md) as a structured review pack covering:
- API/worker/migration identity and least-privilege boundaries.
- SECURITY DEFINER ownership, pinned search_path, pgcrypto schema, function grants, and schema CREATE rights.
- HMAC tenant-context threat model and fail-closed negative cases.
- Queue lease fencing, concurrent claims, cancellation, retry, checkpoint integrity, and worker restart.
- API principal derivation, project manifest ownership, idempotency, and SQL grants.
- Secret provisioning/rotation risks and required reviewer evidence.

The document is a checklist for an independent reviewer, not a claim that the review has occurred. It explicitly notes the current single-active-key rotation limitation and calls for reviewer assessment before production. No secret values are included.

## Additional correctness audit — cached review rejection — 16 December 2026

**Finding:** A worker restart could incorrectly turn a previously rejected AI review into a successful job. The review stage output is checkpointed before the pipeline evaluates its verdict. On retry, the stage is restored from the checkpoint and omitted from the regeneration list; the prior pipeline only checked `verdict === "fail"` inside the branch that executes a fresh review. With no stages left to regenerate, the cached rejection could therefore be bypassed and a successful manifest returned.

**Correction committed to `feat/blender-real-render-acceptance`:**
- `0f0017a` — pipeline now re-evaluates a persisted review verdict even when no stages need regeneration.
- `2de0bb0` — worker classifies a failed review verdict and manifest-validation failure as permanent; only an actual failed stage is eligible for retry. This avoids retrying a deterministic rejection three times.
- `5b2f11c` — regression test proves a cached failed review remains rejected after restart with an empty regeneration list and cannot produce a manifest.

**Verification:** The changes are committed, but exact-head CI for the new commits is pending. Do not mark this finding closed until Edu3D CI, Blender acceptance, and MP4 worker-image acceptance complete on the latest branch SHA.

**Security/release boundary:** This is a code-side correctness fix only. No live Gemini request, secret provisioning, database migration, deployment, image publication, or PR merge was performed.

## Worker retry policy hardening — 16 December 2026

**Finding:** The worker previously retried every failed pipeline stage and most unexpected worker exceptions. That included permanent failures such as provider authorization errors, unknown tasks, invalid configuration, validation failures, and deterministic checkpoint errors. Repeating those failures wastes attempts and can obscure the real cause.

**Implemented on this branch:**
- Added `worker/ai-generation-retry-policy.mjs` with a fail-closed allowlist for explicit transient provider/network failures and selected transient PostgreSQL SQLSTATEs.
- Provider HTTP 429/quota and transient 5xx/network failures can retry, bounded by the queue's existing `max_attempts` and exponential backoff.
- Authorization, client errors, model/configuration errors, validation failures, unknown exceptions, review rejection, manifest validation errors, cancellation, and lease loss are not retried.
- Worker result handling now retries only when the failed stage's error code is explicitly classified as transient.
- Unexpected exception handling preserves a safe machine error code when present and retries only recognized transient codes.
- Added focused unit tests for transient, permanent, SQLSTATE, transport, and unknown error cases.

Commits: `614f17d`, `a3cf38a`, `70501a0`.

**Verification gate:** exact-head Edu3D CI, worker lifecycle integration, Blender render acceptance, and MP4 worker-image acceptance must all pass before this work is accepted. No live database, provider credentials, deployment, or paid provider call was used.

## Queue project identity consistency — 16 December 2026

- `93742d6` — disposable PostgreSQL worker-process integration now asserts the persisted manifest project ID exactly matches the queue's project ID, covering the real restart/resume path as well as the unit pipeline test.

**Finding:** The durable queue carries a stable `project_id`, but `GenerationPipeline` previously called `createProjectManifest()` without overriding its randomly generated project ID. The resulting manifest could therefore refer to a different project than the queue row that owns the job, breaking downstream save/ownership association.

**Correction committed:**
- `dbd2bee` — pipeline now stamps the exact `options.projectId` onto the generated manifest before validation and persistence.
- `0c16caf` — regression assertion verifies that a generated manifest preserves the queue/project identity.

**Verification:** The current exact-head CI is pending/in progress. Do not close this finding until API tests, worker lifecycle integration, and all required acceptance workflows pass on the newest HEAD.


## Worker graceful shutdown and retry allowlist hardening — 16 December 2026

**Implementation commits:** `e4748fa`, `9d492a8`, `034614f`, `8c1e7e8`, `ab148ad`, `93fb70d` (plus the sequential documentation commits below).

### Code changes
- AI worker now handles SIGTERM/SIGINT through a process-level AbortController and propagates shutdown to the active GenerationPipeline signal.
- Shutdown stops new queue claims, aborts active work, and deliberately does not mark the job failed or succeeded. The current fenced lease is left intact for normal lease-expiry recovery by a replacement worker.
- Added a post-pipeline shutdown fence so an implementation/provider that returns despite abort cannot finalize success after shutdown was requested.
- Added a disposable PostgreSQL child-process acceptance: send SIGTERM while a real worker process is active, assert it exits without terminalizing the job, expire the lease, and prove a replacement worker completes remaining stages using the deterministic test-only provider.
- Removed the blanket PostgreSQL `08xxx` retry rule. Only explicitly listed SQLSTATEs remain retryable; representative unreviewed connection-class codes now have negative tests.

### Exact-head verification status
The changes above are **IMPLEMENTED; exact-head acceptance PENDING**. The previous 3/3 green runs on `3aa1aa65230d188cdef8cb568b744b1fa4e1ba36` do not validate these later commits. Required gates: Edu3D CI (including the disposable PostgreSQL worker lifecycle), Blender Real Render Acceptance, and MP4 Worker Image Acceptance on the new exact HEAD.

### Release boundary
No production database write/migration, Vercel deployment, secret provisioning, live/paid Gemini request, worker image publication, or PR merge was performed. PR #3 remains open/unmerged. Independent security review and owner-controlled Neon Auth, Private Blob, Gemini, YouTube/Canva gates remain outstanding.


## MP4 worker shutdown alignment — 16 December 2026

- MP4 worker now shares the controlled SIGTERM/SIGINT shutdown model: the active render receives an AbortSignal, child render processes can be cancelled, and the worker does not mark a shutdown-interrupted job failed/succeeded or release its lease. Recovery remains lease-expiry based.
- Added static contract tests for signal propagation and the shutdown branch's separation from permanent failure/retry release.
- AI worker has a disposable PostgreSQL child-process acceptance that sends SIGTERM, verifies non-terminal state/retained lease, and proves replacement-worker completion. MP4 worker shutdown currently has static contract coverage only; a live Blob-backed child-process shutdown acceptance remains a separate external integration gate.
- Exact-head CI for all changes in this section is pending until the newest PR SHA's workflows complete.


## CI runner dependency-install reliability — 16 December 2026

**Finding:** An intermediate Edu3D CI browser job failed before E2E execution because the GitHub-hosted runner's optional Microsoft apt repository returned HTTP 403 during `playwright install --with-deps chromium`. This was an environment package-source failure, not an application/browser-test assertion.

**Correction:** The CI workflow now removes only the optional `packages.microsoft.com` apt source from the ephemeral hosted runner before Playwright installs Chromium and its required system packages. No project dependency, runtime environment, or production configuration is changed.

**Verification:** The workflow adjustment is committed in `1d39afad34fde7301ea3dd5b63fe67d148df5dfe`. Exact-head CI for the latest follow-up commit must complete before marking the workaround accepted. Prior worker-lifecycle integration passed on `235073cbc3c2f57b4cb18c5b7768edf515e5f07a`; Blender acceptance passed on `26aabcd4bfa29ef2581e9748a35c621faa4973fc`. These are component evidence, not a substitute for all three workflows on one exact HEAD.


## Exact-head acceptance completed — 16 December 2026

**Verified implementation and documentation head:** `7537a2835178e076b385d480ca7deb59097033da`  
**PR #3:** OPEN / UNMERGED; base `main`.

All three required workflows completed **SUCCESS** on this exact SHA:

- [Edu3D CI #49806427486](https://github.com/koenbroto25/edu3d-studio/actions/runs/49806427486) — SUCCESS. Dependency security gate, API helper tests, TypeScript typecheck, production build, browser E2E, and disposable PostgreSQL worker lifecycle all passed. Neon Auth two-principal live UAT was SKIPPED by design.
- [Blender Real Render Acceptance #49806427322](https://github.com/koenbroto25/edu3d-studio/actions/runs/49806427322) — SUCCESS. Isolated worker image build, real Blender MP4 render, and ffprobe verification passed.
- [MP4 Worker Image Acceptance #49806427305](https://github.com/koenbroto25/edu3d-studio/actions/runs/49806427305) — SUCCESS. Worker image build, runtime/non-root checks, H.264/AAC fixture, headless Three.js render, multi-shot MP4, standby smoke test, and pinned Trivy scan passed. Image was not published.

The disposable PostgreSQL AI queue integration passed the SIGTERM worker shutdown scenario: the worker exited without terminalizing the active job, the lease was recovered, and a replacement worker completed it with the deterministic test-only provider. The same integration suite also passed the existing restart/checkpoint, RLS, HMAC negative-case, and project identity checks.

The CI runner workaround for the optional Microsoft apt repository was exercised successfully: both Playwright installation steps completed and browser E2E passed.

**Disposition:** Code-side worker shutdown/retry hardening and all three automated acceptance workflows are green on the exact SHA above. MP4 worker shutdown has static contract coverage; a full Blob-backed process shutdown acceptance is still not run. Independent security review, live Neon Auth, private Blob, Gemini provider, YouTube/Canva OAuth, and publishing gates remain open. **NOT PRODUCTION-READY.**

No Production DB migration/write, Vercel deployment, secret provisioning, paid/live Gemini request, worker image publication, external publishing, or PR merge was performed.


## MP4 graceful-shutdown follow-up — 16 December 2026

A source-level follow-up found that SIGTERM/SIGINT reached the MP4 worker's FFmpeg and Blender paths, but was not passed into the Three.js/Playwright frame renderer. The worker now passes the active AbortSignal into `renderSceneFrames`; the renderer checks cancellation between frames and closes the headless browser on abort. A regression contract test asserts this propagation. Exact-head CI, Blender acceptance, and MP4 image acceptance must be rerun on the resulting commit before this change is considered validated. Full Blob-backed process-level MP4 shutdown acceptance remains an external test gap.


## AI end-to-end runtime focus and gap closure — 17 December 2026

The owner has directed the next workstream to focus on actual end-to-end AI operation rather than adding unrelated UI or renderer scope. A dedicated acceptance register has been added at `docs/AI_E2E_RUNTIME_ACCEPTANCE.md`.

### Evidence-based gap audit
- Durable queue and worker process lifecycle are CI-proven only with disposable PostgreSQL and deterministic test provider. The live Neon Auth UAT workflow is opt-in and was skipped; live Gemini and private Blob acceptance workflows have not been run.
- `api/ai/jobs.ts` depends on authenticated Neon identity, private project manifest access, queue API enablement, a non-BYPASSRLS runtime role, and a matching API/database tenant HMAC secret.
- `worker/ai-generation-worker.mjs` separately requires a dedicated worker DB URL plus explicit worker/RLS acceptance flags.
- `worker/blob-provider-acceptance.mjs` validates private Blob byte round-trip and deletion of synthetic MP4/SRT fixtures only; it does not prove AI project manifest persistence or learner retrieval.
- Blender/MP4 CI renders synthetic acceptance media; it does not prove generated lesson content is converted to publishable media.
- **New code finding:** the worker's AbortSignal was accepted by `GenerationPipeline` but not forwarded into `AiOrchestrator.runTask` or the Gemini fetch. That meant shutdown/cancellation could leave an in-flight provider request running and potentially consume retries. A dedicated fix and regression tests are being implemented on `feat/ai-e2e-runtime-acceptance`.

### Scope and safety
- Focus is one bounded learning brief through authenticated enqueue, durable queue, live Gemini, validated manifest, private persistence/readback, and cleanup.
- The first real-provider trial must use disposable Neon/Auth/Blob resources, one explicitly approved non-production Gemini key, paid fallback disabled, and a strict request/time budget.
- No production migration/write, production worker activation, Vercel deployment, public publishing, or automatic patch approval is authorized by this workstream.
- Do not claim E2E complete until one correlated job has authenticated principal, all stage checkpoints, provider evidence, private artifact checksum/readback, cross-user denial, and verified cleanup.


### Critical product-flow gap — project persistence and media dispatch — 17 December 2026

A deeper source audit of `AiGenerationJobRepository.finish()` shows the final result is stored only as JSONB in `ai_generation_jobs.result`. The AI worker does not write the generated manifest to the private project Blob path `edu3d/projects/<projectId>/current.json`, while `api/ai/jobs.ts` uses that private object for project ownership authorization. Therefore a completed job is not yet a saved/reopenable project. In addition, the AI worker does not dispatch its generated lesson/scene to the MP4 worker; current Blender/MP4 acceptance remains a synthetic independent fixture.

This is now a top-priority product blocker. Next implementation must add private revisioned ProjectManifest persistence with checksum, lease-fenced/idempotent publication and owner-scoped reopen; then add an idempotent media outbox/dispatch from validated learning/scene output to MP4/SRT production. Add cross-workspace denial, stale-worker publication, partial-upload cleanup and artifact readback tests. No implementation of these two product paths is claimed yet. Keep production writes, public publishing and worker activation disabled until isolated acceptance passes.


## AI E2E cancellation-test correction — 17 December 2026

- Candidate head `a2c9036b13327cd4d95bb5897d24c517c73b1533` passed disposable PostgreSQL worker lifecycle and browser E2E; dependency audit passed. Both the dedicated AI acceptance validate job and standard CI validate job exposed one deterministic-test race: cancellation was triggered by a zero-delay timer before asynchronous cache lookup had reached the provider adapter.
- The cancellation test now awaits an explicit provider-start signal before aborting, so it verifies the in-flight request path and no-retry behavior instead of relying on scheduler timing.
- New exact-head CI is required; this is a correction, not a green status claim. Project Blob persistence, AI-to-media dispatch, live Gemini/Auth acceptance, and owner-scoped reopen remain open blockers.


## AI project persistence implementation — 17 December 2026

- Added private immutable, job-addressed ProjectManifest revisions and etag-guarded `current.json` publication from the AI worker.
- Project manifests are validated and stamped with the queue job's owner/workspace; cross-workspace overwrite is denied. SHA-256 and byte length are recorded in the job result.
- Job success and artifact publication are fenced by a database row lock plus exact worker lease token. A same-job retry reconciles the immutable artifact without creating duplicate revisions.
- Added focused storage-contract tests for initial write/readback, checksum, replay, revision advance, cross-workspace denial, and concurrent etag change.
- CI is required before this work is accepted. Blob and PostgreSQL do not share a distributed transaction, so an interrupted DB commit can leave a private orphan revision; deterministic naming makes replay safe, while orphan cleanup remains a follow-up.
- Still open: generated lesson/scene -> MP4 outbox dispatch; real Gemini call; authenticated Neon Auth UAT; private Blob integration readback in isolated credentials; project reopen as the owning principal and denial for another principal. No production deployment or database changes are included.


## AI learning-to-video dispatch implementation — 17 December 2026

- Learning output now produces a bounded storyboard from normalized lessons and includes the video output target.
- The AI worker's lease-fenced terminal transaction now writes the private manifest artifact and atomically inserts an MP4 queue row using workspace + job idempotency. Render request is pinned to the exact manifest revision and 1280x720/24fps profile.
- Added a least-privilege grant migration: the AI worker can INSERT/SELECT MP4 queue rows; the API role cannot enqueue MP4 work directly.
- Extended disposable PostgreSQL process acceptance to assert artifact checksum/revision metadata and the MP4 queue row. The test-only in-memory Blob adapter is strictly NODE_ENV=test; it is not a live Blob acceptance.
- Exact-head CI required. Still open: actual private Vercel Blob integration/readback, real Gemini request, authenticated Neon Auth user flow, real MP4 worker consuming the generated storyboard and verifying MP4/SRT checksums, and end-user project reopen/cross-workspace denial. No production worker activation, deployment, DB mutation, or YouTube publishing.


## Authenticated project reopen acceptance — 17 December 2026

- Manual isolated Neon Auth UAT now includes a private Blob project fixture and invokes the actual project-library GET handler with two real tokens: the owning workspace must reopen the manifest (200), while a separate workspace must receive 404.
- Requires explicit confirmation for both disposable Neon Auth and a dedicated non-production Blob token; cleanup runs in a finally block. This workflow was not triggered because the isolated credentials/resources are not configured in this execution.
- AI-to-MP4 PostgreSQL acceptance now asserts the render queue workspace is inherited from the lease-locked AI job row. This prevents unscoped generated manifest fields from determining tenant routing.


## AI E2E candidate CI green — 17 December 2026

- Exact candidate commit `fca7c8891dd362cfd11312383f6aca4735358e08`, AI End-to-End Candidate Acceptance #50058024182: SUCCESS.
- Validation: dependency audit PASS; 307 unit/contract tests (305 PASS, 2 skipped, 0 failed); typecheck PASS; production build PASS.
- Durable worker lifecycle: PASS, including disposable PostgreSQL worker restart, private manifest adapter readback/checksum, transactional MP4 dispatch, and least-privilege worker/API assertions.
- Evidence uses deterministic provider and test-only in-memory Blob adapter. Live Gemini, live Vercel Blob, two-user Neon Auth/project reopen UAT, actual MP4 rendering from the new queue, TTS voiceover, and external publication remain open release gates.


## AI-to-MP4 real worker acceptance green — 17 December 2026

- Exact candidate commit `119f9199b9d995b06a5ddb01af9a425bd4858208`, AI End-to-End Candidate Acceptance #50061227115: SUCCESS.
- 307 unit/contract tests: 305 PASS, 2 skipped, 0 failed; dependency audit, typecheck, and production build PASS.
- Disposable PostgreSQL lifecycle test starts the AI worker, persists the manifest to a shared file-backed private test store, atomically queues MP4 work, then starts the separate MP4 worker process. Real FFmpeg renders the lesson storyboard; MP4 and SRT are read back and verified.
- Test found and fixed JSONB key-order comparison; dedicated AI E2E workflow now installs FFmpeg and DejaVu fonts.
- Still open: live Gemini generation, real private Vercel Blob acceptance, real two-user Neon Auth/project-library reopen UAT, TTS voiceover (current render is text + silent audio), and external YouTube release. No production activation or deployment.
