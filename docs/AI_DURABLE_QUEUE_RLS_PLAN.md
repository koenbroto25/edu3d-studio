# Durable AI Jobs and Workspace Security Remediation Plan

**Status:** PARTIAL IMPLEMENTATION — pipeline checkpoint-resume seam added; durable queue runtime and acceptance remain incomplete  
**Reviewed integration HEAD:** `93fcb10c436ebb3f65ca0f8bb51b591ea85529ba`  
**Date:** 16 December 2026

This document defines the next implementation slice. It is not a migration approval and does not authorize Production changes.

## 1. Current verified boundaries

- `POST /api/ai/generate-pipeline` authenticates a principal and executes classify → plan → scene → review synchronously in one request.
- The AI usage ledger, stage cache, circuit state, and idempotency cache are process-local. A serverless restart or second instance does not share them.
- MP4 rendering already has a separate PostgreSQL-backed worker lifecycle. Do not duplicate it or put AI job state in Blob JSON.
- Isolated Neon inspection found RLS disabled/no policies on `workspaces`, `workspace_memberships`, `project_memberships`, `auth_audit_events`, `mp4_render_jobs`, and `mp4_render_artifact_cleanup`. `edu3d_owner` has `BYPASSRLS`; policies alone do not constrain sessions using that role.
- No Production database changes have been made.

## 2. Durable AI job architecture

### API contract

Replace the long-running synchronous endpoint with a job lifecycle:

- `POST /api/ai/jobs`: validate and canonicalize the request; derive workspace from the authenticated principal (never trust a client workspace ID); require an idempotency key; persist a bounded request snapshot and return `202 { jobId, status }`.
- `GET /api/ai/jobs/:id`: return status, stage, progress, sanitized error, and completed artifact references only after workspace ownership is verified.
- `POST /api/ai/jobs/:id/cancel`: persist a cancellation request; worker checks it between stages and before committing stage output.
- Optional retry endpoint only for terminal retryable failures; retries must preserve job identity and use a bounded attempt policy.

### Durable records

Add a dedicated `ai_generation_jobs` table, separate from MP4 jobs, with:
- UUID primary key, `workspace_id`, owner/principal ID, project ID/revision, idempotency key, request hash, bounded request JSON, model policy snapshot, status, current stage, progress, attempt/max attempts, available_at, lease owner/heartbeat, cancellation timestamp, sanitized error code, result reference, created/updated/finished timestamps.
- Unique constraint on (`workspace_id`, `idempotency_key`) and a request-hash comparison on duplicate submissions. Same key + same request returns the existing job; same key + different request returns conflict.
- Atomic worker claim using `FOR UPDATE SKIP LOCKED`, fenced lease ownership, heartbeat, stale-lease recovery, bounded retries and backoff.
- A stage table or JSONB checkpoint with strict stage names, input/output hashes, model/prompt versions, timestamps, and bounded outputs. Persist each successful stage before advancing.
- Never persist provider secrets, raw authorization tokens, or sensitive diagnostics.

### Worker execution

- A dedicated worker process consumes the AI queue; do not execute multi-stage work in a request handler.
- Each stage is restart-safe: load validated checkpoint, check cancellation and lease, execute stage, validate output, persist checkpoint in a fenced transaction.
- Review runs after the latest successful plan/scene checkpoint. If plan or scene is regenerated, invalidate downstream review checkpoint.
- Use only the existing verified free-model allowlist unless a separate explicit paid-usage decision is made. No silent paid fallback.
- Keep prompt/source payload limits and content-safety validation. Store generated content as private workspace-owned artifacts, not public blobs.
- On exhausted retries, record a sanitized terminal failure and allow a bounded owner retry. Make cleanup idempotent.

### Required acceptance

