# Exact-head CI verification — 15 December 2026

## Scope

Repository: `koenbroto25/edu3d-studio`  
PR: [#1](https://github.com/koenbroto25/edu3d-studio/pull/1)  
Verified source head: `bdcfdeb1fd309bcf0f82a07a8c1c917ebbfe86f3`

## Results

| Workflow | Run | Result |
|---|---:|---|
| Edu3D CI | [49569927275](https://github.com/koenbroto25/edu3d-studio/actions/runs/49569927275) | PASS |
| MP4 Worker Image Acceptance | [49569927385](https://github.com/koenbroto25/edu3d-studio/actions/runs/49569927385) | PASS |

Edu3D CI jobs:
- `validate`: PASS — dependency security gate, API helper tests, TypeScript typecheck, production build.
- `browser-e2e`: PASS — application build and Chromium browser smoke tests.
- `worker-lifecycle-integration`: PASS — disposable PostgreSQL queue lifecycle integration.
- `auth-workspace-uat`: SKIPPED — isolated live Neon Auth UAT credentials and workspace variables are not configured.

MP4 Worker Image Acceptance:
- Docker image built without publishing.
- Runtime binaries and non-root user verified.
- Synthetic H.264/AAC fixture generated and probed.
- Real Three.js scene rendered in headless Chromium.
- Multi-shot MP4 pipeline rendered and probed.
- Worker standby mode smoke test passed.
- Pinned Trivy scan completed successfully.

## Corrective change covered by these runs

The previous CI run exposed an over-escaped regular expression in `worker/mp4-worker.test.mjs`, causing a JavaScript SyntaxError before that test file could run. Commit `bdcfdeb1fd309bcf0f82a07a8c1c917ebbfe86f3` corrected the expression. The exact-head API helper test suite, typecheck and build now pass.

## Remaining release gates

Automated CI success is not equivalent to full provider or production acceptance. The following remain open:
1. Isolated private Blob MP4/SRT upload, byte-for-byte readback and fixture cleanup using a dedicated non-production token.
2. Live two-user/two-workspace Neon Auth UAT in a disposable environment.
3. Provider-backed HTTP MP4/SRT authorization and cross-workspace denial UAT.
4. Staged isolated migration and provider-backed durable cleanup/retry rehearsal.
5. Independent PR approval and owner merge decision.

## Safety boundary

- No Production Neon migration or database mutation.
- No Production Blob access.
- No Vercel deployment.
- No worker image publication or paid worker provisioning.
- PR #1 remains open and unmerged.
- PR #2 remains a separate open workflow-dispatch enablement prerequisite; it is not treated as redundant.

## Verification freshness

This report records the exact SHA above. Any subsequent source or documentation commit changes the PR head and requires fresh exact-head CI and worker image acceptance before the new head can be considered verified.
