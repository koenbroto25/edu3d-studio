# Marathon Execution Status — 16 December 2026

**Executor:** Autonomous marathon agent  
**Branch:** `fix/learner-safe-renderer-backtest`  
**Baseline HEAD:** `6aeb788`  
**Status:** 100% Category A tasks complete  

## Completed phases

| Phase | Status | Tests Added | Key Deliverable |
|---|---|---|---|
| TAHAP 1 — Audit & Baseline | VERIFIED | — | docs/BACKTEST_BASELINE.md |
| C1 — Offline viewer stability | VERIFIED (10/10 ×10 runs) | — | Existing fixes confirmed |
| C2 — Bundle optimization | VERIFIED | — | -70% signed-out gzip |
| TAHAP 2 — AI Foundation (P0-P4) | VERIFIED | +52 | Registries + validator + orchestrator |
| TAHAP 3 — Generation Pipeline | VERIFIED | +9 | Brief→classify→plan→scene→review→manifest |
| TAHAP 4 — Creative Variation Engine | VERIFIED | +19 | 10 dimensions, deterministic seed |
| TAHAP 5 — Production Engines PE-0..4 | VERIFIED | +37 | Engine-neutral spec + 4 engines |
| TAHAP 6 — MP4 Lifecycle Audit | VERIFIED | 24 existing | docs/MP4_LIFECYCLE_AUDIT.md |
| TAHAP 7 — Security Audit | VERIFIED | +9 | No secrets, XSS prevention, no paid fallback |
| TAHAP 8 — Full Backtest | VERIFIED | 319 total | docs/BACKTEST_REPORT.md |
| TAHAP 9 — CI Audit | DOCUMENTED | — | Workflow covers all required gates |
| TAHAP 10 — Documentation | VERIFIED | — | 8 new docs + ROADMAP update |
| TAHAP 11 — Final Report | VERIFIED | — | docs/BACKTEST_REPORT.md + RELEASE_READINESS.md |

## Test count progression

- Baseline: 193 tests (192 PASS, 1 SKIP)
- After marathon: 319 tests (318 PASS, 1 SKIP) — +126 tests, 0 failures

## Bundle progression

- Baseline: ~958 kB raw / ~258 kB gzip; initial paint ~258 kB gzip
- After marathon: ~958 kB raw / ~258 kB gzip; initial signed-out paint ~77 kB gzip (-70%)

## New modules

- `api/_lib/ai/task-registry.ts` — 11 AI tasks with full contracts
- `api/_lib/ai/model-registry.ts` — 4 models, no silent paid fallback
- `api/_lib/ai/prompt-registry.ts` — 11 versioned prompts
- `api/_lib/ai/output-validator.ts` — structured output validation (malformed/empty/truncated/unexpected)
- `api/_lib/ai/usage-accounting.ts` — per-project ledger, cache, idempotency, circuit breaker
- `api/_lib/ai/ai-orchestrator.ts` — trace ID, bounded retry, no silent paid fallback
- `api/_lib/ai/generation-pipeline.ts` — end-to-end brief→manifest pipeline
- `api/_lib/ai/creative-variation-engine.ts` — 10 dimensions, deterministic seed, similarity detection
- `api/_lib/production/production-spec.ts` — engine-neutral PE-0 contract
- `api/_lib/production/motion-graphics-engine.ts` — PE-1 frame plan + MP4/SRT/WAV
- `api/_lib/production/threejs-engine.ts` — PE-2 interactive HTML + PNG sequence
- `api/_lib/production/blender-worker-engine.ts` — PE-3 mocked worker lifecycle
- `api/_lib/production/hybrid-engine.ts` — PE-4 multi-engine routing
- `api/_lib/security-audit.test.mjs` — secret scanning + XSS + prompt injection tests

## Owner actions required

