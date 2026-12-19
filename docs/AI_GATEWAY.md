# AI Gateway, Media Services, and Integration Operations

## 1. Purpose

This document describes the current server-side AI/API boundary and target adapter pattern. Edu3D Studio is intended to generate general HTML/web experiences, learning materials, interactive 3D scenes, and videos. The gateway must support structured project generation, not only lesson text or narration.

## 2. Runtime and secret handling

The browser application is React + Vite + Three.js. Protected API functions live under `api/`. Provider credentials and machine/session secrets remain server-side.

Environment variables used by the repository include:
- `EDU3D_API_TOKEN`: server-to-server token.
- `EDU3D_ADMIN_PASSWORD`: current single-administrator login.
- `EDU3D_SESSION_SECRET`: signed session secret.
- `GOOGLE_API_KEY_1`, `GOOGLE_API_KEY_2`, ...: numbered Google API key pool discovered by server code.
- `BLOB_READ_WRITE_TOKEN`: private Vercel Blob storage access.

Never put these values in `VITE_*` variables, browser bundles, exported HTML, client storage, source control, or logs. Do not print or request secret values. A configured variable name does not prove its value is valid or enabled.

The key-pool helper discovers non-empty numbered key variables and orders them numerically. The current implementation advances a round-robin cursor for successive requests within each Node.js runtime, skips keys in local cooldown after quota/rate-limit or invalid-credential responses, and attempts bounded fallback for selected transient provider/network failures. This rotation/cooldown state is currently **in-memory per runtime instance**, not globally coordinated across isolated serverless instances; do not claim globally fair rotation or shared cooldown until a durable shared coordinator is implemented and tested. This is not quota multiplication: keys under one Google project/account may share quota and billing limits. Do not claim the pool creates additional independent capacity without provider evidence.

## 3. Current API capabilities — verify before release

The source tree has protected routes for model discovery, Gemini text generation, Gemini TTS, SRT-based voiceover synthesis/WAV composition, private asset upload/list/retrieval, durable production-job create/list/read/update, administrator login/session/logout, and health.

Confirm exact route contracts and payload schemas in the corresponding `api/` files before changing clients. Voiceover processing has bounded request sizes/execution duration; it is not an asynchronous render worker. Job persistence is not equivalent to queued background execution.

## 4. Target provider adapter contract

Hide provider APIs behind stable internal interfaces. Conceptual examples:

```ts
interface TextGenerationAdapter {
  generateStructured<T>(input: {
    task: string;
    instructions: string;
    schema: object;
    context: unknown;
    model?: string;
  }): Promise<{ value: T; provider: string; model: string; usage?: unknown }>;
}

interface SpeechAdapter {
  synthesize(input: {
    text: string; voice?: string; language?: string; format: string;
  }): Promise<{ assetId: string; durationMs: number }>;
}

interface ImageAdapter {
  generate(input: {
    prompt: string; aspectRatio?: string; references?: string[];
  }): Promise<{ assetId: string; width: number; height: number }>;
}
```

These are design contracts, not proof that these providers or methods already exist. Gateway requirements include capability discovery, server-side model allowlists, schema validation, request limits, timeouts, bounded retries, idempotency, provider health, usage accounting, and safe errors.

Generation tasks:
- Brief classification and requirements extraction.
- Content outline and storyboard.
- Typed HTML page/component tree.
- Learning content, activities, and assessment.
- 3D scene graph and animation plan.
- Narration script and subtitle alignment.
- Video shot/metadata proposals.
- QA review and targeted revision.

Never accept executable server code or arbitrary browser JavaScript as the project contract. Validate structured output against versioned schemas and use controlled renderers/registries.

## 5. Generation orchestration

1. Resolve project/workspace access and requested output capabilities.
2. Load immutable project revision, source references, and asset metadata.
3. Build constrained prompt and structured output schema.
4. Call provider adapter with request limits and trace ID.
5. Validate; retry or request clarification where required.
6. Store generated structure as a new manifest revision with provider/model/usage metadata, excluding secrets.
7. Dispatch HTML, 3D asset, TTS, or video tasks as separate idempotent jobs.
8. Collect outputs and validation evidence before marking the stage complete.

Use targeted regeneration: narration changes should not rebuild unrelated pages; scene changes invalidate dependent 3D/video artifacts; shared design-token changes invalidate affected pages.

## 6. Media and rendering

The current voiceover endpoint processes bounded SRT and composes WAV. It is an audio primitive, not a complete video system.

