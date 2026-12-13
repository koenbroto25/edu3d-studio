# Edu3D Studio — Product & Delivery Roadmap

**Product definition:** Edu3D Studio is a multi-purpose AI-powered HTML, learning-content, interactive 3D, and video generation studio. It is not an IPA lesson app, a single-template lesson builder, or a one-file HTML utility.

**Primary outcome:** A user describes or supplies source material; Edu3D analyzes the brief, proposes the right content format, generates a storyboard and structured content model, builds responsive HTML and/or 3D scenes, produces narration and video where requested, validates the output, and packages or publishes the result.

**Execution policy:** `main` is the production source branch. Existing CADAS repositories are separate and must not be changed. A feature is not complete because a UI placeholder or API endpoint exists: acceptance requires working end-to-end behavior and automated tests. Provider credentials, OAuth consent, channel permissions, deployment configuration, and quota limits are explicit external dependencies.

## 1. Product pillars

### A. Universal HTML Generator
Generate complete, multi-page or single-page web experiences from a natural-language brief and supplied materials. Supported output families include websites, landing pages, microsites, portfolios, product showcases, catalogs, documentation, dashboards, interactive reports, learning modules, interactive textbooks, worksheets, quizzes, flashcards, simulations, virtual labs, assessment experiences, presentations, explainers, timelines, maps, visual stories, guides, and interactive 2D/3D experiences.

The generator must create semantic, responsive, accessible HTML/CSS/JS, not merely return a static HTML snippet. It must support project assets, reusable components, navigation, responsive layouts, themes, interactions, preview, revisions, versioning, and export as a portable package. Users can request a standalone HTML file when suitable or a structured multi-file project. Learning formats are first-class presets, not the only supported content.

### B. Learning Content Generator
Create structured learning experiences for multiple subjects, grade levels, curricula, languages, and learning goals. Content families include lesson modules, lesson plans, storyboards, interactive demonstrations, question banks, worksheets, formative checks, tests, practice games, vocabulary activities, and teacher/student presentation modes.

Academic workflow:
1. Parse subject, audience, curriculum context, learning objectives, language, and output format.
2. Separate user-supplied source material from generated explanation. Track references and provenance when sources are supplied or required.
3. Propose instructional structure and storyboard.
4. Generate text, examples, diagrams, activities, questions, feedback, narration, and relevant visuals.
5. Validate age/level appropriateness, answer consistency, objective alignment, source traceability, and accessibility.
6. Produce editable HTML and optional video outputs.

Do not force subject, grade, curriculum, or a sample lesson into a new project. New projects begin with a domain-neutral brief.

### C. Three.js 3D Generation Engine
Three.js is a programmable visual engine, not a single demo canvas. It must be orchestrated automatically from a typed scene specification and shared scene graph. Use 3D when it improves explanation, exploration, product visualization, spatial understanding, or storytelling; do not force 3D into every page.

Target capabilities:
- Procedural primitives, parametric geometry, text, curves, paths, particles, instancing, glTF/GLB assets, and reusable object libraries.
- Scene composition: hierarchy, grouping, transforms, environment, backgrounds, lighting, shadows, fog, camera rigs, and camera paths.
- PBR materials, textures, UVs, decals, transparency, shader effects, environment maps, and controlled post-processing.
- Keyframes, skeletal animation where supported, object transforms, morph targets, camera moves, easing, transitions, and synchronized narration cues.
- Orbit/pan/zoom, hotspots, object selection, tooltips, labels, measurement, explode/assemble, step sequencing, guided tours, controls, and event-driven interaction.
- Domain adapters for science, mathematics, geography, history, architecture, engineering, biology, chemistry, physics, product design, data visualization, and abstract storytelling.
- Asset import/validation/optimization/compression/caching, attribution, and packaging.
- Responsive quality tiers, capability checks, frame budgeting, lazy loading, instancing, compressed assets, graceful WebGL fallback, reduced motion, and deterministic cleanup.

AI should infer scene structure, objects, visual metaphors, camera, materials, motion, interactions, and accessibility metadata from the brief. Users can regenerate or refine elements without writing Three.js code. Generated scene descriptions must be validated data, never arbitrary executable code.

### D. Video Generator
Generate narrated and non-narrated video from the same project model used by HTML and interactive 3D:
- Storyboard-to-shot planning, shot duration, camera path, transitions, overlays, typography, captions, and pacing.
- Three.js scene rendering through a dedicated worker or deterministic frame renderer.
- Narration, audio tracks, subtitle tracks, timing, voice selection, and pronunciation review.
- Landscape, portrait, square, and educational render profiles with configurable resolution, frame rate, and duration.
- Preview, durable render queue, progress, cancellation, retries, resumability, artifact storage, and final QA.
- MP4 and required sidecar exports with playback and synchronization validation.

Vercel request functions must not be treated as long-running render workers. Use queue and worker infrastructure designed for sustained media rendering.

