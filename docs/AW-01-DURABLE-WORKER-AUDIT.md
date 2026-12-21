## Acceptance policy override — local deterministic worker validation (21 December 2026)

External private-Blob credentials, disposable hosted storage and owner approval are no longer acceptance prerequisites. Use a repository-local deterministic Blob/CAS emulator and simulated worker processes. The suite must exercise same-ETag competing writes, stale lease/fencing rejection, lease expiry, crash/restart/reclaim, cancellation, bounded retries, duplicate completion, cross-workspace denial and idempotent artifact-adapter behavior. Persist reproducible fixtures, state-transition traces and test output as CI artifacts.

This is **SIMULATED-PASS**, not live private-Blob verification. Do not claim live storage guarantees. No external credentials are needed, no production Blob writes are permitted, and worker feature flags remain OFF. RV-05 can advance through local orchestrator/worker simulation once all deterministic tests and exact-main CI pass; actual production activation remains disabled by the standing no-deploy/no-activation controls.

Historical references below to external approval, private-store credentials and live Blob acceptance describe prior plans and are superseded for current technical acceptance by this policy.

---

# AW-01 Durable Worker — Architecture Audit & Implementation Gate

## Marathon 18 status sync — 21 December 2026

- Current repository head after W4 WebGL texture-restoration hardening: `7b3324bea880d1a6cbe44f4b5b6fc3b59f478d21`.
- This increment does not modify worker code or its acceptance boundary. Worker/operator route, workspace scope, lease fencing and private-Blob CAS remain implemented with synthetic tests only.
- No autonomous dispatcher, background heartbeat, downstream artifact-side-effect idempotency or live disposable private-Blob competing-writer/restart acceptance has been demonstrated. Feature flags remain OFF; RV-05 remains blocked.
- The latest integrated CI for the current head is #1881 / run `50803054238`, pending. The previous completed green CI #1876 does not include the Marathon 18 commits.

---


## Marathon 17 evidence reconciliation — 21 December 2026

- Canonical `main` at the time of this reconciliation: `8ee800fbff72540151ae6600c014719f511e5d30` (roadmap/status documentation commits after the exact CI-tested code head).
- Exact code-head CI #1876 / run `50750303579` succeeded on `ddd3516610535e9284207a6526e3af506c3b0b27`, with all three jobs green: dependency/API/typecheck/build validation, browser E2E smoke, and Remotion/RV-03/RV-04 video acceptance. This confirms the current worker source is included in a green integrated CI baseline; it does not prove live private-Blob behavior.
- The worker/operator route, environment credential registries, workspace scoping, lease fencing, ETag CAS, dependency/concurrency checks and synthetic race/recovery tests remain **IMPLEMENTED / CI-VERIFIED** only.
- **Still NOT ACCEPTED:** autonomous dispatcher/execution loop, background heartbeat, downstream artifact-side-effect idempotency, live disposable private-Blob competing writes and process-restart/reclaim acceptance. No production credentials are claimed; both feature flags remain OFF. RV-05 remains blocked.
- No new runtime or scheduler was selected: the audit's runtime/trigger decision still requires documented execution limits, retry/overlap semantics, least-privilege identity and explicit owner authorization. Do not add a long-running request handler or second queue.

---

**Date:** 19 December 2026  
**Initial audit baseline main (19 December):** `c16b9340814d35ecbffe5748c7512e4506c59368`  
**Current application baseline:** `7c74cabbd3e04da3aedaf4959e34d8f89a052dbd` (documentation sync follows).  
**Roadmap:** AW-01 / AIW-01 — extend the existing production-job workflow; no second queue or job store.  
**Evidence level:** worker/operator route, auth and Blob-CAS lease integration implemented; API helper suite passed 239/239 on the pre-type-correction commit; exact-head typecheck/browser/video rerun pending; live worker runtime acceptance not claimed.

## Current implementation reconciliation — 21 December 2026 (worker route + operator lifecycle)

**Current application-code baseline:** `7c74cabbd3e04da3aedaf4959e34d8f89a052dbd`. Exact-head CI for this baseline is pending.

### Implemented route boundary