Target pipeline:
- Normalize narration, language, pronunciation, and cue timings.
- Synthesize and persist audio.
- Validate duration, clipping/silence, and cue alignment.
- Use common storyboard/Three.js scene timeline for shots.
- Dispatch render work to an asynchronous worker.
- Compose video, audio, captions, overlays, and transitions.
- Encode MP4 and validate dimensions, duration, playback, and synchronization.
- Store immutable artifacts with checksum and input revision.

The worker must support retries, cancellation, checkpoints, concurrency limits, durable progress, and failure logs. Do not render long videos inside short-lived Vercel request handlers.

## 7. Integration connections

### YouTube
1. User explicitly connects account through OAuth consent.
2. Server validates state/redirect and stores refresh credentials encrypted.
3. User selects authorized channel and privacy/release settings.
4. Upload uses resumable transfer and records progress.
5. Poll processing and verify remote video ID, URL, channel, and visibility.
6. Only then update publishing record and, when requested, insert verified URL into HTML.

Do not simulate upload by constructing a URL. Do not publish publicly without explicit user approval. Handle revocation, insufficient scope, quota, interruption, and processing failure.

### Canva
Requires approved application/client setup, authorization, supported scopes, and verified API methods. Use only operations allowed by the actual connected application. Show unsupported operations honestly.

### Other tools
Maintain a connector registry with provider ID, supported capabilities, auth method, scopes, owner, encrypted credential reference, status, last successful operation, rate limits, disconnect/revoke, and audit. A visible integration card is not evidence of a live connection.

## 8. Operational limits and current storage

The existing asset API accepts limited media types and has a small JSON/Base64 request-size cap to stay within serverless payload limits. Larger media should use authenticated direct-to-object-storage uploads with short-lived signed grants and server-side completion verification.

Private Blob storage is suitable for binary uploads and generated artifacts. Job metadata is currently stored as private JSON objects with conditional writes. This is not a relational project/version database or durable worker queue.

## 9. Verification checklist

Before claiming readiness, demonstrate:
- Valid provider credentials and live protected text/structured-output requests.
- TTS output with correct format, duration, and playback.
- Safe fallback and accurate quota/error reporting.
- Manifest validation and reproducible project revision.
- HTML export working independently of admin session.
- Generic Three.js runtime rendering from manifest data.
- Worker-generated MP4 with audio/subtitle checks.
- Real OAuth round trip and token refresh.
- Successful YouTube upload and remote processing verification.
- Canva operations using authorized scopes.
- Logs free of secrets/private data.

CI, Vercel deployment readiness, configured environment names, and live provider operations are separate evidence categories.


## Model discovery implementation note — 19 December 2026

The protected handler in `src/server/ai/models.ts` supports caller-driven Gemini model-list pagination. It accepts an optional `pageToken` query parameter (maximum 4,096 characters), follows up to five provider pages per request, de-duplicates model names, and terminates safely if a provider continuation token repeats or loops back to the incoming token. When more pages remain, the response returns `nextPageToken` for the next request. Provider error bodies are not forwarded to clients; 429 is preserved and other provider failures map to 502.

Handler-level tests live in `api/_lib/models.test.mjs`, included by the existing test script. Coverage includes continuation round-trip, multi-page aggregation/deduplication, repeated-token termination, oversized-token rejection, error-body redaction, and authentication.

Code/test commits: `f114b9669946599fd299160474fdaac0e35f1a53`, `ea5327c184f8e6230fa53a5c490e9a77a83b4453`, and `0831f40e4dd63f7394ed9db4e999a455eeb078ad`. Exact-head CI #1423 (`50452394780`) was pending at the time of this note. No local test/typecheck or live provider request has been performed. Do not treat this as live-verified or production-accepted.



 
## AW-00 AI handler security audit increment — 19 December 2026

Inspection of the remaining Gemini handlers found that `generate.ts`, `tts.ts`, and `voiceover.ts` included raw provider response-body text in client-facing errors (voiceover propagated it through a thrown error). These bodies can contain provider/account diagnostics and should not be reflected to clients.

**Fixes on main:**
- `22ad698925510e9ecd2e800811e3c58c71c1f785` — `src/server/ai/generate.ts`: return status-only generic provider errors.
- `8d63ac60183c304c56b0ac2133f234cc2fab869a` — `src/server/ai/tts.ts`: remove raw provider response-body reflection.
- `2e61209485bf7b1f947c51c2ba3fb79587438630` — `src/server/ai/voiceover.ts`: remove provider response-body details from thrown/client errors.

