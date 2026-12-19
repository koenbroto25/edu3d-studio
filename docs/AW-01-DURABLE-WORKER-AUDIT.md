# AW-01 Durable Worker — Architecture Audit & Implementation Gate

**Date:** 19 December 2026  
**Baseline main:** `c16b9340814d35ecbffe5748c7512e4506c59368`  
**Roadmap:** AW-01 / AIW-01 — extend the existing production-job workflow; no second queue or job store.  
**Evidence level:** source-audited; CI-verified baseline; architecture design only. No worker implementation or live runtime acceptance is claimed.

## Pre-work alignment

Read on `main`: `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, and `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`.

Acceptance target: one persisted multi-stage job must survive competing claims and worker interruption, resume safely after lease expiry, preserve checkpoints, avoid duplicate external artifacts through downstream idempotency, and expose bounded progress/retry/cancellation/dead-letter state.

Non-goals: no second queue/database, no production storage mutation, no paid Gemini call, no deployment, no external publishing, no new branch, no change to current job data.

## Confirmed implementation baseline

Inspected:
- `api/jobs.ts` (blob-backed authenticated job API; source blob SHA `d3e06740019a15b1d0a8291412013b164fa3afb1`)
- `api/_lib/job-orchestrator.ts` (pure workflow state machine; source blob SHA `25a7d812734f4a7c637c22a9e534333d37c53857`)
- `api/_lib/job-orchestrator.test.mjs` (unit tests; source blob SHA `c116ed8c8a33eb253a2ee1eb8562af6457fea20d`)

Existing behavior:
- Workflow DAG validation, cycle/missing-dependency rejection, max 100 tasks.
- Bounded attempts (1–5), concurrency cap 2, 256 KiB checkpoint/output cap.
- Deterministic revision/task idempotency key.
- Caller-driven claim/checkpoint/complete/fail/cancel/resume actions.
- Job updates use Blob ETag `ifMatch` compare-and-swap and increment job revision.
- Tests cover DAG progression, retries/dead-letter state, checkpoint, cancel/resume, concurrency and payload bounds.

Missing in canonical code:
- Autonomous dispatch/scheduler and worker execution loop.
- Lease identity/token, lease expiry, heartbeat, stale-running recovery.
- Fencing of stale workers on checkpoint/complete/fail.
- Durable progress event history and operational dead-letter inspection.
- Worker crash/restart and competing-claim integration tests.
- Downstream artifact adapter enforcement of idempotency keys.

Important distinction: Blob ETag CAS protects a single persisted update from a stale ETag, but the current task API does not establish a worker lease or fence an old worker. Stored idempotency keys alone do not make external side effects exactly-once.

## Architecture decision (proposed; implementation blocked on runtime selection)

1. Keep `edu3d/jobs/{jobId}.json` as the sole canonical workflow record. Extend its versioned schema compatibly; do not introduce another queue/store.
2. Each running task receives a server-generated lease record: opaque lease ID, worker ID, monotonically increasing fencing generation, issuedAt, expiresAt, heartbeatAt. Never accept worker identity, lease ID or generation as trusted client authority without server-side validation.
3. Claim must be a single CAS transition against the current Blob ETag and expected job revision. Competing claims must result in exactly one winner; losers reread and retry only within a small bounded contention budget.
4. Heartbeat/checkpoint/complete/fail require matching active lease ID + fencing generation and an unexpired lease. A stale worker must be rejected even if it resumes after a newer worker has reclaimed the task.
5. Recovery scans/dispatches expired running tasks through the same CAS path, increments the fencing generation, preserves the last valid checkpoint, and requeues only within the configured attempt/dead-letter policy.
6. Cancellation is cooperative at stage boundaries and must invalidate active leases through a revisioned CAS transition. A worker must re-check lease/cancellation before committing an artifact.
7. Persist bounded progress summaries in the job record. If event volume grows, use a bounded append strategy or separate observability sink only after an explicit architecture decision; do not create another job store.
8. Every external artifact adapter must use the stable task idempotency key as its idempotency contract and verify existing artifact metadata/checksum before retrying a side effect. Do not claim exactly-once execution; target at-least-once execution with idempotent effects.
9. Keep worker concurrency, task attempts, lease duration, heartbeat cadence, payload size, per-job runtime, and per-project cost bounded and configurable server-side.

## Runtime/trigger gate — unresolved

The repository contains `@vercel/blob` and API handlers, but the inspected evidence does not identify an approved autonomous scheduler/worker runtime, its timeout budget, durable trigger guarantees, or deployment configuration. `vercel.json` was not present at the inspected path. Do not implement a long-running worker inside a request handler.

Before implementation, compare supported trigger choices against documented platform limits: scheduled invocation, external queue/worker, or short-lived pull/claim worker. Select one only after confirming authentication, retry semantics, execution duration, concurrency, cold-start behavior, and operational ownership. No platform configuration or external service may be enabled without owner approval.

## Required acceptance matrix

| Test | Required assertion |
|---|---|
| Concurrent claim | Two workers racing on the same revision produce one lease winner |
| Lease heartbeat | Valid lease extends expiry; wrong/stale lease is rejected |
| Fencing | Worker A expires, worker B reclaims; A cannot checkpoint or complete |
| Crash recovery | Abandoned running task is reclaimed after expiry and resumes from last checkpoint |
| Retry/dead-letter | Attempt ceiling is enforced across restart; terminal failure is inspectable |
| Cancellation | Cancel invalidates active work; late worker cannot commit output |
| Idempotent side effect | Retry with same task key does not create duplicate artifact |
| Dependency progression | Downstream task is not claimable until dependencies complete |
| CAS conflict | Stale job revision/ETag cannot overwrite newer state |
| Bounds/security | Worker/job authorization, payload caps, bounded contention and no secret leakage |

Acceptance must run against a disposable private Blob store and simulated worker processes. Tests must include process interruption/restart and real competing writes, not only pure state-machine unit tests. Production data and paid providers remain excluded.

## Next implementation sequence

1. Verify the platform/runtime trigger and operational limits; record the selected option and rejected alternatives.
2. Version the task/job lease schema and add pure transition functions with lease fencing.
3. Add storage adapter operations that use ETag CAS and bounded contention.
4. Add a short-lived dispatcher/worker invocation that claims one bounded unit of work and exits; no long-running request.
5. Add heartbeat/checkpoint/recovery and idempotent artifact adapter contract.
6. Add integration tests for races, process crashes, stale workers, cancellation and retries.
7. Update status/release docs with exact commit, test commands/counts and evidence level.
8. Only after sandbox acceptance, request explicit approval for live worker activation/deployment.

## Session evidence

- Main SHA at start: `c16b9340814d35ecbffe5748c7512e4506c59368`.
- CI #1442 / run `50453873582`: SUCCESS; `validate` and `browser-e2e` jobs succeeded, including dependency security gate, API helper tests, typecheck, build, Chromium install and browser smoke tests.
- Branch inventory returned 26 branches including `main`; no branch was created, checked out, merged or deleted. Cleanup is not safe without per-branch ancestry/unique-diff review.
- No code changes, live worker, production storage writes, paid provider calls, deployment or publishing occurred in this architecture-audit increment.


## Follow-up runtime and legacy branch audit — 19 December 2026

### Fresh exact-head CI

- Documentation baseline at task start: `5ca2cd54f4a62e5ab0e591d80cba1c1148205100`.
- CI run `50454331850` on that exact main SHA completed **SUCCESS**. The run's top-level conclusion is success. Earlier CI #1442 on the previous baseline also passed.
- No code changes were made in this follow-up; this is a source/configuration and branch-diff audit.

### Runtime/trigger evidence

Inspected:
- `.github/workflows/ci.yml`
- `.github/workflows/blob-provider-acceptance.yml`
- repository recursive tree at the exact baseline.

Findings:
- The normal CI workflow is triggered by push to `main` and pull requests. It runs tests, typecheck, build, dependency audit and browser smoke tests; it is not a job dispatcher.
- The Blob provider acceptance workflow is `workflow_dispatch` only, gated by an explicit isolated-store confirmation and a dedicated secret. It performs a finite private Blob round-trip and cleanup; it is not a recurring worker or scheduler.
- No `vercel.json`, scheduled worker workflow, cron trigger, queue consumer, or worker entrypoint is present in the inspected main tree.
- The repository therefore does not currently contain a configured autonomous trigger. GitHub Actions could technically host a short-lived scheduled/polling worker, but choosing it would require a dedicated least-privilege token, schedule/retry/overlap policy, observability and owner approval. It is not silently enabled here.
- Vercel request handlers remain unsuitable for long-running work without verified platform execution limits and an explicit bounded execution design.

### Legacy AW-1 branch reconciliation (read-only)

- Existing branch `feat/aw1-durable-job-orchestrator` points to `38078879db708a07eeaf4d6250404b05f8d3673e`.
- Compared with current main `5ca2cd54f4a62e5ab0e591d80cba1c1148205100`, GitHub reports the branch is **diverged**, 12 commits ahead and 55 behind, with merge base `99bd0e592ba43422db8a94ffd3b1a45b811cae82`.
- Its old implementation document explicitly describes no continuous worker, scheduled dispatch, lease/heartbeat expiry, distributed concurrency control or automatic recovery. The old branch's task graph/API additions are already represented in current main's canonical job orchestrator; it does not supply the missing lease/worker acceptance.
- Decision: do not merge or delete this branch by inference. Its diff must be reviewed file-by-file if branch cleanup is later authorized. No branch was created, switched, merged or deleted.

### Updated decision

The runtime gate remains **BLOCKED / OWNER DECISION REQUIRED**, but is now evidence-backed: current main has no autonomous trigger. Before code activates background work, choose between (A) a dedicated GitHub Actions scheduled/polling worker with isolated credentials or (B) an explicitly provisioned external worker/queue. Compare security, cost, retries, execution limits, availability and operational ownership. Do not add a queue service or enable a scheduled workflow until the choice is approved.

### Next implementation-ready slice

While the trigger decision is pending, the next safe code slice is a pure, versioned lease/fencing transition model and exhaustive deterministic tests, with no endpoint activation or external side effects. Before that change, define backward-compatible migration semantics for existing v1 workflow records, server-generated lease IDs, monotonic fencing generations, expiry handling, worker authorization, and CAS retry limits. Storage/API integration follows only after those invariants are tested.
