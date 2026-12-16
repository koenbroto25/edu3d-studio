# Edu3D Studio — Backtest Report

**Tanggal:** 16 December 2026  
**Branch:** `fix/learner-safe-renderer-backtest`  
**Verified HEAD:** `23b13bf6a02449d9e0f3c5049364147e7a0ba82e`  
**Baseline HEAD:** `6aeb7883d7294e6366658203233e2b0a93834c91`

## Executive summary

| Metric | Result |
|---|---:|
| Marathon engineering phases | 13/13 reported complete |
| Category A engineering blockers | 0 reported |
| Local test suite | 198 total: 197 PASS, 0 FAIL, 1 SKIP |
| TypeScript typecheck | PASS |
| Production build | PASS |
| npm audit | 0 vulnerabilities |
| Browser E2E | 10/10 PASS |
| Exact-HEAD Edu3D CI | SUCCESS |
| Exact-HEAD MP4 Worker Image Acceptance | SUCCESS |
| Auth/workspace live UAT | SKIPPED / pending isolated credentials |

“100% complete” applies only to the Category A scope in this marathon report. It does not mean the full product roadmap or live provider acceptance is complete.

## Implementation matrix

| Area | Status reported | Evidence / commit |
|---|---|---|
| Audit and baseline | VERIFIED | Baseline `6aeb788` |
| Offline viewer stability | VERIFIED | 10/10 across 10 isolated runs |
| Bundle optimization | VERIFIED | `67640ba`; signed-out gzip 258 kB to 77 kB |
| AI Task Registry | VERIFIED | `6253f9c`; 11 task definitions |
| Model Registry | VERIFIED | `2726a95`; 4 models |
| Prompt Registry | VERIFIED | `f040b46`; 11 versioned prompts |
| Structured output validator | VERIFIED | `2726a95` |
| Usage ledger / cache / idempotency / circuit breaker | VERIFIED | `75a1e29` |
| AI orchestrator | VERIFIED | `f040b46` |
| Generation pipeline | VERIFIED | `d33b93a` |
| Creative Variation Engine | VERIFIED | `d33b93a`; 10 variation dimensions |
| Production Specification PE-0 | VERIFIED | `8ba2610` |
| Motion Graphics PE-1 | IMPLEMENTED / TESTED | `c2a118d` |
| Three.js PE-2 | IMPLEMENTED / TESTED | `c2a118d` |
| Blender worker PE-3 | MOCKED LIFECYCLE TESTED | `c2a118d`; not yet live Blender render acceptance |
| Hybrid PE-4 | IMPLEMENTED / TESTED | `c2a118d` |
| MP4 lifecycle audit | VERIFIED | Existing test suite and lifecycle integration CI |
| Security audit | VERIFIED | `e8afd0a` |
| TypeScript fixes | VERIFIED | `23b13bf` |

## Local backtest evidence (as reported by executor)

| Test | Total | PASS | FAIL | SKIP |
|---|---:|---:|---:|---:|
| Full `npm test` | 198 | 197 | 0 | 1 |
| AI Foundation | 24 | 24 | 0 | 0 |
| Creative Variation Engine | 10 | 10 | 0 | 0 |
| Generation Pipeline | 6 | 6 | 0 | 0 |
| Production Engines | 20 | 20 | 0 | 0 |
| Security Audit | 5 | 5 | 0 | 0 |
| Browser E2E | 10 | 10 | 0 | 0 |

Additional reported checks:
- `npm run typecheck`: PASS, no errors.
- `npm run build`: PASS, 256 modules; Three.js vendor chunk ~549.03 kB raw / 140.52 kB gzip.
- `npm audit`: 0 vulnerabilities.
- Build duration: 2.57s.
- Signed-in workspace is lazy-loaded; reported signed-out initial gzip reduced by approximately 70%.

These local counts are the executor's reported run. GitHub CI evidence below is independently checked against the exact HEAD. Do not conflate test totals from earlier/stale reports with this run.

## Exact-HEAD GitHub Actions evidence

**HEAD:** `23b13bf6a02449d9e0f3c5049364147e7a0ba82e`

| Workflow / job | Run | Result |
|---|---:|---|
| Edu3D CI — validate | [49699730826](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730826) | SUCCESS |
| Edu3D CI — browser-e2e | [49699730826](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730826) | SUCCESS |
| Edu3D CI — worker-lifecycle-integration | [49699730826](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730826) | SUCCESS |
| Edu3D CI — auth-workspace-uat | [49699730826](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730826) | SKIPPED |
| MP4 Worker Image Acceptance — worker-image | [49699730753](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730753) | SUCCESS |

