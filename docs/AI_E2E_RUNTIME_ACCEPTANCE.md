# AI End-to-End Runtime Acceptance and Gap Register

**Status:** CODE/CI FOUNDATION VERIFIED; LIVE END-TO-END ACCEPTANCE OPEN.  
**Candidate baseline:** PR #3 head `5b5530bcdf40654cd9088b6e53e12df137cad9a9`.  
**Scope:** authenticated request -> durable queue -> AI worker -> Gemini -> validated ProjectManifest -> private artifact persistence/readback -> user-visible retrieval.

## 1. Acceptance definition

A successful end-to-end run is one traceable job created by an authenticated test principal, claimed by a dedicated worker, processed through every required AI stage, validated, persisted privately, retrieved by the same principal, and independently checked for content integrity. A mocked provider run is useful CI evidence but is not a live-provider acceptance. A synthetic Blender render is not evidence that AI-generated lesson content was rendered into a production learning artifact.

## 2. Current evidence and gaps

| Boundary | Existing evidence | Gap / next acceptance |
|---|---|---|
| Authenticated principal | Neon Auth resolver and two-user/two-workspace UAT script exist | UAT workflow skipped; no live identities/workspaces verified |
| API enqueue/status/cancel | `POST/GET/DELETE /api/ai/jobs`, idempotency and tenant-scoped repository implemented | No deployed isolated API request/response acceptance with real auth tokens |
| Durable queue | Disposable PostgreSQL integration covers schema, RLS, lease fencing, checkpoint, cancellation | No isolated shared API+worker runtime acceptance against an operator-provisioned test DB |
| Worker lifecycle | Actual child process restart/SIGTERM tests; deterministic provider completes remaining stages | Does not prove real provider execution or deployed worker service health |
| Gemini provider | `fetchGemini` and project-aware key pool wired into orchestrator | Unit tests mock fetch; live Gemini request/quota/model access unverified |
| Cancellation | Worker abort signal was wired to pipeline, but pipeline did not forward it to orchestrator/provider | Fix in this branch forwards AbortSignal and stops retry after cancellation; exact-head CI required |
| Manifest | Four-stage classify/plan/scene/review pipeline validates output and `finish()` persists the result JSON in `ai_generation_jobs.result` | No integration writes the validated manifest to `edu3d/projects/<id>/current.json`; API project authorization expects that private Blob object. A completed job therefore does not yet become a reopenable saved project |
| Private Blob | Explicit private MP4/SRT Blob round-trip script and manual workflow exist | Not run; it tests storage primitives, not AI manifest/project persistence |
| Media production | Blender and MP4 worker synthetic acceptance pass | AI generation worker currently runs the four-stage manifest pipeline only; no proven handoff from its scene/lesson result to the MP4 worker, narration/captions, or a learner-ready media artifact |
| Observability | Structured worker events and stage checkpoints | Need one redacted correlation record tying API request, job, stage, provider model, artifact checksum and cleanup |
| Cost/quota safety | Paid fallback disabled by default; key-pool retries bounded | Need isolated spend cap/short acceptance brief and provider quota monitoring before live call |
| Release/security | Independent security review pack exists | Reviewer verdict, live role catalog verification, secret rotation runbook remain open |

## 3. Required isolated E2E trial

Use a disposable non-production environment only. Do not point this run at production Neon, production Blob, or public publishing credentials.

1. Provision two isolated test identities and separate workspaces; confirm cross-workspace denial.
2. Provision a dedicated PostgreSQL database/schema and dedicated API/worker runtime roles; apply only reviewed queue migrations to that disposable target.
3. Configure the same 32-byte tenant HMAC secret in API runtime and database secret table through an operator-controlled secret manager. Never put values in GitHub comments or logs.
4. Provision a dedicated private Blob store/token with automatic deletion and a unique acceptance prefix.
5. Configure one explicitly approved Gemini test key in a non-production project. Keep paid fallback disabled and set a bounded request/time budget. Do not assume multiple keys multiply quota.
6. Start the API with `AI_QUEUE_API_ENABLED=true`, `AI_QUEUE_RLS_ACCEPTED=true`, `AI_DATABASE_URL`, and `AI_TENANT_CONTEXT_SECRET`; start worker with dedicated `AI_WORKER_DATABASE_URL`, `AI_WORKER_ENABLED=true`, and `AI_QUEUE_RLS_ACCEPTED=true`.
7. Authenticate as test user A; submit one small learning brief with a unique Idempotency-Key; record returned job ID.
8. Poll status until terminal with a strict deadline. Capture redacted stage transitions, attempt count, provider model, latency and error code. Never log prompt contents, auth tokens, API keys or tenant secret.
9. Assert all four checkpoints, review verdict pass/warn, valid manifest identity, and terminal succeeded state. Assert user B cannot read/cancel user A's job.
10. Persist manifest/artifacts privately, retrieve as user A, reject user B access, verify SHA-256, then delete all acceptance objects and disposable DB resources.
11. Record provider request count/cost estimate and confirm no public URL, YouTube upload, or external publication occurred.

