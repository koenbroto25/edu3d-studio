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


## P0 contract trace — implementation map (20 December 2026)

Audited against main after dependency correction at `b2b4de16799a45a20e253a15b6e07b069ba288e6`. This is a source-level consumer map, not an acceptance claim.

| Contract boundary | Current source of truth / consumer | Observed guarantee | Remaining proof or gap |
|---|---|---|---|
| Manifest schema and revision | `src/domain/project-manifest.ts` | Version 1.1.0 with legacy 1.0.0 accepted; project revision and optional learning, videoProduction, learningExperience, Three.js, storyboard and artifacts are represented. | Validate all producer/consumer compatibility and revision monotonicity across persisted writes. |
| Manifest validation | `validateProjectManifest()`, `validateVideoProductionArtifact()` in `src/domain/project-manifest.ts` | Validates structural manifest fields, video scene/cue references, learning checkpoint references and storyboard relationships. | Add/confirm edge-case tests for duplicate cue IDs, sequence/timing overlap, missing IDs and unsupported schema evolution. |
| Creation / persistence / history | `api/projects.ts` | POST validates and stamps server ownership; private Blob stores current manifest and immutable revision records; GET lists, reads and paginates history; PATCH checks expected revision and conditional write. | PATCH currently obtains current content and then separately calls HEAD for the ETag. Audit this snapshot pairing for stale-body/new-ETag races before claiming atomic revision CAS. Revision record is written before current pointer; reconcile orphan revision behavior on failed current write. |
| Server authorization | `api/_lib/authorization.ts` | Principal is derived from verified Neon identity/membership, legacy admin session, or server API token; ownership is server-stamped and workspace checked. | Current roles collapse to admin/service in a single workspace. No worker-scoped principal exists; do not reuse the general API token as worker identity. |
| Learning generation / normalization | `src/server/ai/generate-learning.ts`, `src/domain/learning-experience.ts`, `src/domain/ai-project-output.ts` | AI output is normalized into LearningArtifact and LearningExperience structures; source dossier, thematic concept, video plan, delivery plan and pending review gates are represented. | Pedagogical/factual verification is not established by normalization. No automatic approval; teacher review remains mandatory. |
| Learner-safe projection | `projectLearningForStudent()` in `src/domain/project-manifest.ts` | Explicitly removes correctAnswer and teacher explanation fields from nested activities and assessment before learner projection. | Verify every HTML, video and student API/export path consumes the projection, not raw teacher learning. |
| HTML generation/export | `src/services/html-renderer.ts`, security/hardening tests, ZIP export service | Existing safe renderer/export and learner-safe test coverage. | Need exact consumer tracing from project persistence to generated HTML and package, plus browser checkpoint interaction acceptance. |
| Video projection | `src/domain/manifest-to-render-scenes.ts` | Validates manifest, maps videoProduction timeline to Remotion props, resolves scenes and storyboard narration, maps checkpoint IDs to learner-safe checkpoint text. | It currently maps checkpoint to a display object; it does not itself implement learner pause, HTML handoff, answer/feedback, or resume. |
| Video renderer | `video-render/src/*` | Isolated Remotion renderer, deterministic timeline/audio composition and acceptance scripts. One-scene/one-cue real CADAS WAV acceptance exists. | Full multi-scene/multi-cue lesson and worker-backed render acceptance remain open. |
| Job state / CAS / leases | `api/jobs.ts`, `api/_lib/job-orchestrator.ts`, `job-blob-cas.ts`, `job-lease.ts` | Private job records, workflow DAG state, snapshot-bound Blob ETag helper, pure lease/fencing transitions. | General job PATCH still uses general admin/service principal. Pure lease model is not persisted/integrated; no worker-only endpoint, autonomous dispatcher, heartbeat scheduler, crash recovery or live competing-worker acceptance. |

### P0 contract disposition

- **Source map: IMPLEMENTED in this document.**
- **Contract acceptance: NOT ACCEPTED.** The manifest-to-video mapping is present, but end-to-end HTML/video checkpoint execution and persisted worker identity/lease lifecycle are not proven. The project PATCH path's GET/HEAD split also requires a concurrency decision and test.
- No schema bump, parallel manifest, second queue, lease store, or renderer replacement is justified by this audit. Fix and test consumers before expanding the schema.

### Immediate contract corrections required before P1 integration

1. Bind project update conditional writes to the ETag returned with the exact GET body (same pattern already used by `api/_lib/job-blob-cas.ts`); add a deterministic stale-read interleaving test.
2. Add consumer-level tests proving student HTML and video paths never receive teacher answer keys.
3. Define the executable checkpoint contract: shared checkpoint/question IDs + manifest revision, explicit pause/handoff/resume state, and a learner-safe payload; connect HTML runtime and video player only after tests define the contract.
4. Keep worker auth and lease state out of general user PATCH; define separate service-authenticated worker boundary before any runtime activation.


## Follow-up implementation note — project snapshot CAS — 20 December 2026

