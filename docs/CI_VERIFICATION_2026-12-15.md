# Exact-head CI verification — 15 December 2026

## Scope

Repository: `koenbroto25/edu3d-studio`  
PR: [#1](https://github.com/koenbroto25/edu3d-studio/pull/1)  
Verified source head at time of verification: `c9dee7de96b43f5331d89a53b357ae0ede6fd2a4`

## Results

| Workflow | Run | Result |
|---|---:|---|
| Edu3D CI | [49572113831](https://github.com/koenbroto25/edu3d-studio/actions/runs/49572113831) | PASS |
| MP4 Worker Image Acceptance | [49572113508](https://github.com/koenbroto25/edu3d-studio/actions/runs/49572113508) | PASS |

Edu3D CI jobs:
- `validate`: PASS — dependency security gate (`npm audit` production and full dependency checks), API helper tests, TypeScript typecheck, production build.
- `browser-e2e`: PASS — Chromium browser smoke tests.
- `worker-lifecycle-integration`: PASS — disposable PostgreSQL queue lifecycle integration.
- `auth-workspace-uat`: SKIPPED — this is a manual live UAT job and isolated Neon Auth secrets/workspace variables were not configured.

MP4 Worker Image Acceptance:
- Docker image built without publishing.
- Runtime binaries and non-root user verified.
- Synthetic H.264/AAC fixture generated and probed.
- Real Three.js scene rendered in headless Chromium.
- Multi-shot MP4 pipeline rendered and probed.
- Worker standby mode smoke test passed.
- Pinned Trivy image scan passed.

## Corrective change

The preceding CI run exposed an over-escaped regular expression in `worker/mp4-worker.test.mjs`, causing a JavaScript SyntaxError. Commit `bdcfdeb1fd309bcf0f82a07a8c1c917ebbfe86f3` corrected it. The current exact-head run above passes.

## Remaining external acceptance gates

1. **Private Blob provider round-trip:** run the manual isolated workflow using a dedicated non-production `EDU3D_BLOB_ACCEPTANCE_TOKEN`; require private MP4/SRT byte-for-byte readback and deletion of every fixture.
2. **Live Neon Auth workspace UAT:** configure the isolated two-identity/two-workspace secrets and variables, then manually dispatch Edu3D CI with `I_CONFIRM_DISPOSABLE_NEON_AUTH`.
3. **Provider-backed HTTP authorization UAT:** verify MP4/SRT 401 behavior, same-workspace success, cross-workspace denial, and invalid/non-succeeded output denial using disposable identities and storage.
4. **Staged durable-cleanup rehearsal:** apply both MP4 migrations in order to a disposable database, review role/grant/RLS posture, and verify provider-backed deletion/retry before enabling the worker feature flag in that isolated environment.
5. **Independent review and merge decision:** PR #1 has no submitted reviews or inline review threads at this audit. Owner approval and merge remain separate decisions.

## Safety boundary

- No Production Neon migration or database mutation.
- No Production Blob access.
- No Vercel deployment.
- No worker image publication or paid worker provisioning.
- No Production environment-variable changes.
- PR #1 remains open and unmerged.
- PR #2 remains a separate open workflow-dispatch enablement prerequisite; it is not redundant.

## Verification freshness

The PASS evidence above applies to exact SHA `c9dee7de96b43f5331d89a53b357ae0ede6fd2a4`. Updating this report creates a new PR head; therefore the resulting new head must receive fresh exact-head Edu3D CI and Worker Image Acceptance before it can be called fully verified.