## 4. Runtime invariants / failure acceptance

- Provider timeout, 429, 401/403, malformed JSON, invalid structured output, and 5xx are separately classified; only reviewed transient classes retry within a hard budget.
- Cancellation or worker shutdown aborts the in-flight provider request; it must not be retried or terminalized as success.
- Lease loss prevents checkpoint/progress/final writes from stale workers.
- Worker restart resumes from durable checkpoints and produces one terminal result.
- Cross-workspace access and private Blob retrieval are denied.
- Missing/mismatched tenant secret, missing provider key, unavailable DB, or unavailable private Blob fails closed with a safe error.
- All artifacts are content-hashed and cleanup is verified even after a partial failure.

## 5. Execution status

- [x] Disposable PostgreSQL queue schema/RLS/lease/checkpoint integration.
- [x] Real child-process worker restart and deterministic remaining-stage completion.
- [x] Worker SIGTERM/recovery acceptance with deterministic test provider.
- [x] Blender/MP4 synthetic render and worker image CI acceptance.
- [x] Private Blob acceptance script and manual workflow authored (not executed).
- [x] Neon Auth two-principal UAT script and manual workflow authored (not executed).
- [ ] Exact-head CI for provider cancellation propagation fix.
- [ ] Isolated live Neon Auth UAT.
- [ ] Isolated live Gemini request through queued worker.
- [ ] Private ProjectManifest/artifact Blob upload, readback, authorization and deletion.
- [ ] End-to-end AI learning output reopened by authenticated user.
- [ ] AI-generated scene/media/caption production acceptance.
- [ ] Independent security review and owner release approval.

**Disposition:** NOT PRODUCTION-READY. No production DB change, Vercel deployment, live provider request, worker activation, paid call, image publication, or external publishing was performed by this work.


## CI trigger wiring — 17 December 2026

The base candidate branch workflow filter was updated to include pull requests targeting `feat/blender-real-render-acceptance`, so this stacked acceptance PR can receive the same validate, browser E2E, and disposable PostgreSQL worker-lifecycle jobs. This workflow-only change is on the base candidate branch; it does not activate live credentials or production services. A new head update is required to cause GitHub to evaluate the updated PR event configuration. Exact-head workflow results must be fetched before this change is accepted.


## Dedicated CI workflow — 17 December 2026

Added `.github/workflows/ai-e2e-acceptance.yml` for this candidate branch. It runs the full unit/contract suite, dependency audit, typecheck, production build, and actual AI worker process lifecycle against disposable PostgreSQL. It intentionally contains no live Gemini, Neon Auth, or Blob credentials and does not activate any worker outside the ephemeral CI process. Live-provider acceptance remains a separate, isolated operator-run gate; CI will not silently consume paid quota.


## Additional persistence/integration finding — 17 December 2026

Source-level audit of `AiGenerationJobRepository.finish()` confirms that successful output is currently serialized into the PostgreSQL `ai_generation_jobs.result` JSONB field. The worker does not upload the generated ProjectManifest to the private Blob path consumed by `api/ai/jobs.ts` (`edu3d/projects/<projectId>/current.json`). That endpoint requires this object to authorize later jobs against an existing project. Consequently, a successful queue row is not yet equivalent to a saved/reopenable project in the user's project library.

The AI worker also does not currently dispatch the generated lesson/scene into the MP4 worker pipeline. Blender/MP4 acceptance remains synthetic and independent of generated lesson content. These are first-order end-to-end product gaps, not merely external credential gates.