- Two worker instances competing for one queue never process the same active lease.
- Same workspace/key/request is idempotent across separate processes and restarts.
- Same key with different request is rejected.
- Kill/restart worker after each stage; it resumes from the last committed checkpoint without repeating completed stages.
- Cancellation before claim, between stages, and during a stage is handled safely.
- Stale worker cannot commit after lease loss.
- Workspace A cannot read, cancel, retry, or fetch Workspace B job/artifacts.
- Tests use disposable PostgreSQL; no Production DB mutation.

## 3. Workspace RLS and runtime-role architecture

### Role separation

- Keep `edu3d_owner` as migration/schema owner only. It must not be used by application request handlers or workers.
- Provision distinct non-owner, non-superuser, non-`BYPASSRLS` roles for API runtime, AI worker, and MP4 worker with only required table/column privileges.
- Do not grant runtime roles membership in owner or privileged roles. Verify role attributes and inherited memberships in SQL acceptance.
- Ensure connection strings used by application and workers select the least-privilege role. Do not infer safety from a role name.

### Tenant context and policies

- Establish workspace context only after verifying the signed identity and active membership server-side. Do not trust a caller-supplied workspace ID or arbitrary session variable.
- If using transaction-local PostgreSQL settings for tenant context, set them inside the same transaction as protected queries, reset automatically at transaction end, and ensure the runtime cannot impersonate arbitrary users/workspaces. Prefer a trusted database function or signed context contract reviewed for the actual connection model.
- Apply RLS with both `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` where compatible with ownership/migration operations.
- Define explicit SELECT/INSERT/UPDATE/DELETE policies per table; avoid broad `USING (true)`.
- Audit events must be append-only to runtime roles; users may read only their authorized workspace events.
- Worker claims must be scoped to authorized workspaces, and lease transitions must be fenced. Worker privilege must not imply cross-workspace user access.
- Review `auth_audit_events` separately: identity verification may require a narrowly scoped reader function, not broad membership table grants.

### Required acceptance

- Inspect `pg_roles`, role memberships, grants, policies, table owners, FORCE/ENABLE flags and effective privileges.
- Run API and worker queries as the actual non-bypass runtime roles, not as owner.
- Two real or controlled test principals in distinct workspaces: same-workspace allow, cross-workspace read/write denial, forged workspace denial, inactive membership denial, expired/revoked identity denial.
- Confirm owner and migration operations remain possible without giving application roles BYPASSRLS.
- Run all tests on an isolated Neon branch; obtain review before any Production migration.

## 4. Release gates that remain separate

- Live Neon Auth two-principal UAT.
- Private Blob upload/read/unauthorized denial/delete round-trip.
- Live Gemini credential/model smoke test using synthetic non-sensitive prompts.
- Provider-backed MP4/SRT HTTP authorization and artifact ownership.
- YouTube/Canva OAuth and publishing remain unverified.
- Independent security review.

## 5. Execution order

1. Implement AI job schema and repository primitives with disposable PostgreSQL tests.
2. Implement worker claim/lease/checkpoint/recovery/cancel semantics.
3. Add API job lifecycle and replace synchronous UI call with submit/poll/cancel.
4. Add two-worker, restart-at-each-stage, idempotency, cancellation and cross-workspace tests.
5. In parallel, implement runtime-role/RLS migration design after confirming the actual Neon connection/auth model.
6. Run isolated Auth/Blob/Gemini UAT and security review.
7. Re-run all CI against one exact candidate SHA.

**No Production migration, role grant, deployment, secret change, worker publication, or paid provider call is authorized by this plan.**


## 6. Implementation progress — 16 December 2026