- Added `api/job-worker.ts` as a separate route; `api/jobs.ts` remains the legacy user-facing workflow API and is not repurposed as a worker credential endpoint.
- Added `api/_lib/job-worker.ts` handler with worker actions `claim`, `heartbeat`, `checkpoint`, `complete`, `fail`; operator-only actions `cancel`, `recover-expired`.
- Worker requests use `x-edu3d-worker-token`; operator requests use `x-edu3d-operator-token`. Each identity is re-authenticated by the runtime before the state transition. No worker/operator ID or workspace ID is accepted as request-body authority.
- `api/_lib/worker-auth.ts` derives identities and workspace scope from server environment configuration. Worker and operator credential registries are separate, each supports up to 20 distinct identities, rejects weak/duplicate/malformed entries, and requires its own explicit feature flag. Feature flags are off unless explicitly enabled.
- Worker route only initializes lease state for untouched queued tasks (`attempt === 0`); it refuses automatic takeover of legacy running/retrying tasks without a lease record.
- All lease transitions persist an additive `leaseState` inside the existing private `edu3d/jobs/{jobId}.json` workflow task using ETag conditional writes. No second queue, job record or storage namespace is created.
- The Blob CAS adapter enforces task prerequisites and `maxConcurrent` using the same fresh canonical job snapshot and ETag as the conditional write. This prevents two racing claim requests from bypassing dependency/concurrency gates.
- Stale lease ID/generation/worker combinations are rejected. Operator cancellation invalidates the active lease; operator expiry recovery requeues only an expired lease within attempt bounds and preserves the incrementing fencing generation.

### Automated evidence and current blocker

CI #1835 / run `50712226987` executed **239 API helper tests: 239 passed, 0 failed, 0 skipped**, then failed typecheck because persisted `maxConcurrent` was inferred as unknown.

CI #1840 / run `50712695170` executed **240 API tests: 240 passed, 0 failed, 0 skipped**; dependency security, typecheck, build and video-render passed. Browser E2E was **10 passed / 2 skipped / 1 failed** from an incorrect G04 fixed-count assertion. CI #1844 / run `50713041836` then exposed a strict locator ambiguity in the G04 test and an unconfigured fake worker token in the new concurrency test. Current baseline `7c74cabbd3e04da3aedaf4959e34d8f89a052dbd` fixes both, fills all learner response fields before completion, asserts the canonical chapter title and retains the workflow-v1 concurrency default regression. Exact-head rerun is pending.

### Not yet accepted / still missing

- No autonomous dispatcher or task execution loop exists. The heartbeat operation is an authenticated API action, not a background heartbeat process.
- No downstream artifact adapter proves idempotency for external side effects; persisted idempotency keys alone do not make an external render exactly-once.
- No live disposable private-Blob two-worker race/restart/cancellation/reclaim test has been run. Fake-port tests are not live-storage evidence.
- No production worker/operator credentials are claimed as configured; both feature flags remain off.
- RV-05 remains blocked until live AW-01 acceptance and explicit owner authorization.

### Disposable test-environment configuration contract

Never commit real secrets. Example only:

```text
EDU3D_WORKER_ENABLED=true
EDU3D_WORKER_CREDENTIALS_JSON=[{"token":"<worker-secret-32+-chars>","workerId":"worker-a","workspaceId":"<workspace-id>"},{"token":"<different-secret-32+-chars>","workerId":"worker-b","workspaceId":"<workspace-id>"}]
EDU3D_TASK_OPERATOR_ENABLED=true
EDU3D_TASK_OPERATOR_CREDENTIALS_JSON=[{"token":"<operator-secret-32+-chars>","operatorId":"ops-a","workspaceId":"<workspace-id>"}]
```

Single-identity fallback environment variables are supported. Keep both feature flags disabled outside an explicitly authorized disposable acceptance environment.

### Required live acceptance sequence

1. Provision two independently generated worker credentials and one separate operator credential in a disposable test environment; verify cross-workspace denial.
2. Create a disposable job with dependent tasks and a constrained concurrency limit. Race both workers for one task; prove only one lease generation is committed.
3. Verify heartbeat, checkpoint persistence, worker restart, expired-lease recovery, generation increment, stale worker rejection and operator cancellation.
4. Verify retry ceiling, duplicate completion and artifact idempotency with an isolated fake or test provider before any paid/external provider integration.
5. Capture immutable job JSON/ETag transitions and sanitized logs; do not use production Blob or production credentials.
6. Only after the above evidence and owner approval may a bounded dispatcher be implemented/enabled. Keep RV-05 blocked until then.