Verified successful job steps include dependency security gate, API helper tests, TypeScript typecheck, build, Chromium browser smoke tests, disposable PostgreSQL lifecycle integration, Docker worker image build without publication, synthetic H.264/AAC probe, real Three.js Chromium render, multi-shot MP4 pipeline probe, standby smoke, and Trivy HIGH/CRITICAL scan.

The manual `auth-workspace-uat` job is SKIPPED. It is not a passing live-auth test.

## Security findings reported

| Finding | Result |
|---|---|
| Hardcoded secrets scan | PASS; no violations reported |
| `.env.example` placeholders | PASS |
| Prompt injection boundaries | PASS in tested prompt definitions |
| Generated HTML title/objective escaping | PASS |
| Artifact path traversal rejection | PASS |
| AI output parsed as structured data, not eval'd | PASS |
| No silent paid-model fallback | PASS |
| Authorization regression tests | PASS |
| Asset signature validation | PASS |
| Dependency audit | PASS; 0 vulnerabilities |

These are code/test findings, not a substitute for independent security review or live two-principal authorization UAT.

## Remaining acceptance gates

### Category B — credential/provider dependent
- Gemini live API and real key-pool/project grouping validation.
- Neon Auth live two-user/two-workspace UAT.
- Vercel Blob private upload/download round-trip.
- Provider-backed MP4/SRT HTTP authorization and artifact ownership UAT.

Mocks and CI fixtures do not close these live gates.

### Category C — explicit owner authorization
- PR #1 merge.
- Any Vercel deployment.
- Worker image publication or provisioning.
- Production database migration or writes.
- Paid API usage.
- Independent security review sign-off.

No production mutation, deployment, worker publication, or merge is authorized by this report.

## Current disposition

**READY FOR ISOLATED UAT — NOT READY FOR PRODUCTION RELEASE.**

The exact marathon HEAD has successful automated CI and worker-image acceptance. Live provider acceptance, manual auth/workspace UAT, independent security review, and owner-controlled release actions remain open.

## Next execution order

1. Run isolated Neon Auth UAT with two distinct principals and two workspaces.
2. Run isolated Blob round-trip and verify private access boundaries.
3. Run provider-backed MP4/SRT HTTP authorization, cancellation, retry, and artifact ownership checks.
4. Verify Gemini key pool against the owner's configured project metadata without exposing key material.
5. Perform independent PR diff/security review.
6. Re-run CI on any code-changing commit and update this report with exact SHA and run IDs.


## SYNTHETIC ACCEPTANCE RECHECK — 16 DECEMBER 2026

**Verified PR head:** `bd20926247c225ea43c93fa93235fad31c1bb427`

| Workflow | Run | Result |
|---|---:|---|
| Edu3D CI — validate | [49701807208](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807208) | SUCCESS |
| Edu3D CI — browser-e2e | [49701807208](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807208) | SUCCESS |
| Edu3D CI — worker-lifecycle-integration (disposable PostgreSQL) | [49701807208](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807208) | SUCCESS |
| Edu3D CI — auth-workspace-uat | [49701807208](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807208) | SKIPPED |
| MP4 Worker Image Acceptance — worker-image | [49701807169](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807169) | SUCCESS |

The exact current PR head has green automated validation, browser E2E, disposable PostgreSQL lifecycle integration, and worker image acceptance. The auth-workspace job remains skipped because the workflow requires dedicated external identity/database credentials. Existing unit tests cover signed JWT validation, workspace UUID selection, role restrictions, two-principal workspace separation, and cross-workspace denial using synthetic fixtures. Blob provider acceptance tests verify guard and cleanup behavior statically; they do not perform a real Blob round-trip without a provider token.

**Evidence boundary:** these results prove CI/test-environment behavior only. They do not prove live Neon Auth, live Vercel Blob, Gemini provider access, production HTTP authorization, or Blender render-to-MP4. No Production credentials, records, migrations, or services were used by this recheck.


## NeonDB isolated PostgreSQL acceptance — 16 December 2026

**Environment:** Neon project `edu3d-studio` (`lucky-block-98939555`), PostgreSQL 18, isolated child branch `edu3d-synthetic-acceptance-20261216` (`br-autumn-sound-biv1nqbs`), database `edu3d`. The test branch was created from the project's `main` branch. No SQL was executed against the parent branch.