### E. Connected Publishing & Tool Integrations
- YouTube: OAuth connection, channel selection, upload, title/description/tags/category/thumbnail, privacy and scheduling options supported by the API, upload progress, processing polling, and verification of the actual video ID/URL before attaching it to project HTML.
- Canva: authorized import/export for supported design assets and layouts; Canva complements rather than replaces HTML and Three.js.
- AI providers: adapter-based model registry for text, structured output, image, speech, and other capabilities; provider health, model discovery, quota/error visibility, and server-side key rotation.
- Storage: private assets and generated artifacts with checksum, metadata, provenance, rights, retention, and access controls.
- GitHub: optional source export/version synchronization.
- Other tools: integration registry with OAuth/token vault, scopes, connection status, test connection, disconnect/revoke, audit log, and capability adapters. Never promise an integration until API access, scopes, and operations are verified.

## 2. Product UX — target information architecture

The application should feel like a creative production studio, not a fixed lesson dashboard.

1. **Home / Project Dashboard** — projects, create new, presets, statuses, usage, reusable assets.
2. **Create Project** — natural-language brief, source uploads/URLs, output goal, audience, language, style, delivery channels, and preferences. Defaults are neutral; no preselected IPA or grade.
3. **AI Studio / Content Architect** — brief understanding, format recommendation, outline, learning design, and generation plan.
4. **Storyboard** — editable pages/scenes/shots, ordering, duration, narration, objectives, visual direction, and transitions.
5. **HTML Studio** — page tree, component/layout editor, source view, responsive preview, interaction inspector, asset panel, and export/package actions.
6. **3D Scene Studio** — scene graph, viewport, object/asset library, properties, materials, camera, animation timeline, interaction editor, and performance indicators. Natural-language editing is first-class.
7. **Video Studio** — shot timeline, narration/audio, subtitle tracks, transitions, render settings, preview, and render queue.
8. **Asset Library** — uploads, generated assets, 3D models, images, fonts, audio, video, licences, attribution, and reuse.
9. **Integrations** — YouTube, Canva, AI providers, storage, GitHub, and future tools; show real connection state and required scopes.
10. **QA & Publish** — content, visual, accessibility, link, mobile, audio, render, licensing, and provider checks.
11. **Settings / Administration** — workspace, roles, permissions, usage, quotas, secrets status (never secret values), audit, and retention.

Users can start with any output family and add other output targets later. HTML, interactive 3D, and video are related production targets, not isolated products.

## 3. Canonical project model and generation pipeline

A single versioned Project Manifest is the source of truth. It contains project metadata, brief, audience, language, source provenance and rights; content outline/objectives/pages/sections/activities/assessments/translations; storyboard scenes/shots/timing/narration/subtitles/transitions; HTML routes/pages/components/interactions; 3D scene graph/assets/geometry/materials/environment/camera/animations/interactions; audio/video tracks/render profiles; output artifacts; QA results, approvals, revisions, and audit data.

The existing `scene-manifest.json` is a small demonstration only. Evolve it through explicit versioned schemas and migrations; do not let a solar-system-specific demo define the platform contract.

Pipeline:
1. **Ingest** — briefs, documents, URLs, images, audio, existing HTML, and assets.
2. **Understand** — classify intent/output family and extract constraints/evidence.
3. **Plan** — propose outline, pages, scenes, shots, asset needs, and output targets.
4. **Generate** — create structured content and design tokens.
5. **Build** — render HTML and assemble Three.js scenes from the manifest.
6. **Narrate** — create voiceover/subtitles and align cues.
7. **Render** — render video through worker infrastructure from the shared timeline.
8. **Validate** — schema, content, accessibility, links, responsive, performance, visual, media, and rights checks.
9. **Revise** — update specific nodes and invalidate only dependent outputs.
10. **Release** — package HTML/assets; publish video to an authorized YouTube channel; verify remote state and persist final URLs.

## 4. Delivery sequence and acceptance gates

### Phase 0 — Product contract and UX foundation
- [ ] Replace subject-specific demo framing with universal studio navigation and neutral project creation.
- [ ] Establish design system, workspace layout, AI assistant surface, and responsive behavior.
- [ ] Define output families and capability registry (HTML, learning, 3D, video, publishing).
- [ ] Define versioned Project Manifest schemas, compatibility, and migrations.
- [ ] Record architecture decisions for rendering, storage, queues, auth, and integrations.
**Exit:** no IPA-specific default or hardcoded lesson data in generic creation; UX and architecture agree.

### Phase 1 — Universal HTML generation
- [ ] Typed content/page/component schema and structured generation.
- [ ] Component registry, themes/design tokens, semantic page renderer, routing, interactions, and safe assets.
- [ ] Preview, responsive viewport, editing/revisions, project versioning, and export package.
- [ ] Standalone HTML when feasible; otherwise portable ZIP/project.
- [ ] Sanitization, CSP strategy, dependency/license inventory, and isolated preview.
**Exit:** unrelated content types export and run independently of admin session with browser tests.

