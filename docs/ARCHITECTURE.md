# Edu3D Studio — Target Architecture

## 1. System identity

Edu3D Studio is a universal AI-assisted content production platform. It generates complete responsive HTML/web experiences, structured learning content and interactive educational experiences, interactive 2D/3D experiences powered by Three.js, narrated/non-narrated video, and publication packages for connected destinations such as YouTube.

The platform is not tied to one subject, curriculum, output file, or demo scene. Users can create one or several output targets from the same project.

## 2. Architectural invariants

1. **Project is the unit of work.** Brief, pages, scenes, assets, timeline, renders, and publication belong to a project.
2. **One canonical versioned Project Manifest.** HTML, 3D, and video consume compatible revisions; no divergent separately maintained scene descriptions.
3. **Adapters isolate providers.** AI, TTS, image, Canva, YouTube, storage, and render workers sit behind typed adapters.
4. **AI proposes; validators and users control release.** Generated content is editable and validated; external publication requires an authorized connection and explicit release intent.
5. **Secrets stay server-side.** API keys, OAuth refresh tokens, signing secrets, and machine tokens never enter Vite bundles, browser storage, public HTML, or logs.
6. **Portable outputs.** Export standalone HTML when feasible, otherwise a ZIP/project package with dependencies and assets. Videos are durable artifacts.
7. **Capability-aware UX.** Show integration availability, connection state, permissions, quota, and failures accurately.
8. **Independent subsystems.** Core HTML generation remains useful even if YouTube, Canva, or one AI provider is disconnected.

## 3. Logical components

### Client application
Project dashboard/create brief; AI content architect; outline/storyboard; HTML editor/preview; Three.js scene editor/runtime; video timeline/audio/subtitles/render queue; asset library; integrations; QA/release; workspace roles, usage, and audit.

### Application API and domain services
Identity/workspace/authorization; project/manifest versioning; brief analysis; content generation/provenance; HTML compilation/export; scene planning/validation; narration/TTS/subtitles; render orchestration/artifact registry; integration/OAuth adapters; YouTube publishing; QA/audit/quota/usage.

### Canonical Project Manifest

A versioned schema includes:
- Project identity, title, brief, audience, language, tags.
- Source references, provenance, licence, and attribution.
- Design system, theme, tokens, responsive targets.
- Content kind, outline, objectives, sections, activities, and assessments.
- Storyboard scenes/shots, durations, transitions, narration cues, and subtitles.
- HTML routes/pages/components/interactions.
- 3D scenes and graph nodes, assets, geometry, materials, lights, environments, cameras, animation tracks, and interaction bindings.
- Audio/video tracks, render profiles, output targets and artifact references.
- Validation, approvals, versions, publishing metadata, and audit references.

The current sample `scene-manifest.json` is not the final platform contract. Define strict runtime schemas, discriminated unions, schema versions, and migrations. Avoid shipping untyped placeholders. Generated binary assets live separately and are referenced by immutable IDs/checksums.

### HTML compiler/runtime
Compile typed page/component trees into semantic HTML, CSS, and JavaScript. Use a curated component registry and design tokens. Support routes, navigation, forms, quizzes, charts, media, accessible controls, and optional Three.js embeds. Sanitize untrusted source content, constrain executable behavior, isolate preview execution, and generate deterministic export builds. Use a single file only where all dependencies can be bundled safely; otherwise export a portable multi-file ZIP and disclose external dependencies.

### Three.js runtime
Build a manifest-driven engine, not an example scene. A typed node registry constructs geometry, imported assets, lights, cameras, materials, environments, animation tracks, and interaction handlers. Runtime modules:
- Scene lifecycle, loading, validation, and disposal.
- Object/asset factories and domain-specific visual adapters.
- Camera rigs and control policies.
- Timeline/keyframe evaluation and event synchronization.
- Interaction/hotspot and accessible DOM overlay layer.
- Performance tiers, WebGL detection/fallback, and diagnostics.

AI-generated scene descriptions must be normalized into schema-valid operations. Never execute arbitrary generated JavaScript as the scene definition. Imported assets require size/type/format checks, attribution, and safe parsing.

### Video render system
The API creates an idempotent render job referencing an immutable manifest revision. A durable queue dispatches it to a dedicated worker. The worker loads the same scene/content timeline, renders deterministic frames, composes narration/audio/subtitles/overlays, encodes MP4, and writes artifacts to private storage. Job state includes queued/running/retrying/cancelled/failed/completed, progress, attempts, timestamps, trace logs, input revision, and artifact checksum. Support checkpoints, retries, concurrency quotas, cancellation, and dead-letter handling. Vercel Functions are API/orchestration endpoints, not sustained media renderers.