Implementation sequence required:
1. Add a worker-side project artifact store adapter with private-only writes, immutable revision objects, atomic/current pointer semantics, bounded size, checksum metadata, and lease-fenced publication.
2. Ensure a failed/cancelled/stale worker cannot publish or overwrite the current project pointer; stage artifact upload before the fenced terminal DB transition and make retry idempotent.
3. Add owner-scoped API retrieval/reopen path and tests for same-owner read, cross-workspace denial, missing object, checksum mismatch, and stale revision conflict.
4. Add a separate media dispatch/outbox boundary after manifest success; idempotently create a media job from validated learning/scene artifacts, then verify MP4/SRT outputs and private readback.
5. Run the complete disposable Neon/Auth + Gemini + Blob + worker + media acceptance before release.

No code change to project persistence or media dispatch is claimed in this branch yet. Do not solve this by uploading from the browser or making generated objects public.


## CI failure triage — 17 December 2026

The first dedicated acceptance run (#50052826868) correctly exposed a workflow harness gap: the full unit suite includes real Chromium GLTF rendering tests, but the new validate job had not installed the Playwright browser binary. The application tests reached 303 tests (298 pass, 3 fail, remaining skipped/todo) and the failing GLTF cases reported the missing `chromium_headless_shell` executable. This is a CI setup failure, not a product assertion failure. The workflow now installs Chromium and system dependencies before `npm test`; the next exact-head run must verify the correction. Dependency audit passed on the first run. The disposable PostgreSQL worker lifecycle job was still running at the time of this note.


## Exact-head CI failure diagnosis and correction — 17 December 2026

On candidate head `a2c9036b13327cd4d95bb5897d24c517c73b1533`:
- Dedicated AI End-to-End Candidate Acceptance run #50053148335: disposable PostgreSQL worker lifecycle PASS; validate FAIL at one cancellation regression test.
- Standard Edu3D CI run #50053148204: worker lifecycle integration PASS; browser E2E PASS; dependency security gate PASS; validate failed on the same cancellation regression test.
- The failing test used a zero-delay timer before aborting. Because the orchestrator awaits asynchronous cache lookup before invoking the provider adapter, the test could abort before provider execution. The assertion then observed zero adapter calls. This is a test synchronization defect; it did not demonstrate a retry or provider cancellation defect.
- Corrected the test to await an explicit provider-start promise before aborting. This makes the assertion deterministic and tests cancellation while the adapter is actually in flight.
- The correction is committed separately; both workflows must pass on the new exact head before accepting this change. No source cancellation behavior was weakened.


## Private project manifest persistence implementation — 17 December 2026

Implemented on the AI E2E candidate branch (CI pending at time of writing):
- AI worker now requires a validated `result.manifest` before it can mark the job successful.
- New `worker/ai-project-persistence.mjs` publishes an immutable job-addressed private revision at `edu3d/projects/<projectId>/revisions/ai-<jobId>.json`, then compare-and-swaps `current.json` using the etag observed alongside a stable read.
- Manifest publication stamps the authenticated queue owner/workspace, validates the complete ProjectManifest, and refuses to overwrite a manifest owned by another principal/workspace.
- SHA-256 and byte length are stored in the job result as `projectArtifact` metadata. The immutable revision is private; no public URL is created.
- Retries after a successful Blob write are idempotent: the same job-addressed immutable artifact is read back and reconciled to current without creating a second revision.
- Repository finalization now locks the processing job row with `SELECT ... FOR UPDATE`, verifies worker ID + lease token + no cancellation, publishes the Blob artifact, and marks the job succeeded within the same DB transaction. Lease recovery/cancellation updates block on that row lock; a stale worker cannot pass the fencing check and publish as active owner.
- Added storage-contract tests for initial publication/readback/checksum, same-job replay, revision advancement, cross-workspace rejection, and etag race rejection.

Important limitation: Blob and PostgreSQL do not share a distributed transaction. A process crash after immutable revision upload but before the DB commit may leave an unreferenced private revision. The deterministic job-addressed path makes retry safe; orphan cleanup/observability remains a follow-up. This implementation does not yet dispatch generated learning output to MP4, nor does it prove live Gemini, authenticated Neon Auth, or live private Blob credentials. Exact-head CI and isolated runtime acceptance are still required.


## Transactional lesson-to-MP4 dispatch — 17 December 2026

Implemented on the candidate branch; exact-head CI pending:
- Learning manifests now include a bounded storyboard derived from normalized AI-generated lessons (up to 20 lesson shots, bounded narration text, 12–45 second shot duration) and declare the `video` output target.
- The fenced AI finalization transaction inserts a matching `mp4_render_jobs` row in the same PostgreSQL transaction as project artifact metadata and AI job success. The request pins project ID, manifest revision, output profile (1280x720/24fps), and storyboard shots.
- Dispatch is idempotent on workspace + `ai-job-<jobId>`; an existing row is accepted only if PostgreSQL JSONB equality, project ID, and revision match. A conflicting payload aborts the transaction.
- Added a least-privilege migration granting only INSERT/SELECT on `mp4_render_jobs` to `edu3d_ai_worker`; the API role receives no direct dispatch grant.
- Extended disposable PostgreSQL worker-process acceptance to apply both queue migrations, use an in-memory private Blob adapter only in NODE_ENV=test, verify recorded manifest checksum/revision, and assert the transactional MP4 job is queued and visible to the worker role but not writable by the API role.
- This test adapter is not evidence of live Vercel Blob. Real private Blob readback, real Gemini, authenticated Neon Auth, and a real MP4 worker rendering from the persisted manifest remain separate acceptance gates. The MP4 worker is not activated in production by this change.


## Authenticated project reopen acceptance harness — 17 December 2026

- Extended the manual disposable Neon Auth UAT to also require a dedicated Blob acceptance token and an independent confirmation string. It refuses production runtime settings.
- The UAT now creates one private project fixture, calls the real `api/projects.ts` GET handler using User A's Neon Auth token/workspace, verifies the exact manifest reopens, then calls the same handler using User B's token/workspace and requires HTTP 404. The fixture is deleted in a `finally` block.
- This is a manual workflow only; it was not executed because isolated Neon Auth identities/workspaces and a dedicated Blob token are not available in this run. No secrets are requested in chat.
- The MP4 queue integration acceptance now also asserts the dispatched job inherits the workspace from the locked AI job row, rather than trusting unscoped manifest fields.


## Candidate CI evidence — 17 December 2026

- Exact candidate commit `fca7c8891dd362cfd11312383f6aca4735358e08`, AI End-to-End Candidate Acceptance run [#50058024182](https://github.com/koenbroto25/edu3d-studio/actions/runs/50058024182): **SUCCESS**.
- `validate`: PASS — dependency audit, 307 unit/contract tests (305 pass, 2 skipped, 0 fail), TypeScript typecheck, and production build.
- `durable-worker-lifecycle`: PASS — disposable PostgreSQL plus actual AI worker process restart acceptance, private manifest adapter readback/checksum, and transactional MP4 queue dispatch with worker/API role privilege assertions.
- This is deterministic-provider + in-memory Blob integration evidence. It is not live Gemini, real Vercel Blob, Neon Auth two-user UAT, real MP4 rendering, voiceover, or YouTube publication evidence.
- A TypeScript nullable-manifest issue and a media workspace-scope issue were found and corrected before this green exact-head run.


## Real MP4 worker process acceptance — 17 December 2026

- Exact candidate commit `119f9199b9d995b06a5ddb01af9a425bd4858208`, AI End-to-End Candidate Acceptance run [#50061227115](https://github.com/koenbroto25/edu3d-studio/actions/runs/50061227115): **SUCCESS**.
- `validate`: PASS — dependency audit, 307 unit/contract tests (305 pass, 2 skipped, 0 fail), TypeScript typecheck, and production build.
- `durable-worker-lifecycle`: PASS — the disposable PostgreSQL integration now starts a separate real MP4 worker process against the same file-backed private test store written by the AI worker. FFmpeg renders the lesson storyboard; the test reads back the MP4 and SRT sidecar and verifies MP4 container signature, non-empty output, and subtitle content.
- The test exposed and fixed a JSONB object-key-order mismatch in storyboard comparison; worker now compares canonical JSON, not insertion-order JSON.stringify output.
- A CI harness dependency was also fixed: the dedicated AI E2E workflow installs FFmpeg and DejaVu fonts before the process-level render acceptance.
- This proves a deterministic-provider + file-backed test-store render path, not a live Gemini or Vercel Blob render. Current generated storyboard uses text narration and silent audio; TTS/voiceover is not yet part of automatic dispatch. Neon Auth two-user/project-reopen UAT and real private Blob acceptance remain manual, unexecuted gates.