### Phase 2 — Learning content engine
- [ ] Subject/grade/curriculum-agnostic taxonomy and templates.
- [ ] Source ingestion, citations/provenance, objective mapping, and validation.
- [ ] Lessons, worksheets, question sets, quizzes, activities, games, and teacher/student views.
- [ ] Assessment feedback and versioned answer keys.
- [ ] Test multiple subjects, grades, languages, and curricula.
**Exit:** varied learning deliverables generated and validated without hardcoded IPA assumptions.

### Phase 3 — Three.js scene engine
- [ ] Replace hardcoded SceneCanvas with manifest-driven runtime.
- [ ] Typed scene graph, node registry, geometry/material/light/camera/environment factories, and safe asset loading.
- [ ] AI scene planner translating project/storyboard intent into scene manifests.
- [ ] Animation timeline, camera tracks, interactions, hotspots, and synchronized cue events.
- [ ] Import/export supported glTF/GLB and procedural asset generation.
- [ ] Optimization, WebGL fallback, mobile profiles, reduced motion, and resource disposal.
- [ ] Scene editor with natural-language operations and direct controls.
**Exit:** at least six distinct scene families across domains generated from structured prompts; runtime/mobile/performance tests pass.

### Phase 4 — Unified storyboard and video
- [ ] Unified storyboard/shot timeline links content, scene nodes, narration, subtitles, and timing.
- [ ] TTS adapter and audio timeline QA beyond isolated WAV generation.
- [ ] Dedicated asynchronous render queue and worker with progress, retries, cancellation, and resume.
- [ ] Render from shared Three.js scene/storyboard state, not divergent scene descriptions.
- [ ] Compose audio, captions, overlays, transitions; validate duration, playback, and sync.
- [ ] Multiple aspect ratios and quality profiles.
**Exit:** repeatable MP4 from manifest with verified playback, audio, subtitles, timing, and persisted artifacts.

### Phase 5 — YouTube and external tools
- [ ] Secure OAuth lifecycle and encrypted token storage.
- [ ] YouTube channel selection, metadata, resumable upload, processing polling, privacy checks, retry/resume.
- [ ] Persist verified video ID, URL, channel, visibility, and publication state.
- [ ] Attach verified URL to HTML only after remote verification.
- [ ] Canva connector within approved APIs/scopes.
- [ ] Integration registry/adapter and additional providers.
**Exit:** authorized test upload reaches verified remote state; OAuth scopes, refresh, disconnect, and recovery tested.

### Phase 6 — Workspace, security, collaboration, operations
- [ ] Replace single-admin-only model with role-based workspace access.
- [ ] Project sharing, audit, quota/usage, and retention.
- [ ] Transactional database for project/version/job state as needed; private storage for artifacts.
- [ ] Worker observability, dead-letter handling, idempotency, concurrency, and cost controls.
- [ ] Shared rate limiting; serverless in-memory rate limiting is not global.
- [ ] Security, accessibility, mobile, load, backup/restore, and recovery checks.
**Exit:** role/tenant isolation, lifecycle, reliability, cost guardrails, and runbooks pass.

## 5. Cross-cutting acceptance matrix

Every release candidate demonstrates:
- **Breadth:** unrelated website, learning experience, interactive tool, 3D visualization, and video brief created without code changes or hardcoded subject.
- **Manifest consistency:** HTML, 3D, and video use compatible revisions of one canonical Project Manifest.
- **Editing:** revise a specific page, scene, asset, or shot with retained history.
- **Portability:** package contains or correctly references required assets and documents external dependencies.
- **3D quality:** geometry, camera, materials, animation, interaction, performance, fallback, and disposal.
- **Media quality:** playable MP4, correct dimensions/duration, synchronized audio/subtitles.
- **Publishing integrity:** YouTube URL stored only after verified remote state and visibility.
- **Security:** secrets server-side; OAuth least privilege; no private credentials in public output.
- **Evidence:** CI, browser, worker, provider smoke, and deployment checks reported separately.

## 6. Current implementation baseline (not product completion)

Repository inspection showed a React/Vite workspace, a basic hardcoded solar-system Three.js demonstration that does not consume the editable manifest, a sample manifest with structural validation, protected Gemini text/TTS/model adapters, WAV voiceover composition, private Blob-backed assets, durable JSON job records, and single-admin session authentication.

It did not demonstrate a universal HTML exporter, manifest-driven generic Three.js engine/editor, MP4 rendering worker, YouTube OAuth/upload, Canva OAuth, or multi-role workspace. Re-audit before marking items complete. Configured environment-variable names do not prove credential validity. Distinguish implemented code, tested behavior, deployed service, and verified live provider operation.
