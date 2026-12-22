# Edu3D Studio — Master Implementation Plan

**Baseline:** `main`  
**Last reconciled:** 22 December 2026  
**Current decision:** **PARTIAL / NOT RELEASE-READY**  
**Execution policy:** integrate directly to `main`; no feature branches or pull requests. No Vercel deployment, production Neon/Blob mutation, live worker activation, paid-provider calls, or external publishing during this finalization program.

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