- Main implementation commit: `b63a336d75f33f96343bff86c6a07e1c44eed733`.
- `api/projects.ts` now reads the current Project Manifest body and its ETag from the same private Blob `get()` response via `readProjectSnapshot()`; PATCH passes that exact ETag to `saveCurrent(..., ifMatch)`. The prior separate GET then HEAD pairing has been removed from the project update path.
- This closes the identified stale-body/new-ETag race in the source path. It remains **IMPLEMENTED, CI PENDING, NOT ACCEPTED** until a deterministic project-handler race test and exact-head CI pass. Revision history is still written before current-pointer replacement; orphan revision reconciliation remains an explicit edge case to test.
- The Node types dependency was raised to `^22.13.4` with lockfile pinned to `22.13.4`, which satisfies Vite 7.3.8's optional peer range `^20.19.0 || >=22.12.0`. CI #1613 was cancelled when a newer commit triggered; CI #1615 on current main was pending at inspection. No CI pass is claimed.


---

## P0 contract implementation — verified closeout (20 December 2026)

This section supersedes the earlier P0 disposition and immediate-correction list above. Those entries are retained as historical audit notes; the following reflects the implementation on canonical `main` at code SHA `f2b035b8beba2f1448066ebf0afc567fb811ac45`, verified by CI #1630 / run `50568460650` (overall SUCCESS).

### Canonical project snapshot and revision history

- Project update reads the manifest body and ETag from the same Blob `get()` snapshot. PATCH uses that exact ETag for the conditional current-manifest write.
- Before a current-pointer CAS, the previous committed snapshot is persisted to revision history. A history write failure prevents the current write. A CAS conflict does not invalidate the prior snapshot recorded in history.
- History merge treats the current manifest as authoritative, excludes future/orphan revisions, makes the current snapshot win over same-revision stored candidates, deduplicates identical older snapshots, and fails closed on conflicting older snapshots.
- Creation persists the current manifest without creating a fictitious prior revision; history reads expose the current authoritative manifest as a revision entry.

### Cross-consumer identity and learner-safe contract

- HTML and video consumers carry the same canonical project ID and manifest revision.
- Video scene props retain stable checkpoint identifiers; learner text is projected through `projectLearningForStudent()`.
- HTML learner output uses the same student-safe projection, embeds project/revision metadata, and exposes stable question/activity checkpoint identifiers as data anchors.
- Manifest validation rejects empty or duplicate checkpoint identifiers across the covered activity/question/assessment contract.
- Teacher answer keys and explanations remain teacher-side and are not emitted into learner-facing HTML/video payloads.

### Acceptance evidence

CI #1630 on the exact code SHA completed all three jobs successfully:

- `validate`: dependency security, 161/161 API/helper tests, TypeScript and production build passed.
- `browser-e2e`: 10 passed, 2 skipped, 0 failed.
- `video-render`: renderer tests/typecheck/build, canonical-manifest MP4 render, frame snapshots, RV-03 metadata checks and RV-04 audio/video stream checks passed.

### Contract scope boundary

P0 is accepted for the project snapshot/revision and HTML/video consumer interface contract. It is not a claim that the learner runtime checkpoint workflow is complete. The following remain P1 LINKAGE work: synchronized player pause, handoff to HTML, learner answer submission, feedback/remediation and resume. Data anchors and props provide identity only; they are not an implemented state machine.

P1 pedagogical/media/teacher acceptance and P2 durable worker lifecycle remain separate gates. AW-01 worker identity, persisted lease/fencing, dispatcher, heartbeat, expiry/recovery, cancellation and crash/competing-worker acceptance are not delivered by this P0 contract. RV-05 remains blocked by AW-01.

No parallel manifest, queue, lease store or renderer was introduced. No Vercel deployment, worker activation, paid provider request, production storage/database mutation or publishing occurred.


## Exact-head CI and contract-scope reconciliation — 20 December 2026

The latest inspected `main` head before this documentation synchronization was `79fb4186421fda3b8ecdd7a7ed8a003cf1bbf6b8`. CI #1631 / run `50569135920` completed SUCCESS on that exact SHA for `validate`, `browser-e2e`, and `video-render`, including the RV-04 audio/video stream verification. This confirms the repository CI baseline at that commit; it does not establish live production worker operation or complete learner-flow acceptance.

P0 CONTRACT is accepted only for the canonical Project Manifest snapshot/revision and shared HTML/video data-identity interface, including learner-safe projection. The following remain outside P0 and must not be inferred from checkpoint IDs or HTML anchors: player pause, HTML handoff, answer submission, feedback, remediation, persisted learner progress and resume at the correct scene/cue. Those are P1 LINKAGE acceptance requirements.

P1 pedagogical/visual/full-lesson/teacher acceptance remains open or partial. P2 AW-01 remains not accepted; RV-05 remains blocked by AW-01. The existing manifest, Remotion adapter and job orchestrator remain the only intended contracts/subsystems. No parallel manifest, renderer, queue or lease store is authorized.

CI #1631 applies only to `79fb418...`; the documentation synchronization commit requires independent exact-head CI verification.


## Product/content lifecycle separation — 23 December 2026

The architecture follows a product-first release model. The application is a durable workflow platform; learning materials are versioned records that may be created, reviewed, corrected and added continuously. Content approval is not equivalent to product release.

A content item must carry an explicit lifecycle state and revision identity. The review subsystem must enforce role-appropriate transitions, retain reviewer comments and decision history, support requested changes and resubmission, and gate learner publication on approval where required. Learner-facing projections must exclude teacher-only keys/notes and must not expose records that are not eligible for publication.

A later content correction or new curriculum review does not change the product's release status. Only a product defect in lifecycle enforcement, authorization, auditability, version handling or publication safety can reopen product acceptance. Academic content assurance remains a continuous operational process.