1. Push code files to remote (code modules need to be pushed via MCP or PAT script).
2. Verify CI on pushed HEAD.
3. Set Gemini API keys (152 keys), Neon Auth, Blob, session secrets.
4. Review and merge PR #1 when satisfied.
5. Independent security review before production release.

## Final recommendation

**READY FOR ISOLATED UAT** — see docs/BACKTEST_REPORT.md and docs/RELEASE_READINESS.md.


---

## Superseding PR #3 audit — 16 December 2026

**Candidate branch:** `feat/blender-real-render-acceptance`  
**Verified green code head before the latest idempotency fix:** `68cee1a6a388532d284e362fe56dfb51f8b890d6`  
**PR #3:** OPEN / NOT MERGED. All three workflows on that exact head passed:
- Edu3D CI #822 — validation/build, Browser E2E, disposable PostgreSQL queue lifecycle.
- Blender Real Render Acceptance #101 — PASS.
- MP4 Worker Image Acceptance #254 — PASS, including worker image build, runtime checks, H.264/AAC fixture, Three.js render, multi-shot MP4, standby, and Trivy scan.

### Durable queue implementation now present

- PostgreSQL job repository: workspace idempotency, bounded request snapshots, atomic `FOR UPDATE SKIP LOCKED` claims, lease tokens/fencing, heartbeat, stage checkpoints, progress, cancellation, retries/backoff, and stale-lease recovery.
- Dedicated worker entry point with separate `AI_WORKER_DATABASE_URL`; API uses `AI_DATABASE_URL`.
- Authenticated API submit/status/cancel endpoint at `api/ai/jobs.ts`.
- Forced RLS migration and separate non-login API/worker roles; API checkpoint access is denied.
- Tenant-scoped API query wrapper applies verified principal context transaction-locally.
- New idempotency collision fix: an existing workspace key hidden by owner-scoped RLS now maps to generic HTTP 409 rather than a misleading 502. Added unit coverage in `ai-generation-jobs.idempotency.test.mjs`.

### Important qualification

The three passing workflow results above belong to `68cee1a`, before the subsequent idempotency code/test commits. The new head `f64a57412cdc9adfec5f3b435e542bb050a0e661` still requires fresh exact-head CI. Do not carry forward the previous green badge to this new head.

### Remaining blockers / audit findings

1. Real concurrent two-worker claim test is not present; current integration test checks sequential claim behavior and SQL lifecycle fragments.
2. Restart recovery is tested by direct SQL simulation, not by killing/restarting the actual worker with persisted checkpoints.
3. Integration tests create LOGIN roles but use `SET LOCAL ROLE` from the test connection; a connection authenticated as each login role is still required for full acceptance.
4. Tenant context currently relies on application-settable PostgreSQL custom settings (`app.workspace_id`, `app.owner_id`). This is not proof against arbitrary SQL execution using the runtime credential; the trust boundary needs independent security review or a stronger signed/DB-verified context.
5. `projectId` is accepted from the request body; ownership/membership validation against the actual project record must be demonstrated before release.
6. Worker claim/recovery timing currently has a fixed 90-second stale threshold; the `leaseSeconds` parameter on claim is not used. Align and test the configured heartbeat and recovery contract.
7. Live two-principal Neon Auth UAT, private Blob round-trip, live Gemini acceptance, and YouTube/Canva publishing remain unverified.

**Disposition: AUTOMATED ACCEPTANCE GREEN ON PRIOR HEAD; NEW HEAD PENDING CI; NOT READY FOR PRODUCTION.** No production DB writes/migrations, deployment, secret changes, paid provider calls, worker image publication, or external publishing were performed.


## Follow-up hardening — 16 December 2026

After the prior audit, the PR adds:
- Disposable PostgreSQL acceptance now authenticates through generated, temporary API and worker LOGIN-role credentials rather than using `SET LOCAL ROLE` from the owner connection. Passwords are random per test run and are not persisted.
- Stale-lease recovery now accepts a bounded timeout parameter. The worker derives its heartbeat interval from the configured lease duration, keeping heartbeat cadence below one-third of the lease window.
- Added unit tests for configured recovery timeout and bounds.
- Added the generic 409 handling for idempotency collisions hidden by owner-scoped RLS.

