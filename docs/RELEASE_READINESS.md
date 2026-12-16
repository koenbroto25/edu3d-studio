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


## Parallel acceptance audit — 16 December 2026

**Audit HEAD:** `76738bb70253f8f2b05db424b6b9a4b7a94f3fb7`

- **PostgreSQL/RLS:** isolated Neon audit found RLS disabled and no policies on workspace, membership, audit, and MP4 queue tables. The application auth reader has SELECT grants; the `edu3d_owner` role has BYPASSRLS. Do not enable policies without first moving application runtime access to a non-BYPASSRLS role and testing policy context. No speculative RLS change was applied.
- **Neon Auth:** synthetic local JWT/workspace unit tests exist; live two-user UAT remains skipped. The copied Neon child branch contained one pre-existing user, not two clean synthetic principals.
- **MP4/SRT HTTP:** database queue lifecycle passed, but authenticated HTTP status/cancel/download and cross-workspace artifact UAT remains open.
- **Blob:** private upload/readback/delete acceptance script exists, but live round-trip was not run because no dedicated isolated Blob token is configured for this session.
- **Blender:** PE-3 remains mocked; no Blender render-to-MP4 acceptance evidence. Three.js and FFmpeg worker image tests are not Blender evidence.
- **CI:** exact-head Edu3D CI [49704793649](https://github.com/koenbroto25/edu3d-studio/actions/runs/49704793649) passed validate, browser-e2e, and disposable PostgreSQL lifecycle; auth-workspace-uat skipped. Exact-head worker image [49704793723](https://github.com/koenbroto25/edu3d-studio/actions/runs/49704793723) passed.

**Release disposition remains NOT READY FOR PRODUCTION.** Detailed evidence and boundaries are in `docs/BACKTEST_REPORT.md`, section “Parallel acceptance work”.
