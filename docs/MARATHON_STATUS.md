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