**AW-01 status: ROUTE + WORKER/OPERATOR AUTH + LEASE/CAS + DEPENDENCY/CONCURRENCY GATES IMPLEMENTED; API TESTS PASS; EXACT-HEAD TYPECHECK/BROWSER/VIDEO PENDING; LIVE PRIVATE-STORE ACCEPTANCE + DISPATCHER NOT ACCEPTED.**

---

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


## Pure lease/fencing model — implementation slice — 19 December 2026

### Alignment and scope

- Start SHA: `b98a0f8bf9c646b42012fe85a0b1b9eeb2db9071` (`main`).
- Roadmap mapping: AW-01 / AIW-01, typed durable task lifecycle; acceptance cases: competing claim, heartbeat, fencing, expiry/reclaim, attempt ceiling and authorization.
- Existing `WorkflowState` remains version 1 and unchanged. Existing Blob job records are not migrated or rewritten.
- Scope is a standalone pure transition model and deterministic unit tests only. It is **not wired into `api/jobs.ts`**, does not authorize any worker in production, and does not provide persistence or CAS itself.
- No runtime, scheduler, endpoint, production storage, credentials, paid provider, publishing or deployment changes.

### Implemented files

- `api/_lib/job-lease.ts`: versioned lease-task state; server-supplied opaque lease ID; worker authorization input; monotonic fencing generation; bounded lease duration (1 second–15 minutes); heartbeat; expiry; retry ceiling; stale lease rejection; guarded completion.
- `api/_lib/job-lease.test.mjs`: deterministic cases for initial state, competing claims, authorization/format validation, heartbeat, expiry/reclaim, stale-worker fencing, attempt ceiling and invalid timestamps.

### Compatibility and security decisions

- This is an additive v1 lease *model*, not a migration of persisted workflow schema. Existing workflow v1 JSON remains readable and behavior is unchanged.
- The caller must generate lease IDs server-side. The pure model cannot prove randomness or identity; this must be enforced by the future authenticated server adapter.
- `authorized` is a required gate input, not an authorization implementation. A future adapter must derive it from verified service identity, never a client-supplied boolean.
- Generation increments on every successful claim and is checked with lease ID and expiry. A worker with an older generation cannot heartbeat or complete after reclaim.
- Returned state must be persisted through ETag compare-and-swap with bounded conflict retries. This file does not perform storage I/O; exactly one winner is only guaranteed when the adapter uses atomic CAS correctly.
- External artifact effects remain at-least-once and require downstream idempotency; fencing state alone cannot undo an already-issued side effect.

### Verification and remaining gate

- The test file is included by the existing `api/_lib/*.test.mjs` test glob.
- Remote exact-head CI is the execution gate; no local test execution is claimed in this connector-only session.
- Still blocked: storage adapter/CAS race integration, durable authorization, legacy-v1 read/upgrade policy at the adapter boundary, worker runtime choice, dispatcher/heartbeat/recovery loop, process crash/restart test and disposable private Blob acceptance.
- Do not mark AW-01 LIVE-VERIFIED or ACCEPTED from this pure model or green CI alone.


### CI finding and correction — 19 December 2026

- Exact-head run #1453 (`50456542725`) on `1e2b0a5d92298375569cc09f5bba6969681d1f2f` failed in API helper tests: 121 passed, 3 failed; browser E2E passed. Dependency security gate passed; typecheck/build were skipped because the test step failed.
- Root cause was in the new test fixtures, not the transition implementation: tests attempted to expire a 10-second lease at +5 seconds, and one completion fixture used a time after its lease expired. The test times were corrected to cross the expiry boundary consistently in commit `6f491658e053eef806a9b0c26e01649e910787b3`.
- This correction does not weaken assertions; it makes the test timestamps consistent with the specified 10-second lease. Re-run exact-head CI is required. Do not mark the lease model TESTED until that run passes.


## Exact-head revalidation and storage-boundary audit — 19 December 2026

### CI evidence

