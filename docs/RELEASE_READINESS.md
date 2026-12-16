# Edu3D Studio — Release Readiness

**Assessment date:** 16 December 2026  
**Branch:** `fix/learner-safe-renderer-backtest`  
**Verified code HEAD:** `23b13bf6a02449d9e0f3c5049364147e7a0ba82e`  
**Disposition:** READY FOR ISOLATED UAT — NOT READY FOR PRODUCTION RELEASE

## Readiness checklist

| Criterion | Status | Evidence / limitation |
|---|---|---|
| AI Foundation | PASS (mock/test scope) | Task/model/prompt registries, validator, usage ledger, orchestrator |
| Creative Variation Engine | PASS (test scope) | Deterministic seed and variation tests |
| Generation pipeline | PASS (test scope) | Pipeline tests |
| Production Specification PE-0 | PASS (contract/test scope) | Engine-neutral contract |
| Motion Graphics PE-1 | IMPLEMENTED / TESTED | Local and CI tests; live full production acceptance remains separate |
| Three.js PE-2 | PASS | Browser rendering and portable viewer tests |
| Blender PE-3 | PARTIAL | Mocked lifecycle only; real isolated Blender render-to-MP4 acceptance not evidenced here |
| Hybrid PE-4 | PASS (test scope) | Engine routing/aggregation tests |
| MP4 worker lifecycle integration | PASS | Disposable PostgreSQL integration job |
| Worker image acceptance | PASS | Run 49699730753; synthetic MP4 probe, Three.js render, Trivy scan |
| Local test suite | PASS with one skip | 198 total; 197 PASS, 0 FAIL, 1 SKIP (executor report) |
| TypeScript typecheck | PASS | Exact-HEAD CI validate job |
| Production build | PASS | Exact-HEAD CI validate job |
| Dependency security audit | PASS | Exact-HEAD CI validate job; executor reports 0 vulnerabilities |
| Browser E2E | PASS | 10/10 executor report; exact-HEAD browser-e2e CI job SUCCESS |
| Exact-HEAD Edu3D CI | PASS | Run 49699730826 |
| Auth/workspace live UAT | NOT RUN | auth-workspace-uat job SKIPPED; isolated credentials/manual dispatch required |
| Gemini live provider acceptance | PENDING | Mock coverage is not live provider evidence |
| Neon Auth two-user/two-workspace UAT | PENDING | Live isolation evidence required |
| Blob private round-trip | PENDING | Mock coverage is not live storage evidence |
| MP4/SRT provider-backed HTTP authorization | PENDING | Requires isolated provider-backed UAT |
| Independent security review | PENDING | External review/sign-off outstanding |
| PR #1 approval and merge | OWNER ACTION | PR remains OPEN and unmerged |
| Production deployment / migration | NOT AUTHORIZED | No implicit authorization |

## Exact-HEAD CI evidence

