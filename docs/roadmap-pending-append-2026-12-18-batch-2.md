# ROADMAP pending append (batch 2) — 18 December 2026

This file stages roadmap content from PRs #8 and #6 (both docs-only, both conflicting with
main's ROADMAP.md changes from the #20 chain). `docs/ROADMAP.md` (306,629 bytes) exceeds the
single-commit size limit of the available GitHub tooling, so the content is staged here and
must be folded verbatim into `docs/ROADMAP.md` during the next integration pass or by the owner.
After folding, delete this staging file.

Fold instructions:
1. Update the header line `**Last revised:** 14 December 2026` to `**Last revised:** 16 December 2026`.
2. PR #6 section: insert verbatim AFTER the intro blockquote (after the line `> This roadmap defines
   the intended product and the evidence required to call each capability complete. A roadmap item
   is not an implementation claim.`) and BEFORE the first existing numbered section.
3. PR #8 section: append verbatim at the END of the file, after the existing final checkpoint line.

---

## BEGIN PR #6 CONTENT (insert position: after intro blockquote)

> This roadmap defines the intended product and the evidence required to call each capability complete. A roadmap item is not an implementation claim.

## AI Work & Creative Intelligence — proposed execution phase (16 December 2026)

**Status: DESIGN / IMPLEMENTATION PLAN.** This phase is not yet an implemented end-to-end autonomous production system. It is based on inspection of the current `main` README, `docs/AI_GATEWAY.md`, `docs/ARCHITECTURE.md`, and package scripts.

### Verified baseline and boundaries

- Gemini-backed structured page generation, learning-artifact generation, and a prompt-first learning-experience blueprint path exist in the source baseline. A configured Google API key name or successful CI does not prove a live Gemini request or production quality.
- Gemini TTS/voiceover utilities and storyboard editing exist. Bounded synchronous voiceover processing is not a durable media pipeline.
- Project manifests, private asset APIs, and JSON-backed production-job records exist. Persisted job records are not a durable queue with workers, retries, cancellation, checkpoints, and recovery.
- The Blender/Three.js MP4 worker work is under review on PR #3, not canonical `main` at this checkpoint. Its isolated acceptance results must not be represented as a merged production capability.
- The inspected gateway describes image generation as a target adapter contract, not a verified live image-generation integration.
- Canva and YouTube are not live-verified integrations. No public publishing should occur without explicit user approval.

### Product objective

Deliver one traceable production workflow:

`brief → source/research dossier → creative direction → storyboard → visual assets → HTML/3D/audio/video production → automated QA → human approval → export/publish`.

Gemini is the planning and orchestration intelligence, not the only production engine. Provider adapters must allow image, speech, render, design, and publishing services to be replaced independently.

### Workstreams and exit criteria

| ID | Workstream | Required implementation | Exit evidence |
|---|---|---|---|
| AW-01 | AI Work orchestrator | Typed stage graph, task dependencies, immutable input revision, idempotency keys, durable job state, progress events, bounded retries, cancellation, checkpoint/resume, dead-letter handling | Integration test drives a multi-stage project through success, retry, cancellation, resume, and failure recovery without duplicate artifacts |
| AW-02 | Gemini director adapter | Brief classification, research plan, creative brief, structured storyboard, provider/model/usage trace, schema validation, prompt-injection boundaries, targeted regeneration | Live authenticated sandbox generation plus schema/contract tests and traceable project revision |
| AW-03 | Image generation adapter | Provider-neutral interface, capability/model discovery, reference images, aspect ratios, asset IDs, private storage, provenance/licensing metadata, quotas and safe fallback | Live sandbox image generation, private asset round-trip, reproducibility metadata, and visual acceptance set |
| AW-04 | Creative design system | Design tokens, visual style profiles, typography, layout rules, composition, camera/light presets, character/subject consistency references, responsive and accessibility constraints | Same project produces consistent HTML, storyboard, thumbnail, and 3D art direction |
| AW-05 | Visual QA and revision agent | Inspect generated images/video frames, detect clipping, low resolution, inconsistent subjects, illegible text, unsafe/mismatched content, scene/story mismatch; return structured findings and targeted repair instructions | Golden visual test set with documented thresholds, reviewer agreement, regression checks, and bounded revision loops |
| AW-06 | 3D/video production | Shared storyboard timeline, Three.js/Blender capability routing, narration/subtitle synchronization, durable worker, MP4 validation, private artifact storage | Saved-project multi-shot render through normal job lifecycle; playable MP4, audio/subtitle sync, retry/cancel/cleanup evidence |
| AW-07 | Design and publishing connectors | Canva operations only where supported by approved API/scopes; YouTube OAuth, resumable upload, processing verification, privacy settings | Real authorized sandbox round-trip; publishing remains disabled until explicit per-output approval |
| AW-08 | Cost, governance and observability | Per-stage budget ceilings, provider quotas, model allowlists, content provenance, asset rights, audit log, secret redaction, human approval gates | Budget enforcement, fail-closed permissions, complete trace and audit evidence |

### Recommended provider strategy

1. **Gemini:** primary content director for planning, structured generation, research synthesis, and QA reasoning.
2. **Dedicated image-generation adapter:** use a model/provider selected by image quality, reference consistency, licensing, latency, and cost. Do not hardwire a single vendor into the manifest.
3. **Three.js and Blender:** browser-native interactive 3D and controlled offline/server worker rendering, respectively.
4. **Speech/TTS adapter:** narration generation and pronunciation/language controls, independently replaceable.
5. **Canva:** optional design workflow for supported graphic/presentation tasks; not a dependency for core HTML/3D output.
6. **Video worker:** deterministic composition, captions, audio, transitions, and encoding. AI proposes; the renderer executes validated instructions.

Do not add multiple providers before a measurable evaluation set exists. Compare candidate image models using the same briefs and score composition, fidelity, text rendering, reference consistency, editability, licensing, latency, and total cost.

### Delivery order

- **AW-0 — Contract and baseline:** inventory existing Gemini routes, schemas, manifests, job APIs, asset APIs, worker lifecycle and tests. Record exact gaps; no credential changes or production writes.
- **AW-1 — Orchestrator foundation:** define typed stage/task contracts and durable state transitions; add idempotency, retries, cancellation, checkpoint/resume and observability.
- **AW-2 — Visual generation:** implement image adapter and private asset lifecycle; add design-token and reference-consistency support.
- **AW-3 — Visual QA:** add structured review and targeted regeneration with a strict retry/budget ceiling and human override.
- **AW-4 — End-to-end vertical slice:** one representative project from brief through image assets, HTML/3D, narration and MP4, with exact input/output revision lineage.
- **AW-5 — Connectors and release:** Canva/YouTube only after API authorization and sandbox acceptance; human approval before publication.

### Non-negotiable controls

- Never expose provider keys or OAuth credentials in browser code, generated HTML, logs, or chat.
- Generated content and source files are untrusted input; validate schemas and sanitize output. Never execute arbitrary model-generated server code.
- Keep assets private by default and record source, rights/licence, provider/model, prompt/version, checksum, and project revision.
- Enforce per-project cost, duration, file-size, concurrency, and regeneration limits.
- QA must fail closed on missing provenance, invalid schema, answer-key leakage, inaccessible text, broken media, or unapproved publication.
- Preserve human review for factual/educational correctness and final publication.
- Do not write test fixtures to production user storage or mutate production databases during this phase.

### First acceptance vertical slice

Use a short educational explainer as a controlled test: a single brief, a verified source dossier, a coherent visual style, a small set of consistent generated images, a short Three.js scene, narration and captions, and a rendered MP4 plus learner-safe HTML. Compare the same brief across candidate image providers. The slice is complete only when all outputs are traceable to one saved project revision and pass automated plus human visual review.

**Checkpoint:** this phase is a roadmap proposal based on source inspection. No image provider, autonomous orchestrator, end-to-end visual QA, Canva operation, or YouTube publishing is claimed live or complete. Each capability must earn its status through the exit evidence above.

---

## BEGIN PR #8 CONTENT (append position: end of file)



## 13.61 AI Work, Gemini Multi-Model, Creative Director & API-Key Round Robin — 16 December 2026

### Scope and priority

This workstream is a first-class product priority. Focus on the AI Work Orchestrator, Gemini model gateway, image/video generation, and Creative Director. Build on the existing Project Manifest, private asset storage, production-job records, and provider adapter boundary; do not create parallel project/asset/job systems.

Target flow: `user brief → orchestrator → Creative Director → research/story/visual plan → image/video/audio/3D tasks → private asset persistence → visual QA → targeted regeneration → HTML/MP4 package → user approval`.

The orchestrator owns execution and lifecycle; the Creative Director owns creative decisions and quality direction. Neither is a model provider.

### Evidence-based baseline

- `docs/AI_GATEWAY.md` documents numbered server-side `GOOGLE_API_KEY_1`, `GOOGLE_API_KEY_2`, … discovery and sequential fallback for selected authentication, quota, transient-provider, and network errors.
- The documented key pool is **sequential failover, not round robin**. Do not describe the current implementation as round robin until source code and tests prove it.
- Multiple keys under the same Google project/account may share quota and billing limits. Key rotation must not be represented as multiplying quota or bypassing provider limits.
- Gemini structured generation and model-discovery routes exist, but live provider operation and model-specific capabilities require real credential/model acceptance.
- Gemini image generation/editing, Veo video generation, multimodal QA, and a complete Creative Director lifecycle remain targets until adapters and live tests demonstrate them.
- Durable job records alone do not prove a continuously running worker, durable dispatch, lease/heartbeat, or automatic recovery.

### Required workstreams

| ID | Workstream | Required outcome | Evidence required |
|---|---|---|---|
| AIW-01 | Orchestrator lifecycle | Durable task DAG, worker dispatch, leases/heartbeat, retry, cancellation, checkpoint, resume, dead-letter handling, concurrency/budget limits | Worker lifecycle, restart/recovery, idempotency and race tests |
| AIW-02 | Gemini Model Gateway | Capability registry and server-side model routing for reasoning/structured output, image generation/editing, video generation, multimodal review | Model discovery, adapter tests, live smoke tests per enabled capability |
| AIW-03 | Gemini API-key pool | True round-robin selection across eligible configured keys, health/quota-aware exclusion and safe failover | Rotation, concurrency, cooldown/recovery, and secret-leak tests |
| AIW-04 | Image generation | Adapter for supported Gemini image models; prompt/reference handling; output validation; private asset persistence and provenance | Live generation/editing, MIME/dimension/size, ownership and checksum tests |
| AIW-05 | Video generation | Adapter for available Veo models and asynchronous operation lifecycle; polling, retrieval and private persistence | Live short video generation, timeout/poll/retry, output validation |
| AIW-06 | Creative Director | Creative brief, visual bible, design tokens, character/style references, storyboard/shot plans, model-specific prompts, revision decisions | Schema validation, approved storyboard, consistency and targeted-revision tests |
| AIW-07 | Visual QA and regeneration | Multimodal review for relevance, composition, cropping, continuity, legibility, factual fit and technical defects; regenerate only failed assets/scenes | Human-labelled QA fixtures, error review, targeted invalidation tests |
| AIW-08 | End-to-end production | One manifest revision drives assets, scenes, narration, HTML and MP4 assembly; approval before publishing | Traceable brief-to-output run with artifact IDs, checksums, usage, QA and approval evidence |

### Gemini API-key round-robin contract

1. Discover configured keys using the existing numbered convention (`GOOGLE_API_KEY_1`, `GOOGLE_API_KEY_2`, …); ignore empty values. Never expose raw keys to clients, logs, telemetry, manifests, or error messages.
2. For each provider/project pool, select the next **eligible** key in round-robin order. Advance the cursor atomically so concurrent requests do not all select the same key. Use durable/shared coordination for multi-instance execution; an in-memory cursor alone is insufficient.
3. Keep model routing separate from key rotation. A key is eligible only when its Google project has access to the requested API/model/capability.
4. Maintain per-key health and cooldown state. Distinguish quota/rate-limit responses (including retry hints), transient network/server errors, invalid/revoked credentials, and permission/model-access errors. Cool down quota-limited keys; disable invalid credentials until configuration changes; do not endlessly retry permanent errors.
5. On retryable failure, move to the next eligible key within a bounded attempt budget. Preserve error categories and report when all eligible keys are exhausted. Respect Retry-After/backoff; never spin or retry indefinitely.
6. Apply global and per-key concurrency, request-size, token/media-duration and spend limits. Track request counts, model, capability, latency, outcome, quota/error category and estimated usage without unnecessarily storing secrets or sensitive prompt content.
7. Provide an admin-only health view with masked aliases (Key 1 / Key 2), configured/eligible/cooling/disabled status, last-used time, last error category and usage counters. Never reveal key material or provide a key-retrieval endpoint.
8. Round robin distributes requests across configured credentials; it does **not** guarantee independent quota. Keys sharing a Google project, billing account or quota bucket may still hit the same limits. Never use rotation to evade provider quotas or terms.
9. Round robin is the default policy; failover-only may remain an explicit operational mode. Do not add weighted rotation without reliable per-key quota/health evidence.
10. Make rotation deterministic/testable through an injectable key source, clock and provider transport. Unit tests must not require real credentials.

### Model and capability routing

- Maintain a server-controlled model registry: provider, exact model ID, capability, API method/endpoint, availability/lifecycle state, input/output constraints, asynchronous behavior and fallback compatibility.
- Do not enable speculative model IDs from roadmap prose. Verify current Google documentation and the connected project's actual model listing first.
- Separate task classes: reasoning/structured planning; image generation/editing; video generation; multimodal image/video review; speech/audio where supported.
- Route by capability and quality/cost/latency policy. A fallback is valid only if it supports the same required capability and output contract.
- Treat Veo as a distinct video operation with its own asynchronous polling, operation IDs, timeout and artifact retrieval where required.
- Record provider/model/version, masked key alias (never the key), manifest revision, job/task ID, usage, latency and outcome in job provenance.

### Creative Director contract

The Creative Director must produce validated structured artifacts, not only free-form prompts:

- Creative brief: purpose, audience, learning/communication objective, language, tone, duration, channel, constraints and acceptance criteria.
- Visual bible: art direction, palette, typography, composition, lighting, camera language, character/object identity references, continuity, accessibility and text-legibility rules.
- Storyboard: ordered scenes/shots, purpose, narration, visual action, duration, camera/framing, asset dependencies, transitions and output targets.
- Provider-specific generation instructions derived from the approved visual bible and storyboard.
- Review decisions tied to asset/scene IDs and manifest revision; targeted changes must not invalidate unrelated approved work.
- User approval checkpoints for creative direction and final deliverables. Publishing remains a separately authorized action.

### Security, cost and operational guardrails

- Keep Google keys server-side; never use `VITE_*` variables for secrets. Mask aliases and redact keys from exceptions/logs.
- Enforce project/workspace authorization on job, asset and health endpoints. Apply per-user/workspace quotas and global spend ceilings.
- Validate file type, MIME, byte-size, dimensions, duration and output before storing generated media.
- Persist generated media privately with immutable asset IDs, checksum, provenance, owner/workspace, manifest revision, model and available licence/terms metadata.
- Do not silently publish, expose private assets, or use generated assets as public URLs without explicit release approval.
- Show model availability, quota exhaustion, cooldown, unsupported capability and credential failure as distinct states.
- Deployment and production database changes remain out of scope unless separately approved.

### Acceptance gates and sequencing

1. **AIW-00 — Source audit:** locate key-pool helper, Gemini routes, model discovery, job APIs, worker/dispatcher, asset APIs, schemas, tests and environment validation. Record exact paths and distinguish implemented from planned.
2. **AIW-01 — Round-robin key pool:** implement atomic cursor, eligibility, cooldown, bounded failover, masking, metrics and deterministic tests. Prove true rotation across at least three test keys and safe concurrent behavior.
3. **AIW-02 — Model registry/gateway:** verify exact model IDs and API methods against current Google documentation and live project discovery; add typed adapters and capability-aware fallback.
4. **AIW-03 — Orchestrator worker lifecycle:** prove lease expiry/recovery, heartbeat, restart, retry, resume, cancellation and idempotency.
5. **AIW-04 — Creative Director:** persist creative brief, visual bible and storyboard in the canonical Project Manifest with versioned schemas and approval/revision lifecycle.
6. **AIW-05 — Image generation:** live generate/edit, persist privately, validate and trace provenance.
7. **AIW-06 — Video generation:** live Veo request, asynchronous operation polling, retrieve and persist video; enforce cost/duration limits.
8. **AIW-07 — Visual QA:** review image/scene/video outputs and perform targeted regeneration with human approval controls.
9. **AIW-08 — End-to-end acceptance:** complete one representative brief through image/video/3D/audio composition to HTML and MP4, with manifest lineage, checksums, usage, QA report and user approval.

A workstream is not complete from UI mocks, configured environment-variable names, mocked provider responses or CI alone. Label evidence PLANNED, IMPLEMENTED, TESTED or LIVE VERIFIED using the roadmap evidence definitions. Live generation must use owner-configured credentials without revealing them.

### Current status

All items in this section are **PLANNED / AUDIT REQUIRED** at this roadmap revision. The existing numbered-key sequential fallback is documented, but true round-robin behavior is not yet evidenced. No live image/video generation, complete Creative Director run, or durable worker lifecycle is claimed here.

No deployment, NeonDB migration, production data mutation, or public publishing is authorized by this roadmap update.