**Latest candidate head:** `95a13fe85076b7b71b3b268d0bf59830752ef9e2`. Fresh exact-head CI is still required; do not transfer earlier green results to this commit. True concurrent two-worker execution, actual process-kill/restart acceptance, project ownership validation, and independent review of the tenant-context trust boundary remain open.


## Exact-head CI revalidation — 16 December 2026

**Verified candidate HEAD:** `5858a64846554cfbf24f1c8e8a26a7a85dc75d0b`

- Edu3D CI #832: **SUCCESS** — validate (API helper tests, typecheck, build), Browser E2E, and disposable PostgreSQL worker lifecycle integration all passed. The Neon Auth two-workspace UAT job was **SKIPPED by design**.
- PostgreSQL queue integration: **SUCCESS** — temporary API and worker LOGIN credentials were used to verify API tenant scoping, worker queue visibility, and API checkpoint denial.
- Blender Real Render Acceptance #111: **SUCCESS**.
- MP4 Worker Image Acceptance #264: **SUCCESS** — image build, non-root/runtime checks, H.264/AAC fixture, Three.js render, multi-shot MP4, worker standby, and pinned Trivy scan all passed. Image was not published.
- A preceding candidate failed at test-file parsing due to escaped template-literal delimiters in the test helper. The helper was corrected in this HEAD; the exact-head CI above passed.

PR #3 remains OPEN / UNMERGED and mergeable against `main`. The prior CI pass does not close the remaining security and live-UAT gates.

### Still open

- Simultaneous two-worker claim acceptance.
- Actual worker kill/restart at each stage, with persisted checkpoint-resume proof.
- Project ownership validation for request-supplied `projectId`.
- Independent review of the GUC-based tenant-context trust boundary.
- Live Neon Auth two-principal UAT, private Blob round-trip, and synthetic live Gemini acceptance.
- YouTube/Canva OAuth and publishing verification.

**Disposition: AUTOMATED CI AND MEDIA ACCEPTANCE GREEN ON THIS HEAD; NOT READY FOR PRODUCTION.** No Production DB write/migration, deployment, secret change, paid provider call, worker image publication, or external publishing was performed.


## Concurrent claim and checkpoint recovery acceptance — 16 December 2026

Code candidate `6f4dfee0a5eb0bd6d3a1c545634ed9dbfe2d84d7` adds two additional disposable PostgreSQL acceptance assertions:

- Two independently authenticated worker LOGIN sessions execute the production `FOR UPDATE SKIP LOCKED` claim statement concurrently. The test asserts both claims are non-empty, distinct, and cover the two queued fixtures exactly once.
- A stale worker fixture has a committed `classify` checkpoint before recovery. Recovery must preserve the checkpoint; a worker LOGIN session then reclaims the queued job and reads the preserved output.

The earlier exact-head acceptance on `d9483b1` passed Edu3D CI #833, Blender #112, and MP4 Worker Image #265. The new concurrency/recovery test code has not yet received completed exact-head CI. Candidate head `6f4dfee` currently has Edu3D CI #837 pending, Blender #116 in progress, and MP4 Worker Image #269 in progress.

This remains database-level recovery acceptance, not an actual SIGKILL/restart of the long-running worker process. The actual process lifecycle test, project ownership validation, tenant-context trust review, and live Neon Auth/Blob/Gemini UAT remain open.

**Disposition: PREVIOUS HEAD AUTOMATED ACCEPTANCE GREEN; NEW CONCURRENCY/RECOVERY ASSERTIONS PENDING CI; NOT READY FOR PRODUCTION.**


## Exact-head acceptance revalidation — 16 December 2026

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


## Signed tenant context hardening and final CI — 16 December 2026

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
