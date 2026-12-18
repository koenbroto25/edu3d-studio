# AI Work — implementation inventory and AW-1 contract

**Audit date:** 16 December 2026  
**Audit baseline:** `main` at `99bd0e592ba43422db8a94ffd3b1a45b811cae82`  
**Implementation branch:** `feat/aw1-durable-job-orchestrator`

This document separates source-code presence from live-provider and production acceptance. It is an inventory of the repository paths inspected for AW-0, not a claim that all target services are operational.

## AW-0 source inventory

| Capability | Source location | Observed behavior | Gap / acceptance still required |
|---|---|---|---|
| Gemini/provider boundary | `api/_lib/authorization.ts`, `api/ai/*`, `docs/AI_GATEWAY.md` | Server-side numbered Google API key discovery/failover and protected AI routes are present. | Verify provider calls with an authorized sandbox, model allowlist, usage/cost trace, timeout and schema validation. Key presence is not live acceptance. |
| Project persistence | `api/projects.ts`, `src/domain/project-manifest.ts` | Private Blob current-manifest and immutable revision paths; validation and ETag-based update protection. | Verify real authenticated owner round-trip and cross-workspace denial. |
| Production job persistence | `api/jobs.ts` | Private Blob job create/list/read/update with ownership filtering and ETag conditional updates. | Before this branch, records had no task graph, retry policy, checkpoint/resume, cancellation, or explicit task lifecycle. |
| Asset persistence | `api/assets.ts`, `api/_lib/assets.ts` | Authenticated private asset upload/list/read primitives and metadata/checksum handling. | Verify full private Blob round-trip and ownership isolation in authorized test identities. |
| HTML generation/export | `api/ai/*`, `src/services/html-renderer.ts`, `src/services/zip-export.ts` | Structured generation paths, safe manifest projection, learner HTML and ZIP export. | Keep learner-visible answer options while excluding teacher grading keys/explanations; verify representative output families and sanitization. |
| Audio | `api/ai/*`, `api/_lib/srt.ts`, `api/_lib/wav.ts`, `src/services/audio/*` | Bounded TTS/voiceover utilities and WAV composition. | Durable asynchronous orchestration, timing/audio QA and saved-project acceptance are separate. |
| 3D/video | `src/domain/project-manifest.ts`, storyboard/renderer paths, PR #3 | Three.js manifest/scene path exists; Blender/MP4 worker acceptance was reported on open PR #3. | PR #3 is not canonical main until merged; saved-project multi-shot worker lifecycle and private artifact round-trip remain open. |
| Integrations | `docs/AI_GATEWAY.md`, integration routes if present | Canva/YouTube target architecture is documented. | No live OAuth/provider round-trip established in this audit. |

## AW-1 workflow contract added on this branch

### State model

- Workflow statuses: `queued`, `running`, `cancelled`, `failed`, `completed`.
- Task statuses: `queued`, `running`, `retrying`, `cancelled`, `failed`, `completed`.
- A workflow is pinned to an immutable `inputRevision`.
- Each task has a validated ID, dependency list, bounded `maxAttempts` (1–5), attempt counter, deterministic revision-scoped idempotency key, checkpoint, output, timestamps and bounded error.
- Workflow size is limited to 100 tasks; missing dependencies, duplicate/invalid IDs and dependency cycles are rejected.

### API actions

The existing authenticated `/api/jobs` endpoint accepts an optional `tasks` array on job creation. Workflow changes use `PATCH` with `id`, `expectedRevision`, and one action:

| Action | Required fields | Result |
|---|---|---|
| `claim` | none | Claims the next dependency-ready task and increments its attempt. |
| `checkpoint` | `taskId`, `checkpoint` | Saves a checkpoint only for a running task. |
| `complete` | `taskId`, `output` | Completes a running task; unlocks dependent tasks. |
| `fail` | `taskId`, `error`, optional `retryable` | Retries within the configured bound; otherwise marks failed. |
| `cancel` | none | Cancels unfinished tasks; completed outputs remain intact. |
| `resume` | none | Resumes a cancelled/failed workflow without discarding completed outputs or checkpoints. |

Every workflow mutation increments the job revision and uses private Blob `ifMatch` ETag compare-and-swap. Stale expected revisions return HTTP 409. This prevents silent last-write-wins updates for concurrent clients.

### Explicit limitations

AW-1 establishes durable workflow state and authenticated control-plane operations. It does **not** yet include a continuously running worker, scheduled dispatch, lease/heartbeat expiry, distributed concurrency control, provider adapters, automatic job recovery after worker death, or live production acceptance. A task claim is a persisted state transition, not proof that a worker executed it. These are subsequent AW-1/AW-2 acceptance items and must not be described as complete.

## Verification record

- Added unit tests for DAG validation, dependency ordering, revision-scoped idempotency keys, checkpoint preservation, bounded retries, cancellation, resume and terminal completion.
- Updated learner export assertions where the previous tests incorrectly treated learner-visible multiple-choice options (e.g. a displayed number or the option “Air”) as leaked answer keys. Tests continue to require omission of teacher-only explanations and grading metadata.
- CI must pass on the exact PR head before merge. No production deployment, database migration, external publishing, or real user-data mutation is part of this change.