- Current main at audit start: `10c2bec6326295a5012c424f932dc91db6797998`.
- CI #1457 / run `50457189369` on that exact SHA: **SUCCESS**.
- Both jobs completed: `validate` (dependency security gate, API helper tests, typecheck, build) and `browser-e2e` (Chromium install and browser smoke tests). Every listed step in both jobs concluded SUCCESS.
- This closes the lease test-fixture revalidation gate. The pure lease model and its deterministic tests are **TESTED on this exact SHA**. This is not worker integration or live storage acceptance.

### Additional critical finding from source audit

Fresh inspection of `api/jobs.ts` found a correctness gap in the existing workflow write path that must be resolved before treating ETag CAS as a proven concurrency guarantee:

1. `readJob(id)` calls Blob `get()`, reads and parses the object body, but returns only the parsed job; it discards any ETag/version metadata associated with the exact bytes read.
2. PATCH then calls `head()` separately and uses that later ETag in `put(ifMatch)` while constructing the new document from the earlier body.
3. If another writer updates the job between GET and HEAD, the PATCH can pair stale content with the newer ETag. Its conditional PUT may succeed and overwrite the intervening update. If the other write occurs after HEAD, the precondition correctly rejects it; the GET→HEAD interval is the unsafe window.
4. The current code therefore has conditional writes, but does **not** prove snapshot-consistent read-modify-write CAS. The earlier description “ETag CAS protects each update” was too broad and is corrected by this finding.

Required correction: obtain the body and ETag/version from one atomic Blob read response, then condition the write on that same version. If the SDK does not expose a trustworthy version on GET, use a documented provider-supported conditional-read/version strategy; do not emulate it with a separate HEAD. Add a deterministic race test that inserts a concurrent write between read and update and proves the stale mutation cannot overwrite it. Confirm the exact @vercel/blob 2.3.x API contract before coding; no guessed response fields.

### Lease-model boundary

- `api/_lib/job-lease.ts` is still a pure transition module. It is not imported by `api/jobs.ts`, and no worker route calls it.
- The existing workflow API still uses workflow schema v1 and caller-driven `claim/checkpoint/complete/fail/cancel/resume` actions. The lease/fencing generation is not persisted in existing job records and does not protect their mutations.
- The boolean `authorized` parameter in the pure model is only a guard input. Future integration must derive worker identity from verified server-side service credentials, never a request-body boolean.
- The pure model does not provide storage CAS, autonomous dispatch, heartbeat scheduling, cancellation fencing, process recovery, or downstream artifact idempotency.

### Updated disposition