- Edu3D CI run [49699730826](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730826): validate, browser-e2e, and worker-lifecycle-integration SUCCESS; auth-workspace-uat SKIPPED.
- MP4 Worker Image Acceptance run [49699730753](https://github.com/koenbroto25/edu3d-studio/actions/runs/49699730753): worker-image SUCCESS.
- Both runs correspond to code HEAD `23b13bf6a02449d9e0f3c5049364147e7a0ba82e`.

## Required isolated UAT sequence

1. **Neon Auth and workspace isolation**
   - Use an isolated, non-production Neon environment.
   - Create two distinct test principals in separate workspaces.
   - Verify session lifecycle, authorized same-workspace access, and denied cross-workspace reads/writes.
   - Verify revoked/expired/invalid sessions fail closed.
   - Record sanitized request IDs and test outcomes; never record tokens or secrets.

2. **Blob storage**
   - Use a dedicated isolated Blob store and scoped acceptance token.
   - Verify upload, authorized download, unauthorized access denial, ownership binding, and cleanup.
   - Do not use production Blob credentials or production objects.

3. **MP4/SRT HTTP authorization**
   - Verify authenticated job creation, workspace ownership, status polling, cancellation, retry, and artifact access.
   - Verify both MP4 and SRT completion gates.
   - Verify cross-workspace access is denied and failed uploads enter cleanup/failure paths.

4. **Gemini**
   - Validate key configuration and project grouping using secret-safe diagnostics.
   - Use synthetic/non-sensitive prompts only.
   - Verify quota cooldown, retry bounds, and no paid fallback.
   - Do not paste keys into chat, commit them, or print them in logs.

5. **Independent review**
   - Review PR #1 diff, security-sensitive paths, migration/workflow changes, and test coverage.
   - Resolve findings and require fresh CI on any changed HEAD.

## Owner-controlled actions

The following remain explicit owner decisions and must not be performed implicitly:
- Merge PR #1.
- Enable Vercel deployment or deploy any environment.
- Publish/provision worker images or paid compute.
- Apply production database migrations or write production data.
- Enable paid API usage.
- Approve production release.

## Release decision

**Do not declare production release readiness yet.** The automated exact-HEAD CI and worker-image checks are green, but live identity, workspace isolation, private storage, provider-backed MP4/SRT authorization, and independent security review are not evidenced as complete. Proceed only with isolated UAT using dedicated test resources.


## Synthetic acceptance recheck — 16 December 2026

**Verified PR head:** `bd20926247c225ea43c93fa93235fad31c1bb427`

- [Edu3D CI #700](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807208): validate SUCCESS; browser-e2e SUCCESS; disposable PostgreSQL worker lifecycle SUCCESS; auth-workspace-uat SKIPPED.
- [MP4 Worker Image Acceptance #148](https://github.com/koenbroto25/edu3d-studio/actions/runs/49701807169): worker-image SUCCESS.
- Synthetic unit coverage includes JWT signature/issuer/expiry validation, workspace membership-to-principal mapping, cross-workspace separation, private render artifact cleanup, and MP4 worker lifecycle contracts.
- No live provider credentials were used. Blob provider round-trip and live Neon Auth UAT remain unverified; the skipped auth job must not be represented as PASS.

**Disposition remains: READY FOR ISOLATED/SYNTHETIC ACCEPTANCE — NOT PRODUCTION RELEASE READY.** No Production writes, migration, deployment, worker publication, paid API usage, or PR merge were performed.


## NeonDB PostgreSQL acceptance — 16 December 2026

- Isolated Neon child branch: `br-autumn-sound-biv1nqbs` (`edu3d-synthetic-acceptance-20261216`), PostgreSQL 18.
- MP4 queue and artifact-cleanup schema definitions applied only to the child branch.
- 11 SQL acceptance steps passed: workspace-scoped idempotency, SKIP LOCKED claim, cancellation/success fencing, stale-worker denial, and cleanup queue insertion.
- Parent `main` branch was not modified.
- Database-level RLS is currently absent on the inspected application and MP4 tables in this isolated copy. This is a release-readiness review item; no Production RLS migration is authorized or applied.
- Live Neon Auth two-user/two-workspace UAT remains pending.

Detailed evidence: see `docs/BACKTEST_REPORT.md`, section “NeonDB isolated PostgreSQL acceptance — 16 December 2026”.


## Release blockers — 16 December 2026

**Release status: NOT READY FOR PRODUCTION.**

1. **Database RLS / role boundary — BLOCKED.** The isolated Neon child-branch audit found RLS disabled and no policies on `workspaces`, `workspace_memberships`, `project_memberships`, `auth_audit_events`, `mp4_render_jobs`, and `mp4_render_artifact_cleanup`. The `edu3d_owner` role has `BYPASSRLS`; runtime queries using that role bypass policies. Define and provision non-bypass application/worker roles, then apply reviewed policies and verify cross-workspace denial with two real principals. No Production DB changes have been made.
2. **Neon Auth live UAT — NOT RUN.** CI `auth-workspace-uat` is skipped; local/synthetic authorization tests do not prove two real users and workspaces are isolated.
3. **Private Blob acceptance — NOT RUN.** No provider-backed private upload/readback/delete round-trip was executed.
4. **Gemini live acceptance — NOT RUN.** API-key pool and model routing are covered by automated tests, but configured credentials and live model availability have not been verified in this run.
5. **Durable AI generation jobs — OPEN.** AI Studio currently executes its four-stage pipeline synchronously inside one API request. Its trace digest is deterministic, but the usage ledger and stage cache are process-local and do not provide durable cross-invocation idempotency or checkpoint recovery. The MP4 worker queue is a separate system and does not make AI generation durable.
6. **Publishing integrations — PLANNED / NOT LIVE VERIFIED.** YouTube and Canva authorization and round-trip publishing remain unverified.

The Blender real-render CI acceptance and disposable PostgreSQL worker lifecycle tests are positive engineering evidence, but they do not close the blockers above. No Production deployment or NeonDB Production mutation is authorized by this work.


### Latest CI evidence — 16 December 2026

The current code head `eeae421` passed CI #758 (API tests, typecheck, build, browser E2E, dependency gate, and disposable PostgreSQL worker lifecycle) and Blender real-render acceptance #37. Worker image acceptance #190 completed SUCCESS, including the pinned Trivy scan. These passes do not close the production blockers above: RLS remains disabled on the inspected tables, `edu3d_owner` has `BYPASSRLS`, live two-principal Neon Auth UAT is skipped, private Blob round-trip and live Gemini tests are not run, and AI generation is still synchronous rather than a durable queue.


## Superseding exact-HEAD assessment — 16 December 2026

This section supersedes the older branch/HEAD and worker/Blender status panels above where they conflict.

**Integration candidate:** `feat/blender-real-render-acceptance`  
**Verified code HEAD:** `93fcb10c436ebb3f65ca0f8bb51b591ea85529ba`  
**PR:** [#3](https://github.com/koenbroto25/edu3d-studio/pull/3) — OPEN / NOT MERGED

| Gate | Exact result | Evidence / boundary |
|---|---|---|
| Edu3D CI | PASS | [#762](https://github.com/koenbroto25/edu3d-studio/actions/runs/49746782548): validate, dependency security, API tests, typecheck, build, browser E2E, disposable PostgreSQL worker lifecycle all SUCCESS; auth-workspace-uat SKIPPED. |
| Blender real render | PASS | [#41](https://github.com/koenbroto25/edu3d-studio/actions/runs/49746782400): actual isolated Blender MP4 render and ffprobe SUCCESS. |
| MP4 worker image | PASS | [#194](https://github.com/koenbroto25/edu3d-studio/actions/runs/49746782384): image build, non-root/runtime checks, H.264/AAC, Three.js headless render, multi-shot MP4, standby, pinned Trivy scan SUCCESS. Image was not published. |
| Neon Auth two-principal UAT | NOT RUN | CI job skipped; live identity/session acceptance remains required. |
| Database RLS/runtime role isolation | BLOCKED | Isolated audit found RLS disabled/no policies on six tables; `edu3d_owner` has `BYPASSRLS`. |
| Private Blob round-trip | NOT RUN | No provider-backed private upload/read/denial/delete evidence. |
| Live Gemini acceptance | NOT RUN | Tests are mocked/synthetic; no live key/model smoke test. |
| Durable AI generation queue | OPEN | Current AI pipeline is synchronous; ledger/cache/idempotency are process-local. MP4 queue does not close this gap. |
| YouTube/Canva publishing | NOT LIVE VERIFIED | OAuth and provider round-trip not run. |
| Production deployment / DB mutation | NOT AUTHORIZED / NOT DONE | No Production migration/write, Vercel deployment, secret change, or worker publication. |

### Required next engineering work

1. Implement durable AI job submit/status/cancel APIs, PostgreSQL-backed idempotency, stage checkpoints, fenced leases, retry/backoff and restart recovery; test with two workers and disposable PostgreSQL.
2. Implement least-privilege non-bypass API/AI-worker/MP4-worker roles and table-specific RLS policies after confirming the actual trusted tenant-context mechanism. Test effective privileges as those runtime roles, not as the owner role.
3. Run isolated two-principal Neon Auth UAT and private Blob provider round-trip.
4. Run live Gemini validation with synthetic non-sensitive prompts and secret-safe logs.
5. Obtain independent security review; rerun all workflows on one exact release-candidate SHA.

Detailed design and acceptance criteria: [AI Durable Queue and Workspace RLS Plan](AI_DURABLE_QUEUE_RLS_PLAN.md).

**Disposition: AUTOMATED CI ACCEPTANCE GREEN; ISOLATED/LIVE UAT INCOMPLETE; NOT READY FOR PRODUCTION.** PR #3 remains open and unmerged. This assessment does not authorize Production database changes, deployment, worker image publication, paid provider usage, or publishing.


### Exact-head verification update — 16 December 2026

Candidate head `9f4522530dce6a952bed37e7d8e071a59b996402` corrects the AI queue integration test's migration file path after CI #769 exposed the path-resolution error. CI #769's validation/build/browser E2E and disposable MP4 lifecycle checks passed; the AI queue schema test failed at file lookup before executing the migration. The corrected test has not yet produced exact-head CI evidence, so its status remains PENDING, not PASS.

- Worker Image Acceptance #201: PASS — [run](https://github.com/koenbroto25/edu3d-studio/actions/runs/49747992900); image not published.
- Blender Real Render Acceptance #48: PASS — [run](https://github.com/koenbroto25/edu3d-studio/actions/runs/49747992821).
- Durable AI schema: groundwork added, acceptance pending. Durable worker/API/checkpoint-resume lifecycle is still not implemented.

The application remains NOT READY FOR PRODUCTION. RLS/runtime role remediation, two-principal Neon Auth UAT, private Blob round-trip, live Gemini validation, durable AI worker/API, and YouTube/Canva live verification remain open. No Production DB write, deployment, secret change, paid provider call, image publication, or external publishing was performed. PR #3 remains open and unmerged.


### Durable pipeline seam update — 16 December 2026

The pipeline now returns stage outputs directly and has a fresh-orchestrator resume test, committed in PR #3 (`afa6588`, `7f50622`). The exact-head Edu3D CI run is pending, so this is implementation progress only, not accepted functionality. No durable worker, job API, lease/recovery runtime, or RLS/role remediation is complete. Disposition remains NOT READY FOR PRODUCTION.


### Exact-head acceptance update — 16 December 2026

**Verified code head:** `ff033b42e987c73c58a4a3aa9e5badae5cfef682`

- Edu3D CI [SUCCESS](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625632): API helper tests, typecheck, production build, browser E2E, disposable MP4 lifecycle, and AI queue schema integration all passed. Neon Auth UAT was SKIPPED.
- Worker Image Acceptance [SUCCESS](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625669): full isolated worker acceptance and pinned Trivy scan passed; image not published.
- Blender Real Render Acceptance [SUCCESS](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625703): real Blender MP4 render and ffprobe passed.

Pipeline stage callback/resume seam and disposable AI schema are accepted by CI at this head. Durable AI queue worker/API lifecycle, RLS and non-bypass runtime roles, Neon Auth two-principal UAT, private Blob round-trip, live Gemini validation, and YouTube/Canva live verification remain OPEN. **Disposition remains NOT READY FOR PRODUCTION.** No Production DB mutation, deployment, secret change, paid provider call, worker image publication, or external publishing was performed.