The other inspected handlers (`generate-project.ts`, `generate-learning.ts`, `generate-experience.ts`, `regenerate-section.ts`) use generic provider failure messages in their HTTP non-success paths. This is a source inspection, not full contract closure. Remaining audit work includes handler-specific output validation, timeout/size consistency, client contracts, TTS asset ownership/readback behavior, and dedicated redaction tests for every route.

No local test/typecheck or live provider request was performed. CI status must be checked on the latest exact main SHA before marking these changes TESTED.


## CI #1432 failure analysis and test correction — 19 December 2026

Exact-head CI #1432 on `c7dc69fe144c1f820f1cc82887bf08b473c80abb` completed with `browser-e2e` PASS and `validate` FAIL. Dependency audit passed; the API helper suite reported 115/116 passing. The single failure was the new continuation-token test: the handler correctly consumed the caller token and continued to the next provider page within its five-page aggregation cap, while the test incorrectly expected only one provider request and expected an intermediate token rather than the final response token. This was a test expectation defect, not a demonstrated handler failure.

Corrected `api/_lib/models.test.mjs` in commit `ac7274b4c1c8f4a94526417ea5045a5ac527da91`: the test now expects both provider requests and a null continuation token when the second page ends the sequence. Exact-head CI #1433 (run ID `50453709596`) was queued at the time of this note. Do not mark TESTED until it completes successfully.


## AW-01 durable worker architecture audit — 19 December 2026

Re-read current `api/jobs.ts`, `api/_lib/job-orchestrator.ts`, and `api/_lib/job-orchestrator.test.mjs` on `main`. The current implementation is a private-Blob persisted workflow state machine exposed through authenticated caller-driven POST/GET/PATCH actions. It validates DAG dependencies/cycles, caps workflows at 100 tasks, attempts at 1–5, concurrent running tasks at 2, checkpoint/output payloads at 256 KiB, and uses deterministic revision/task idempotency keys. PATCH checks `expectedRevision` and uses Blob ETag `ifMatch` compare-and-swap. Unit tests cover DAG progression, bounded retry/dead-letter status, checkpoint, cancellation/resume and concurrency/payload bounds.

**Critical gap confirmed:** no autonomous dispatcher/worker loop, task lease owner/token, lease expiry, heartbeat, stale-running-task recovery, scheduler/polling trigger, or durable progress event stream is implemented in the inspected canonical files. `claim` is an authenticated request action; it is not a background worker. `resume` requeues failed/cancelled/running tasks but there is no recovery process to detect abandoned work. ETag compare-and-swap prevents stale writes but does not itself provide lease fencing or guarantee exactly-once external side effects. Idempotency keys are stored in state but downstream artifact creation must still enforce them.

**Do not add a second queue or job store.** AW-01 design must extend the existing persisted job/DAG model with explicit claim lease/fencing semantics, atomic CAS transitions, heartbeat/expiry/recovery, bounded scheduler dispatch, worker identity, idempotent stage adapters, cancellation checkpoints, dead-letter visibility, and integration tests with simulated worker crashes and competing claims. Select a runtime/trigger only after comparing platform execution limits and avoiding long-running work inside request handlers. No deployment, production storage write, paid provider call, or live worker was performed.

### Verification status
CI #1432 failed on one incorrect new pagination-test expectation (115/116 API tests passed; browser E2E passed; dependency gate passed). The test was corrected in commit `ac7274b4c1c8f4a94526417ea5045a5ac527da91`. CI #1433 (run `50453709596`) was still in progress and documentation-head CI #1436 (run `50453746150`) was pending when this note was written. The code is therefore **IMPLEMENTED, NOT YET TESTED on the corrected exact head**. Production remains NOT ACCEPTED.


## Exact-head CI confirmation — corrected pagination code — 19 December 2026

CI run #1433 (`50453709596`) completed **SUCCESS** on code/test commit `ac7274b4c1c8f4a94526417ea5045a5ac527da91`: `validate` PASS (dependency security gate, API helper tests, typecheck, build) and `browser-e2e` PASS (application build and browser smoke tests). The corrected pagination handler test is now included in the passing API helper suite. This establishes **TESTED on that exact code SHA**. Documentation-only commits subsequently advanced `main` to `8134bbe62b196aa952af4d56584af0414ba4acde`; CI #1439 (`50453808757`) for the latest documentation head was pending at the last check. No live Gemini call, worker runtime, production storage, or production release acceptance is established.