- Pure lease transitions/tests: **TESTED** on `10c2bec6326295a5012c424f932dc91db6797998` (CI #1457).
- Existing workflow API: **IMPLEMENTED; concurrency correctness requires remediation** because read bytes and write precondition version are not acquired as one snapshot.
- AW-01 autonomous durable worker: **IN PROGRESS / NOT LIVE-VERIFIED / NOT ACCEPTED**.
- Runtime trigger remains blocked pending owner decision. No code, storage, scheduler, paid provider, deployment or publishing changes were made in this audit increment.

### Next engineering sequence

1. Verify the installed `@vercel/blob@^2.3.1` read-result contract from authoritative package/API documentation and establish whether GET returns an ETag tied to the returned stream.
2. Fix the read-version/write-precondition pairing; add deterministic stale-read race and concurrent-writer tests.
3. Define a backward-compatible persisted workflow/lease envelope and ensure all worker mutations require server-verified identity + lease ID + fencing generation.
4. Implement the storage adapter with bounded conflict handling; never retry a stale transition by replaying stale state—reread and recompute.
5. Add competing-claim, stale-worker, cancellation, crash/restart and idempotent-artifact integration tests against a disposable private Blob store.
6. Only after runtime comparison and explicit owner approval, add a bounded short-lived dispatcher/worker trigger.


## Correction: snapshot-consistent Blob ETag write — 19 December 2026

The prior section correctly identified that `get()` and `head()` were being called separately, but its proposed blocker is now remediated. The official Vercel Blob SDK reference documents that `get()` returns the content stream and `blob.etag` together in the same result. The API was updated to retain that ETag from the exact GET whose stream supplied the parsed job, and both PATCH write paths now pass that same snapshot ETag to `put(ifMatch)`.

- Commit: `ee60d0d89ffe7285cbe8dee2cfba28f2a3025994`.
- `readJobSnapshot()` returns the parsed job and its paired `result.blob.etag`; it fails closed if the stream or ETag is absent.
- Ordinary GET/list callers continue through `readJob()`, which unwraps the snapshot.
- PATCH no longer issues a separate `head()`; workflow actions and ordinary job updates both use `snapshot.etag`.
- This closes the identified GET→HEAD stale-body/new-ETag window by binding the conditional write to the exact body read.
- A deterministic handler-level concurrent interleaving test and exact-head CI are still required. Until those pass, this is **IMPLEMENTED, NOT YET TESTED** on the new code SHA; do not call concurrency acceptance complete.
- This does not implement lease fencing, worker service authentication, autonomous dispatch, heartbeat/recovery, or downstream idempotency.

Official API reference inspected: Vercel Blob SDK `get()` result documents `stream` and `blob.etag` together, and `put(ifMatch)` as the conditional-write mechanism. See https://vercel.com/docs/vercel-blob/using-blob-sdk.


## AW-01 snapshot-CAS testable adapter increment — 19 December 2026

### Pre-work alignment

- Start main SHA: `a029960ca1115be2ebc884151609326ef1ac9c27`.
- Read at task start: `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`, and `docs/AW-01-DURABLE-WORKER-AUDIT.md`.
- Roadmap: AW-01 durable orchestrator; acceptance focus is a CAS conflict that cannot overwrite a newer job revision.
- Baseline evidence: CI #1464 / run `50458032454` SUCCESS on `a029960ca1115be2ebc884151609326ef1ac9c27`; that run validates only the prior implementation, not this increment.
- Scope: extract the snapshot-bound JSON read/write seam, add deterministic fake-store conflict tests, preserve existing job schema and API behavior.
- Non-goals: no lease integration, worker identity, dispatcher, production Blob write, scheduler activation, deployment, paid provider call, or publication.

### Changes on main

- `api/_lib/job-blob-cas.ts`: `readJsonSnapshot` validates the GET result, parses the exact response stream and returns its paired `blob.etag`; `writeJsonSnapshot` serializes the next value and passes the same snapshot ETag to the conditional writer.
- `api/jobs.ts`: both PATCH paths now use the shared helper; the storage adapter callback passes the ETag to Blob `put(ifMatch)`.
- `api/_lib/job-blob-cas.test.mjs`: verifies paired body/ETag, fail-closed behavior for absent/invalid reads, conditional writer arguments, and a simulated concurrent update after GET. The stale write is rejected and the concurrent writer's value remains intact.

### Verification boundary

- Implementation commits: `c9030bfd3a7d347297ba03244c291c6dd17b4c7a`, `48b39b3dc317fd77f9228d63a95916c8c45d5efb`, `3b085e1370425c156ff0e7bb56f9014204725a81`.
- CI for this exact code head is required; no test result is claimed yet. The fake-store race test validates the adapter contract, not a live Blob service or a multi-process production test.
- Vercel Blob documentation confirms `get()` returns stream + `blob.etag` and conditional `put(ifMatch)` rejects mismatched ETags. This aligns with the installed lockfile package version `@vercel/blob 2.9.0` (package.json range `^2.3.1`).
- AW-01 remains IN PROGRESS / NOT LIVE-VERIFIED / NOT ACCEPTED. The lease model remains standalone; worker auth, durable lease persistence, autonomous dispatch, heartbeat/recovery and crash/restart integration remain open.

### Next

1. Require exact-head CI PASS for the new helper and route integration.
2. Review any CI failure from the actual logs; do not weaken the race assertions.
3. If green, add bounded CAS conflict reread/recompute at the job mutation boundary only after defining retry semantics and API response behavior.
4. Then integrate lease/fencing into persisted job records and service-side worker authentication; keep runtime trigger activation behind explicit owner approval.


## Exact-head verification — snapshot-bound Blob CAS adapter — 19 December 2026

- Main SHA verified: `84edf98bbf2a7cda2b823854cf55b6e47bf1dfca`.
- CI #1471 / run `50460609892`: **SUCCESS** on that exact SHA. Both `validate` and `browser-e2e` jobs completed successfully.
- Validate evidence: dependency security gate PASS; API helper suite **128 passed / 0 failed / 0 skipped**; TypeScript typecheck PASS; production build PASS.
- Browser evidence: build PASS; Playwright **10 passed / 2 skipped**. The two skips remain skips and are not counted as acceptance passes.
- The new `job-blob-cas.test.mjs` cases are included in the 128 passing API helper tests. The fake-store interleaving confirms a stale ETag conditional write is rejected and the concurrent writer's value is preserved.
- This verifies the helper/handler integration on the exact SHA, but it is not a live Vercel Blob multi-process acceptance test. No production Blob data was read or mutated by this CI run.
- Build emits existing dependency annotation and large-chunk warnings; build completed successfully. GitHub Actions also reports Node 20 action-runtime deprecation warnings. These are follow-up maintenance items, not failures in this run.
- AW-01 remains **IN PROGRESS / NOT LIVE-VERIFIED / NOT ACCEPTED**. Persisted lease/fencing integration, service-authenticated worker identity, autonomous dispatcher, heartbeat/recovery, crash/restart and downstream idempotent artifact tests remain open.

**Next:** proceed to the versioned lease persistence/authorization design and adapter integration only after defining v1 compatibility and bounded CAS conflict behavior. Keep the worker trigger/runtime inactive pending owner approval.


## Follow-up: exact-head CI and worker authorization boundary — 19 December 2026

### Alignment
- Start SHA: `cec7c42989dd13dfc6759263891d0800ee3c5e78` (`main`).
- Canonical docs reread: `AGENTS.md`, `docs/ROADMAP.md`, `docs/STATUS-MATRIX.md`, `docs/RELEASE-REPORT-2026-12-18.md`, `docs/ARCHITECTURE.md`, `docs/AI_GATEWAY.md`, `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`, and this audit.
- Scope: finish CI verification and audit worker mutation authorization; no runtime activation or storage mutation.

### CI result
CI #1474 / run `50460739557` on exact main SHA `cec7c42989dd13dfc6759263891d0800ee3c5e78` completed **SUCCESS**:
- Validate: dependency security gate PASS; API helper tests 128/128 PASS, 0 failed, 0 skipped; typecheck PASS; build PASS.
- Browser E2E: Chromium install, build, and browser smoke tests PASS.
- Existing bundle/esbuild warnings and Node 20 / Node deprecation warnings remain non-blocking.

### Security and lifecycle finding
The existing `PATCH /api/jobs` route accepts general authenticated workspace principals for all v1 workflow actions. This includes Neon owner/admin, legacy admin session, and the configured API-token service principal. The service principal is not a worker-scoped identity. The v1 task model has no lease ID, fencing generation, worker binding, or expiry check. The pure `job-lease.ts` model's `authorized` boolean is caller input and cannot authenticate a worker.

**Decision:** do not attach the lease model to the general PATCH route as-is. Worker execution must use a separate server-side authentication boundary and a least-privilege worker principal with an explicit action allowlist. Never trust a body-supplied `workerId`, `authorized` flag, lease ID, or generation without verifying the credential and persisted lease server-side.

### Compatibility and conflict policy
- Keep existing workflow v1 JSON readable and behavior unchanged.
- Define an additive versioned lease envelope / explicit v2 task representation. A legacy task does not gain a synthetic lease during read.
- Server generates an opaque lease ID; claim increments a monotonic fencing generation; all worker mutations check principal, lease ID, generation, task state, and expiry.
- Current user-facing PATCH conflict remains HTTP 409. Do not auto-replay user requests.
- Worker CAS retries, if implemented, must be bounded reread-and-recompute of a pure transition against the newest snapshot. Never retry a stale body or stale computed state. External effects follow successful persisted claims and require idempotency keys.

### Status
- Snapshot-bound CAS helper and fake-store conflict test: TESTED; CI #1471 and current CI #1474 are green.
- Pure lease model: TESTED as an isolated transition helper.
- Persisted leases, worker-only auth, heartbeat/recovery, dispatcher, crash/restart, competing-worker and disposable private Blob acceptance: NOT IMPLEMENTED / NOT LIVE-VERIFIED.
- AW-01 remains IN PROGRESS and NOT ACCEPTED FOR PRODUCTION.

### Next execution
1. Implement worker-scoped principal and action allowlist with privilege-separation tests.
2. Define and test additive lease persistence plus v1 compatibility.
3. Add bounded CAS reread/recompute storage adapter.
4. Fence every worker mutation; add competing-claim, stale-worker, cancellation and expiry/reclaim tests.
5. Add crash/restart and idempotent artifact integration against a disposable private Blob store.
6. Runtime/trigger choice and activation remain a separate owner approval gate.

No production storage, credential, scheduler, deployment, paid provider or publishing action was performed.


---

## Follow-up implementation evidence — lease model/runtime boundary — 20 December 2026

### Code now present on main

The pure lease state machine and injected runtime boundary are now implemented in:
- `api/_lib/job-lease.ts`
- `api/_lib/job-lease-runtime.ts`
- `api/_lib/job-lease.test.mjs`
- `api/_lib/job-lease-runtime.test.mjs`

The model enforces server-validated worker identity, opaque lease ID shape, lease duration bounds, monotonically increasing fencing generations, expiry/reclaim, attempt ceiling, active-lease-only heartbeat/checkpoint/completion, and operator-only cancellation/recovery. The runtime receives a `LeaseStateStore` whose `compareAndSwap` contract must be atomic and durable, plus separate worker and operator authentication ports. It rejects malformed storage records whose task identity or version token does not match the requested record.

The runtime tests use a deterministic in-memory CAS fake. They cover competing claims, invalid credentials, identity mismatch, checkpoint ownership, heartbeat, expiry/reclaim, stale completion, cancellation, operator authorization and corrupt storage records.

### Explicit boundary — not yet durable integration

A concrete **injected Blob ETag CAS adapter** is now implemented in api/_lib/job-blob-lease-store.ts. It stores lease state as an additive field on the existing workflow.tasks[] item in the canonical edu3d/jobs/{jobId}.json object, updates the job revision/progress in the same conditional write, and never creates a second Blob object or queue. Deterministic tests exercise the adapter against a fake private Blob port, including competing writers using the same ETag, stale ETag rejection, revision increments and preservation of job ownership/metadata.

This adapter is **not wired into api/jobs.ts**, does not provide production worker/operator authentication, does not expose worker routes or a dispatcher, and has not been tested against a live private Blob store in this session. The existing api/jobs.ts still uses the pre-existing workflow claim/checkpoint/complete actions and must not be represented as worker-lease protected. No worker is activated.

The next integration must preserve the architecture decision above: extend the existing job record and its Blob ETag CAS path, not create a second task store. A single atomic revision transition must bind the job revision, task lease, fencing generation and checkpoint. A durable adapter must be proven with private disposable storage and competing writes before any live use.

### Additional guard added

The runtime's storage read boundary now verifies that the returned state has the requested `taskId` and a non-empty version token. A malformed or cross-task storage response fails closed before any transition.

### Gate

**AW-01 status: MODEL + INJECTED RUNTIME IMPLEMENTED / DURABLE CANONICAL JOB INTEGRATION BLOCKED.**

Required next steps:
1. Design a backward-compatible versioned extension to the existing workflow task record.
2. Bind claim/checkpoint/heartbeat/complete/fail/cancel/recovery to the existing job Blob ETag CAS and expected job revision.
3. Ensure authenticated worker/operator identities are derived server-side, never accepted as caller-provided IDs.
4. Add disposable private-Blob race/crash/restart integration tests, including stale ETag, stale lease, duplicate artifact idempotency and cancellation.
5. Keep dispatcher and worker inactive until an explicit runtime choice and owner authorization.


### Canonical job Blob CAS adapter — implemented, isolated verification pending

- Added api/_lib/job-blob-lease-store.ts as an adapter over the existing private job path. Lease state is an additive task field in the existing job JSON; the adapter performs a fresh read and conditional write using the ETag paired with that read.
- The same CAS transition advances the canonical job revision, updates task status/checkpoint/output/error and recalculates workflow status/progress.
- Added api/_lib/job-blob-lease-store.test.mjs with a deterministic Blob-port fake. The suite checks that only edu3d/jobs/{jobId}.json is touched, job ownership/notes survive, one of two same-ETag writers wins, and stale ETag/unknown-task writes fail closed.
- This does not yet constitute a live Blob acceptance test. The injected adapter is not connected to API routes, and the worker/operator authenticators remain injected interfaces without a production identity provider.

**Updated AW-01 gate:** MODEL + INJECTED RUNTIME + CANONICAL JOB BLOB CAS ADAPTER IMPLEMENTED / LIVE PRIVATE-STORE, AUTH PROVIDER AND ROUTE INTEGRATION OPEN.


### Worker failure and bounded retry transition — implemented

- Added failLeasedTask and runtime failTask. A failure is accepted only from the active worker holding the exact lease ID and fencing generation.
- Retryable failures release the lease and return the task to queued while attempts remain; once the attempt ceiling is reached, the task becomes failed. The checkpoint is retained for diagnosis/recovery, stale workers are rejected, and output is cleared.
- The canonical Blob adapter mirrors the resulting task state and workflow progress in the same job-record ETag CAS.
- Added pure-model, runtime and adapter tests for retry ceiling and runtime reconstruction after checkpoint persistence.

The restart test uses a deterministic fake Blob port. It proves adapter state survives runtime object reconstruction, but does not replace live private Blob crash/restart acceptance.


### Expired-lease recovery after runtime reconstruction — added

- Added a fake-private-Blob acceptance test that claims a task, lets its lease expire, reconstructs the runtime, recovers the lease using the operator credential, and reclaims with a new worker.
- The new claim receives the next fencing generation. Completion from the previous worker/generation is rejected.
- This exercises persisted recovery state and stale-worker fencing against the same canonical job object, but remains a deterministic fake Blob test rather than live private-store acceptance.

**AW-01 current gate:** MODEL + INJECTED RUNTIME + CANONICAL JOB BLOB CAS + RESTART/EXPIRY FAKE-STORE TESTS IMPLEMENTED / LIVE PRIVATE-STORE, PRODUCTION AUTHENTICATION AND API ROUTE INTEGRATION OPEN.


### CI #1791 follow-up corrections

- The TypeScript URI guard syntax was corrected; the guard still rejects malformed schemes, missing hosts, embedded credentials, fragments and non-MP4 paths.
- The expiry/restart test now uses the render task that exists in the canonical fake job fixture. It continues to test operator recovery, next fencing generation and stale-worker rejection.
- Corrected code head: ce8c86ba66cba0ed8f68aaf74973670e87c79221. CI #1794 is queued; live private Blob and production identity remain open.



## Marathon 23 reconciliation — canonical worker route is present, runtime remains inactive

Current `main` contains `api/job-worker.ts`, which wires `createJobWorkerHandler` to the existing private Blob `get`/`put` interface and environment-derived worker/operator authenticators. The endpoint uses the existing `edu3d/jobs/{jobId}.json` object and `createJobBlobLeaseStore`; it does not introduce a second queue or job store. Environment authenticators fail closed unless their explicit feature flags are enabled.

`api/_lib/job-worker.test.mjs` additionally exercises a dependent `source → render` DAG through the handler: render cannot be claimed before source completion; after source completion both tasks complete and update the same canonical job revision/progress/ownership record. This remains deterministic fake-private-Blob evidence. It is not a live Blob test, scheduler, autonomous dispatcher, or proof of cross-instance production execution.

**Corrected current gate:** worker/operator API route + injected Blob ETag CAS adapter + fake-store route/DAG/race/restart tests are IMPLEMENTED/TESTED on their exact CI heads; live private Blob, production identity configuration, runtime/trigger selection, autonomous dispatch and real artifact-side-effect idempotency remain NOT LIVE-VERIFIED. Keep `EDU3D_WORKER_ENABLED` and `EDU3D_TASK_OPERATOR_ENABLED` disabled. Do not activate or deploy.
## Exact CI confirmation — Marathon 23

- CI #1907 validated the route/DAG additions on SHA `eba0d20f56576e108c1b8ec2719a9665df2c64b7`: validate 259/259 PASS, browser E2E 13/13 PASS, video-render PASS.
- The dependent source→render handler test demonstrates dependency enforcement and canonical job record revision/progress/ownership updates against deterministic fake private Blob. It does not prove live Blob concurrency or autonomous scheduling.
- Latest main adds the W2 responsive viewport E2E/docs after that code SHA; CI #1908 validate/browser passed on SHA `49a86c6f41954b978a9cfa98ba5cb2c8e380ff7f`, while video-render was still running.
- AW-01 remains not live-accepted. Keep worker/operator flags disabled; no second queue, scheduler activation, live storage write, or production identity claim.