# Durable AI Queue — Implementation Slice 1

Date: 16 December 2026
Branch: `feat/blender-real-render-acceptance`
PR: [#3](https://github.com/koenbroto25/edu3d-studio/pull/3)

## Implemented in this slice

- Added `api/_lib/ai/ai-generation-jobs.ts`: PostgreSQL-backed enqueue with workspace-scoped idempotency and request-hash conflict detection; atomic SKIP LOCKED claim; UUID lease fencing; heartbeat; checkpoint persistence; checkpoint reads; progress; cancellation; terminal completion; retry scheduling; expired lease recovery; owner/workspace-scoped status and cancellation.
- Added `worker/ai-generation-worker.mjs`: dedicated long-running process, bounded polling, heartbeat, checkpoint reload, missing-stage resume, per-stage persistence, cancellation checks, and lease-loss protection.
- Added `api/ai/jobs.ts`: authenticated submit/status/cancel endpoints. Workspace and owner are derived from `resolvePrincipal`, never from the request body.
- Added `worker:ai` package script.
- Added a fenced `lease_token` column to the AI queue migration.
- Added `assertAiQueueRuntimeRole`; API and worker reject superuser/BYPASSRLS DB roles.

## Mandatory fail-closed boundary

This is **implementation code, not an enabled service**. The API requires both `AI_QUEUE_API_ENABLED=true` and `AI_QUEUE_RLS_ACCEPTED=true`. The worker requires `AI_WORKER_ENABLED=true` and `AI_QUEUE_RLS_ACCEPTED=true`. The API requires dedicated `AI_DATABASE_URL`; the worker requires a separate `AI_WORKER_DATABASE_URL`. Neither falls back to the general `DATABASE_URL`. The separate role and RLS design is documented in `docs/AI_QUEUE_RLS_DESIGN.md`.

These gates are deliberate. The existing migration does not yet install reviewed tenant RLS policies or runtime grants, and the two-principal Neon Auth UAT has not passed. Do not set the enablement variables until least-privilege roles, policies, and cross-workspace acceptance are complete.

## Acceptance still required

1. Run TypeScript typecheck, API/unit tests, build, and browser E2E on this exact head.
2. Add disposable PostgreSQL integration tests that exercise the repository methods (not just hand-written SQL), with two simultaneous worker clients.
3. Kill/restart the worker after each pipeline stage and prove it loads checkpoints from PostgreSQL without repeating completed stages.
4. Verify lease expiry, stale-worker commit rejection, heartbeat loss, cancellation at every stage boundary, retry/backoff/exhaustion, and idempotency across independent processes.
5. Complete reviewed API/worker non-owner non-BYPASSRLS roles and table-specific RLS policies; run actual two-principal/two-workspace UAT.
6. Only then enable the API/worker and switch the UI from synchronous pipeline to submit/poll/cancel.

## Important limitation

The worker currently uses the pipeline's stage callback and reloads the stored outputs before calling the pipeline. This is the persistence integration seam. The disposable PostgreSQL schema acceptance and worker lifecycle CI passed on commit `b8f754ae9e07a4d06426025dc8ae5cfcd0284733`; however, these tests currently exercise schema/lifecycle SQL and do not yet prove repository methods under two least-privilege RLS roles. The later credential split and RLS design commits require their own exact-head CI run. The worker is not approved for Production use.

No Production NeonDB changes, Vercel deployment, provider-secret changes, paid Gemini calls, or worker image publication were performed.