## 4. Data and storage boundaries

### Transactional records
Use a transactional database for users, workspaces, permissions, project metadata, manifest revisions, jobs, integration connections, OAuth grant metadata, publishing records, QA results, and audit events.

### Private object storage
Store uploads/generated artifacts: source documents, images, glTF/GLB, textures, audio, subtitles, HTML packages, videos, thumbnails, and render intermediates. Record immutable IDs, content hashes, MIME/size, ownership, provenance, licence, and retention. Private by default.

### Queue
A durable queue carries TTS, HTML build, 3D asset processing, render, transcode, thumbnail, and publishing tasks. Use idempotency keys and bounded retries. Durable job metadata alone does not mean a worker/queue exists.

## 5. Integration architecture

Each adapter exposes capabilities, connection lifecycle, required scopes, health, rate limits, and typed operations.

### YouTube
OAuth 2.0 with least-privilege scopes; encrypted server-side refresh-token storage; channel selection; resumable upload; metadata/privacy settings; processing polling; retry; remote verification. Persist the returned video ID and canonical URL only after confirmed upload. Distinguish uploaded, processing, processed, scheduled, and published. Do not publish publicly without explicit approval.

### Canva
Authorized design/asset import-export only to the extent supported by current approved APIs and scopes. Canva complements HTML and Three.js; it is not required for core generation.

### AI and media providers
Adapters for text/structured generation, image, TTS, transcription, and other capabilities. Resolve model availability dynamically. Keep keys and quota data server-side. Multiple keys do not automatically multiply quota when provider quotas are shared.

### GitHub and future tools
Optional source export and repository synchronization use scoped authorization, user confirmation, revocation, audit, and status checks. No integration is active until a real authenticated operation is tested.

## 6. Security and trust

Enforce workspace/project authorization on every operation; secure cookies and CSRF/origin controls; encrypt OAuth tokens; use least privilege; sanitize uploads and generated HTML; isolate preview; apply CSP, output escaping, dependency scanning, asset provenance, shared rate limiting, size/concurrency limits, budgets, log redaction, and audit events.

## 7. Observability and test boundaries

Report evidence separately for:
1. Typecheck/unit/integration.
2. Browser/accessibility.
3. HTML package execution.
4. Three.js scene/performance.
5. Worker rendering/media validation.
6. OAuth/provider sandbox and live smoke.
7. Deployment/production verification.

Green CI does not prove live Gemini, Canva, YouTube, or video rendering works. Environment-variable presence does not prove credential validity or permissions.

## 8. Current code baseline observed

Inspected code has a React/Vite app, hardcoded solar-system Three.js demo, sample lesson manifest with structural validation, protected Gemini adapters, voiceover/WAV utilities, private Blob asset APIs, durable JSON-backed job records, and single-administrator authentication.

It does not yet demonstrate universal HTML compilation/export, a generic manifest-driven Three.js builder/editor, dedicated MP4 worker, YouTube OAuth/upload, Canva OAuth, or multi-role workspace authentication. Treat those as targets until code, tests, and live operation prove otherwise.


## Video manifest/render boundary — 19 December 2026

The canonical `ProjectManifest` now has an optional, additive `videoProduction` section (schema `1.1.0`; legacy `1.0.0` remains readable). It contains deterministic 2D educational scene props and an explicit cue timeline: sequence index, start/duration in milliseconds, stable cue ID, scene ID, optional storyboard `shotId`, audio asset ID, and learner checkpoint ID. This remains one ProjectManifest revision; it is not a separately persisted project or parallel manifest.

The video-specific `EducationalScene2D` contract is intentionally distinct from `ProjectScene`, which remains the interactive Three.js scene graph. Do not cast or reinterpret 3D nodes as 2D pedagogical components. `manifestToRenderScenes()` maps the typed 2D scene/timeline, linked storyboard narration, and checkpoint text from `projectLearningForStudent()` into immutable render props. Teacher answer keys and explanations must never enter render props.

`VideoRenderAdapter` isolates the render service from the engine. The current `RemotionRenderAdapter` delegates through an injected renderer port; this is an adapter boundary, not proof that the Remotion package is installed or that MP4 encoding works. The adapter must not be wired to the durable job orchestrator until AW-01's worker identity and lease/fencing contract is accepted. No Vercel Function may run sustained media rendering.
