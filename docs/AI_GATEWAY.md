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
- `GOOGLE_API_KEY_<N>_PROJECT`: non-secret quota-domain label grouping sibling keys of one Google AI Studio project.
- `BLOB_READ_WRITE_TOKEN`: private Vercel Blob storage access.

Never put these values in `VITE_*` variables, browser bundles, exported HTML, client storage, source control, or logs. Do not print or request secret values. A configured variable name does not prove its value is valid or enabled.

The key-pool helper (`api/_lib/gemini-key-pool.ts`, wired into `http.ts#fetchGemini`) discovers non-empty numbered key variables, orders them numerically, and schedules requests through a project-aware round-robin: 429 and quota-shaped 403 responses cool down the key's whole project quota domain (sibling keys are skipped for the window); 401 and explicit invalid-key 403 responses quarantine only the offending credential; other permission/model 403 responses are returned without retry or quarantine; 5xx/network failures apply bounded exponential backoff; and every request uses a bounded retry budget. **The cursor, cooldowns, quarantine, telemetry, and pool health state are in-memory per Node.js runtime instance.** They are concurrency-safe within one process, but do not provide global fairness or shared cooldown across isolated serverless instances. A shared coordinator is a separate infrastructure task and is not enabled by this code. This is failover logic, not quota multiplication: keys under one Google project share quota and billing limits. Do not claim the pool creates additional independent capacity without provider evidence. Configuration, tuning variables, observability, and owner actions are documented in `docs/AI_KEY_POOL.md`.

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


### Multi-stage AI Studio route

`POST /api/ai/generate-pipeline` is authenticated against the active workspace, accepts a maximum 256 KiB JSON request, and allows only verified free Gemini models (`gemini-2.5-flash` or `gemini-2.0-flash`). Paid model opt-in is disabled for this route. It runs classification, HTML/learning plan generation, Three.js scene generation, and content review before returning a validated Project Manifest.

The request trace key is hashed, but stage idempotency and usage accounting remain process-local within one API invocation. This is not durable cross-request idempotency.


### Runtime boundary

`POST /api/ai/generate-pipeline` is synchronous. The editor waits for all four AI stages and then receives the draft manifest. No durable AI job row, cross-invocation checkpoint, progress stream, or globally shared idempotency record exists yet. The MP4 worker queue is separate and must not be represented as the AI generation queue.

The pipeline's trace key is SHA-256 hashed, but the stage cache/usage ledger is in-memory within one API invocation. Repeating the same request on another serverless instance is not durably deduplicated. Production readiness requires a reviewed durable AI job/worker design after the database role/RLS boundary is fixed.
