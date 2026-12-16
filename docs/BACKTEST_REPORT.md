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


## Security and integration status — 16 December 2026

A prior security audit was performed on an **isolated Neon child branch**, not the Production branch. It found no PostgreSQL RLS policies in `public`; RLS was disabled on `workspaces`, `workspace_memberships`, `project_memberships`, `auth_audit_events`, `mp4_render_jobs`, and `mp4_render_artifact_cleanup`. The `edu3d_owner` role has `BYPASSRLS`; enabling policies alone would not protect queries made through that role. The auth reader role has SELECT grants on workspace and membership tables. No RLS/schema change was applied to Production. A safe remediation requires an explicit least-privilege runtime-role plan plus tested policies and two-principal/two-workspace negative tests.

**Current evidence:**
- Edu3D CI run [#757](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734234831) passed validate (API tests, typecheck, build), browser E2E, dependency security gate, and disposable PostgreSQL worker lifecycle on commit `d28999237409d7fa9e8d4ecdc60acb3d4f0b2e12`.
- CI run [#756](https://github.com/koenbroto25/edu3d-studio/actions/runs/49733882375) passed on commit `a043686199b91630ae49e0104c7b3da136956a91`, including the AI Studio browser workflow and QA review panel.
- Blender real-render acceptance [#35](https://github.com/koenbroto25/edu3d-studio/actions/runs/49733882386) passed on commit `a043686199b91630ae49e0104c7b3da136956a91`: isolated worker image build, real Blender MP4 render, and ffprobe verification. This is CI acceptance evidence, not a Production render deployment.
- Current code head `eeae421a3c2d800988e24ae91623412e2f18776d` passed Edu3D CI [#758](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734271803) and Blender real-render acceptance [#37](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734271799). Worker image acceptance [#190](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734271817) completed SUCCESS on `eeae421`, including image build, non-root/runtime checks, H.264/AAC fixture, Three.js scene render, multi-shot MP4, standby, and pinned Trivy scan. Earlier worker image acceptance [#188](https://github.com/koenbroto25/edu3d-studio/actions/runs/49733882359) also completed SUCCESS on `a043686`.
- `auth-workspace-uat` remains SKIPPED. Two-principal Neon Auth UAT, private Blob provider round-trip, and live Gemini credential/model smoke tests have not been evidenced.

No NeonDB Production mutation, deployment, or provider-secret change was performed.


### Latest verification refresh — 16 December 2026

- CI [#758](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734271803) completed SUCCESS on `eeae421`: validate, API helper tests, typecheck, production build, browser E2E, dependency security gate, and disposable PostgreSQL worker lifecycle all passed. Auth workspace UAT remained SKIPPED.
- Blender real-render acceptance [#37](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734271799) completed SUCCESS on `eeae421`.
- Worker image acceptance [#190](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734271817) is still in progress only at the pinned Trivy image scan; all preceding image/runtime/render/standby steps passed. Do not call this run complete until Trivy finishes.


### Worker image scan closure — 16 December 2026

Worker image acceptance [#190](https://github.com/koenbroto25/edu3d-studio/actions/runs/49734271817) completed SUCCESS on `eeae421`. The pinned Trivy scan passed along with Docker build, non-root runtime, required media binaries, H.264/AAC fixture, headless Three.js render, multi-shot MP4 probe, and standby smoke test. The image was built for acceptance and **not published**.