- Added the PostgreSQL schema foundation and disposable schema/lifecycle test. The initial CI run exposed an incorrect relative path to the migration; this path was corrected in commit `9f4522530dce6a952bed37e7d8e071a59b996402`. Exact-head CI for that correction is still pending.
- Refactored `GenerationPipeline` to return each successful stage's validated value directly instead of re-reading it from the process-local `UsageLedger` idempotency cache. This permits a future worker to persist the output immediately and supply checkpoint values to a fresh pipeline instance after restart.
- Added a test that resumes from classify/plan values using a fresh `AiOrchestrator` instance, then executes scene/review. Test is pending CI on the current PR head.
- Not yet implemented: PostgreSQL repository, worker claim/heartbeat/recovery loop, API submit/status/cancel endpoints, cancellation-aware stage checkpoints, two-worker race/restart acceptance, and RLS/runtime-role migration.

This is a code seam for durable resumption, not a complete durable queue. Do not enable it against Production or claim acceptance until the remaining worker/API/security gates pass.


## 7. Exact-head verification — 16 December 2026

**Verified code head:** `ff033b42e987c73c58a4a3aa9e5badae5cfef682`

- Edu3D CI [#?](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625632): SUCCESS — dependency security gate, API helper tests (including fresh-orchestrator checkpoint-resume callback test), TypeScript typecheck, production build, browser E2E, disposable MP4 lifecycle, and disposable AI queue schema acceptance. Neon Auth two-principal UAT was SKIPPED.
- MP4 Worker Image Acceptance [run](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625669): SUCCESS — build, non-root/runtime checks, H.264/AAC, Three.js render, multi-shot MP4, standby, pinned Trivy scan. Image not published.
- Blender Real Render Acceptance [run](https://github.com/koenbroto25/edu3d-studio/actions/runs/49749625703): SUCCESS — real Blender MP4 render and ffprobe.

The accepted change is limited to schema groundwork plus the pipeline seam that emits a validated stage output callback and can resume from supplied prior-stage outputs. It is not the durable queue runtime. Worker claim/heartbeat/recovery, API submit/status/cancel, production-safe RLS/roles, and multi-worker/restart/cancellation acceptance remain unimplemented.


---

## 8. Current implementation and exact-head audit — 16 December 2026

The queue runtime described as future work in earlier sections has since been added to PR #3:

- `AiGenerationJobRepository` implements enqueue/get/cancel, atomic claim, lease-fenced heartbeat/checkpoint/progress/finalize/fail, retry/backoff, and stale-lease recovery.
- `api/ai/jobs.ts` exposes authenticated POST/GET/DELETE lifecycle operations behind fail-closed feature flags.
- `worker/ai-generation-worker.mjs` runs the pipeline outside the request handler and persists each validated stage output.
- `20261216_ai_generation_rls.sql` enables and forces RLS for the AI queue tables, separates API and worker group roles, and denies API access to checkpoints.
- `TenantScopedQueryable` applies workspace/owner settings within a pinned transaction for each API query.
- CI at commit `68cee1a6a388532d284e362fe56dfb51f8b890d6` passed Edu3D CI #822, Blender Real Render Acceptance #101, and MP4 Worker Image Acceptance #254.
- A subsequent fix maps RLS-hidden idempotency collisions to generic conflict and adds unit tests. That newer head (`f64a57412cdc9adfec5f3b435e542bb050a0e661`) must receive fresh exact-head CI before acceptance is claimed.

### Required work still open

1. Add true simultaneous two-worker PostgreSQL acceptance using independent database sessions; assert no job is held by two live workers.
2. Exercise repository methods under separately authenticated non-bypass API and worker LOGIN roles, not only `SET ROLE` in an owner-authenticated test connection.
3. Test worker termination after each checkpoint, restart, and verify that completed stages are not repeated.
4. Test cancellation before claim, during each stage, concurrently with success, and during worker crash/recovery.
5. Validate the request's `projectId` against a project record belonging to the verified principal/workspace before enqueue.
6. Review the trust model for `app.workspace_id` and `app.owner_id`. PostgreSQL custom GUCs are settable by the runtime session; a compromised runtime credential or arbitrary SQL path can forge them. Do not treat GUC-based RLS alone as a defense against SQL injection or a compromised app role. Obtain independent review or implement a signed/DB-verified context boundary.
7. Align worker heartbeat interval and stale-lease timeout. The current repository exposes a `leaseSeconds` claim argument that is not used, while recovery uses a fixed 90-second threshold.
8. Run isolated two-principal Neon Auth UAT, private Blob provider round-trip, and synthetic live Gemini acceptance. Keep YouTube/Canva publishing as a separate unverified gate.

**Release status:** NOT READY FOR PRODUCTION. No Production migration/write, deployment, secret change, paid Gemini call, worker image publication, or external publishing is authorized by this plan.


## 9. Follow-up hardening — 16 December 2026

- Disposable PostgreSQL acceptance now connects as ephemeral API and worker LOGIN roles with generated per-run passwords; it no longer relies on `SET LOCAL ROLE` from the owner session for the role-isolation assertions.
- Recovery now accepts a bounded stale-lease timeout, and the worker heartbeat cadence is capped at one-third of that timeout. Unit tests cover timeout parameterization and bounds.
- RLS-hidden idempotency-key collisions now return a generic conflict; unit tests cover hidden collisions, mismatched request hashes, and same-request reuse.

These changes are in candidate head `95a13fe85076b7b71b3b268d0bf59830752ef9e2` and require fresh exact-head CI. They do not close the remaining concurrent-worker, real process-restart, project ownership, or tenant-context trust-boundary gates.


## 10. Exact-head CI revalidation — 16 December 2026

**Verified candidate HEAD:** `5858a64846554cfbf24f1c8e8a26a7a85dc75d0b`

- Edu3D CI #832: SUCCESS — validation/API helper tests, typecheck, production build, Browser E2E, and disposable PostgreSQL worker lifecycle acceptance passed. Neon Auth two-principal UAT was SKIPPED by design.
- Disposable PostgreSQL queue integration now connects using temporary API and worker LOGIN credentials and passed the role/RLS assertions.
- Blender Real Render Acceptance #111: SUCCESS — real Blender render and MP4 probe passed.
- MP4 Worker Image Acceptance #264: SUCCESS — image build, runtime/non-root checks, H.264/AAC, Three.js render, multi-shot MP4, standby, and pinned Trivy scan passed. Image was not published.
- A transient syntax failure in the newly added test helper on the preceding candidate was corrected; this exact head passed all automated checks above.

Remaining open: true concurrent worker competition; actual process kill/restart at each checkpoint; project ownership validation; independent review of the GUC tenant-context trust boundary; live Neon Auth, Blob, and Gemini UAT; YouTube/Canva publishing. PR #3 is open and unmerged.

**Disposition: NOT READY FOR PRODUCTION.** No Production migration/write, deployment, secret change, paid provider call, worker image publication, or external publishing is authorized.


## 11. Concurrent claim and checkpoint recovery tests — 16 December 2026

Candidate code commit: `6f4dfee0a5eb0bd6d3a1c545634ed9dbfe2d84d7`.

Additional PostgreSQL integration assertions:
1. Start two separate worker LOGIN connections concurrently against two queued rows using the same atomic `FOR UPDATE SKIP LOCKED` claim SQL as production. Require two unique returned job IDs and exact coverage of the fixtures.
2. Persist a stage checkpoint before simulating stale worker loss. Run lease recovery, assert checkpoint remains, reclaim the job through a worker LOGIN connection, and assert the restarted worker session can still read the checkpoint.

These are stronger database-level acceptance tests, but they do not yet spawn/kill/restart the actual worker process. Exact-head CI for this candidate was pending/in progress at documentation time; previous green workflow results do not validate these new assertions.

Still open: actual worker SIGKILL/restart; project ownership check; independent tenant-context trust review; live Neon Auth, Blob and Gemini UAT; publishing acceptance.


## Exact-head acceptance update — 16 December 2026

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


## Real worker process restart acceptance — 16 December 2026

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


## Signed tenant context hardening — 16 December 2026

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
