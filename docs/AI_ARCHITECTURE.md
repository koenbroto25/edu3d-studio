# AI Architecture

**Status:** IMPLEMENTED + TESTED  
**Commit:** marathon batch (16 Dec 2026)  
**HEAD:** post-`6aeb788`

## Overview

Edu3D Studio's AI architecture is a centralized, declarative system where every
AI task is a first-class contract. Business code never picks a model directly —
it asks the Task Registry for a task definition, and the Orchestrator resolves
model + prompt + validation + usage accounting.

## Components

### AI-P0: Task Registry (`api/_lib/ai/task-registry.ts`)
11 tasks: `lesson.generate`, `lesson.rewrite`, `brief.classify`, `storyboard.generate`, `scene.generate`, `html.structure.generate`, `assessment.generate`, `subtitle.generate`, `translation.generate`, `video.shotplan.generate`, `content.review`.

Each task pins: ID, capabilities, input/output SchemaContract, defaultModel, allowedModels, allowedFallbackModels (strict subset), promptId+version, maxInputBytes, maxOutputTokens, timeoutMs, retryPolicy, quotaClass, costClass, cachePolicy, paidModelRequiresExplicitOptIn.

### AI-P1: Model Registry (`api/_lib/ai/model-registry.ts`)
4 models: `gemini-3.5-flash-lite` (unverified free candidate), `gemini-2.5-flash` (verified free fallback currently selected by default), `gemini-2.0-flash` (verified free), `gemini-2.5-pro` (paid). The resolver never selects an unverified candidate as an implicit default; the candidate must pass live model-discovery verification first.

`resolveModel()` enforces allowlist + paid opt-in gate. **Never silently falls back to a paid model.** Paid fallback requires both task.allowedFallbackModels listing AND caller `explicitPaidOptIn=true`.

### AI-P2: Prompt Registry (`api/_lib/ai/prompt-registry.ts`)
11 versioned prompts (one per task). Each has: template function, inputVariables, outputContract, regressionFixtures. Prompts can be revised by bumping version without touching business logic.

### AI-P3: Structured Output Validator (`api/_lib/ai/output-validator.ts`)
Classifies failures: `malformed`, `empty`, `truncated`, `unexpected-fields`, `schema-violation`, `wrong-kind`. Truncation detection via finishReason + unclosed containers/strings. Markdown fence stripping. Strict mode rejects unknown fields. Never executes JavaScript.

### AI-P4: Usage & Quota Accounting (`api/_lib/ai/usage-accounting.ts`)
Process-local in-memory ledger (not a distributed quota authority) with: per-project rolling-window limits, per-task rollups, LRU cache (bounded maxEntries + TTL), idempotency key dedup, circuit breaker (opens after 5 consecutive failures, half-open after cool-down, closes on success).

### Orchestrator (`api/_lib/ai/ai-orchestrator.ts`)
Flow: resolveTask → circuit breaker → project quota → model resolution → idempotency → cache → prompt rendering → input bound → bounded retry loop → provider call → output validation → usage recording → cache/idempotency put. Trace ID per generation. Failed results never marked success.

### Generation Pipeline (`api/_lib/ai/generation-pipeline.ts`)
Chains: brief.classify → html.structure.generate|lesson.generate → scene.generate → content.review → ProjectManifest revision. Supports cancellation (AbortSignal), partial regeneration, idempotency, and deterministic traceId from caller's idempotencyKey.

## Key Invariants

1. **No silent paid fallback.** Paid models require explicit caller opt-in.
2. **Learning content ≠ creative presentation.** The Creative Variation Engine seed influences only creative fields (colors, layout, camera), never learning facts.
3. **Every AI output is validated.** Structured output passes through the validator before entering business logic.
4. **Failed results are never marked success.** The orchestrator and pipeline both enforce this.
5. **No secrets in telemetry.** Usage records contain task IDs, model names, token counts — never API keys or prompt text.

## Test Coverage

- `ai-foundation.test.mjs`: 52 tests (registries, validator, usage ledger, orchestrator)
- `generation-pipeline.test.mjs`: 9 tests (end-to-end pipeline)
- `creative-variation-engine.test.mjs`: 19 tests (seed reproducibility, similarity, regeneration)
- `security-audit.test.mjs`: 9 tests (no hardcoded secrets, prompt injection boundaries, XSS prevention)
Total: 89 AI-related tests, all PASS.


### AI Studio route and runtime guarantees — 16 December 2026

The multi-stage pipeline is exposed through authenticated `POST /api/ai/generate-pipeline` and connected to the editor as **AI Studio · Konten + 3D + QA**. The one-step HTML generator remains available as **Draft HTML cepat**. The route restricts model selection to verified free models, limits requests to 256 KiB, binds quota accounting to the authenticated workspace, and returns a validated Project Manifest with generated HTML and Three.js scene when all stages pass.

The pipeline preserves previous artifacts for targeted regeneration and automatically reruns downstream review after content/scene regeneration. Generated scene nodes are constrained to supported Three.js primitives and normalized before manifest validation.

**Idempotency limitation:** the request trace identifier is a SHA-256 digest, but the AI usage ledger and stage cache remain in-memory within a single API invocation. Repeating the same request in a different serverless invocation is not durably deduplicated. A shared idempotency store remains a separate infrastructure task and must not be claimed complete.


### Runtime boundary and durable-work follow-up

The AI Studio endpoint currently runs classification, content/learning generation, scene generation, and QA synchronously within one authenticated API request. It returns a validated draft manifest for the editor to apply; the user still reviews and saves the project. It does **not** create a durable AI job record, stream stage progress, or checkpoint between separate serverless invocations. Its SHA-256 trace identifier is deterministic, but the usage ledger/idempotency cache is process-local and cannot deduplicate a retry on another isolated runtime.

The MP4 render worker has a separate PostgreSQL-backed lifecycle. Do not infer that its durability applies to AI generation. A durable AI worker/queue is a required follow-up, gated on the RLS and least-privilege database-role design.