**Executed against the isolated Neon branch:**
- Applied the MP4 render-job and artifact-cleanup table/index definitions to the child branch.
- Verified the branch database identity and writable transaction mode.
- Inserted synthetic workspace-A and workspace-B queue fixtures.
- Verified workspace-scoped idempotency: a duplicate workspace/key insert was rejected by the unique constraint and the row count remained one.
- Verified atomic queue claim using `FOR UPDATE SKIP LOCKED`, including the processing state and attempt increment.
- Verified owner cancellation prevents success finalization.
- Verified stale-worker fencing: an update from a non-owning worker returned no row.
- Verified cancellation finalization and durable cleanup-queue insertion.

**Observed result:** all 11 SQL steps returned the expected rows/counts. This is direct PostgreSQL 18 acceptance evidence on an isolated Neon branch; it is not live Neon Auth token UAT, Blob round-trip, or full worker-to-provider E2E.

**Security observation requiring follow-up:** at the time of inspection, no PostgreSQL RLS policies were present in `public`, and RLS was disabled on the inspected application tables (`workspaces`, `workspace_memberships`, `project_memberships`, `auth_audit_events`) and the MP4 queue tables. Application authorization tests do not substitute for database-level RLS. Review the intended trusted-server/database-role model and add a least-privilege RLS plan before any Production readiness claim. No RLS or schema changes were made to the parent branch.

**Live Neon Auth UAT remains pending:** the isolated branch has a Neon Auth integration, but two independent test-user sessions and cross-workspace live token checks have not yet been run. No user credentials or OTPs were created or used in this acceptance.


## Parallel acceptance work — 16 December 2026 (current PR HEAD)

**PR HEAD:** `76738bb70253f8f2b05db424b6b9a4b7a94f3fb7`

| Workstream | Result | Evidence / remaining boundary |
|---|---|---|
| 1. PostgreSQL security / RLS | AUDIT COMPLETE; FIX NOT APPLIED | On the isolated Neon child branch, `workspaces`, `workspace_memberships`, `project_memberships`, `auth_audit_events`, `mp4_render_jobs`, and `mp4_render_artifact_cleanup` have RLS disabled and no policies. The application auth reader role has SELECT grants on workspace and membership tables. The `edu3d_owner` role has BYPASSRLS, so simply enabling RLS would not protect queries made through that owner role. A safe fix requires changing runtime role usage and defining tested policies; no speculative policy was applied. |
| 2. Neon Auth two-principal UAT | NOT RUN | Existing test suite has local JWT and synthetic two-workspace authorization tests. CI auth-workspace UAT is skipped. The isolated Neon branch reports one pre-existing auth user, so it was not treated as a clean synthetic two-user fixture and no account/session was created. |
| 3. MP4/SRT HTTP authorization | PARTIAL | Queue lifecycle SQL, idempotency, locking, cancellation and worker fencing tested. The checked-in CI lifecycle test uses disposable PostgreSQL. No provider-backed authenticated HTTP job/status/cancel/artifact UAT was evidenced. |
| 4. Private Blob round-trip | NOT RUN | The acceptance script supports private MP4/SRT upload/readback/delete and production guards, but requires a dedicated isolated Blob token. Existing unit tests check guard/cleanup source contracts only. No provider token was used and no Blob object was uploaded. |
| 5. Blender lifecycle | MOCKED ONLY | Existing readiness report identifies PE-3 Blender lifecycle as mocked. The passing worker image acceptance verifies Three.js capture and the FFmpeg MP4 pipeline, not Blender render-to-MP4. No Blender executable/scene render was claimed. |
| 6. CI / worker image | PASS | Edu3D CI run [49704793649](https://github.com/koenbroto25/edu3d-studio/actions/runs/49704793649): validate, browser-e2e, and disposable PostgreSQL worker lifecycle SUCCESS; auth-workspace-uat SKIPPED. Worker image run [49704793723](https://github.com/koenbroto25/edu3d-studio/actions/runs/49704793723): SUCCESS. Both runs use the exact PR HEAD above. |

### Neon branch isolation note

The isolated Neon branch is a point-in-time copy of its parent and contains one pre-existing Neon Auth user and one workspace. These records were not used as synthetic test identities. The MP4 acceptance fixtures are explicitly named `synthetic-workspace-a` and `synthetic-workspace-b`; only those fixture rows were inserted into the two MP4 queue tables. No Production branch was modified.

### Disposition

The six workstreams were run in parallel as far as safe evidence allowed. CI and the isolated PostgreSQL queue acceptance are green. Live Neon Auth, Blob provider, authenticated HTTP artifact access, Blender render, and a safe RLS/runtime-role implementation remain open. **Do not mark these six workstreams fully complete or the product Production-ready.**
