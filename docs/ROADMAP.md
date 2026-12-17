# Edu3D Studio — Product Strategy & Execution Roadmap

**Document status:** Product direction and delivery plan  
**Last revised:** 17 December 2026  
**Canonical branch:** `main`  
**Product version baseline:** repository currently reports `0.3.0`; this is not a declaration that the roadmap capabilities are implemented.

> This roadmap defines the intended product and the evidence required to call each capability complete. A roadmap item is not an implementation claim.

## Latest execution status — P0 authorization acceptance (14 December 2026, latest recheck)

**Latest source commit:** `cbce7d51bbea5dae6387393c47d95056f6ac5567` on `main`. GitHub Actions CI **#418** completed **SUCCESS** for this exact commit. Vercel Production deployment `dpl_DuZZJyDjhRwAT9m4g8Vuf1TAu24o` was confirmed **READY**, built from the same commit, and assigned the primary alias `https://edu3d-studio.vercel.app` with no alias error. The Vercel commit status is success.

Fresh anonymous probes against the primary Production alias: `GET /api/auth/session` → HTTP 200 with `authenticated=false`, `identityVerified=false`, `membershipActive=false`, `authorizationAvailable=true`; `GET /api/projects`, `/api/jobs`, and `/api/assets` → HTTP 401. These confirm runtime reachability and anonymous denial only. They do not verify the signed-in owner's browser session.

**P0 disposition:** authorization code hardening, CI, current Production deployment, and anonymous denial are verified. P0 remains **OPEN** for authenticated owner API/dashboard and safe data round-trip evidence; live two-principal cross-workspace/private-Blob denial; and GitHub branch-protection/required-check verification or an explicitly approved governance exception. See section 13.60 for the latest actions and the exact owner tasks.

## Current roadmap control panel — audited 14 December 2026

**Audit target:** `main`  
**Audited source commit:** `b6225d42035efda84267fcbd192a6e8676ebcaee`  
**Latest completed CI evidence:** GitHub Actions run **#402** on this exact commit, conclusion `success`; both `validate` and `browser-e2e` passed.  
**Latest Preview evidence recorded in this roadmap:** deployment `dpl_6A6pkU9jUQU2iAjXxj8p1z1hRPBp` was created for the issuer correction, but the document does not yet record a READY/runtime acceptance result for that deployment. The earlier READY deployment is not proof for the later immutable hostname.  
**Document rule:** this file remains the single source of truth. Historical execution notes below are retained; this control panel and the latest audit addendum govern current priority and status.

### Product status at a glance

| Workstream | Evidence-based status | What is actually established | Next acceptance / blocker |
|---|---|---|---|
| P0 authorization foundation | **IMPLEMENTED / TESTED; DATABASE OWNER MEMBERSHIP BOOTSTRAPPED; BROWSER/API ACCEPTANCE OPEN** | Server-derived principals, Neon Auth JWT verifier, workspace membership resolver, least-privilege Preview DB reader, verified Neon Auth identity/session, and explicitly approved active `owner` membership plus audit event on the existing Neon `main` branch. | Fresh browser sign-in; prove browser-originated bearer JWT is accepted by the current Preview API; confirm `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, `authenticated=true`; verify owner-only dashboard and safe read/write; second-principal cross-workspace IDOR negatives; private Blob ownership; branch ruleset. |
| Platform foundation and CI | **TESTED (CI #402)** | Exact `main` head `b6225d4` passed both `validate` and `browser-e2e` in run #402. Workflow installs using `npm ci`; validation includes API tests, typecheck and production build. | Dependency audit is currently report-only: `npm audit ... || true` means vulnerabilities do not fail CI. Convert this to a blocking policy after reviewing/fixing findings; confirm branch protection and required checks. |
| Universal HTML Studio | **IMPLEMENTED / TESTED (scoped)** | Project Manifest validation/persistence APIs, HTML page/section editing, preview, standalone HTML and multi-file ZIP export are present; browser coverage exists. | Broaden acceptance across at least five materially different output families; complete dedicated preview/sanitization/CSP and accessibility review. |
| Learning Studio | **IMPLEMENTED / TESTED (scoped)** | Structured learning generation/normalization and learner-facing HTML projection are present; browser practice/export paths are covered. | Live Gemini credential/quality test, source traceability, answer-key leakage review, and broader subject/level/language acceptance remain open. |
| Three.js Studio | **IMPLEMENTED / TESTED (automated scope)** | Manifest-driven scene editor, translate/rotate/scale transforms, GLB import, save/revision, ZIP packaging, checksum verification and offline viewer path are covered by prior browser tests. | Representative external GLB with realistic geometry/material/texture complexity; physical GPU/device and touch acceptance. |
| Storyboard / narration | **IMPLEMENTED (partial)** | Storyboard editing and bounded TTS/voiceover-to-WAV APIs exist. | No durable MP4 render worker is established; job JSON persistence is not a queue/worker. |
| YouTube / Canva | **PLANNED / NOT LIVE VERIFIED** | Roadmap and adapter targets are documented; source inspection does not establish OAuth/upload or authorized Canva operations. | Implement only after provider API/scope design; prove real authorized round-trip before exposing as available. |
| Workspace / multi-user | **OWNER MEMBERSHIP BOOTSTRAPPED; MULTI-IDENTITY AUTHORIZATION NOT ACCEPTED** | One verified account has active `owner` membership in the existing `edu3d-studio` workspace; the transaction's `workspace.owner.bootstrap` audit event was verified. Neon Auth global role remains `user`. | Fresh browser/API session acceptance; add a second principal and prove tenant isolation/IDOR protections before claiming multi-user readiness. |
| Production / live services | **NOT LIVE VERIFIED / NOT PRODUCTION DEPLOYED** | CI #402 is green. An explicit owner membership bootstrap was made on Neon `main`; this is not proof of production app deployment or live provider/storage acceptance. The most recent recorded deployment activity is Preview-only. | Verify current Preview deployment and owner session; live Blob project/asset/job smoke tests; live Gemini tests; production deployment evidence and operational recovery evidence. |

## Current roadmap control panel — audited 14 December 2026

**Audit target:** `main`  
**Audited source commit:** `c6f82774da62af999f77b42c1129037ec41c844d`  
**Latest completed CI evidence:** GitHub Actions run **#413** on this exact commit, conclusion `success`; both `validate` and `browser-e2e` passed. The dependency security gate ran blocking `npm audit --audit-level=high` for full and production dependency trees.  
**Latest Preview deployment:** `dpl_5ZDEhZQCqfubVXTHzKvXTVYHAfFp`, READY at `https://edu3d-studio-q4nw4k26r-apphubsite.vercel.app`, built from the audited commit. Preview bundle contains the configured Neon Auth base URL. This new immutable hostname is **not yet** in Neon Auth trusted origins, so browser sign-in from this URL will be rejected until that origin is added.  
**Production target:** Vercel also built the `main` commit as a Production-target deployment. The production frontend bundle does not contain `VITE_NEON_AUTH_URL`; the Neon Auth server variables and least-privilege `DATABASE_URL` are configured only for Preview. Do not treat the production alias as an accepted login environment.  
**Document rule:** this file remains the single source of truth. Historical execution notes below are retained; this control panel and the latest audit addendum govern current priority and status.

### Product status at a glance

| Workstream | Evidence-based status | What is actually established | Next acceptance / blocker |
|---|---|---|---|
| P0 authorization foundation | **IMPLEMENTED / TESTED; LIVE OWNER JWT ACCEPTANCE OPEN** | Neon Auth JWT verifier and workspace membership resolver; active owner membership and bootstrap audit event on Neon `main`; legacy shared-password cookie/login fallback disabled by default; migration endpoint limited to admin of the primary workspace; cross-workspace principal/ownership tests added. | Add exact Preview origin `https://edu3d-studio-q4nw4k26r-apphubsite.vercel.app` to Neon Auth trusted origins; fresh browser sign-in; prove API accepts the browser bearer JWT and reports `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, `authenticated=true`; owner-only dashboard and safe read/write; second real principal IDOR negatives; private Blob ownership. |
| Platform foundation and CI | **TESTED (CI #413)** | Exact `main` head `c6f8277` passed both `validate` and `browser-e2e`; `npm ci`, API helper tests, typecheck, production build and Chromium E2E passed. Full and production dependency audits are now blocking for high/critical vulnerabilities. | Confirm GitHub branch protection / required checks. Repository rulesets endpoint returned an empty list; classic branch-protection status could not be read with the connected GitHub integration (403). |
| API runtime and authorization boundary | **LIVE PREVIEW NEGATIVE TESTS PASS** | Fixed extensionless relative ESM imports across API routes and their server-side AI modules. On the READY Preview deployment, unauthenticated `/api/projects`, `/api/jobs`, `/api/assets`, and `/api/ai/models` each return HTTP 401; `/api/auth/session` returns HTTP 200 with `authenticated=false`. | Authenticated owner bearer-JWT acceptance and real cross-workspace/private-Blob tests remain open. |
| Universal HTML Studio | **IMPLEMENTED / TESTED (scoped)** | Project Manifest validation/persistence APIs, HTML page/section editing, preview, standalone HTML and multi-file ZIP export are present; browser coverage exists. | Broaden acceptance across at least five materially different output families; complete dedicated preview/sanitization/CSP and accessibility review. |
| Learning Studio | **IMPLEMENTED / TESTED (scoped)** | Structured learning generation/normalization and learner-facing HTML projection are present; browser practice/export paths are covered. | Live Gemini credential/quality test, source traceability, answer-key leakage review, and broader subject/level/language acceptance remain open. |
| Three.js Studio | **IMPLEMENTED / TESTED (automated scope)** | Manifest-driven scene editor, translate/rotate/scale transforms, GLB import, save/revision, ZIP packaging, checksum verification and offline viewer path are covered by prior browser tests. | Representative external GLB with realistic geometry/material/texture complexity; physical GPU/device and touch acceptance. |
| Storyboard / narration | **IMPLEMENTED (partial)** | Storyboard editing and bounded TTS/voiceover-to-WAV APIs exist. | No durable MP4 render worker is established; job JSON persistence is not a queue/worker. |
| YouTube / Canva | **PLANNED / NOT LIVE VERIFIED** | Roadmap and adapter targets are documented; source inspection does not establish OAuth/upload or authorized Canva operations. | Implement only after provider API/scope design; prove real authorized round-trip before exposing as available. |
| Workspace / multi-user | **OWNER MEMBERSHIP BOOTSTRAPPED; MULTI-IDENTITY AUTHORIZATION NOT ACCEPTED** | One verified account has active `owner` membership in the existing `edu3d-studio` workspace; `workspace.owner.bootstrap` audit event verified. Neon Auth global role remains `user`. | Fresh owner browser/API acceptance; add a second real principal and prove tenant isolation/IDOR protections before claiming multi-user readiness. |
| Production / live services | **PRODUCTION TARGET DEPLOYED; AUTH ENVIRONMENT NOT ACCEPTED** | Production-target deployment for `c6f8277` is READY, but the production bundle lacks Neon Auth frontend configuration and the server Neon Auth/reader DB environment. Preview deployment is READY with Preview-only configuration. | Keep user login UAT on a Preview origin explicitly trusted by Neon Auth; configure production auth/database environment only as a separately reviewed release step; live Blob/Gemini tests and recovery evidence remain open. |

### Evidence labels used from this revision onward



- **PLANNED** — documented target only.
- **IMPLEMENTED** — code path exists and has passed source review plus applicable build/type checks.
- **TESTED** — named automated test scope passes; this does not imply real provider/device acceptance.
- **LIVE VERIFIED** — real external service/device operation succeeded with traceable evidence.
- **DEPLOYED** — exact commit is confirmed running in the named environment.
- **BLOCKED** — a dependency, missing capability, or acceptance condition prevents closure.

A workstream may carry more than one label where appropriate (for example, IMPLEMENTED / TESTED (scoped)). Never convert a unit test, mock, configured secret name, successful CI, or UI affordance into a LIVE VERIFIED or DEPLOYED claim.

### Revised execution priority

1. **R0 — Authorization and private-resource boundary:** close the single-admin versus resource-ownership gap before multi-user claims or launch.
2. **R1 — Current core acceptance:** complete representative GLB and physical-device acceptance; perform live Blob and Gemini smoke tests; finish HTML security/accessibility review.
3. **R2 — Universal HTML and Learning breadth:** validate multiple unrelated project families and educational contexts with reusable schemas and measurable quality gates.
4. **R3 — Video worker:** design and implement durable queue/worker lifecycle before MP4 claims.
5. **R4 — Publishing integrations:** implement YouTube and Canva only against verified current provider capabilities and real authorization.
6. **R5 — Workspace collaboration and production operations:** after R0, implement workspace roles, isolation, audit, quotas, backup/restore and recovery.

Do not start R3–R5 by treating their UI or metadata endpoints as completed backend capabilities. Parallel work is allowed only where contracts and security boundaries are stable.

---

## 1. Product definition

Edu3D Studio is an **AI-assisted HTML content and learning-material generator with a native Three.js interactive engine**. Its main job is to turn a brief or source material into a finished, attractive, interactive HTML experience that can be previewed, edited, exported, shared, and opened in an ordinary browser.

**HTML is the delivery format. Three.js is the visual/interactive engine.** A project may be a conventional HTML page, a learning module, a simulation, a 3D explainer, a quiz, a presentation-like experience, or a combination. Use Three.js when spatial visualization or interaction improves the material; do not force 3D onto content that is clearer as ordinary HTML. All deliverables should be browser-ready HTML, with a portable ZIP when separate assets are needed.

The primary user is the creator/teacher/author operating the studio. The learner is simply the recipient who opens the exported material. The exported material must not require a student account, student identity, LMS enrollment, assignment service, or a live backend.

**Core workflow:**

**Brief/source material → AI creates structured content and scene data → creator edits HTML/content/Three.js scene → preview → QA → standalone HTML or portable ZIP export.**

The application backend may support creator login, AI provider calls, private project/asset storage, and optional project synchronization. Those are authoring conveniences, not runtime dependencies of exported learning materials. A material that has been exported must continue to work independently of Edu3D Studio, its database, and its authentication service, subject only to clearly declared external assets/services.

### Product principles

1. **Universal by default.** No forced subject, school grade, curriculum, or sample topic in a new project.
2. **One project, multiple outputs.** HTML, 3D, narration, and video derive from compatible revisions of one canonical project model.
3. **Structured generation.** AI produces typed data and assets that application renderers validate; it should not be trusted to inject unrestricted executable code.
4. **Editability and portability.** Users can revise individual parts, retain versions, preview, and export a usable project with its required assets.
5. **Provider honesty.** A connected account, configured variable, or implemented API route is not proof of a successful provider operation.
6. **Evidence-based release.** Implementation, automated test, deployment, and live provider verification are separate states.
7. **Progressive complexity.** A simple HTML project must be quick; advanced scene, timeline, and publishing tools appear when needed.

## 2. Product pillars and capability scope

### 2.1 Universal HTML / web generator — core product

Generate complete, responsive web experiences from a natural-language brief and user-provided materials.

**Output families**
- Websites, landing pages, microsites, portfolios, product showcases, catalogs, and campaign pages.
- Dashboards, internal tools, documentation, reports, interactive articles, and data stories.
- Learning modules, digital textbooks, worksheets, quizzes, assessments, simulations, and learning games.
- Interactive explainers, timelines, maps, presentations, guides, and visual stories.
- 2D/3D interactive experiences when spatial or visual interaction adds value.

**Required capabilities**
- Single-page and multi-page project structure, routes, navigation, semantic HTML, responsive layouts, themes, reusable components, forms, and interactions.
- Design tokens, component registry, asset management, and explicit external dependency inventory.
- Preview at common viewport sizes, content editing, targeted regeneration, revision history, and comparison.
- Export as a self-contained HTML file where feasible, or a portable ZIP/project when assets or multiple files are required.
- Safe rendering and preview isolation; sanitize untrusted content and apply an explicit policy for scripts, embeds, and external resources.
- Accessibility, keyboard navigation, readable typography, metadata, and graceful behavior without WebGL.

**Acceptance:** at least five materially different website/application families can be generated, previewed, edited, exported, and opened independently. No subject-specific code change may be needed to support a new family.

### 2.2 Learning-content generator — first-class vertical, not product boundary

Support subjects, grade bands, curricula, languages, and teaching contexts through configurable metadata and templates.

**Content types:** lesson modules, lesson plans, worksheets, question banks, quizzes, formative checks, tests, flashcards, vocabulary practice, simulations, labs, learning games, presentations, teacher guides, and student-facing experiences.

**Learning workflow**
1. Identify the audience, subject, level, language, curriculum (if supplied), learning goal, and chosen deliverable.
2. Ingest source material and distinguish source-derived facts from generated explanation.
3. Propose objectives, content structure, activities, assessment plan, and storyboard.
4. Generate editable content, examples, diagrams, questions, feedback, narration, and visual assets.
5. Validate factual consistency, source traceability, objective alignment, answer keys, accessibility, and audience suitability.
6. Preview and export the selected format; optionally create a narrated or video version.

Do not invent curriculum alignment or citations. If required source details are missing, expose that limitation rather than silently filling it.

**Acceptance:** tests cover multiple unrelated subjects, grade ranges, languages, and curriculum contexts using the same content engine.

### 2.3 Three.js engine — automatic, data-driven 3D

Three.js is the interactive 3D runtime and authoring foundation. Scene creation should be driven by a typed scene specification and scene graph rather than hand-coded topic-specific demos.

**Scene capabilities**
- Procedural and parametric geometry, primitives, curves, text, particles, instancing, reusable object libraries, and imported glTF/GLB assets.
- Scene hierarchy, transforms, environment, background, lighting, shadows, cameras, camera paths, and composition.
- PBR materials, textures, transparency, shader effects, environment maps, and controlled post-processing.
- Object, camera, skeletal, and morph animation where supported; keyframes, easing, transitions, and event cues.
- Orbit/pan/zoom, object selection, labels, hotspots, tooltips, guided tours, measurement, sequencing, and guided interactions.
- Domain adapters for science, mathematics, geography, history, architecture, engineering, biology, chemistry, physics, product visualization, data visualization, and storytelling.
- Asset validation, attribution, optimization, compression, caching, and portable packaging.
- Responsive quality levels, GPU capability checks, frame budgets, lazy loading, instancing, reduced motion, cleanup/disposal, and graceful fallback.

**Automatic scene workflow:** infer whether 3D is appropriate; propose scene concepts; generate a typed scene graph; validate node types, references, asset sources, and interaction definitions; render; allow natural-language and direct-manipulation edits.

**Safety boundary:** generated scene specifications are data. Do not execute arbitrary AI-generated JavaScript in the main application context. Any code sandbox must be isolated, permission-limited, resource-limited, and treated as untrusted.

**Acceptance:** at least six distinct scene families across different domains are generated from structured briefs and pass visual, interaction, mobile, fallback, performance, and cleanup tests.

### 2.4 Storyboard, narration, and video generator

A single editable storyboard/timeline should connect page content, 3D scene states, shot framing, narration, subtitles, transitions, and timing.

**Capabilities**
- Storyboard-to-shot plan, duration, camera movement, overlays, titles, transitions, pacing, and shot order.
- Three.js frame rendering from the same scene/project revision.
- TTS and user-supplied audio, voice selection, pronunciation review, cue alignment, and subtitle tracks.
- Landscape, portrait, and square output profiles, configurable resolution, frame rate, and duration.
- Preview, render job state, progress, cancellation, retry, resumability, artifact storage, and final QA.
- MP4 export plus required sidecar files; validate playability, dimensions, duration, audio, captions, and synchronization.

**Infrastructure constraint:** sustained media rendering belongs in a dedicated worker/queue with durable job state. Do not treat short-lived Vercel request functions as a long-running render process. Keep job submission/status APIs separate from worker execution.

**Acceptance:** generate a repeatable MP4 from a versioned project, verify playback and synchronization, and persist the result with checksums and metadata.

### 2.5 YouTube and external integrations

**YouTube target**
- OAuth connect/disconnect and token refresh with least-privilege scopes.
- Show the authorized channel identity and let the user select the destination channel where supported.
- Configure metadata and visibility; support resumable upload and upload progress.
- Poll processing status and verify the remote video ID, URL, channel, visibility, and final state before recording success.
- Handle revoked consent, expired tokens, quota limits, upload interruptions, and retry without duplicate publishing.

Do not attach a YouTube URL to generated project HTML until the remote upload has been independently verified.

**Canva target**
- Build only against currently authorized APIs and scopes.
- Define the exact supported import/export operations before presenting them as available.
- Treat Canva as a connected asset/design workflow, not as a replacement for the native HTML/Three.js editor.

**Additional providers**
- AI model registry for text, structured output, image, speech, and future media generation.
- Adapter-based integrations for storage, GitHub/source export, and other approved tools.
- Integration registry with real connection status, scope explanation, test, disconnect/revoke, audit history, and capability-level availability.
- Store tokens securely server-side; never expose provider secrets in generated HTML or browser bundles.

**Acceptance:** each provider capability has a documented API/scope dependency, automated adapter tests, and a successful authorized live smoke test before it is labeled live/verified.

## 3. Target user experience and information architecture

The application should present a unified creative studio:

1. **Home / Project Dashboard** — recent projects, create action, templates, output status, asset shortcuts, and usage.
2. **Create Project** — natural-language brief, source uploads/URLs, intended audience, language, optional curriculum, output goals, style, and publishing preferences. Start domain-neutral.
3. **AI Studio / Content Architect** — interpreted brief, clarifying constraints, recommended formats, outline, generation plan, and source/provenance view.
4. **Storyboard** — editable sections, pages, scenes, shots, narration, subtitles, timing, transitions, and objectives.
5. **HTML Studio** — page/route tree, layout and component editing, source view, responsive preview, interaction inspector, and export.
6. **3D Scene Studio** — scene viewport, hierarchy, asset browser, properties, materials, lighting, camera, animation timeline, interaction editor, and performance indicators.
7. **Video Studio** — shot timeline, audio/narration, subtitles, preview, render settings, and render queue.
8. **Asset Library** — images, models, fonts, audio/video, generated assets, licence/attribution metadata, and reuse.
9. **Integrations** — AI providers, YouTube, Canva, storage, GitHub, and other adapters with genuine state and scopes.
10. **QA & Publish** — content, links, accessibility, responsive, performance, media, licence, package, and provider checks.
11. **Settings / Workspace Admin** — users/roles when implemented, permissions, usage, quotas, audit, security, and retention.

**UX rules**
- The first task is creating or opening a content project; do not make student or LMS administration part of the creator journey.
- Do not hardcode one subject, grade, or demo scene into generic project creation.
- Make HTML the default output; offer Three.js scene creation as a natural part of the editor when the content benefits from it.
- Keep editing approachable: content, scene, assets, preview, and export should be the primary work surfaces.
- Hide advanced controls until needed, without removing expert access.
- Keep generation, save, preview, export, and failure states visible and honest.
- Do not add student login, learner identity, assignments, remote attempts, or grading services to the core product. Interactive practice and quiz feedback may run locally in the exported HTML.

## 4. Canonical Project Manifest and system architecture

### 4.1 One canonical data contract

Create a versioned **Project Manifest** as the source of truth. It should model:

- Identity: project ID, schema version, title, brief, owner/workspace, timestamps, locale.
- Audience and constraints: audience, level, language, optional curriculum, objectives, style, output targets.
- Sources: uploads/URLs, provenance, extracted claims, citation references, rights, attribution, and processing state.
- Content: outline, pages, sections, components, activities, assessment items, answer keys, feedback, and translations.
- HTML: routes, page tree, design tokens, reusable components, interactions, and referenced assets.
- 3D: scene graph, node types, transforms, geometry, materials, lights, cameras, animations, interactions, and asset references.
- Storyboard/video: scenes, shots, timing, camera tracks, narration cues, subtitle tracks, audio, transitions, and render profiles.
- Artifacts: file references, format, checksums, revision, storage state, and export metadata.
- Lifecycle: generation jobs, validation results, approvals, version history, publication records, and audit events.

Use explicit schema versions, validation, compatibility rules, and migrations. Do not treat the current solar-system `scene-manifest.json` as the platform contract.

### 4.2 Pipeline and artifact dependencies

1. **Ingest:** validate briefs, files, URLs, and assets; apply limits and provenance.
2. **Understand:** classify intent, constraints, audience, source facts, and output family.
3. **Plan:** produce the outline, page tree, storyboard, scene proposals, asset needs, and output graph.
4. **Generate:** create structured content, design tokens, scene data, and metadata.
5. **Build:** render semantic HTML and assemble 3D scenes from validated manifest data.
6. **Narrate:** generate or ingest audio and align captions/cues.
7. **Render:** create video from the same project/timeline revision via worker.
8. **Validate:** schema, content, links, accessibility, responsive behavior, runtime, media sync, performance, and rights.
9. **Revise:** update targeted nodes; invalidate and rebuild only dependent outputs.
10. **Release:** package outputs; publish only through authorized integrations; verify remote state and persist results.

Every generated artifact must identify the manifest revision it was built from. Stale artifacts should be marked and rebuilt when dependencies change.

### 4.3 Suggested logical boundaries

- **Web application:** project workspace, editor surfaces, preview, and user actions.
- **Application API:** authentication, project/version operations, generation orchestration, assets, integration connections, and job status.
- **AI orchestration:** provider adapters, structured response validation, prompt/version tracking, retries, quotas, and usage accounting.
- **Render/runtime layer:** HTML renderer, Three.js runtime, asset pipeline, and isolated previews.
- **Media worker:** durable asynchronous video rendering, composition, and artifact persistence.
- **Persistence:** relational project/version/job metadata plus private object storage for binary assets/artifacts.
- **Integration adapters:** YouTube, Canva where permitted, AI services, and future tools.

These are logical boundaries; do not introduce infrastructure or packages until repository fit, operational cost, security, and deployment limits are assessed.

## 5. Existing code baseline and evidence policy

The last repository baseline inspection recorded:
- React 19, Vite 7, TypeScript, and Three.js `^0.182.0`.
- A hardcoded solar-system Three.js canvas that did not yet consume the editable manifest.
- A small sample manifest and structural JSON validation.
- Protected Gemini text, model-discovery, and TTS routes.
- Voiceover composition to WAV, private Blob-backed assets, and durable Blob-backed JSON job records.
- Single-admin session authentication.
- No demonstrated universal HTML export/package pipeline, generic manifest-driven scene editor/runtime, durable MP4 worker, YouTube OAuth/upload, Canva integration, or multi-role workspace in that inspected baseline.

This baseline must be re-audited against `main` before each implementation phase. It is a snapshot, not a statement about future commits.

### Required status labels

Every capability in project tracking and release notes must use one of these evidence levels:

| Status | Meaning | Minimum evidence |
|---|---|---|
| Planned | Described in roadmap/design | No implementation claim |
| Implemented | Code path exists | Code review and type/build checks |
| Tested | Behavior covered and passing | Automated tests with named scope |
| Deployed | Specific commit is running in target environment | Deployment ID/URL and commit |
| Live verified | Real end-to-end external operation succeeded | Timestamped provider result and persisted state |

A configured environment variable, mock response, unit test, UI button, or successful HTTP request alone does not imply live verification. Report blockers explicitly.

## 6. Delivery roadmap and dependency order

The sequence below prioritizes a usable HTML product before advanced media. Parallelize only workstreams with stable contracts; avoid building video and publishing on top of an unversioned project model.

### Phase 0 — Re-audit and product foundation

**Work**
- Re-audit `main`, existing API routes, data contracts, storage, authentication, tests, and current CI.
- Record a capability inventory using the status labels above.
- Define user journeys and domain-neutral project creation.
- Define Project Manifest schema v1, validation, revision identifiers, and migration policy.
- Define output-family registry and acceptance fixtures.
- Establish UX shell, responsive layout, design tokens, and navigation.
- Record decisions for persistence, previews, job orchestration, asset rights, and security.

**Exit gate**
- No generic flow defaults to IPA/grade 6 or solar system.
- Manifest schema and test fixtures are versioned.
- Architecture and UX use the same project/output concepts.
- Baseline build, typecheck, and test results are recorded.

### Phase 1 — Usable universal HTML MVP

**Work**
- Create and persist projects and revisions.
- Implement typed page/component schema, component registry, and design tokens.
- Implement multi-page and single-page HTML rendering with safe interactions.
- Add source ingestion for the supported initial file/URL types.
- Add preview, responsive viewports, focused editing, undo/revision history as feasible.
- Add portable HTML/ZIP export with assets and dependency report.
- Add content sanitization, preview isolation, CSP strategy, and dependency/licence inventory.

**Exit gate**
- Generate, edit, preview, export, download, and independently open at least five varied project types.
- Automated browser tests cover navigation, responsive layout, key interactions, and export integrity.
- A failure or unsupported feature is shown clearly and does not produce a false success state.

### Phase 2 — Learning engine

**Work**
- Add configurable educational metadata and template registry without hardcoded subject assumptions.
- Add source provenance and citations where supported by supplied sources.
- Add objective mapping, lesson structure, question/answer/feedback schemas, and answer validation.
- Add worksheet, quiz, question bank, learning game, and teacher/student output presets.
- Add bilingual/multilingual content handling and level-appropriateness checks.

**Exit gate**
- Multiple subjects, levels, and language combinations pass content and answer-key validation.
- Source-based generation shows which claims are supported by the supplied source.
- Generic HTML generation remains unaffected.

### Phase 3 — Manifest-driven Three.js engine

**Work**
- Replace the hardcoded canvas with manifest-driven scene loading.
- Add typed node registry and factories for geometry, materials, lights, cameras, environment, animation, and interactions.
- Add AI scene planning and schema validation.
- Add GLB/glTF import, asset validation, optimization, and attribution.
- Add timeline, camera animation, hotspots, selection, and guided interactions.
- Add editor operations (natural-language and direct controls).
- Add mobile quality tiers, WebGL capability checks/fallback, performance budgets, reduced motion, and resource disposal.

**Exit gate**
- Six or more scene families in different domains generated from structured briefs.
- Scene round-trip (edit → save → reopen) preserves supported data.
- Tests cover core interactions, mobile fallback, performance limits, and resource cleanup.
- AI output cannot run unrestricted code in the application.

### Phase 4 — Unified storyboard and MP4 rendering

**Work**
- Implement storyboard/shot schema linked to content and scene revisions.
- Connect narration, audio cues, subtitles, camera tracks, and shot timing.
- Establish durable render queue and dedicated worker execution.
- Add frame rendering, composition, MP4 encoding, retry, cancellation, resume, and artifact checksums.
- Add preview and configurable quality/aspect-ratio profiles.
- Add render observability, concurrency limits, and cost controls.

**Exit gate**
- Repeatable MP4 generated from a known manifest revision.
- Automated media tests validate codec/container, dimensions, duration, audio presence, subtitle timing, and playback.
- Worker restart/retry does not corrupt or duplicate project artifacts.

### Phase 5 — YouTube and external publishing

**Work**
- Implement OAuth lifecycle, token encryption, refresh, disconnect/revoke, and least privilege.
- Add account/channel identity and destination selection.
- Add resumable upload, metadata, visibility, progress, processing status, and recovery.
- Verify remote video state before marking upload complete or attaching URL to HTML.
- Evaluate Canva's supported authorization and operations before enabling its connector.
- Add integration adapter contracts and provider status UI.

**Exit gate**
- Authorized test upload is verified remotely and stored with video ID, URL, channel, and visibility.
- Revocation, expiry, interruption, quota/error, and retry paths are tested.
- Canva is labeled available only for operations proven against its current API/scope.

### Phase 6 — Workspace, collaboration, and production hardening

**Work**
- Introduce workspace and role-based access only with a clear permission matrix.
- Add project sharing, audit history, usage/quota tracking, and retention controls.
- Harden relational persistence, private storage, backup/restore, and lifecycle cleanup.
- Add global rate limits, idempotency, job concurrency, dead-letter handling, and observability.
- Complete security, accessibility, mobile, load, recovery, and operational runbooks.

**Exit gate**
- Workspace isolation and role permissions pass negative as well as positive tests.
- Restore/recovery and job lifecycle are demonstrated.
- Operational cost, quota, retention, and failure behavior are visible and documented.

## 7. Release gates and regression matrix

Each release candidate must pass the relevant checks below; report each category separately.

| Area | Required evidence |
|---|---|
| Build and types | Clean production build and TypeScript checks |
| Unit/contract | Manifest schema, validation, API contracts, adapters |
| Browser E2E | Create → generate → edit → preview → export workflows |
| Breadth | Unrelated website, report, learning activity, and interactive experience |
| Manifest integrity | All artifacts identify compatible manifest revision |
| HTML safety | Sanitization, preview isolation, CSP, external dependency checks |
| Learning quality | Objective alignment, source traceability, assessment/answer consistency |
| 3D | Scene loading, interaction, mobile fallback, performance, disposal |
| Video | MP4 playback, duration, dimensions, audio/subtitle sync, retry/resume |
| Integrations | OAuth lifecycle, provider response, remote-state verification |
| Security | Authorization, secret handling, storage access, tenant isolation |
| Deployment | Commit-to-deployment mapping and environment smoke test |
| Live state | Verified provider-side result, never inferred from local tests |

Do not claim 100% completion based on unit tests alone. Publish the exact tested scope, skipped checks, and unresolved blockers.

## 8. OSS and dependency adoption policy

Open-source editors and libraries are candidates, not automatic dependencies. Evaluate each by:
- License and obligations for hosted/commercial use, including dependencies and editor components.
- Maintenance, release cadence, security history, and maturity.
- Compatibility with React/Vite and the pinned Three.js version.
- Scene/asset formats, import/export fidelity, and ability to map to the canonical Project Manifest.
- Bundle size, performance, accessibility, mobile behavior, and browser support.
- Isolation model for scripts/plugins and data imported from untrusted sources.
- Whether it can be embedded as a library/component or is only a standalone application.

Prefer small interoperable building blocks over adopting an entire editor that creates a separate project format. Pin versions and run compatibility tests before integration. Do not adopt proof-of-concept or restrictive-license software into the core without explicit review.

Three.js evolves frequently; maintain a deliberate upgrade policy, inspect migration notes, and test the app before changing the pinned version. Do not update the dependency simply because a newer release exists.

## 9. Risks, dependencies, and mitigations

| Risk / dependency | Impact | Mitigation / release rule |
|---|---|---|
| Project model changes late | HTML, 3D, and video diverge | Stabilize versioned manifest and migrations before parallel output work |
| AI returns malformed or unsafe output | Broken project or code execution | Structured output, schema validation, escaping, sandboxing, bounded retries |
| Large assets and media exceed server limits | Failed uploads/renders | Direct/private object storage and worker processing; enforce size/type limits |
| Long video render exceeds request lifetime | Partial or lost output | Durable queue and independent worker |
| Provider OAuth, scopes, quota, consent | Publishing cannot complete | Treat as external dependency; show connection state and actionable errors |
| Licensing and attribution unclear | Legal/product risk | Asset provenance and licence checks before export/publish |
| WebGL/device variation | 3D failures on mobile/older devices | Capability detection, quality profiles, fallback, device tests |
| API keys share provider quota | Rotation does not multiply quota | Track provider/project quota; rate-limit and expose usage |
| Scope grows before MVP | No usable end-to-end product | Complete universal HTML vertical slice before advanced 3D/video integrations |
| False completion status | Users trust non-working features | Evidence-level status labels and separate test/deploy/live verification |

## 10. Immediate execution backlog

The next implementation pass should begin with an evidence-based re-audit, not a broad rewrite or dependency installation.

| Priority | Work item | Deliverable | Blocking dependency |
|---|---|---|---|
| P0 | Re-audit current `main` | Current file/API/test/capability inventory and CI state | Repository access |
| P0 | Project Manifest v1 | Typed schema, validator, fixtures, version strategy | None |
| P0 | Domain-neutral project flow | Create project and choose output family | Manifest basics |
| P1 | Universal HTML vertical slice | Generate → edit → preview → export | Manifest + renderer |
| P1 | Project persistence/revisions | Save/reopen and artifact lineage | Data model/storage decision |
| P1 | Secure preview and export | Sanitization, isolation, dependency report | Renderer |
| P2 | Learning content adapters | Learning schemas and validated templates | Manifest/content model |
| P2 | Scene runtime proof | One manifest-driven 3D scene, edit/save/reopen | Scene schema |
| P3 | Storyboard and narration alignment | One timeline across content and audio | Stable project revision model |
| P3 | Video worker proof | Small repeatable MP4 render with durable status | Worker infrastructure |
| P4 | YouTube publishing proof | OAuth → resumable upload → remote verification | Authorized credentials/scopes |
| P4 | Canva/integration evaluation | API/scope/licence feasibility report | Provider access |

### First vertical slice definition

The first usable release is deliberately narrower than the final vision:
1. Create a neutral project from a brief.
2. Choose a website, report, or learning-content output.
3. Generate a structured manifest and validate it.
4. Render semantic responsive HTML.
5. Edit text/sections and regenerate a targeted portion.
6. Preview safely at desktop and mobile sizes.
7. Export an independent HTML file or ZIP with assets.
8. Reopen the project and preserve its revision/artifact references.

This vertical slice proves the platform's core promise before adding expensive video and publishing infrastructure.

## 11. Definition of done

A feature is done only when:
- The user journey is implemented, not a placeholder.
- Inputs and outputs are typed, validated, and version-aware.
- Authorization and data access are enforced server-side.
- Failure, retry, and empty states are handled honestly.
- Unit/contract tests and appropriate browser or integration tests pass.
- Documentation and operational notes match the implementation.
- Its evidence status is recorded (Implemented, Tested, Deployed, Live verified).
- The feature does not break existing project formats or unrelated output families.

A phase is not complete until its exit gate is supported by reproducible evidence. Unknowns remain explicit blockers; they are not silently marked complete.

---

**Roadmap ownership rule:** update this file whenever product scope, phase order, acceptance criteria, or a material dependency changes. Keep this as the canonical roadmap; add supporting documents only when a concrete implementation or operations need requires them.


## 12. Execution log and blocker register — 13 December 2026

This section records changes actually committed after the roadmap revision. It is an evidence snapshot, not a claim that the product phases are complete.

### 12.1 Changes committed to `main`

| Workstream | Change | Evidence / current status |
|---|---|---|
| Project Manifest | Added `src/domain/project-manifest.ts` with schema version 1.0.0 and stricter nested validation for sources, pages, sections, Three.js scenes, storyboard, artifacts, dates, and output targets. | Implemented; validator tests added. |
| Project persistence | Added authenticated private Blob API for create/read/list/update, immutable revision snapshots, optimistic concurrency checks, and revision history retrieval. Added UI save and save-revision actions. | Implemented in code; CI and live storage verification pending. |
| Legacy compatibility | Added migration adapter from the current Scene Manifest shape into Project Manifest v1. | Implemented; automated test added, CI pending. |
| HTML rendering | Added a typed manifest-driven, script-free HTML renderer with escaped content and a small responsive design system. | Implemented; automated security/render tests added, CI pending. |
| HTML Studio UI | Added a first HTML Studio panel with output-family selection, project brief, sandboxed preview, and standalone HTML download. | Implemented; browser/E2E behavior not yet verified. |
| HTML Studio AI generation | Added authenticated Gemini JSON generation endpoint, output normalization/limits, and UI action to generate and review page drafts. | Implemented; automated normalization tests and CI #128 passed. Live Gemini provider smoke test not yet performed. |
| Three.js lifecycle | Updated the existing demo to use `renderer.setAnimationLoop` and dispose scene geometries, materials, textures, and renderer on cleanup. | Implemented; runtime/device behavior not yet browser-verified. |
| Documentation | This execution log and blockers are maintained in this canonical roadmap. | Updated with this commit. |

**Relevant commits**
- `f202463a4f8d69881b4848d259d015425d569563` — Project Manifest v1.
- `6e9c77e1279bd540b42a346e7294e95a830d1500` — manifest migration and validation tests.
- `6560df62f9573f2cfe66241bf1ec1a502b60385f` — HTML renderer.
- `8aea91e4f166ba8d50cef150cc335882946d997c` — HTML renderer tests.
- `a6aaae4417fada4847074f7fe5a79fb587e634e9` — HTML Studio UI.
- `29e14583f429b7675c5a688b118aa19d6664f080` — integrated HTML Studio in the app.
- `d1fc3388c04d9a62ef9a79fd7de2510948efd442` — responsive HTML Studio styles.
- `e9f919c6bd096d5d473b811abbcebf7d6f5741e9` — Three.js animation loop and cleanup.
- `c22efeefbe041239837640718142ebab423deaef` — HTML form typography correction.
- `4ce493967857188398e952a301afb51c659a600b` — type-safe HTML escaping.

### 12.2 CI state

- Previous documentation-only commit `5bdfc1e` passed CI run #101.
- New implementation changes triggered several runs. Runs #107–#109 were cancelled by the workflow's `cancel-in-progress` concurrency policy as subsequent commits arrived.
- Run #112 was cancelled before starting jobs. Run #113 failed at dependency installation because npm returned a 404 for a Rollup tarball; this was not the final blocker because the next run installed dependencies successfully.
- Run #114 installed dependencies successfully but failed in the test stage: 28 of 29 tests passed. The failing HTML renderer test exposed an ESM module-resolution issue because the renderer imported the TypeScript module without the `.ts` extension.
- Fixed the import path in the next commit. The next CI run must confirm tests, typecheck, and build.
- Workflow concurrency has been changed to a dedicated v2 group with `queue: max`, so pending validations are retained instead of replacing each other. This configuration itself still needs CI verification.

Do not mark the new manifest, project persistence, or HTML renderer as Tested until a complete CI run succeeds.

### 12.3 Open blocker register

| ID | Blocker / gap | Impact | Resolution required | Owner / dependency |
|---|---|---|---|---|
| B-01 | Private Project Manifest CRUD, revision history, project library, and an authenticated legacy-job migration endpoint/UI are implemented. The migration operation has not been executed against the live Blob store, and concurrent-write/live persistence behavior remains unverified. | Existing jobs with a compatible legacy scene manifest can be migrated by an admin action after deployment; actual production data migration is not claimed. | Run the migration in an authenticated deployed environment, reconcile migrated/skipped counts, verify private Blob read/write and ETag conflicts, and audit the result. | Application/backend + deployed Blob credentials |
| B-02 | Structured Gemini page generation and a separate targeted section-regeneration endpoint/UI are implemented and covered by CI source checks. No live Gemini call has been performed in this work session. | Drafting and focused regeneration are available in code, but provider credentials, quota, latency, and generated quality remain unverified live. | Run an authorized live smoke test, add provider usage telemetry and targeted failure/retry metrics, and evaluate generated output quality. | AI gateway + provider credentials |
| B-03 | Route-aware multi-file static website output and ZIP export are implemented. Routes are emitted as nested index.html files with relative navigation; ZIP integrity tests now parse the archive and verify file contents. Referenced private media/assets are not yet copied into the bundle. | HTML-only multi-page sites can be exported as portable ZIPs; projects that depend on separately stored assets or interactive runtime dependencies may still be incomplete. | Add asset resolution/packaging, external dependency manifest, and browser-hosted package acceptance tests. | HTML compiler + asset pipeline |
| B-04 | Page/section editor supports add/remove/edit/reorder, list editing, undo history, local draft recovery/autosave, and save/revision flows. Storyboard shots also participate in local draft recovery. | The authoring workflow is substantially implemented and source/CI checked; browser acceptance and cloud autosave are not yet proven. | Add browser E2E for edit → recover → save → reopen → preview/export, and decide whether to promote local draft recovery to server-side autosave. | Frontend + project persistence + browser QA |
| B-05 | Manifest-driven Scene Studio now edits primitive/light nodes, transforms, rotation speeds, camera position/FOV, background, roughness/metalness/emissive parameters, and imports private GLB assets into the scene manifest. Project save/reopen carries the scene. | Core scene editing and GLB loading code exist; gizmo transforms, advanced material workflows, larger asset limits, and browser/device verification remain open. | Add TransformControls/gizmo editing, improve asset import limits/feedback, and validate private GLB loading and scene persistence in a real browser. | Three.js engine + asset pipeline |
| B-06 | SceneCanvas now surfaces WebGL context-lost/restored status and disposes scene resources on cleanup. | This is code-level handling only; actual context recovery, WebGL compatibility, mobile performance, and GLB rendering are not browser/device verified. | Add browser/device acceptance, forced context-loss testing, and mobile profiling. | Browser QA |
| B-07 | Storyboard timeline editing is implemented with shot order, duration, scene association, narration, and JSON export. No durable MP4 render worker/queue or final encoder is implemented. | Users can author a video plan but cannot render a production MP4 from the project. | Provision a dedicated worker/queue and private output storage; implement deterministic scene capture, narration/audio/subtitle composition, encoding, retries, cancellation, and media validation. | External worker infrastructure + storage credentials |
| B-08 | YouTube OAuth, channel selection, resumable upload, and remote verification are absent. | No real YouTube publishing. | Verify API project/consent/scopes, implement secure OAuth/token lifecycle, upload, processing poll, and authorized live smoke. | User/provider credentials + backend |
| B-09 | Canva connector is not implemented or live-verified. | Canva workflows unavailable. | Confirm current API eligibility/scopes and exact supported operations, then implement and test adapter. | Canva application access |
| B-10 | Workspace roles and project sharing are not implemented; current authentication is single-admin. | No multi-user/collaborative workspace. | Define permission matrix, persistent identity/workspace model, server-side authorization, and negative isolation tests. | Identity/data architecture |
| B-11 | No automated browser/E2E test currently proves HTML editing, ZIP download, GLB import, project persistence, or storyboard workflows. | CI typecheck/build and pure-function tests do not prove browser interactions, downloads, WebGL, or private API flows. | Add browser CI for HTML edit/save/export, sandbox isolation, WebGL fallback, and GLB upload/load. | Browser CI + deployed test environment |
| B-12 | CI #175–#182 passed across the learning normalizer fix, lesson-to-HTML export, project persistence, worksheet/game/question-bank activity types, tests, README, and roadmap. Each completed validation included API helper tests, TypeScript typecheck, and Vite build. | Latest documented main commit is CI-verified; browser/E2E and live-provider behavior remain separate gates. | Keep CI green and add browser/E2E plus provider smoke tests. | GitHub Actions |
| B-13 | Structured learning artifact generation is implemented for objectives, lessons, activities (explanation, example, practice, reflection, quiz, worksheet, question-bank, simulation, game), and assessment questions. Learning content can be saved in the Project Manifest, exported as JSON, and rendered into HTML pages without exposing answer keys. | The core teacher-facing artifact pipeline exists in code; dedicated worksheet layouts, interactive student player, automatic marking/feedback, adaptive practice, and cross-curriculum quality evaluation are not complete. | Add activity-specific layouts and question-bank/worksheet formats, student runtime and scoring/feedback, and curriculum/grade test suites; verify Gemini live. | Learning product + AI gateway + browser QA |

### 12.4 Updated execution order

1. **Stabilize Phase 0:** finish CI #111, refine Project Manifest validation, add schema fixtures and explicit legacy migration tests.
2. **Complete HTML vertical slice:** browser tests, safe preview, editable page sections, project save/reopen, multi-page export and asset packaging.
3. **AI structured generation:** connect brief analysis and schema-constrained page generation to the existing server-side AI gateway.
4. **Three.js v1:** scene schema, manifest-driven runtime, generic object factories, import/asset validation, and editor operations.
5. **Storyboard and media:** unify scene/content timeline, then prove a durable worker with a small MP4.
6. **Publishing and integrations:** YouTube OAuth/upload/verification first; Canva only after API/scope feasibility is confirmed.
7. **Workspace and release hardening:** role-based access, audit, quotas, recovery, browser/accessibility/performance tests.

Parallel work is allowed only where contracts are stable: HTML renderer tests, Three.js schema design, and provider feasibility research can proceed independently; project persistence and manifest revision rules must be settled before multiple editors write project state.

### 12.5 Current release statement

At this point, Edu3D Studio has an initial universal Project Manifest contract and a first script-free HTML export path in code. These are **Implemented, pending CI and browser verification**. The product is not yet a complete universal AI generator, generic 3D studio, MP4 generator, YouTube publisher, Canva-connected application, or multi-user production workspace. No Vercel deployment or live provider operation is claimed by this execution log.


### 12.6 Follow-up implementation — 13 December 2026

- Added authenticated `/api/projects` endpoints for create, current read, list, revision update, and revision history retrieval using private Blob storage.
- Revision writes use immutable snapshot paths; updates require the caller's expected revision and use the current Blob ETag to reject concurrent overwrites.
- Added frontend persistence helpers and HTML Studio actions for initial save and subsequent revision saves.
- Strengthened Project Manifest validation for HTTPS sources, internal page paths, unique page/section identifiers, list content, safe theme colors, scene references, storyboard durations, and artifact references.
- Added tests for unsafe source URLs, duplicate paths, invalid storyboard durations, malformed list sections, and invalid accent values.
- Fixed the HTML renderer's Node ESM import path after CI #114 identified it. This correction is pending a complete CI run.
- The CI workflow now uses a versioned concurrency group and queues pending runs. No Vercel deployment or live Blob operation has been performed.


### 12.7 Project library UI

- Added a private-project list in HTML Studio with reload and open actions.
- Opening a project restores its title, brief, output family, project ID, creation timestamp, current revision, and revision history.
- Added a new-project action so a user can switch away from the currently loaded project without overwriting it.
- This UI is implemented in source; browser interaction and authenticated Blob persistence remain unverified until browser/host testing is available.


### 12.8 CI correction — project reopen state

- Run #116 confirms all 31 automated tests passed.
- Typecheck found one UI typing issue: TypeScript inferred the initial UUID state as a UUID template-literal type, while the persisted project ID is a general string.
- Changed the state declaration to explicitly use `string`; this is a type-level correction, not a runtime behavior change.
- Await the next CI run before marking the project library UI as tested.


### 12.10 Three.js runtime verification state

- The solar-system sample is now data in `src/data/demo-three-scene.ts`; the reusable renderer consumes a `ProjectScene` object.
- The runtime supports a basic typed scene graph and time-based node rotation.
- A validator test now covers valid graph input and parent-cycle rejection.
- CI for this scene-graph change is pending. Browser WebGL rendering, context-loss recovery, mobile performance, and import/export remain unverified.


### 12.11 Legacy migration compatibility correction

- CI #118–#120 identified that the legacy migration adapter still emitted the old minimal scene shape after the scene graph schema became stricter.
- Updated the migration output to include a valid camera, background, and empty node list while preserving the legacy `sceneType`.
- This preserves metadata without inventing geometry that was not present in the old manifest.
- Next CI run must verify the compatibility test and the new scene graph validation test.


### 12.12 AI HTML draft pipeline and test correction

- Added a server-side Gemini endpoint `/api/ai/generate-project` that requests JSON-only page structure and rejects invalid model output before returning a Project Manifest.
- Added output normalization with limits for page count, section count, path safety, list lengths, and allowed section types. The HTML renderer continues to escape all text and never executes model-supplied scripts.
- Added an HTML Studio action to request an AI draft, review its generated pages, then save or export.
- CI #124–#125 exposed one assertion mismatch only: the test expected lowercase `path halaman`, while the validation message began with uppercase `Path halaman`. The validation message has been normalized to lowercase.
- CI #123 previously passed all 32 tests, TypeScript typecheck, and Vite production build for the manifest-driven Three.js runtime. AI generation is not yet CI-verified; runs #126–#127 are queued/pending at this update.


### 12.13 CI and AI generator verification update — 13 December 2026

- CI #123 passed: 32/32 tests, TypeScript typecheck, and Vite build for the generic scene graph runtime.
- CI #128 passed: 34/34 tests, TypeScript typecheck, and Vite build for the structured AI page-output validator and Gemini generation endpoint.
- CI #129 passed: 35/35 tests, TypeScript typecheck, and Vite build for multi-page HTML anchor navigation.
- The AI endpoint is implemented, but no live Gemini generation has been executed through the production deployment in this work session. Do not mark provider integration as Live verified.
- Multi-page HTML rendering now includes anchor navigation within one standalone document. This is not yet a multi-file website export or ZIP package.


### 12.14 Latest CI checkpoint — 13 December 2026

- Run #129: **SUCCESS**.
- Automated tests: **35 passed, 0 failed**.
- TypeScript: **PASS**.
- Vite production build: **PASS**.
- Verified commit: `8b93978982a56990fadabdde841da267eda6ebb1`.
- This is source/CI verification only. No Vercel deployment, browser-session acceptance test, or live Gemini API call is claimed.

### 12.15 HTML Studio editor milestone — 13 December 2026

- Added a first visual page and section editor directly to HTML Studio.
- Page operations: add page, select page, edit title and internal path, reorder pages, and remove a page while retaining at least one page.
- Section operations: add/remove/reorder section; edit section type (hero, heading, paragraph, callout, list), title, body, and list items (one per line).
- Editor state remains in the canonical Project Manifest page structure; the existing save/revision, sandbox preview, and standalone HTML export paths consume the same page data.
- Added responsive styling for the page toolbar, page fields, section cards, and section controls.
- CI #131 passed for the main editor implementation; #132 passed the list-editor newline correction; #133 passed editor styling; #135 passed page/section ordering; #136 passed reorder-control styling. All five runs passed dependency installation, API helper tests, TypeScript typecheck, and Vite build.
- A follow-up correction normalizes list editor newline parsing, and a styling-only commit follows it. CI runs #132 and #133 were still pending/in progress when this checkpoint was written; verify them before asserting the latest main head is green.
- B-04 is narrowed, not closed: drag/drop ordering is not implemented (only explicit up/down ordering is available); undo/autosave or draft recovery, richer component controls, and browser workflow verification remain open.
- No deployment, live Blob storage test, live Gemini call, MP4 rendering, YouTube publishing, or Canva operation is claimed.

**Editor commits**
- `6bf9ac3cc7686ff3fb56014273181a0346f059d3` — page and section editor.
- `d3b78a7d5f06d2d1d6607eb38ff7d987dfccaf4a` — list-editor newline correction.
- `6d61e52819f73e70dd04d6d801cbc4ad9bde964f` — page/section editor styling.
- `fbb9fed161c6643cddd7b5ec347d6f4ce2188ce9` — explicit page and section ordering.
- `8ab741d6aead27c61723b67c53335578d62c6a5b` — reorder-control styling.

### 12.16 Editor ordering and latest CI checkpoint — 13 December 2026

- Added explicit up/down ordering controls for pages and sections. Ordering updates the page array/section array in the Project Manifest, so preview and export use the chosen order.
- Added disabled states at the first/last positions and responsive styling for section action controls.
- CI #135 passed the page/section ordering code; CI #136 passed the associated styling. Both runs completed API helper tests, TypeScript typecheck, and Vite build successfully.
- Latest implementation commit: `8ab741d6aead27c61723b67c53335578d62c6a5b`.
- The HTML authoring blocker is reduced further but remains open for undo, draft recovery/autosave, richer editing controls, and real-browser workflow verification.
- No deployment or live provider operation is claimed.
### 12.17 Expanded HTML, 3D, video-planning, AI, and migration milestones — 13 December 2026

**Implemented in source**
- HTML multi-file export: `renderProjectSiteFiles` emits one route file per page, relative route navigation, and a README; `createStoredZip` builds a dependency-free ZIP archive with path validation and a 50 MiB total payload limit.
- HTML Studio: page/section editing and ordering, local draft recovery/autosave, undo for page/section changes, standalone HTML export, and website ZIP export.
- AI Studio: targeted section regeneration is implemented as an authenticated Gemini endpoint and per-section UI action. It preserves section type and passes output through the existing strict generated-page normalizer.
- Three.js Scene Studio: node creation/editing, transforms, camera position/FOV, background, material controls, WebGL context status, and private GLB upload/load using the authenticated asset API.
- Video planning: storyboard shots can be created, edited, reordered, deleted, linked to the current scene, assigned a duration and narration, and exported as JSON. Storyboard data is included in the Project Manifest and local draft recovery.
- Legacy migration: added an authenticated migration endpoint and HTML Studio action to copy compatible legacy job Scene Manifests into Project Manifest v1 without deleting the original jobs. The action skips existing project IDs and invalid/incompatible records.
- README refreshed to describe current capabilities and verification boundaries.

**CI evidence at this checkpoint**
- CI #158: SUCCESS — ZIP archive structure/content tests, storyboard reference tests, API helper tests, typecheck, and Vite build.
- CI #159: SUCCESS — authenticated legacy migration endpoint included in typecheck/build.
- CI #160: SUCCESS — migration client service included in typecheck/build.
- CI #161–#165: queued/pending at the time of this checkpoint; verify before claiming latest main head is green.
- Earlier CI failures #138–#152 were caused by a route-relative test expectation, duplicate test declarations, GLB registry validation, and a TypeScript narrowing issue. Corrections were committed; do not treat those failed runs as green.

**Remaining external/runtime blockers**
- No Vercel deployment was performed. Private Blob project persistence, legacy migration execution, live Gemini generation/regeneration, and authenticated GLB fetch still need deployed runtime verification.
- Multi-file ZIP currently packages generated HTML routes and README, not private media/source assets or arbitrary third-party runtime dependencies.
- No MP4 render worker/queue/encoder exists; storyboard authoring is not video rendering.
- YouTube OAuth/upload and Canva authorization remain unimplemented and require provider app configuration, scopes, and credentials.
- Multi-user workspaces remain unimplemented; the app still uses single-administrator authentication.
- Browser E2E, WebGL/device acceptance, and production deployment verification remain open.

**Relevant implementation commits**
- `a029d19b68ac075a85bb5eba2bbe86395869d663` — initial multi-file site/ZIP export and Scene Studio editor base.
- `32576748c3e1bab10110adfc25b6564279e45294` — route export, ZIP archive utility, and first scene editor integration.
- `2de4cf08d269afc056ac3dd3a3f636fa2d0938b0` — targeted section regeneration endpoint.
- `2633b3cb99a93eff5e47354e69bbf59e96d597a0` — scene material controls and WebGL context status.
- `a2ced5446efe02a089f7bb52f1373e9423c931c5` — private GLB import pipeline foundation.
- `d186bc0c8a4ad3c97b77f644b7b8482e4eb8c973` — storyboard timeline editor.
- `5fad1e776464ef2c5d5ace39c50943cb01c40161` — authenticated legacy-job migration endpoint.
- `8bfa004817a7b87b866d4365d1bfed957c6b8fa4` — README capability/verification refresh.

**Release statement:** The repository now has substantially more authoring functionality, but it is not a production-complete universal content/video platform. Only features with successful CI are CI-verified; no live provider, Blob, browser, or deployment verification is claimed.
### 12.18 Structured learning generator milestone — 13 December 2026

- Added an optional structured `learning` artifact to Project Manifest v1: subject, grade, curriculum, language, objectives, lessons, activities, and assessment questions.
- Added bounded AI output normalization for multiple-choice, short-answer, and true/false questions. Multiple-choice answer keys must match one of the supplied options; true/false answers are constrained to Benar/Salah.
- Added authenticated `/api/ai/generate-learning` and a frontend service. The endpoint asks Gemini for JSON-only output and validates the result before returning it.
- Added Learning Content Architect UI fields for subject, grade, curriculum, and audience; teachers can generate, inspect, and export the learning artifact as JSON.
- Added activity types for explanations, examples, practice, reflection, quizzes, worksheets, question banks, simple simulations, and learning games.
- Generated lessons and assessment prompts are converted into HTML pages for standalone HTML/ZIP export. Correct answers and explanations remain in the teacher-facing learning artifact and are not included in learner-facing HTML pages.
- Learning artifacts are included in local draft recovery and Project Manifest saves/revisions.
- CI #168 passed the new manifest schema; #169 passed learning output normalization; #170 passed the authenticated generator endpoint; #171 passed the client service; #172 passed the UI; #175 passed the normalizer test import correction; #176 passed learning-to-HTML export. CI #173/#174 failed because the new test referenced an unimported normalizer; #175 corrected the import.
- CI #177, #178, #179, #180, #181, and #182 all completed successfully. Each run passed API helper tests, TypeScript typecheck, and Vite build. Latest verified roadmap commit: `4f6065989d30a000d2bc7f7b6fb95042877c123b`.

**Learning scope still open**
- This is a teacher-facing lesson/activity/assessment artifact pipeline, not a complete LMS or interactive student player.
- Worksheet/question-bank/game activity types currently share a bounded generic activity content structure; specialized printable layouts, interactive game mechanics, question bank filters, automatic scoring, rubrics, and adaptive feedback remain to be implemented.
- No live Gemini call or curriculum-specific quality evaluation is claimed.

**Relevant learning commits**
- `ac9aa1024683f911d51455e004abdf914bb9aa64` — Project Manifest learning artifact schema.
- `16c4f329192128c6b3c55953e9dfd582ecc0c429` — learning output normalizer.
- `ea14c7818cdb4640522224cb05ba487ce430a878` — authenticated learning generator endpoint.
- `531b784287aae2a69cf64ebe72923635367b5e10` — Learning Content Architect UI.
- `922a5b247492a04c93d4d8bcd35f42fb20ae9386` — learning-to-HTML rendering.
- `e7f0824232de541201d6aae85216cb9f2f21071a` — worksheet, question-bank, simulation, and game activity types.

**Release statement:** Edu3D Studio now includes a structured learning artifact generator in source, in addition to HTML, 3D scene, and storyboard authoring. Production readiness remains blocked by live provider/storage verification, browser E2E, MP4 rendering infrastructure, publishing integrations, and multi-user identity.
### 12.19 Latest CI closure — 13 December 2026

- CI #180: SUCCESS — worksheet, question-bank, simulation, and game activity type support.
- CI #181: SUCCESS — learning normalizer tests covering worksheet and game activity types.
- CI #182: SUCCESS — roadmap update.
- CI #175–#182 are green after correcting the missing learning-normalizer test import in earlier runs #173/#174.
- Latest verified commit: `4f6065989d30a000d2bc7f7b6fb95042877c123b`.
- Verification includes API helper tests, TypeScript typecheck, and Vite production build. It does not include browser E2E, live Gemini, live Blob migration, WebGL/GLB browser testing, MP4 rendering, YouTube, Canva, or deployment.

## 12.20 Marathon blocker-closure execution plan — 13 December 2026

**Execution baseline:** `main` at `d4f219e7185540974e2dcf038f794d7ef73ab084`; CI #183 is green. This section supersedes any ambiguous interpretation of the older milestone notes for the current closure effort. Work remains on `main`; no Vercel deployment is authorized by this plan.

### 12.20.1 Status and closure rules

The blocker register below is an execution register, not a claim that work has already passed. Each item must be marked **Implemented**, **Tested**, **Live verified**, or **Blocked external** using the evidence policy in section 5. “Code merged” is not equivalent to a successful external operation. All test runs must record commit SHA, workflow URL, test scope, and result.

| Blocker | Scope | Execution order | Exit evidence | External dependency |
|---|---|---:|---|---|
| B-01 | Private Blob persistence, revision/ETag behavior, legacy migration | 1 | Authenticated CRUD/revision tests; dry-run report; migration idempotency; live storage smoke test when runtime credentials are available | Blob runtime credentials and deployed runtime |
| B-02 | Gemini page generation, learning generation, section regeneration | 1 | Contract tests plus authorized live smoke tests for each endpoint; schema validation and safe failure behavior | Valid Gemini key/quota |
| B-03 | Portable ZIP including referenced assets and dependency manifest | 2 | Archive integrity, path traversal rejection, asset inclusion, relative-path correctness, offline open test | None for local/static assets; external URLs remain external unless fetched safely |
| B-05 | Scene direct manipulation with TransformControls | 2 | Transform persistence tests; selection/transform interaction browser tests | Browser/WebGL test runtime |
| B-06 | WebGL context lifecycle and device fallback | 2 | Context loss/restore, resize, cleanup, reduced capability/fallback browser tests | Browser/device coverage |
| B-07 | Durable MP4 rendering pipeline | 3 | Worker integration test renders a playable MP4; media metadata and A/V sync verified | Worker host, queue, encoder, durable storage |
| B-08 | YouTube OAuth/channel/upload | 5 | Authorized test-channel upload; remote video ID/channel/privacy/status verified | Google Cloud OAuth client, consent configuration, authorized test account, quota |
| B-09 | Canva integration | 5 | Supported API capability matrix and authorized import/export smoke test | Canva developer app/API access and credentials |
| B-10 | Multi-user workspace and role isolation | 6 | Cross-tenant authorization matrix and isolation tests | Identity/session design and persistence |
| B-11 | Browser end-to-end coverage | 1 | Playwright tests for create/edit/save/reopen/export/3D/storyboard/learning core flows | CI browser installation |
| B-13 | Student learning player, scoring and feedback | 4 | Student-facing rendering, safe answer-key handling, deterministic scoring, feedback and persisted attempts | Persistence for durable learner records |

### 12.20.2 Work packages and implementation sequence

**WP-01 — Establish reliable regression gate (B-11, B-01, B-02)**
- Re-check the current `main` tree, package scripts, workflow definition, and current CI head before changing files.
- Add Playwright configuration and deterministic fixtures without requiring production secrets.
- Cover project create/edit/save/reopen/export, learning preview, storyboard edits, and scene editor interaction.
- Add API contract tests for authentication, invalid payloads, provider errors, Blob failures, and concurrency conflicts.
- Separate local/mock contract tests from explicitly tagged live smoke tests.
- Do not run legacy migration against production data until a dry-run report is reviewed and idempotency is demonstrated.

**WP-02 — Portable project package and 3D editor (B-03, B-05, B-06)**
- Resolve manifest asset references against an explicit asset registry; reject traversal, unsupported schemes, oversized files, and untrusted redirects.
- Package local assets under a stable project-relative directory and rewrite references in generated HTML.
- Emit a dependency/attribution manifest; external resources must be clearly listed rather than silently claimed offline.
- Add selection and TransformControls for translate/rotate/scale; write changes back to the canonical scene graph and preserve undo/revision behavior.
- Cover context loss/restoration, renderer disposal, resize, WebGL unavailable, and mobile/reduced-quality fallback.

**WP-03 — Durable media rendering (B-07)**
- Keep request handlers short: enqueue job, return durable job ID, expose status/cancel/retry.
- Define worker contract, idempotency key, retry policy, timeout/resource budgets, and job lease/heartbeat.
- Render version-pinned storyboard frames; compose audio, narration, captions and transitions.
- Store output and metadata privately; verify MP4 container, codec, duration, dimensions, audio presence and subtitle sidecars.
- Do not report production-ready until a real worker environment is configured and an actual playable MP4 is produced.

**WP-04 — Learning experience (B-13)**
- Separate teacher authoring/answer-key view from student delivery.
- Render activity types through dedicated safe components: explanation, worked example, practice, reflection, quiz, worksheet, question bank, simulation and game.
- Define attempt schema, deterministic grading for supported item types, feedback rules, progress and retry behavior.
- Never expose correct answers in student HTML before submission; add tests that inspect rendered output and API payloads.
- Clearly label free-response/manual-review items that cannot be reliably auto-scored.

**WP-05 — External integrations (B-08, B-09)**
- Build provider adapters and mocked contract tests first.
- YouTube: OAuth state/PKCE, least-privilege scopes, encrypted server-side token storage, refresh/revoke, resumable upload, processing poll and duplicate prevention.
- Canva: verify current API availability and allowed product use before implementing; only expose capabilities supported by the authorized API.
- No credentials, OAuth secrets, or access tokens may be committed to source control or browser bundles.
- Without authorized app credentials and test accounts, mark the integration **Blocked external**, not complete.

**WP-06 — Multi-user and tenant isolation (B-10)**
- Define workspace, membership, role and project ownership data model.
- Enforce authorization on every project, revision, asset, job and integration endpoint; do not rely on UI hiding.
- Add owner/admin/editor/viewer/student capability matrix and deny-by-default checks.
- Add cross-workspace IDOR tests and audit events for sensitive operations.
- Preserve existing single-admin behavior during migration; do not silently convert or expose existing private data.

### 12.20.3 Parallelization and integration policy

- WP-01 owns CI/test configuration and is the initial gate.
- WP-02 and WP-04 may proceed in parallel after the manifest/asset/learning contracts are frozen.
- WP-03 may build its worker interface in parallel, but integration waits for versioned storyboard and asset contracts.
- WP-05 is adapter-first and must not block local product functionality.
- WP-06 is a separate security-sensitive workstream; schema and authorization changes require dedicated regression coverage.
- Commit directly to `main` as requested. Avoid simultaneous writes to the same file; serialize shared-file integration and re-check the branch head before each write.
- Do not deploy to Vercel unless explicitly instructed.

### 12.20.4 Release gates

1. **Code gate:** typecheck, unit tests, API contract tests and production build pass.
2. **Browser gate:** Playwright core journeys pass in CI; browser/WebGL failures are reported separately by capability.
3. **Package gate:** exported ZIP integrity and offline behavior pass with included local assets; external dependencies are listed.
4. **Provider gate:** Gemini, Blob, YouTube and Canva each have separately recorded live smoke-test evidence or an explicit external blocker.
5. **Media gate:** worker produces a playable MP4 from a pinned project revision and output is verified.
6. **Learning gate:** teacher/student separation, scoring, feedback and answer-key protection pass.
7. **Security gate:** multi-user cross-tenant tests, asset authorization and token handling pass.
8. **Release gate:** docs, CI evidence, known limitations and deployment decision are recorded. No deployment occurs as part of this roadmap update.

### 12.20.5 Current baseline — do not overstate

At the start of this execution plan:
- Latest verified main commit is `d4f219e7185540974e2dcf038f794d7ef73ab084`.
- CI #183 (`49100195971`) completed successfully with API helper tests, TypeScript and Vite production build.
- The existing code includes project manifest, HTML editing/export, learning artifact authoring, scene authoring/GLB pipeline, storyboard authoring and a legacy migration endpoint.
- CI #183 does not prove Playwright browser behavior, live Blob persistence/migration, live Gemini generation, offline ZIP media completeness, TransformControls behavior, WebGL device recovery, MP4 rendering, YouTube/Canva connectivity, or multi-user isolation.
- No production deployment is part of this execution and no external credentials are assumed to exist.

**Completion policy:** update this section after each work package with commit SHA, CI run, named tests, external smoke-test evidence, and remaining blockers. Never change a blocker to closed solely because an implementation file or UI control exists.

## 12.21 Marathon execution log — 13 December 2026

This log records actual repository changes after the 12.20 plan. It does not close blockers unless the stated evidence gate is met.

### Completed code changes

- Roadmap execution plan committed as `e046ad31bd6ed43fb185592f49b4156da751ff8e`; CI #184 passed (run `49101227207`).
- ZIP writer now accepts `string | Uint8Array` entries and copies binary payloads without text re-encoding. Commit `a10ea7d3ffd7f3979f487e5fd2b2b69af3d3b025`; CI #185 passed (run `49101300417`).
- Added a binary-preservation test for non-UTF8 bytes in ZIP output. Commit `de7f4b713a77a42739be16d47b42d915e4f73ea8`; CI #186 passed (run `49101314217`).
- Added `@playwright/test`, a Chromium Playwright configuration, and a protected-login-shell browser smoke test. Commits: `e616ed6eb996caf61425fce481b309391a6fa6d8`, `145907541c25a6e78d96227bf1324fd128aa44f4`, `c31d32ae7093fd734c9d91988466056fc57df2b6`.
- CI workflow now has a separate Chromium browser E2E job. Commit `8f99a350163ccaef476348486022866b548c08b1`; workflow run `49101361080` was queued at the time this log was written. Do not mark browser E2E tested until this run completes successfully.

### Blocker status after these changes

| Blocker | Updated status | What remains |
|---|---|---|
| B-01 | Implemented, not live verified | Authenticated Blob CRUD/revision and migration dry-run/live smoke test |
| B-02 | Implemented, not live verified | Gemini provider smoke tests for all three generation endpoints |
| B-03 | Partial implementation | Binary ZIP primitive is ready and tested; collect/authorize assets, rewrite references, dependency/attribution report and offline browser test remain |
| B-05 | Open | TransformControls direct manipulation and browser tests not implemented |
| B-06 | Implemented in runtime code, not browser/device tested | Real context loss/restore and device/fallback tests |
| B-07 | Open / external infrastructure | Durable worker, queue, encoder and playable MP4 output |
| B-08 | Blocked external | OAuth app, consent and authorized YouTube test channel |
| B-09 | Blocked external | Canva developer API access and credentials |
| B-10 | Open / architecture and security work | Workspace identity, role enforcement and cross-tenant tests |
| B-11 | Partial implementation | Initial Chromium smoke test added; core editor workflows and authenticated test fixtures remain |
| B-13 | Partial implementation | Teacher authoring exists; student player, durable attempts, scoring and feedback remain |

### Important verification boundary

CI #184–#186 passed the existing API helper tests, TypeScript typecheck and Vite build, including the new ZIP binary test. They did not verify real Blob/Gemini credentials, browser behavior, GLB/WebGL, MP4 rendering, YouTube, Canva, or multi-user authorization. The Playwright workflow is a new gate and its result must be recorded separately.

### Next execution order

1. Confirm CI #187–#190 and correct any Playwright workflow/configuration failures.
2. Expand Playwright coverage to editor and export workflows using deterministic authenticated test fixtures; do not weaken production authentication for tests.
3. Implement manifest asset registry/asset packaging and safe relative URL rewriting.
4. Implement scene selection and TransformControls with manifest synchronization.
5. Implement student player and scoring/attempt model.
6. Define worker deployment contract and build media worker separately from short-lived API handlers.
7. Complete provider adapters only when authorized external credentials are supplied; otherwise keep them visibly blocked.
8. Implement workspace/role authorization only with a complete cross-endpoint access matrix.

All future status changes must include commit SHA and a passing test or live smoke-test reference. No Vercel deployment has been initiated.

## 12.22 Further marathon progress — 13 December 2026

### Additional implementation

- **B-03 — GLB asset package inclusion:** website ZIP export now fetches each referenced private scene asset through the authenticated `/api/assets?id=...` endpoint, preserves the binary bytes, and includes `scene/scene-manifest.json`, `scene/assets-manifest.json`, and `scene/ASSETS.txt`. Asset registry paths are relative to the scene directory. Commits: `36d158e15f7cfbbe3c051df2c89e07a5e7b03636`, `d8d41bbec88c047832ffefa34968d460ad6b4118`, `79ee69a7db8aa350e09c17b37b14f0416c2b10c4`.
- **B-05 — Scene gizmo:** added click selection and Three.js `TransformControls` with translate/rotate/scale modes; transform values are written back to the scene manifest when dragging ends. Commits: `6270219040c0b0b4b232615dc97e2f2613a2a962`, `3e46ac88153e5d20244979765c12d195d3cd54e0`, `cccd33bc34d8a8974b04e43cefad60673c9026df`. A TypeScript event typing issue was found in CI and corrected in `c47c6eefee02e1606bb2c2b4460a6449b50d94f9`. The fix still requires a green CI run and real browser/WebGL interaction test before B-05 can be called tested.
- **B-11 — Browser coverage:** the protected login smoke test passed in CI #190 (run `49101361080`); the authenticated HTML editor/preview smoke test passed in CI #192 (run `49101550321`). The editor test was expanded to exercise translate/rotate/scale mode selection in commit `4d76945bed2a097ccb48c7c6fe9bee2fe6460595`; its workflow result is pending.

### CI evidence and correction history

- CI #191 passed (run `49101435293`), including the browser smoke job.
- CI #192 passed (run `49101550321`), including the authenticated HTML editor and preview browser test.
- CI #193 passed (run `49101649942`), including API helper tests, typecheck and build after GLB package inclusion.
- CI #194 passed (run `49101726251`), including typecheck/build and browser smoke test after asset-path correction.
- CI #195–#197 exposed a TypeScript issue in the TransformControls event and, on an earlier intermediate commit, the not-yet-wired SceneStudioPanel props. The final mainline correction is commit `c47c6eefee02e1606bb2c2b4460a6449b50d94f9`; CI #199 and later head verification must be checked before claiming green status.
- The new transform-mode browser assertion is in commit `4d76945bed2a097ccb48c7c6fe9bee2fe6460595`; CI #200 is the relevant verification run.

### Updated blocker classification

| Blocker | Current classification | Remaining acceptance evidence |
|---|---|---|
| B-01 | Code implemented; live storage unverified | Authenticated live Blob CRUD/revision and migration dry-run/idempotency |
| B-02 | Code implemented; live provider unverified | Gemini page, learning and section-regeneration smoke tests |
| B-03 | ZIP and GLB inclusion implemented; partial | Live private-asset download, offline package open, media completeness and dependency report |
| B-05 | Gizmo implementation present; verification pending | Green current-head CI plus real WebGL select/drag/rotate/scale and manifest persistence test |
| B-06 | Runtime recovery code present; verification pending | Real context loss/restore and browser/device fallback test |
| B-07 | Not implemented as durable production pipeline | Worker/queue/encoder host and verified playable MP4 |
| B-08 | External blocker | Google OAuth client, consent and authorized YouTube test account |
| B-09 | External blocker | Canva API access, developer app and credentials |
| B-10 | Not implemented | Workspace/role schema, endpoint enforcement and cross-tenant test matrix |
| B-11 | Partial and improving | Expand beyond smoke tests to save/reopen/export, assets, GLB and full learning flows |
| B-13 | Partial | Student player, durable attempts, scoring, feedback and student/teacher data separation |

**Current-head rule:** At the time this section is written, do not infer the result of CI #199 or #200 from earlier runs. Re-check their final conclusions and jobs before release. No Vercel deployment or external provider operation has been performed.

## 12.23 Verified checkpoint after TransformControls correction — 13 December 2026

- **CI #199** passed on commit `c47c6eefee02e1606bb2c2b4460a6449b50d94f9` (run `49101946940`). API helper tests, TypeScript typecheck, Vite build, and browser E2E job all succeeded. This verifies the corrected TransformControls event typing and the connected SceneStudioPanel props.
- **CI #200** passed on commit `4d76945bed2a097ccb48c7c6fe9bee2fe6460595` (run `49102063711`). It includes the expanded Playwright check that switches the gizmo mode between translate, rotate and scale, in addition to the login/editor/preview smoke tests.
- The intermediate CI #195–#198 failures were from commits before the final event-type correction; they are retained in the log for traceability and are superseded by the green current implementation checks above.
- The documentation-only CI run for this checkpoint is separate and must not be treated as a replacement for #199/#200.

### Updated verified status

| Blocker | Verified state as of this checkpoint |
|---|---|
| B-03 | ZIP binary support and private GLB packaging code pass typecheck/build. Live private asset retrieval and independent/offline 3D package verification remain open. |
| B-05 | TransformControls code and translate/rotate/scale mode UI are implemented; #199 and #200 pass. Actual pointer selection, gizmo dragging, transform persistence after reload, and WebGL/device coverage are not yet covered by browser tests. |
| B-11 | Playwright login, authenticated editor, preview, and transform-mode selector checks pass. Full save/reopen, private asset, export-download, and learning workflows remain to be added. |

**Do not close B-03, B-05, or B-11 completely until the remaining acceptance evidence above is produced.** The current verified commits are code/CI evidence only; no Vercel deployment, live Blob operation, Gemini provider smoke test, MP4 render, YouTube/Canva connection, or multi-user test was performed.


## 13. Full audit reconciliation and marathon execution plan — 13 December 2026

This section records the repository audit performed against `main` at commit
`25b6c7e3ebdd2f65dc4cdf0c20ae22637c1ec033`. It supplements sections 12.20–12.23
and preserves the historical execution log. It does not retroactively upgrade
older implementation claims to live-verified status.

### 13.1 Audit baseline and evidence

- Canonical branch: `main`; no new branch is part of this execution.
- Latest inspected source commit: `25b6c7e3ebdd2f65dc4cdf0c20ae22637c1ec033`.
- CI #202 (run `49102358395`) completed successfully. Both `validate` and
  `browser-e2e` jobs passed for the roadmap checkpoint.
- CI #199 and #200 also passed. Their browser coverage verifies login shell,
  authenticated editor/preview smoke path, and translate/rotate/scale mode
  selection. It does not establish actual pointer drag, persisted transform
  after reload, GLB offline execution, or device WebGL recovery.
- Repository status inspection reported a failing Vercel status context with
  a build-rate-limit upgrade URL. GitHub Actions success and Vercel deployment
  status are distinct. No Vercel deployment is authorized in this plan.
- No open pull request or open issue was returned by the audit query.
- Audited code/documentation includes README, ARCHITECTURE, ROADMAP,
  AI_GATEWAY, Project Manifest and AI normalizers, HTML renderer, ZIP writer,
  scene components, project/assets/jobs/auth APIs, AI/TTS endpoints, package
  scripts, Playwright configuration/specs, and GitHub Actions workflow.

### 13.2 Reconciled product capability matrix

Use the evidence labels defined in section 5. The following is the audit state,
not an assertion of production readiness.

| Capability | Audit status | Verified evidence | Remaining gap |
|---|---|---|---|
| Project Manifest v1 | Implemented / tested | Typed structure and validation tests | Schema evolution, provenance, asset/output lifecycle and migration compatibility |
| HTML renderer | Implemented / tested | Safe text escaping, standalone HTML and multi-file route tests | Rich component registry, forms/interactions, responsive QA, accessibility, browser-opened export |
| HTML Studio | Implemented / partially tested | Page/section editing, reorder, draft recovery/undo per roadmap, browser smoke | Full create/edit/save/reopen/download journey, richer visual controls and route UX |
| ZIP writer | Implemented / tested | ZIP structure, path rejection, binary byte-preservation tests | Full project asset/dependency inclusion and extracted offline open |
| Private GLB packaging | Implemented / partially tested | Authenticated asset fetch path and binary packaging code | Live private asset fetch and offline scene load verification |
| Three.js Scene Studio | Implemented / partially tested | Scene editor and gizmo-mode UI checks | Actual pointer selection/drag, transform persistence/reopen, GLB lifecycle and device testing |
| WebGL lifecycle | Implemented / unverified | Runtime context status/recovery code recorded in prior audit | Context loss/restore and fallback browser/device tests |
| Project persistence | Implemented / unverified | Private Blob API and revision/ETag code | Authenticated live create/read/update/history, race/idempotency, recovery and operational smoke |
| Asset persistence | Implemented / unverified | Private Blob APIs and binary upload path | Live access control, integrity, limits, ownership and expiry/retention tests |
| Gemini generation | Implemented / unverified | Protected endpoints and strict normalizers | Live provider tests, output-quality fixtures, quotas, usage and retry behavior |
| TTS/voiceover | Implemented / unverified | WAV/SRT helpers and protected endpoints | Live generation, persisted playable asset, long-job behavior and subtitle sync |
| Learning authoring | Implemented / tested | Learning artifact schema/normalizer and teacher-facing authoring | Specialized activity experiences, curriculum/source quality and student-safe delivery |
| Student player | Not complete | Learning HTML export exists | Dedicated learner UI/API, answer-key separation, scoring, attempts and progress |
| Video rendering | Not implemented as durable pipeline | Storyboard/voiceover authoring | Queue, dedicated worker, encoder, resumability, valid MP4 and A/V QA |
| Multi-user | Not implemented | Single-administrator session | Workspace, memberships, roles, ownership and cross-tenant enforcement |
| YouTube | External / not implemented | Roadmap target only | OAuth, channel identity, resumable upload, processing and remote verification |
| Canva | External / not implemented | Roadmap target only | Confirmed API capability matrix, app authorization and live operation |
| Production deployment | Not verified | No deployment performed in this audit | Vercel rate-limit resolution and deployment acceptance |

### 13.3 Additional audit findings and engineering controls

1. **Legacy and canonical scene models:** `src/services/manifest.ts`
   validates a legacy learning/scene manifest while
   `src/domain/project-manifest.ts` defines the current project contract.
   Keep the legacy validator only for import/migration compatibility. New
   features, APIs, and editors must use Project Manifest v1. Add explicit
   adapter tests; do not silently mutate or remove legacy records.

2. **Single-admin versus multi-user boundary:** current authenticated project,
   asset, job, and AI APIs are administrator-scoped. This is not tenant
   authorization. Do not add a role selector or UI-only workspace switch as
   a substitute. Model workspace and ownership, then enforce them on every
   resource endpoint before enabling real multi-user access.

3. **Learning answer-key exposure:** the teacher artifact contains
   `correctAnswer` and explanation values. Student delivery must be generated
   by an explicit server-side projection that strips keys before submission.
   Grading must happen server-side against the authoritative artifact.
   Add tests that inspect API responses and generated student HTML for answer
   leakage, including nested activity questions.

4. **HTML execution boundary:** the current static renderer escapes project
   text and emits script-free HTML. Preserve this safe baseline. Interactive
   components require a reviewed component registry and isolated preview;
   never concatenate model-generated executable JavaScript into the host app.
   Add CSP/preview-origin tests before accepting arbitrary scripts or embeds.

5. **ZIP offline completeness:** binary ZIP support and GLB packaging are
   source-level milestones, not proof of an offline-complete project. The
   package builder must resolve referenced assets through an allowlisted asset
   registry, verify returned bytes against recorded checksums, rewrite only
   known local references, include license/attribution and dependency reports,
   and reject path traversal, unsupported schemes, oversized payloads and
   untrusted redirects. Extract and open the package in a browser without an
   authenticated app session.

6. **Revision and artifact provenance:** each artifact must name the exact
   manifest revision and input checksums. Saving a revision must not leave
   a current pointer referencing partially written revision data. Add
   failure-injection/race tests around revision write, current-pointer update,
   and ETag conflict. Never run an unreviewed legacy migration against live
   user data.

7. **Provider operations:** mock contract tests are separate from live smoke
   tests. Record provider, model, operation, timestamp, request correlation,
   outcome, persisted asset/job identity and sanitized error classification.
   Secrets and tokens must remain server-side. Do not expose provider keys or
   tokens in `VITE_*`, generated HTML, browser storage or logs.

8. **Rendering infrastructure:** do not run long MP4 encoding inside short-lived
   API routes. API submits a version-pinned idempotent job; a separate durable
   worker acquires a lease, heartbeats progress, checkpoints/retries safely,
   handles cancellation, and writes validated artifacts to private storage.

9. **CI reliability:** keep unit/contract/typecheck/build and browser E2E as
   separate jobs. Use deterministic fixtures; do not weaken production
   authentication to make Playwright pass. Add artifact retention for useful
   screenshots/traces on failure, but do not store secrets or personal data.

### 13.4 New cross-product blocker B-12

B-12 is the **Universal Product Acceptance Matrix**. It is a cross-cutting
release blocker, not a replacement for B-01–B-11 or B-13.

Scope:
- Five web/product families: website/landing page, portfolio/catalog,
  dashboard/report, documentation/interactive article, and learning module.
- Six distinct 3D scene families across multiple domains, as specified in
  section 2.3.
- At least two languages and unrelated subject/audience fixtures for learning.
- Generate, validate, edit, preview, persist, reopen, export and independently
  open representative artifacts.
- Negative cases: malformed AI JSON, unsupported asset references, unsafe
  URLs, missing assets, stale revisions, failed providers and offline mode.

Exit evidence: a committed fixture matrix, named automated tests, browser traces
for core journeys, and a result report mapped to each family. A generic build
pass or one solar-system demo does not close B-12.

### 13.5 Revised work packages and dependency order

The WP-00–WP-07 plan is the execution baseline for the next marathon. It
reorders work around contracts and usable end-to-end capability.

| WP | Workstream | Blockers | Parallel policy | Exit gate |
|---|---|---|---|---|
| WP-00 | Audit reconciliation, contracts, security/test baseline | B-01, B-10, B-11, B-12 | First; shared contracts serialized | Current-head baseline, API/resource matrix, risk register and tests recorded |
| WP-01 | Universal HTML, preview, ZIP and asset pipeline | B-03, B-04, B-11, B-12 | Parallel with WP-02 after manifest contract freeze | Five output families generate/edit/save/reopen/export/open offline |
| WP-02 | Project/asset persistence and Gemini/TTS verification | B-01, B-02 | Parallel with WP-01; provider live tests separately gated | CRUD/revision/race and live provider smoke evidence |
| WP-03 | Three.js scene authoring and WebGL QA | B-05, B-06 | After manifest/asset contract freeze | Select/drag/transform/save/reopen/GLB/fallback acceptance |
| WP-04 | Teacher-to-student learning runtime | B-13, B-12 | Parallel after learning contract is frozen | Student-safe delivery, deterministic score, feedback and persisted attempts |
| WP-05 | Durable MP4 worker and media pipeline | B-07 | Worker contract may start early; storyboard integration after schema freeze | Playable MP4 with validated audio/captions/duration/metadata |
| WP-06 | Multi-user workspace and tenant isolation | B-10 | Threat model early; implementation serialized with identity/resource contracts | Cross-tenant authorization matrix and IDOR tests pass |
| WP-07 | YouTube/Canva adapters and release operations | B-08, B-09 | Adapter-first; never blocks core product | Authorized provider operation verified or explicitly blocked external |

#### WP-00 — Immediate baseline tasks

- Add a checked-in API inventory with method, authentication, resource,
  owner/workspace scope, input validation, side effects and test reference.
- Add a security matrix for project, revision, asset, job, AI, and provider
  operations.
- Freeze current Project Manifest v1 shape; make schema evolution an explicit
  later migration instead of changing the version in-place.
- Define a learner-safe projection contract without changing teacher artifact
  persistence.
- Add deterministic representative fixtures and explicit mock/live test tags.
- Capture current CI status for the exact head commit before source changes.

#### WP-01 — HTML/export vertical slice

- Extend the existing typed section/component registry incrementally.
- Add contract fixtures for five unrelated project families.
- Test HTML text escaping, metadata, keyboard/navigation structure and empty
  or malformed content.
- Build route files, dependency report, asset map and attribution manifest.
- Verify local asset checksums and preserve binary bytes.
- Add extraction plus offline browser test; do not call export complete from
  ZIP-header tests alone.
- Ensure generated package never requires the admin cookie.

#### WP-02 — Persistence/AI vertical slice

- Test unauthenticated requests (401), invalid input (400), duplicate create
  (409), missing record (404), stale revision (409), and provider failure.
- Test ETag conflict and the case where revision storage succeeds but current
  pointer update fails; provide reconciliation/cleanup semantics.
- Verify private asset ownership and project linkage before cross-user access
  exists.
- Add isolated live-smoke scripts that are opt-in and never part of secretless
  pull-request CI.
- Verify each endpoint separately: project generation, learning generation,
  section regeneration, TTS and voiceover.

#### WP-03 — Three.js vertical slice

- Use real browser pointer interactions, not only select-option assertions.
- Assert transform values change, save, reopen, and remain stable within a
  numerical tolerance.
- Verify object selection, deselection, hierarchy, parent references and
  transform controls cleanup/disposal.
- Exercise GLB upload, download, package inclusion and independent browser load.
- Test WebGL context loss/restore and fallback without WebGL support.

#### WP-04 — Student learning vertical slice

- Define learner payload types that do not contain answer keys or teacher-only
  explanations.
- Implement a student-facing renderer for explanation, practice, quiz,
  worksheet and game activity types incrementally.
- Submit responses to a server-side grading path; never accept client-reported
  scores as authoritative.
- Persist attempt ID, learner/workspace/project/revision, responses, score,
  feedback, completion and timestamps.
- Label short-answer/manual-review items until reliable rubric-based grading
  exists.
- Test answer leakage in HTML source, API JSON, browser DOM and downloadable
  student packages.

#### WP-05 — Video vertical slice

- Freeze a render-job contract with manifest revision, storyboard revision,
  input asset checksums and output profile.
- Implement durable enqueue/status/cancel/retry APIs only after queue selection.
- Implement worker lease/heartbeat, idempotency, backoff, checkpointing and
  failure recovery.
- Render deterministic test frames, compose audio/captions, encode MP4 and
  validate with independent media inspection/playback.
- Keep worker deployment separate from Vercel API hosting.

#### WP-06 — Multi-user security vertical slice

- Define workspace, user membership and role capabilities before migrations.
- Enforce workspace ownership in every project/revision/asset/job endpoint.
- Add deny-by-default policies and cross-tenant IDOR tests.
- Keep existing admin usable while an explicit migration plan is prepared.
- Do not enable multi-user UI until server authorization passes.

#### WP-07 — Provider/release vertical slice

- Verify current YouTube/Canva approved API capabilities and scopes before
  implementing interfaces.
- Use OAuth state/PKCE where applicable, secure server-side token handling,
  revocation and audit.
- Use a private/sandbox channel and verify remote processing before success.
- Record Canva limitations honestly if the desired import/export operation is
  not supported by authorized APIs.
- Production deployment remains a separate approved gate and is not part of
  this execution plan.

### 13.6 Parallel execution and repository safety rules

- Continue on `main` only; do not create feature branches or PRs for this
  work unless the owner later changes this instruction.
- Refresh the exact branch head and the target file blob SHA before every
  write. Never overwrite a newer file version.
- Serialize writes to shared files, particularly Project Manifest,
  architecture, roadmap, and CI workflow.
- Keep workstream changes small enough to identify the failing check and
  revert safely.
- Every code commit must include the tests for its behavior or explicitly
  explain why the behavior is externally blocked.
- Do not run Vercel deployment or promote any environment.
- Do not perform destructive database/storage migration or delete stored data.
- Do not run live provider operations without configured credentials and a
  safe test account.
- Never mark external-blocked work as done to make a progress dashboard appear
  complete.

### 13.7 Definition of done and reporting format

Every blocker closure must record:
1. Exact commit SHA.
2. GitHub Actions run URL and conclusion for that commit.
3. Test names and scope (unit, API contract, browser, device, live provider).
4. For live operations: provider, timestamp, sanitized result and persisted
   operation/asset/job identity.
5. Remaining limitations and any user-side dependency.

Every marathon update must report:
- Completed work and commit evidence.
- CI workflow and job-level status.
- New blockers discovered and severity.
- Next immediately executable tasks.
- External dependencies that cannot be simulated honestly.

A successful CI validates only its declared tests. It is not a substitute for
live storage/provider, actual GPU/device, media-playback or production
deployment evidence.

### 13.8 Execution checkpoints

- **Checkpoint A — WP-00:** API/resource inventory, security matrix, baseline
  fixtures and manifest compatibility tests.
- **Checkpoint B — WP-01/WP-02:** HTML export and persistence/AI vertical
  slices with reproducible tests.
- **Checkpoint C — WP-03/WP-04:** real 3D interaction and learner-safe player.
- **Checkpoint D — WP-05/WP-06:** worker/media and multi-tenant security.
- **Checkpoint E — WP-07:** provider verification and approved release review.

Do not skip a checkpoint because another parallel workstream reports progress.



### 13.9 WP-00 implementation progress — 13 December 2026

- Added `docs/API_INVENTORY.md` with route/method/auth/resource/side-effect
  inventory and a current-versus-target resource authorization matrix.
  Commit: `4ba86b757f6a1cb7f3e7388e6399c4bce2f0861a`.
- Added a typed learner-safe projection helper
  `projectLearningForStudent` to Project Manifest domain code. It copies
  learner-visible fields and strips `correctAnswer` and `explanation`
  from both assessment questions and nested activity questions.
  Commit: `662607f4865fe4927e8b32243fbc8295bbb7b8ee`.
- Added unit tests for top-level and nested answer-key stripping and to
  confirm projection does not mutate the teacher artifact.
  Commit: `ffc15d59304014182e0cc8d5b6f8b1fd71e873bb`.
- These are source/documentation milestones only until CI for the latest
  head passes. The projection helper is not yet wired to a student API or
  player; B-13 remains open.
- No migration, Vercel deployment, live Blob operation, Gemini operation,
  YouTube upload, or Canva operation was performed.

**Next tasks:** run current CI; if green, add deterministic cross-family HTML
fixtures and export-package offline tests. Then implement a dedicated
student-delivery endpoint only after the projection contract is tested.


### 13.10 WP-00 / WP-01 execution update — 13 December 2026

- Learner-safe projection is implemented and has a passing source/type/build
  checkpoint on commit `662607f4865fe4927e8b32243fbc8295bbb7b8ee` (CI #204).
- The first learner projection test run failed because its assertion treated
  a valid learner option value as a leaked answer key. The assertion now checks
  only forbidden property names; fix commit
  `eb48dd0f1dbcf19756ac2cddeb9b6a299a78e444`.
- Five generic product-family fixtures (website, portfolio, catalog,
  dashboard, report) were added to the HTML renderer tests in commit
  `f8ad32e8a58617e559c33b89e37f318b9d02b513`.
- The first fixture used an over-escaped script-tag detection regex. It was
  corrected to match actual script tags in commit
  `c49fca4ca522d83d92450052d281ee3e45272c4e`.
- CI #205 exposed the learner assertion failure and is superseded by the fix.
  CI #208–#212 were pending/queued at the time of this update. Do not infer
  their outcome from earlier commits; verify the latest head.
- The five-family ZIP smoke test currently checks archive signatures and the
  presence of generated HTML entries. It is not yet an actual extraction plus
  browser-open test. B-03 and B-12 remain open.
- No Vercel deployment, live Blob operation, Gemini/TTS operation, database
  migration, YouTube upload, or Canva operation was performed.

**Immediate next actions:** verify the latest CI head, then add a real
archive extraction/offline-open browser journey. Continue the student player
only after its data-read authority and server-side grading boundaries are
specified and covered by tests.

### 13.11 Additional offline safety tests — 13 December 2026

- Expanded ZIP path safety tests to cover absolute paths, nested traversal,
  backslash traversal, empty path segments and the 500-entry ceiling.
  Commit: `43aba396d7dfe8d124098864d7e4755cab3011b2`.
- Expanded learner projection coverage across quiz, worksheet, question-bank
  and game activity types, asserting nested answer keys and teacher-only
  explanations are absent. Commit:
  `f0540513511b81c05db762140a6f82263ed7536c`.
- These are test additions only; the latest CI result must be checked before
  marking them tested. No application data or storage was changed.


### 13.12 CI queue and latest source checkpoint — 13 December 2026

- CI #208 (run `49103889152`) passed both `validate` and `browser-e2e`
  for learner projection assertion correction commit
  `eb48dd0f1dbcf19756ac2cddeb9b6a299a78e444`.
- CI #209 (run `49103906636`) passed both jobs for the five-family HTML
  fixture commit `f8ad32e8a58617e559c33b89e37f318b9d02b513`.
- CI #205 remains a recorded failure for its original incorrect assertion.
  The later #208 and #209 passing runs cover the corrected learner assertion
  and HTML family fixture independently.
- CI #214–#223 were queued/pending in GitHub Actions at this inspection and
  returned no job records yet. These runs cover ZIP path-safety tests,
  learner activity nesting tests, asset integrity implementation/tests, and
  audit documentation updates. They must not be marked PASS until job
  conclusions are available.
- Latest source changes include exact private-asset record/path validation
  and byte-size/SHA-256 verification before a stored asset is returned.
  The corresponding tests call the production validation/checksum helpers.
- No live Blob read/write, Gemini/TTS operation, Vercel deployment, migration,
  YouTube upload or Canva operation was performed.

**CI handling:** stop expanding the source diff until the queued validation
jobs have reported. When runners start, inspect `validate` and
`browser-e2e` separately; fetch failed job logs and fix only evidenced
regressions. Do not infer a failure or success from the pending state.


### 13.13 CI queue correction and offline ZIP browser acceptance — 13 December 2026

- Replaced `concurrency.queue: max` with `cancel-in-progress: true` for
  the Edu3D CI workflow. This prevents stale commit validations accumulating
  behind a long queue; the newest commit for a ref is the release-relevant run.
  Commit: `dc407605054d564d2e0625beaf0f2fc53d1fc236`.
- GitHub cancelled stale queued runs #213–#224 after the concurrency change.
  The older completed passing evidence remains #208/#209/#210/#211; the
  current-head run must still pass both `validate` and `browser-e2e`.
- Added a browser acceptance test that clicks the actual ZIP export control,
  captures the download, parses the generated STORE archive, checks the
  extracted `index.html` and README, then opens the extracted HTML in the
  browser without an application session or external requests.
  Commit: `f18ace565368a72f360bcbf6fe1e4ec45485c522`.
- This closes the missing test implementation for the offline ZIP journey;
  it is not considered passed until the new CI run succeeds.
- No Vercel deployment or live external provider/storage operation was run.


### 13.14 Offline ZIP browser-test correction — 13 December 2026

- CI #227 passed API helper tests, TypeScript typecheck and production build.
- Browser E2E exposed a strict-locator ambiguity in the new offline ZIP test:
  the generated document correctly contains both a page `h1` and a header
  `h2` with the project title. The archive download and HTML extraction
  reached the browser assertion; the failure was in the test selector, not
  in ZIP generation or HTML rendering.
- Correct the assertion to target the page-level `h1` specifically, then
  rerun the full current-head CI before treating offline browser acceptance
  as closed.


### 13.15 Manifest identity-integrity hardening — 13 December 2026

- Tightened Project Manifest validation to reject duplicate source IDs, scene IDs,
  scene asset references, learning activity IDs, and learning-question IDs across
  lesson activities and the assessment collection.
- Added a regression fixture that submits colliding identifiers across these
  resource types and asserts that each collision is rejected.
- Implementation commit: `f1ffbc5efc08963edc92bbb4f46ed8db7f38ba3f`.
- Regression-test commit: `8b5c29d40df5b97b20aa45ff5e49071b9e51d7a4`.
- This hardens manifest referential integrity; it does not establish live asset
  existence, learner identity, workspace authorization, or provider readiness.
- CI for the latest `main` head is required before this item is marked Tested.

**Still blocked by architecture/external prerequisites:** student assignment and
attempt APIs require an authoritative learner identity and server-side grading
contract; multi-user access requires workspace membership and ownership migration;
video needs a separately deployed durable worker; YouTube/Canva require approved
API access and OAuth; live Blob/Gemini/TTS checks require configured credentials
and a safe test account. Do not substitute mocks for those live acceptance gates.


### 13.16 CI closure and 3D selection/inspector synchronization — 13 December 2026

- CI run #232 passed on commit `39771dc5da226ad435302f8215cda9ff3e9da5f6`:
  both `validate` (API helper tests, TypeScript typecheck and production build)
  and `browser-e2e` completed successfully. Run:
  https://github.com/koenbroto25/edu3d-studio/actions/runs/49105691324
- Fixed a 3D editor workflow gap: selecting a rendered object in the Three.js
  canvas now updates the shared selected-node state used by the inspector,
  object dropdown and object list. Deselecting the canvas clears the selection;
  adding/importing/removing objects keeps selection synchronized.
- Relevant implementation commits: `061c352404acb81443966b2a5a3492d2874ab56a`,
  `f00cdf0272d493ce88048d4d0f8730f6f1b28df7`,
  `fb3277353c9f624f9febdbfb6aa44f89211d8a08`,
  `120c441752e2f2daa16206a4ed42f9e53a1a2cf9`, and
  `0cc3d97326b949c598c83b8f35a14489becd7549`.
- The 3D selection synchronization change is awaiting a complete CI run on its
  final commit. Do not treat the cancelled intermediate runs as passing.
- This is not yet proof of pointer-driven gizmo transform persistence, GLB
  round-trip, all six scene families, WebGL context recovery, or device/GPU
  compatibility. Those remain WP-03 acceptance work.

**Current release boundary:** offline ZIP acceptance and manifest identity
validation have passing CI evidence. The editor selection synchronization is
implemented but awaiting latest-head CI. Student identity/grading, workspace
isolation, durable video rendering, provider OAuth/live operations and
production deployment remain open; no external service or deployment was
modified in this work.

## 13.17 Product direction correction — HTML + Three.js, no LMS/student identity

**Decision status: authoritative from 13 December 2026. This section supersedes earlier roadmap language and backlog items wherever they imply that Edu3D Studio must become an LMS or student-management system.** Historical execution notes remain as records of what was previously considered; they are not current scope.

### Product boundary

- The product is a creator studio for generating complete HTML materials and interactive experiences. Three.js is the native engine for 3D scenes, simulations, spatial explanations, and interactive visualizations.
- HTML is the universal output/container. Text, images, diagrams, media, forms, quizzes, and Three.js scenes can coexist in one generated material.
- Not every topic needs a 3D scene. Use Three.js where it adds explanatory or interactive value; use semantic HTML/CSS for the rest.
- The exported HTML/ZIP is the product consumed by learners. It must open without a learner account, student identity, LMS, assignment API, grading backend, or live project database.
- Interactive quiz/practice state can be calculated and stored locally in the browser (for example, localStorage) or exported as a local result file. Do not represent local results as verified, centrally recorded grades.
- Any answer key embedded in a standalone HTML file is inspectable by a technically capable user. This is acceptable for self-practice/formative learning; secure examinations and authoritative grading are explicitly outside core scope.

### Backend boundary

Keep backend functionality only where it materially helps the creator:

1. Creator/admin authentication for access to the authoring studio, if needed.
2. Server-side AI calls (Gemini or another configured provider), keeping API secrets out of the browser and exported files.
3. Optional private project and asset storage, revision history, and synchronization for the creator.
4. Optional TTS or media-generation calls, with the resulting files packaged into the export.

The exported runtime must not call protected project, asset, AI, student, assignment, attempt, or grading endpoints. Resolve required assets at export time and package them locally wherever licensing and size allow. If an external dependency is unavoidable, list it clearly and provide a graceful offline/failure state.

### Remove from core scope

- Student accounts, student identity, class rosters, learner enrollment, and student profile management.
- LMS features, assignment distribution, remote learner attempts, centralized progress dashboards, and authoritative gradebooks.
- Multi-tenant student authorization or student-specific RLS/API work.
- A server-side student player or student grading service as a prerequisite for HTML export.

These are not blockers. They should not be implemented unless the product owner explicitly changes the product direction later. Existing creator/admin login and optional project storage are separate and may remain.

### Revised execution priority

| Priority | Work | Acceptance |
|---|---|---|
| P0 | Keep one canonical project/scene contract and creator workflow | Create/open project, edit content and scene, save/reopen without losing state |
| P0 | Complete HTML generator and renderer | Generate valid responsive HTML from a brief/manifest; escape unsafe content |
| P0 | Complete Three.js scene editor/runtime | Add/select/edit/transform objects; save/reopen scene; render robustly |
| P0 | Portable export | Standalone HTML or ZIP with required assets, libraries, fonts, audio and models; no creator session required to open |
| P1 | Interactive learning components | Local quiz/practice feedback, animation controls, hotspots, guided steps, optional local progress |
| P1 | Export QA | Open exported files in a clean browser context; test mobile, offline/local assets, no API calls to the authoring backend |
| P2 | Optional narration/media | Generate or import audio and package it with HTML; video only if separately prioritized |
| P3 | Optional publishing integrations | YouTube/Canva only after the HTML export workflow is reliable and there is a concrete use case |

### Current workstream corrections

- B-10 (multi-user/workspace roles) is **out of core scope**, not a release blocker. Keep single-creator/admin access; do not build multi-role identity architecture for learners.
- B-13 (student player, answer-key projection, server grading, learner attempts) is **out of core scope**. Keep teacher/creator authoring and client-side self-practice in the generated HTML.
- Any WP-04 student runtime and WP-06 multi-user tenant implementation are **cancelled/deferred indefinitely** under the current product definition.
- B-03 asset packaging, B-04 editor/browser acceptance, B-05/B-06 Three.js editor and runtime QA, and B-11 browser/E2E coverage remain relevant because they directly affect the creator workflow and independent HTML output.
- B-07 video worker, B-08 YouTube, and B-09 Canva are optional future capabilities; they must not delay the HTML + Three.js core.
- No migration or destructive data operation is required to adopt this product direction. Preserve existing project/job data and compatibility adapters.

### Required release test

For each representative project, export the material and open it in a fresh browser context with no Edu3D Studio login/session. Verify that content, local interactions, Three.js scene, and packaged assets work; verify that no student identity or authoring-backend request is required. Record any external dependency explicitly. A project that only works inside the editor is not a completed export.

### Implementation update — 13 December 2026

- Fixed the previously one-way scene selection flow: the shared selected node ID now flows from the inspector into the Three.js canvas, and the transform gizmo attaches to the inspector-selected object. Canvas selection continues to update the shared state. Commits: 67883d039dfc9dfb547ffe8920d4734b54c6b4dd and e9e7f6359916aced616fac79cf5909c3eedf1623.
- This is implemented in source; it is not marked tested until the latest GitHub Actions run completes successfully.
- No deployment, provider operation, or production data migration was performed.

## 13.18 Core vertical-slice implementation — HTML + Three.js export, practice, and browser QA

**Update: 13 December 2026.** This records the implementation state after the four P0 workstreams were advanced. Evidence labels distinguish code from CI and real-device verification.

### Workstream 1 — Portable HTML and asset export

- The HTML renderer now emits responsive static HTML from validated Project Manifest content. It escapes project text and does not execute AI-provided JavaScript.
- Learning practice and assessment questions are rendered as local browser interactions. Multiple-choice, true/false, and short-answer responses are checked in the exported page; feedback and score are displayed locally. No attempt or score is transmitted to a server. This is formative self-practice, not a secure exam or authoritative gradebook.
- Multi-page ZIP output uses relative routes and always contains a root `index.html`, including when all authored routes are nested.
- GLB export now includes only referenced assets. Each asset is checked for GLB 2.0 header/length, JSON chunk validity, unsafe IDs, allowed content type, size limits, and external buffer/image references. Assets are packaged at stable relative paths and recorded with SHA-256 checksums.
- The ZIP includes a local Three.js 0.182.0 module, GLTFLoader, the Three.js MIT license, a runtime manifest with checksums, scene manifest, viewer page, and asset registry. The viewer imports only bundled modules and assets after export.
- Full project/3D export is the ZIP. The single-file HTML button is deliberately labelled as content-only because separate GLB assets and module files require the ZIP package.
- Exported module-based 3D viewer must be opened through a local static HTTP server (the README gives Windows and macOS/Linux commands). This avoids browser `file://` restrictions on ES modules. After export, runtime loading requires no CDN or application API.

### Workstream 2 — Three.js editor and transform persistence

- Canvas selection and inspector selection share one controlled node ID. Inspector selection attaches the transform gizmo to the corresponding object; blank-canvas selection clears it.
- Selection changes no longer tear down and recreate the WebGL renderer. Renderer lifecycle is isolated from the controlled selected-node effect.
- Gizmo completion now persists position, Euler rotation, and scale through the immutable `applySceneNodeTransform` domain helper. Only the selected node changes; the original scene object is not mutated.
- Scene changes continue through the existing App state and local draft persistence path; project manifest save/reopen retains the scene contract.
- Automated domain regression covers immutable transform persistence. Real GPU/WebGL visual interaction and a physical GLB import/edit/save/reopen cycle still require device-level acceptance.

### Workstream 3 — Exported interactive runtime

- Exported HTML includes local self-practice interactions for learning artifacts. Results are explicitly session/browser-local and are not represented as server-recorded grades.
- ZIP exports include a standalone scene viewer, local Three.js/GLTFLoader modules, GLB assets, asset manifest, SHA-256 metadata, and license attribution.
- GLB files containing external non-data buffer/image URIs are rejected rather than silently producing a broken offline package.
- The ZIP README now documents how to serve the package locally and open the scene viewer without internet access.

### Workstream 4 — Browser acceptance and regression coverage

- Added a browser acceptance journey that downloads the ZIP, extracts its files, serves the extracted directory on localhost, opens the exported home page, follows the 3D viewer link, and checks that the viewer loads local modules/scene manifest without failed network requests.
- The E2E fixture intercepts the CDN only during export to simulate obtaining the pinned runtime files. The extracted viewer then loads from the local package; the test does not fetch the CDN at runtime.
- The headless browser fixture intentionally throws at WebGLRenderer construction after local modules are imported, to verify graceful WebGL-unavailable feedback and offline module loading. It does **not** prove actual GPU rendering.
- Added unit coverage for local practice generation, GLB integrity/asset registry/checksum, external GLB dependency rejection, root index generation, and immutable scene transform persistence.
- CI concurrency was changed to keep an in-progress run alive and allow the latest pending commit to run, rather than repeatedly cancelling validations during a rapid implementation sequence.

### Current evidence and remaining acceptance

| Capability | State at this update | Remaining gate |
|---|---|---|
| Safe HTML renderer and five product-family fixtures | Implemented; existing regression coverage | Latest full CI confirmation |
| Local learning practice/feedback | Implemented; unit-tested | Browser interaction against generated learning artifact |
| Multi-route ZIP and root index | Implemented; unit-tested | Latest full CI confirmation |
| GLB asset package, SHA-256 and external dependency checks | Implemented; unit-tested with synthetic GLB fixtures | Test with representative real-world GLB files and maximum-size boundary |
| Bundled Three.js/GLTFLoader/license and viewer | Implemented in source; browser acceptance added | Latest E2E result; verify pinned CDN package fetch succeeds in real export session |
| Controlled selection and immutable gizmo transform persistence | Implemented; domain-tested | Real WebGL/GPU test for translate/rotate/scale, save/reopen, and GLB scene |
| Exported HTML/ZIP opened without Edu3D session or runtime internet | Browser acceptance added | Latest E2E result; physical browser/device confirmation |

**CI evidence — 13 December 2026:** GitHub Actions run #270 passed on commit `aa08e119ade52b474ffe1d4509ae567cc459f575`. Both `validate` (API helper/unit tests, TypeScript typecheck, production build) and `browser-e2e` passed. The browser test downloads and extracts the ZIP, checks bundled runtime SHA-256 values, serves the package locally, opens the home page and viewer, and verifies there are no failed or external runtime requests. The test uses a controlled WebGL-unavailable stub after local modules load; it proves offline packaging/module loading and graceful fallback, not actual GPU rendering.

**Release qualification:** automated CI gates for the four workstreams are green. Do not call the Three.js visual/device acceptance fully closed until a real browser/device test records actual WebGL rendering, gizmo translate/rotate/scale, GLB load, and save/reopen with representative real models.

### Explicitly outside this completion claim

- No Vercel deployment or live provider call was performed.
- No production data migration or user data mutation was performed.
- A full secure exam, student account, LMS, server-side grading, MP4 worker, YouTube, and Canva are outside the current core product direction.
- The standalone single-file HTML export does not embed the separate Three.js viewer or GLB files; use the complete ZIP export for a project containing 3D assets.

## 13.19 Regression found during P0 continuation — 13 December 2026

### Self-practice unanswered-question grading correction

- Re-audited the exported learning-practice script after the 13.18 checkpoint and found that its radio-input lookup fell back to the first radio option when no option was selected. A skipped multiple-choice question could therefore be counted as correct if the first option matched the answer key.
- Corrected the lookup to use only a checked radio input, or the dedicated text input for short-answer questions. An unanswered multiple-choice question now resolves to an empty response and is graded incorrect.
- Added a regression test that executes the generated practice script with a DOM fixture representing an unanswered radio group. The fixture deliberately models the browser behavior where a generic radio selector returns the first option, ensuring the previous bug would fail the test.
- Implementation commit: `ecef0db893628e46935e478d319b285294c2ddae`.
- Regression-test commit: `e71ffaf90d7a428e27b3f35076a167a13c580ebd`.
- CI #272 passed on the implementation commit: API helper/unit tests, TypeScript typecheck, production build, and browser E2E.
- CI #273 passed on the regression-test commit: both `validate` and `browser-e2e` jobs succeeded. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49112446288

### Updated P0 continuation status

| Item | State | Remaining evidence |
|---|---|---|
| Exported self-practice skipped-question handling | Implemented and tested | Add a browser-level interaction check against a generated learning artifact |
| ZIP + bundled Three.js runtime | Implemented and CI-tested | Test with representative real GLB models and verify actual WebGL rendering |
| Gizmo translate/rotate/scale persistence | Implemented and domain-tested | Actual pointer drag, save/reopen and real WebGL browser/device acceptance |
| Offline export with no authoring session/API | Automated browser acceptance passed | Physical browser/device confirmation remains outside CI |

### Next execution order

1. Add a browser-level test that exercises the exported learning practice UI, including unanswered and answered questions, using deterministic learning fixtures.
2. Expand GLB package boundary tests for malformed JSON/chunks, exact per-file/total size limits, and checksum consistency; keep tests bounded and synthetic.
3. Add a real-browser WebGL acceptance procedure and capture the exact device/browser/model evidence when a physical browser session is available. Do not claim this gate from the current WebGL-unavailable stub.
4. Keep MP4 worker, YouTube, Canva, student identity/LMS, and multi-user workspace outside the current P0 completion path, as specified in section 13.17.

No deployment, live provider operation, database migration, or production data mutation was performed in this continuation.

## 13.20 Browser acceptance for exported learning practice — 13 December 2026

### Browser finding and correction

- Added a Playwright journey that creates a learning artifact through a deterministic mocked AI endpoint, downloads the standalone HTML, opens it from an isolated local static server, answers one true/false question, leaves one multiple-choice question unanswered, and verifies local feedback/score with no external requests.
- CI #275 exposed a real product defect: the HTML preview/export useMemo constructed a Project Manifest without copying `learningArtifact` into `manifest.learning`. The authoring panel displayed the learning artifact, but the exported HTML therefore omitted the practice module.
- Fixed the preview/export manifest construction to include `manifest.learning = learningArtifact` whenever an artifact exists.
- The browser test now verifies the actual exported HTML behavior, rather than only inspecting generated markup.
- Browser test commit: `57e8d2646ba0284a3b1fa315cd75fc32cc42a3e4` (CI #275 failed at the expected missing-practice assertion; run `49112671163`).
- Correction commit: `79cc09353740c8a9e512cab82bd097d1fc1fd2a2`.
- CI #276 passed on the correction commit. Both `validate` and `browser-e2e` jobs completed successfully. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49112809198

### Updated P0 evidence

| Item | State | Remaining evidence |
|---|---|---|
| Self-practice skipped-question grading | Implemented; unit regression passed | Browser journey now verifies skipped and answered questions |
| Learning artifact → standalone HTML export | Implemented; browser E2E passed in CI #276 | Add short-answer interaction case and mobile viewport check |
| ZIP + bundled Three.js runtime | Implemented; offline package browser test passed in prior CI | Representative real GLB files and actual WebGL render |
| Scene gizmo transform persistence | Implemented; domain helper and selector tests passed | Pointer-driven drag, saved/reopened transforms, representative GLB |
| Offline exported HTML without creator session/API | Browser E2E passed | Physical browser/device confirmation remains |

### Additional CI observation

- The CI dependency-install step reported **4 high-severity npm audit findings**. This is an unresolved dependency-security review item, not evidence that the application is exploitable and not a reason to run a blind `npm audit fix`.
- Next audit action: retrieve the full advisory/package paths, identify direct versus transitive dependencies and available patched versions, then apply only compatible updates with regression coverage. Keep this work separate from the P0 learning/export behavior.

### Next execution order

1. Add a short-answer practice interaction and a narrow/mobile viewport assertion to the learning export browser journey.
2. Triage the four npm audit findings from the exact lockfile; patch only after confirming compatible versions and affected code paths.
3. Expand GLB malformed-chunk and exact size-boundary tests.
4. Record real-browser/device evidence for WebGL rendering, gizmo dragging, GLB loading and save/reopen when an actual GPU/browser session is available.

No Vercel deployment, live provider operation, database migration, or production data mutation was performed in this continuation.

## 13.21 GLB boundary hardening and dependency audit closure — 13 December 2026

### GLB validation hardening

- Reworked GLB validation to inspect the complete chunk stream rather than stopping at the first JSON chunk.
- The validator now rejects truncated chunk headers, chunk lengths that are not 4-byte aligned, chunk boundaries beyond the file, non-JSON first chunks, duplicate JSON chunks, invalid JSON roots, and metadata that does not declare `asset.version: "2.0"`.
- Buffer/image URI collections must have the expected array/object shape. External non-data URIs remain rejected because this export packages only the GLB file itself.
- Added synthetic boundary tests for malformed chunk length, wrong chunk ordering, duplicate JSON, missing GLB asset version, exact 25 MiB single-file size, exact 45 MiB aggregate size, and over-limit rejection.
- CI #290 passed on the test/validator commit `775a834516ceb74532e0fd87d20c6a75b9a33b6a`: 65/65 API/helper/service tests, TypeScript typecheck, production build, and browser E2E all passed. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49114329894

### Dependency vulnerability remediation

- CI audit isolated four high-severity findings in the production dependency tree. The dependency path was `@vercel/blob@2.9.0 → @vercel/oidc@3.8.10 → @vercel/cli-config@0.3.1 → zod@4.1.11`.
- The Zod advisory is GHSA-mrhx-c7xc-m3w5 (CVSS 7.5, memory-exhaustion condition for oversized constrained collections): https://github.com/advisories/GHSA-mrhx-c7xc-m3w5
- Registry metadata confirmed `@vercel/cli-config@0.3.6` uses patched `zod ^4.6.6`; `@vercel/oidc@4.0.6` also points to cli-config 0.3.6 but would require a major OIDC override.
- Applied the narrower patch-series override `"@vercel/cli-config": "0.3.6"` in `package.json`, leaving `@vercel/blob` and `@vercel/oidc` at their existing compatible versions.
- CI #292 verified the resulting tree as `@vercel/blob@2.9.0 → @vercel/oidc@3.8.10 → @vercel/cli-config@0.3.6 (overridden) → zod@4.6.7`.
- Full dependency audit: 0 vulnerabilities. Production dependency audit: 0 vulnerabilities.
- CI #292 passed on commit `8ae774fd9663a303dd1abef31af003a22ce7e118`: dependency audit, 65/65 tests, TypeScript typecheck, production build, and browser E2E all succeeded. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49114571884

### Remaining real-device acceptance protocol

Automated tests do not exercise actual GPU rendering or physical pointer-driven gizmo movement. The remaining device-level acceptance must record:

1. Browser/version, operating system, GPU/driver, viewport size, project commit, and the SHA-256/size of each representative GLB model.
2. Select an object from the scene hierarchy and from the canvas; verify both selections remain synchronized.
3. Drag translate, rotate, and scale gizmos. Confirm inspector values and the canonical scene transform update after drag completion.
4. Save the project, reload it in a fresh editor session, and verify all three transforms are unchanged.
5. Export the project ZIP, serve it using the README local-server instructions, disconnect network access, and verify the representative GLB loads and renders in the bundled viewer.
6. Capture screenshots and browser console/network results. Record failures as blockers; do not infer GPU success from the CI WebGL-unavailable stub.

### Remaining repository-level follow-ups

- `package-lock.json` is not currently tracked in `main`; CI runs `npm install` and resolves the declared ranges at run time. The audit is clean for the resolved tree, but a committed lockfile plus `npm ci` is still required for fully reproducible installs.
- Real-device WebGL, pointer gizmo drag, representative GLB import/edit/save/reopen, and offline rendered output remain manual acceptance gates.
- No Vercel deployment, database migration, external provider operation, or production data mutation was performed.

## 13.22 Software WebGL acceptance investigation — 13 December 2026

- Added a separate Playwright acceptance path that packages the actual installed Three.js 0.182.0 and GLTFLoader modules (not the fallback stubs), opens the exported viewer, and expects a rendered canvas.
- Configured Chromium with ANGLE/SwiftShader flags to attempt software WebGL in CI. This is an automated software-rendering check, not a substitute for a physical GPU/browser acceptance.
- First run #294 failed: the exported viewer remained at `Memuat scene…` for 15 seconds; the four other browser tests passed. This indicates the module/runtime initialization path has not yet been verified by this new test.
- Added browser console, page-error, failed-request and HTTP-status diagnostics to the next run.
- CI #296: `validate` passed (including 65/65 tests, typecheck, build, and clean dependency audit); `browser-e2e` was still in progress at the time of this roadmap update. Do not mark the software WebGL test passed until the completed run and captured diagnostics confirm it.
- Next action: inspect the browser diagnostic output, fix the module/import-map or runtime initialization cause, and rerun. If SwiftShader is unsupported on the runner, keep this check as an explicitly unsupported environment rather than weakening the assertion.
- The existing offline ZIP test with WebGL deliberately unavailable remains a separate graceful-fallback test and must continue to pass.

### Follow-up diagnosis and packaging correction

- CI #296 completed with `validate` passing and `browser-e2e` failing only on the new real-runtime WebGL case; the other four browser tests passed.
- Captured diagnostics identify the exact missing relative imports: `/vendor/three.core.js` (imported by Three.js core) and `/utils/BufferGeometryUtils.js` (imported by GLTFLoader). The viewer remained at `Memuat scene…` because these files were absent from the ZIP.
- Corrected `buildSceneAssetPackage` to bundle both modules at the relative paths expected by Three.js 0.182.0 and include their sizes/SHA-256 digests in `scene/runtime-manifest.json`. The runtime signature validator now checks the core revision marker and GLTF utility export.
- Updated package unit fixtures and Playwright's real-runtime route to supply both dependencies. The browser ZIP acceptance also asserts their presence.
- Implementation commits: `616e06f1124520ff185f9d4ea276694183b85adb`, `4946eb4104b1be93b2fb46fd4baf6d337ff0eeb0`, `557ef990c6017d589d42dc074cb137b823577e64`, and `987ed12efb6eebc3aad4d9333571fb5262b718c9`.
- CI #301 for the corrected package was queued/pending at the time of this update. Its result is not yet known; the software WebGL test remains unverified until that run completes.


## 13.23 CI recovery and transform persistence browser coverage — 13 December 2026

### CI #302–#307 reconciliation

- CI #302 failed in both jobs because the runtime-signature guard correctly rejected the test fixture for `vendor/three.core.js`; the fixture did not export the expected `REVISION` marker. The browser job also timed out waiting for the ZIP download because its fallback core fixture failed the same guard before export could complete.
- Updated both core fixtures in unit tests to export `REVISION = "182"` (commit `3fe13086201ee3de994de614df3267c6735bb364`). CI #303 then passed `validate` but its offline ZIP browser test still failed because the Playwright fallback fixture retained the old empty export.
- Updated the E2E fallback fixture to match the pinned Three.js 0.182.0 runtime signature (commit `9d74ebf4087bc63cddcc39b63264fcbc3c5991e7`). CI #304 passed both `validate` and `browser-e2e`. This confirms the unit fixture and fallback offline ZIP path now satisfy the runtime package validator.
- Added a browser-level regression for scene inspector transform persistence: edit position X, rotation Y, and scale Z; verify the canonical scene stored in `localStorage`; reload the editor; and verify all three values are restored (commit `10d53a710fb9af7c9e382bf2e3ca73338dd85387`).
- CI #305 passed `validate` but the new browser test exposed an ambiguous Playwright locator: `Rotasi Y` also matched `Kecepatan rotasi Y`. The application behavior was not the cause; the test selector was insufficiently exact.
- Changed both the input and post-reload assertion to target the exact `Rotasi Y` spinbutton (commits `88f401013a465e9957b273ef9d2e0f701883f194` and `1920b6c0086c7aab16c2fbac0645508b5e0d227a`). CI #307 is the verification run for the final exact-locator test and must be green before this browser gate is marked passed.

### Updated completion matrix

| Work item | Current evidence | Remaining gate |
|---|---|---|
| Three.js runtime module packaging | Bundles `three.module.js`, `three.core.js`, `GLTFLoader.js`, `BufferGeometryUtils.js`, and MIT license; sizes/SHA-256 recorded | Keep CI #307 green; actual GLB rendering remains device acceptance |
| Offline ZIP export and local viewer | CI #304 passed the offline ZIP/browser path after fixture alignment | CI #307 final regression confirmation |
| Scene inspector transform persistence | Browser test now exercises position, rotation, scale, localStorage persistence and editor reload | CI #307; physical gizmo drag still separate |
| Gizmo translate/rotate/scale by pointer | Domain transform persistence covered | Actual pointer drag on real WebGL browser/device |
| GLB asset validation | Synthetic malformed chunk, URI, per-file and aggregate boundaries covered | Representative real-world GLB import/edit/export test |
| Dependency audit | CI #292 recorded 0 full-tree and 0 production vulnerabilities | Reconfirm in current CI |
| Reproducible dependencies | `package-lock.json` remains absent; CI still uses `npm install` | Generate and commit a real npm lockfile, then change CI to `npm ci` |
| Physical GPU/device acceptance | Protocol described in section 13.21 | Requires an actual browser/device/GPU session and representative GLB file |

### Environment limitations and release qualification

- Attempted to clone the repository and generate the lockfile locally, but the execution container has no DNS/network access to GitHub (`Could not resolve host: github.com`). No fabricated or hand-written lockfile was committed. The lockfile task remains open until it can be generated by npm in a network-enabled, trusted repository environment.
- Actual pointer-driven gizmo movement and physical GPU rendering cannot be honestly certified from a remote source-code review or the WebGL-unavailable fallback test. The CI software-WebGL test remains separate from the required physical device acceptance.
- The inspector persistence E2E verifies the editor's saved scene state and reload path; it does not simulate TransformControls pointer dragging.
- No Vercel deployment, external provider operation, database migration, or production data mutation was performed.

### Immediate next actions

1. Verify CI #307. If it fails, inspect the exact browser log and correct the test or product defect without weakening assertions.
2. Keep the lockfile follow-up open until npm can generate it in a network-enabled trusted environment; then commit `package-lock.json`, switch CI install commands to `npm ci`, and rerun all gates.
3. Complete the documented physical acceptance: select a scene node, drag translate/rotate/scale gizmos, verify inspector values, save/reopen, export ZIP, disconnect network, and confirm a representative GLB renders. Record browser, OS, GPU/driver, model checksum, screenshots and console/network results.
4. Do not mark product/device acceptance fully closed until the physical acceptance evidence exists.

No deployment, migration, production data mutation, or live provider operation was performed in this continuation.


### Addendum — CI #307 result and latest release qualification

- CI #307 passed on commit `1920b6c0086c7aab16c2fbac0645508b5e0d227a`: `validate` and `browser-e2e` both succeeded. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49117786089
- The browser suite now includes the scene inspector save/reload test for position X, rotation Y and scale Z. The first attempt exposed a test-only strict-locator ambiguity; the exact spinbutton locator correction is included in the passing run.
- The software-WebGL viewer test is included in the passing browser suite. This establishes rendering in the CI Chromium software-WebGL environment; it does not replace physical GPU acceptance.
- CI #308 passed both `validate` and `browser-e2e` for the first section 13.23 roadmap revision. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49117833635. The latest roadmap addendum below records this verified result; its documentation-only CI is tracked separately.
- Current state: source/runtime packaging, offline ZIP path, dependency audit, unit tests, typecheck/build, software-WebGL browser path, and inspector persistence browser path are verified by passing CI. Remaining non-CI gates are the physical gizmo pointer-drag/device test and a representative real GLB import/edit/export/save-reopen workflow. The npm lockfile remains a reproducibility follow-up because the current execution environment cannot reach GitHub/npm to generate it safely.


### Final status reconciliation — 13 December 2026

- CI #308 passed both jobs for the section 13.23 roadmap update: API/helper tests, dependency audit, TypeScript, production build, and browser E2E. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49117833635
- CI #307 remains the direct code verification for the new transform inspector persistence browser test and passed both jobs.
- CI #309 validates the intervening roadmap reconciliation. The next source change should not be made merely to chase a new run number; use its result as the current documentation validation.
- Release qualification remains conditional on the explicitly external physical-device acceptance and a committed npm lockfile. These are not reported as completed.

## 13.24 Latest CI verification and lockfile recovery — 13 December 2026

### CI progress

- CI #310 passed on commit `02462f3687d89ae20151fd6ba60d473a6fc34245`. Both `validate` and `browser-e2e` completed successfully. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118011700
- To resolve the missing-lockfile blocker without inventing dependency metadata, a temporary CI step captured the exact `package-lock.json` produced by the successful runner-side `npm install`.
- CI #311 passed on commit `17cf390842852aef4cb4f4967d9d8e88fc2e6b4a`. Both `validate` and `browser-e2e` completed successfully. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118676693
- The runner-generated lockfile was recovered from artifact `npm-lockfile-17cf390842852aef4cb4f4967d9d8e88fc2e6b4a`. It is npm lockfile version 3, contains 163 package entries, and has SHA-256 `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`. The resolved tree includes Three.js 0.182.0, `@vercel/cli-config` 0.3.6, and Zod 4.6.7.
- The temporary artifact-upload step was removed in commit `c31124a988cc7244ee11997f91ad50bc854b2739`; the workflow is back to its original minimal shape. The generated lockfile itself is not yet tracked in `main`, and CI has not yet been switched to `npm ci`. Do not mark reproducible installs complete until that exact file is committed and both CI jobs pass using `npm ci`.

### Updated acceptance matrix

| Work item | Current evidence | State / remaining action |
|---|---|---|
| CI validation and browser E2E | CI #310 and #311 both passed `validate` and `browser-e2e` | Tested |
| Dependency resolution artifact | Actual runner-generated npm lockfile recovered; SHA-256 recorded above | Generated, not yet committed |
| Reproducible dependency install | No `package-lock.json` in `main`; workflow still uses `npm install` | Open: add the recovered lockfile, change both jobs to `npm ci`, rerun CI |
| Three.js software WebGL | Browser E2E passes with Chromium software WebGL | Tested in CI; not physical GPU certification |
| Scene inspector persistence | Browser E2E verifies position, rotation, scale persistence across reload | Tested in CI |
| TransformControls pointer drag | Source includes translate/rotate/scale controls and drag completion persistence | Open: actual pointer drag must be exercised and captured |
| Representative GLB workflow | GLB parser boundaries and bundled runtime are tested with synthetic fixtures | Open: import a representative real GLB, edit, save/reopen, export, and verify offline rendering |
| Physical device acceptance | Procedure remains documented in section 13.21 | Open: requires a real browser/device/GPU session and recorded environment/evidence |

### Remaining closure actions

1. Add the recovered runner-generated `package-lock.json` to `main` without modifying its contents; verify the committed file hash matches the SHA-256 above.
2. Change both CI install steps from `npm install` to `npm ci`; require both `validate` and `browser-e2e` to pass.
3. Run the documented physical acceptance using a representative GLB on a real device/browser: pointer-drag translate, rotate, scale; confirm inspector and saved transforms; reload; export ZIP; disconnect network; verify the GLB renders. Record browser/OS/GPU/driver, model checksum, screenshots, and console/network evidence.
4. Keep the product release qualification conditional until items 1–3 have evidence. CI success alone does not close the physical acceptance gate.

No Vercel deployment, database migration, production data mutation, or live provider operation was performed.

## 13.25 Closure verification — 13 December 2026

### CI state after section 13.24

- CI #312 passed both `validate` and `browser-e2e` after removing the temporary lockfile-artifact upload step. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118871790
- CI #313 passed both jobs for the section 13.24 roadmap update. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49118905632
- The current workflow remains free of the temporary artifact-upload step. It still uses `npm install` in both jobs because the repository does not yet contain `package-lock.json`.

### Verified lockfile handoff

- The recovered file is present in the working session as `/mnt/data/edu3d-package-lock.json`.
- Verified SHA-256: `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`.
- Verified npm lockfile version 3, 163 package entries, 76,363 bytes.
- This proves a trustworthy lockfile artifact exists. It does not prove it is committed to `main`; the repository tree and CI workflow still show no tracked lockfile and no `npm ci` gate.
- Do not enable workflow write permissions or add an auto-committing workflow as a workaround without explicit authorization. Use a normal repository contents write with the verified file, then update both install steps to `npm ci`.

### Remaining release gates — not marked complete

1. **Lockfile commit and deterministic CI:** add the exact verified file above to `main`, verify its hash after fetching from GitHub, replace both `npm install` commands with `npm ci`, and pass both CI jobs.
2. **Pointer-driven transform acceptance:** the current browser suite verifies inspector input persistence and software-WebGL rendering, but does not yet provide evidence of dragging the real TransformControls translate/rotate/scale gizmos.
3. **Representative real GLB acceptance:** the current tests validate parser rules and runtime packaging with fixtures. A representative real GLB still needs import, edit, save/reopen, ZIP export, and offline viewer verification.
4. **Physical device/GPU acceptance:** cannot be certified by GitHub Actions software rendering. Record a real browser/OS/GPU/driver session and evidence before declaring physical acceptance complete.

No Vercel deployment, database migration, production data mutation, or live provider operation was performed.

## 13.26 Latest verified CI and closure status — 13 December 2026

### CI verification

- CI #314 completed successfully on commit `23c2bc34a10e71423762b5d48953bde367f19b99`. Both `validate` and `browser-e2e` jobs passed. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49119578500
- This is documentation/roadmap verification; it does not change the open release gates below.
- CI #312 and #313 also completed successfully, with both jobs passing in each run.

### Remaining gates — still open

1. **Reproducible dependency install:** the verified npm lockfile artifact (SHA-256 `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`) is available outside the repository, but is not tracked on `main`. Both CI jobs still use `npm install`. Commit the exact artifact, verify its hash from GitHub, change both jobs to `npm ci`, and require both jobs to pass. Do not fabricate or regenerate dependency metadata from an unverified environment.
2. **Pointer-driven TransformControls:** existing E2E verifies inspector transform persistence, but there is no passing evidence yet for actual pointer dragging of translate, rotate, and scale gizmos.
3. **Real GLB end-to-end acceptance:** parser fixtures are covered, but a representative real GLB still needs import, edit, save/reopen, ZIP export, and offline render verification.
4. **Physical browser/device acceptance:** software WebGL in CI is not physical GPU certification. Record browser, OS, GPU/driver, model checksum, screenshots, and console/network evidence from a real device session.

### Scope and release decision

- CI #314 is green; automated CI gates are currently healthy.
- Product/device acceptance and deterministic-install acceptance remain conditional until the evidence above is committed and verified.
- No Vercel deployment, database migration, production data mutation, external provider operation, or GitHub Actions write-permission expansion was performed.

## 13.27 Deterministic install and full CI backtest — 13 December 2026

### Lockfile and install reproducibility

- Retrieved the exact lockfile generated by successful CI #311 and committed it as `package-lock.json`.
- Verified artifact SHA-256 before commit: `62a45ab66668be93f33deaf4c721c29b4ff9b7498fc8216ad106a7e158308c47`.
- GitHub main now contains npm lockfile version 3 with 163 package entries and 76,363 characters/bytes.
- The recovery workflow's `npm ci` install passed with the exact file. The same session also passed `npm audit --audit-level=high`, `npm test`, `npm run typecheck`, `npm run build`, Chromium installation, and all 6 Playwright E2E tests (including offline ZIP/viewer and software-WebGL coverage).
- Both install steps in `.github/workflows/ci.yml` now use `npm ci`; no `npm install` step remains in that workflow.
- CI #319 passed both `validate` and `browser-e2e` on commit `6413850104c7547ccb5a8f6c3d2d5c4ab90d9b37`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49121248362
- CI #320 passed both jobs after the one-time recovery workflow was removed, on commit `d4f39cef1d390ccb9a5696cef770075c67661155`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49121256397
- The temporary one-time recovery workflow has been deleted. Its temporary `contents: write` permission is no longer present in the repository.

### Remaining acceptance gates

1. **TransformControls pointer drag:** now covered by passing Chromium software-WebGL E2E. Real pointer drags for translate, scale, and rotate each changed the selected node transform and survived save/reload; see section 13.28.
2. **Representative GLB workflow:** GLB parser validation and runtime package integrity are covered by tests. A representative real GLB still needs import, edit, save/reopen, ZIP export, and offline render verification.
3. **Physical browser/device acceptance:** CI software WebGL does not certify physical GPU/device behavior. Record browser, OS, GPU/driver, model checksum, screenshots, and console/network evidence from a real device session.

### Scope and release decision

- Deterministic dependency installation and the automated CI suite are now verified green.
- Do not mark full product/device acceptance complete until the pointer-drag, representative real GLB, and physical-device evidence above are recorded.
- No Vercel deployment, database migration, production data mutation, or external provider operation was performed.

## 13.28 Pointer-driven transform backtest — 13 December 2026

### Verified results

- Added browser E2E coverage that uses actual pointer events against the rendered Three.js TransformControls gizmos, then verifies the resulting scene manifest in localStorage and after a page reload.
- **Translate gizmo:** passed in CI #326 on commit `3eb5f027e294ef3307bc7b08c8f733f7d789e42e`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49121930891
- **Scale gizmo:** passed in CI #327 on commit `33cc214a9bb605f269bfe9138b6cb77d95433794`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49122121479
- **Rotate gizmo:** passed in CI #329 on commit `f435200afe119fbf75c82a2572283bfb1496bf20`: https://github.com/koenbroto25/edu3d-studio/actions/runs/49122327775
- CI #329 passed both `validate` and `browser-e2e`. The browser test suite now includes all three pointer-driven transform paths alongside the prior scene inspector persistence, software-WebGL, learning practice, ZIP export, and offline viewer checks.
- Earlier pointer-test iterations exposed a locator ambiguity and incorrect post-reload selection assumption; those test issues were corrected. The final run is green and the assertions still require actual transform values to change.

### Remaining acceptance gates

1. **Representative real-world GLB:** the generated GLB 2.0 fixture now passes import, edit, save-state, ZIP export, and offline rendering (section 13.29). A representative external model with typical geometry/material/texture complexity remains open.
2. **Physical device/GPU:** the browser pointer and rendering tests run in GitHub Actions Chromium with software WebGL. They do not certify physical GPU drivers, touch input, or a real target device. Record browser, OS, GPU/driver, model checksum, screenshots, and console/network evidence from a physical device session.

### Release status

- Automated dependency install, unit/API, typecheck, production build, browser E2E, offline export, software-WebGL, and translate/rotate/scale pointer-drag acceptance are green.
- Full release/device acceptance remains conditional on the representative real GLB workflow and physical-device evidence.

## 13.29 GLB import-to-offline-export backtest — 13 December 2026

### End-to-end result

- Added a valid embedded-buffer GLB 2.0 triangle fixture and exercised the editor upload flow through the authenticated asset API fixture.
- The real Three.js `GLTFLoader` loaded the imported model in the editor without a GLB runtime error.
- Changed the imported node's X position to 1.5 and verified the updated scene manifest.
- Exported the complete website ZIP and verified:
  - `scene/assets/fixture-glb.glb` contains the exact uploaded GLB bytes.
  - `scene/scene-manifest.json` references the bundled relative asset URI and preserves the edited transform.
  - `scene/assets-manifest.json` contains the matching SHA-256 checksum.
- Extracted the ZIP into a temporary local server, disconnected the test flow from external resources, opened the offline scene viewer, and verified the viewer reported `Scene siap`, rendered a canvas, and made no failed or external network requests.
- CI #336 passed both `validate` and `browser-e2e`; all 10 Playwright tests passed in 26.8 seconds. Run: https://github.com/koenbroto25/edu3d-studio/actions/runs/49123435574

### Qualification

- This closes the automated GLB 2.0 import, edit, save-state, package-integrity, ZIP export, and offline viewer path for a valid generated fixture.
- It does **not** replace acceptance with a representative real-world GLB model containing typical geometry/material/texture complexity. That remains an explicit final acceptance gate.
- Physical GPU/device acceptance remains separate; CI uses Chromium software WebGL.

### Current automated baseline

- Deterministic npm install: `npm ci`.
- Dependency security audit, unit/API tests, TypeScript typecheck, and production build: passing.
- Browser E2E: 10/10 passing, including translate/rotate/scale pointer drags, transform persistence, learning practice, offline ZIP/viewer, and GLB import/edit/export/offline render.


## 13.30 Full repository re-audit and roadmap refinement — 13 December 2026

### Audit scope and method

Re-read the current `main` versions of `README.md`, this roadmap, `docs/API_INVENTORY.md`, `docs/AI_GATEWAY.md`, `package.json`, `.github/workflows/ci.yml`, and the key project, asset, job, and AI-generation API handlers. The source audit is code-derived; it does not substitute for live Vercel Blob, Gemini, browser-on-physical-device, OAuth, or production deployment checks.

### Confirmed implementation and test evidence

- Product direction is a creator-facing universal HTML/web studio with Learning and Three.js as first-class capabilities. Exported learning content must remain independent of creator login, LMS enrollment, or a live application backend.
- README and source establish a React 19 / Vite 7 / TypeScript / Three.js application, Project Manifest v1 validation, private Blob-backed project persistence/revision records, legacy-job migration endpoint, HTML editor/preview/export, structured Gemini project and learning generation routes, manifest-driven Three.js scene editing, GLB import, storyboard editing, and private asset/job APIs.
- CI workflow runs `npm ci`, dependency vulnerability reporting, API/unit tests, TypeScript checks, production build, and Playwright browser E2E. GitHub Actions run #338 for the audited commit completed successfully.
- The latest recorded browser acceptance is 10/10 Playwright tests, including pointer-driven translate/rotate/scale, learning practice, ZIP/offline viewer, and generated GLB import/edit/export/offline rendering. Treat this as automated test evidence, not physical-device acceptance.
- `package.json` reports version `0.3.0`; it is a package version, not a declaration that all roadmap capabilities are complete.

### Confirmed gaps and blockers

**B-01 — Resource authorization is authentication-only (P0 / release blocker for multi-user).**

The current `authorized(req)` gate verifies an administrator session or configured API token. The audited `api/projects.ts`, `api/assets.ts`, and `api/jobs.ts` handlers do not resolve a user/workspace principal and enforce ownership or membership on each resource. Project listing, project-by-ID reads/updates, asset listing/reads, and job listing/reads/updates therefore do not demonstrate tenant isolation. An asset's optional `projectId` metadata is not an authorization policy. Do not enable general multi-user access until server-derived identity, workspace membership, per-resource authorization, workspace-scoped listing, and cross-workspace IDOR tests cover every method and resource identifier. Keep the current product explicitly single-admin until then.

**B-02 — Live private storage acceptance is outstanding (P1).**

Private Blob helpers and integrity checks have automated coverage, but API inventory explicitly leaves live project persistence/revision and asset upload/read integrity smoke tests outstanding. Execute controlled non-production or explicitly isolated live tests; verify private access, bytes, SHA-256, ETag conflict behavior, pagination, and cleanup. Do not use real user content as test fixtures.

**B-03 — Real model/device acceptance remains outstanding (P1).**

The GLB fixture proves the automated import/edit/package/offline-viewer path, not compatibility with a representative external model. Obtain a lawful representative GLB with realistic geometry, PBR materials, textures, and file size; record checksum and expected behavior. Separately test a physical desktop/mobile device with actual GPU/driver and touch input. Record browser/OS/GPU, model checksum, screenshots, console/network outcomes, frame behavior, and fallback behavior.

**B-04 — HTML safety and accessibility breadth needs explicit closure (P1).**

Existing rendering and export tests do not by themselves certify a complete security/accessibility posture. Add a focused review and regression matrix for untrusted text/URLs, script and event-handler injection, embeds, external resource policy, preview isolation/CSP, keyboard-only navigation, semantic structure, focus management, contrast, responsive layouts, and graceful no-WebGL behavior. Do not weaken the current structured-data boundary by executing arbitrary AI-generated code.

**B-05 — AI live quality and usage controls are not verified (P1/P2).**

The project and learning endpoints call Gemini and normalize structured output, but source existence is not a successful live provider operation. Verify configured credentials without exposing them; test timeout, malformed JSON, refusal, quota/rate limit, retry, cost/usage accounting, and quality across unrelated briefs. Learning acceptance must check answer correctness, curriculum claims only when supplied, source traceability, age/audience suitability, and that answer keys are not exposed in student-facing output.

**B-06 — Video rendering is not implemented as a durable worker (P2).**

Storyboard editing, TTS/voiceover WAV composition, and job metadata storage exist. A durable MP4 render queue/worker with checkpointing, cancellation, retries, resumability, media validation, and artifact integrity is not established. Do not label job metadata persistence as background execution or advertise MP4 generation as available until end-to-end worker acceptance passes.

**B-07 — YouTube and Canva are not live integrations (P2).**

No verified OAuth round trip, token refresh, resumable YouTube upload, remote processing confirmation, or authorized Canva operation is evidenced by the inspected source. Confirm current provider API availability and scopes before implementation; test with an explicitly authorized account and non-public/test visibility. Persist only verified remote IDs/statuses and never fabricate success URLs.

**B-08 — Branch governance and production deployment evidence (P1).**

The CI workflow is configured for pushes and pull requests to `main`, but the inspected workflow file does not prove that GitHub branch protection or required status checks are enabled. Confirm repository rulesets/branch protection, require the intended validation jobs, and prevent unreviewed direct changes where practical. CI #338 success does not prove that a production deployment exists or is healthy; record deployment evidence separately.

### Revised phase mapping and exit gates

| Priority | Work package | Required deliverables | Exit gate |
|---|---|---|---|
| P0 | Authorization foundation | Explicit single-admin operating boundary; server-derived principal; workspace/project ownership model; authorization helpers; workspace-scoped queries; audit events | Positive and negative tests for project, revision, asset, job, and AI operations; cross-workspace IDOR suite passes. No multi-user claim before this gate. |
| P1 | Core product acceptance | Live Blob smoke tests; representative GLB; physical device/GPU; HTML security/accessibility review; live Gemini quality tests | Evidence bundle recorded with exact commit, test scope, environment, checksums and results. |
| P2 | Universal HTML + Learning breadth | Five varied web/application families; multiple subjects/levels/languages; provenance and answer-key controls; targeted regeneration and export regression | Browser acceptance and content-quality matrix pass without domain-specific code changes. |
| P3 | Durable Video Studio | Version-linked storyboard schema; queue and worker; MP4 composition/encoding; cancellation/retry/resume; media QA and checksums | Repeatable MP4 from a fixed manifest revision, validated playback/audio/captions, and worker recovery tests. |
| P4 | Publishing integrations | Provider capability/scope registry; YouTube OAuth/upload/remote verification; Canva only for proven API operations | Real authorized smoke test for each claimed capability; revoke/expiry/quota/retry paths pass. |
| P5 | Workspace and production operations | Role matrix; collaboration; backup/restore; retention; rate limits; observability; incident/recovery runbooks | Isolation, recovery, load, security, and operational acceptance all pass. |

P0 authorization is a gate for multi-user/workspace release, not a reason to block the currently single-admin authoring workflow if it is intentionally operated as a single-admin system. P1 acceptance items may proceed in parallel only with isolated test data and no bypass of access controls.

### Immediate execution checklist

1. Confirm GitHub ruleset/branch protection and required checks for `main`.
2. Add tests that explicitly document current single-admin behavior and prevent accidental exposure of the product as multi-user; then implement the ownership model before multi-user release.
3. Run live Blob smoke tests for project create/read/update/history and asset upload/read/list, including checksum and concurrency checks.
4. Complete representative GLB and physical GPU/touch acceptance.
5. Complete HTML security/accessibility review and expand the regression suite.
6. Run live Gemini project/learning generation tests with a representative quality matrix and verified error handling.
7. Keep MP4 worker, YouTube, Canva, and multi-user collaboration marked incomplete until their respective exit gates are met.
8. Update this same roadmap after each evidence-backed checkpoint; do not create parallel roadmap documents or new branches solely for tracking.

### Audit conclusion

The current repository has meaningful automated progress: the universal HTML editing/export path, structured learning generation, and a substantial manifest-driven Three.js workflow are implemented, with CI #338 green and 10/10 recorded browser tests. It is **not yet accurate to call the whole product final or production-ready**. The highest-risk architectural gap is authentication without resource ownership/tenant authorization; the clearest remaining product acceptance gaps are live storage/provider checks, representative GLB/physical GPU testing, and HTML safety/accessibility breadth. Video rendering, YouTube/Canva publishing, and multi-user workspace remain future work rather than completed features.



## 13.31 P0 authorization foundation — implementation and CI acceptance — 13 December 2026

### Source changes committed to `main`

- Added `api/_lib/authorization.ts` with a single principal-resolution boundary. Signed administrator sessions resolve to the bootstrap admin principal; the server API token resolves to a separate service principal. Neither identity nor workspace is accepted from client-supplied ownership fields.
- Defined the current explicit operating boundary as `workspace:single-admin`. This is intentionally a one-workspace deployment, not a multi-tenant claim.
- Extended Project Manifest v1 with optional server-owned `ownerId` and `workspaceId` fields. The API stamps these fields at creation and preserves the stored values during updates.
- Scoped project list, direct read, revision history, and update operations to the resolved workspace. Revision history first verifies access to the parent current manifest.
- Scoped asset list and binary reads. Uploads stamp ownership, and an upload that supplies `projectId` must reference an existing valid project in the principal workspace.
- Scoped job list, direct read, and updates; new jobs receive server-stamped ownership.
- Switched protected AI model/generation/regeneration/TTS/voiceover routes and legacy migration to the shared principal resolver. TTS and voiceover outputs receive workspace ownership metadata.
- Kept legacy records without workspace metadata in the current default workspace for backward compatibility. This fallback is safe only while the deployment remains single-admin and must be migrated/removed before adding any non-admin principal.

### Tests and CI evidence

- Added `api/_lib/authorization.test.mjs` covering API-token service identity, signed admin identity, cross-origin mutation rejection, workspace mismatch denial, legacy single-admin fallback, and server-side ownership stamping.
- Extended `src/services/project-manifest.test.mjs` to validate valid and malformed scope metadata.
- GitHub Actions **Edu3D CI #365** passed for commit `3310b6291966a61799d44ed44e5e5d8c4672c2c6`:
  - `npm ci`: pass.
  - Dependency audit: 0 vulnerabilities reported in this run (full and production scopes).
  - API/unit tests: **69/69 pass**.
  - TypeScript: pass.
  - Production build: pass.
  - Playwright browser E2E: **10/10 pass**.
  - Both `validate` and `browser-e2e` jobs: success.
- Two intermediate CI failures were diagnosed and corrected before this green run: explicit `.ts` module extension was required for Node's test runner, and the asset list filter needed a nullable type guard before sorting.

### P0 completion assessment

**Implemented and CI-tested for the existing single-admin deployment.** Resource access now has an explicit server-derived workspace boundary rather than relying on authentication alone.

**P0 is not fully closed for multi-user release.** The repository still has no verified end-user identity provider, persisted workspace membership, project-level membership/role capabilities, or a second authenticated workspace principal. Unit tests prove the workspace predicate rejects a foreign workspace, but they are not a substitute for route-level IDOR tests against a real second principal. Do not enable ordinary-user signup or describe the application as tenant-isolated.

### Remaining P0 gates

1. Select and integrate a verified user identity provider; do not infer identity from request body, headers, or client storage.
2. Persist workspace membership and role/capability assignments.
3. Replace the legacy-default workspace fallback with an auditable migration of all existing projects, revisions, jobs, and assets.
4. Add route-level cross-workspace IDOR tests for every project, revision, asset, job, AI, and provider-connection operation, including every supported HTTP method.
5. Run isolated live Blob tests for project create/read/update/history, asset upload/read/list, and ETag conflict behavior.
6. Verify GitHub branch protection/ruleset and required status checks; this could not be confirmed from the available repository source and CI evidence.

### Next action

Keep the application single-admin while closing the identity-provider and membership design. In parallel, execute live Blob smoke tests and prepare the route-level authorization test harness. Only after those gates pass may the multi-user/workspace release status change.


## 13.32 Neon Auth integration discovery and dependency gate — 13 December 2026

### User decision

- The user approved Neon Auth as the identity provider for Edu3D Studio.
- Migration requirement: preserve the existing administrator login/session as a recovery path until Neon Auth login, API token verification, administrator mapping, and resource authorization have passed end-to-end acceptance. Do not remove or silently replace the current admin login during the transition.
- Continue operating on `main`; no Vercel deployment is authorized by this approval.

### Verified repository state

- The current login endpoint is `POST /api/auth/login`, which validates the server-side `EDU3D_ADMIN_PASSWORD` and issues an HMAC-signed `edu3d_session` cookie. The UI checks this session and currently presents an administrator-only login.
- Protected API handlers resolve the existing signed administrator cookie or server API token through `api/_lib/authorization.ts`.
- The application currently has no Neon Auth client SDK dependency or Neon Auth URL configured in the checked-in `.env.example`.

### Verified Neon account state and blocker

- The connected Neon account listing returned only `PKE-export-platform` and `PKE-export-platform-legacy-migration-source`; a search for `edu3d` returned no project.
- Neither PKE project is an acceptable target for Edu3D authentication. No Neon Auth provisioning, schema creation, OAuth/email setting change, or database migration was performed.
- Neon Auth requires a specific Neon project and branch. Without an Edu3D-owned target project, its Auth base URL/JWKS URL and branch identity cannot be safely determined. This is an external configuration dependency, not a code defect.

### Integration design confirmed from Neon documentation

- Use Managed Better Auth (`auth_provider: better_auth`) rather than the legacy Stack Auth integration.
- React client obtains the Managed Better Auth session JWT and sends it to Edu3D API as a Bearer token.
- Server verifies the JWT signature using the branch's Neon Auth JWKS endpoint and validates issuer/expiry before deriving the immutable subject. Never accept a user ID, role, or workspace from request JSON or untrusted headers.
- Map the verified Neon Auth subject to an application user and workspace membership record. Bootstrap the existing administrator explicitly; do not infer administrator privilege solely from email text or first-user status.
- Preserve the existing admin session during staged rollout. Disable legacy login only after an explicit cutover decision and successful recovery-path test.

### Work not yet performed

- Neon Auth is **NOT PROVISIONED** for Edu3D; no project/branch target exists in the connected Neon account.
- No frontend auth SDK, server JWT/JWKS verifier, membership schema, admin identity mapping, or route-level second-principal IDOR suite has been committed as part of this discovery checkpoint.
- No credentials, redirect domains, SMTP settings, OAuth providers, users, or database schemas were changed.

### Required next action / acceptance gate

1. Create or connect the dedicated Neon project for Edu3D Studio and identify its intended production branch. Do not reuse either PKE project.
2. Once the dedicated project appears in the connected Neon account, inspect its branch and existing schema, then provision Managed Better Auth on that branch only.
3. Configure trusted application origins and the selected sign-in method; email verification/reset must be live-tested before enabling ordinary sign-up. Social OAuth is optional and must not be treated as mandatory.
4. Implement the React auth client, server-side JWT/JWKS verification, persistent user/workspace membership, and explicit bootstrap-admin mapping while retaining the old login as a temporary recovery path.
5. Migrate legacy resources through an auditable, idempotent backfill; remove the legacy default-workspace fallback only after all records are accounted for.
6. Add route-level cross-workspace IDOR tests for every project, revision, asset, job, AI, and provider-connection operation using two independently authenticated users.
7. Run CI and isolated auth UAT. Do not claim multi-user readiness or deploy until sign-in, verification, reset, logout, session expiry, admin recovery, and negative authorization tests pass.

**Checkpoint status: DESIGN CONFIRMED / IMPLEMENTATION BLOCKED ON DEDICATED EDU3D NEON PROJECT.** This is not a claim that Neon Auth has been integrated or that P0 multi-user authorization is closed.


## 13.33 Dedicated Neon project and Managed Better Auth provisioned — 13 December 2026

### Provisioning result

- Created a dedicated Neon project **`edu3d-studio`** in the existing Neon organization, separate from both PKE projects.
- Project ID: `lucky-block-98939555`; region: `aws-ap-southeast-1` (Singapore); PostgreSQL: 18.
- Created the default `main` branch: `br-silent-math-bi6f2bam`, default database `edu3d`, owner role `edu3d_owner`. Branch state is `ready`.
- Neon Managed Better Auth provisioned on this branch using `better_auth`. The managed schema `neon_auth` now contains the Better Auth account, invitation, JWKS, member, organization, project_config, session, user, and verification tables.
- Neon Auth base URL: `https://ep-autumn-waterfall-bi4i5s53.neonauth.c-5.ap-southeast-1.aws.neon.tech/edu3d/auth`.
- JWKS URL: `https://ep-autumn-waterfall-bi4i5s53.neonauth.c-5.ap-southeast-1.aws.neon.tech/edu3d/auth/.well-known/jwks.json`.
- Auth application display name set to **Edu3D Studio**.

### Application database foundation created

Created and verified these tables in the new `edu3d` database:

- `public.workspaces`: workspace identity, slug, and lifecycle status.
- `public.workspace_memberships`: Neon Auth user to workspace mapping, role, membership status, and inviter; references `neon_auth.user`.
- `public.project_memberships`: per-project role and status, constrained to an existing workspace membership.
- `public.auth_audit_events`: append-oriented authentication/authorization event record structure.
- Created the initial `Edu3D Studio` workspace (`edu3d-studio`) with UUID `1fd74cb7-94af-4b1e-947a-34953af91f08`.

### Auth configuration

- Email/password sign-in enabled.
- Email verification required; OTP verification configured; verification email enabled on sign-up and sign-in.
- Sign-up remains enabled, but a new account has no application workspace membership by default and must be denied application API access until explicitly assigned.
- Password-reset revokes existing sessions.
- Neon shared email sender is currently configured. Deliverability and actual inbox verification have **not** been tested; do not treat email as live-accepted yet.
- Trusted origins are still empty. Localhost is currently allowed by Neon Auth. Add only verified Edu3D deployment origins before browser integration/UAT; do not guess the Vercel hostname.
- No social OAuth provider is required or configured by this step.

### Operational constraints and verification

- The account rejected a requested custom compute suspend interval; project creation succeeded using the account default.
- The account maximum history retention is 21,600 seconds (6 hours); project was created at that maximum.
- Project and branch are separate from PKE. No PKE schema, data, or configuration was changed.
- No admin user has been created or mapped yet. No existing admin password/session was changed.
- No Vercel environment variables were modified and no deployment was triggered.
- Branch is currently not protected; GitHub ruleset/Neon branch protection still needs a separate governance decision.

### Current status and next implementation steps

**Neon infrastructure: PROVISIONED. Application identity integration: NOT YET IMPLEMENTED.**

1. Implement the Neon Auth React client and API token retrieval using the supported Managed Better Auth SDK.
2. Implement server-side JWT signature/issuer/expiry verification against the exact JWKS URL above. Keep the HMAC admin login available as recovery until cutover acceptance.
3. Resolve verified Neon user IDs to active workspace membership and project capability. A verified login without membership must not grant access.
4. Create and explicitly assign the existing administrator identity only after the user confirms the email address to bootstrap; do not infer the account from email or automatically grant the first registrant owner rights.
5. Configure verified trusted origins and verify OTP delivery, sign-in, reset, session revocation, logout, and session expiry.
6. Backfill existing Blob project/job/asset ownership into the new workspace only after an inventory and dry-run; the new database is not yet connected to legacy Blob resources.
7. Add two-user route-level IDOR tests, then run CI. Do not claim multi-user release readiness or deploy before these gates pass.

**Checkpoint status: DEDICATED DATABASE + NEON AUTH PROVISIONED; CLIENT/SERVER INTEGRATION AND LIVE EMAIL UAT REMAIN OPEN.**


## 13.34 Database branch governance — strict no-new-branch rule — 13 December 2026

### Mandatory user instruction

**NEONDB MUST NOT HAVE ANY ADDITIONAL BRANCH CREATED, FOR ANY REASON.**

This is a hard project constraint, not a preference or temporary guideline:

- The dedicated Neon project `edu3d-studio` must use its existing default production branch `main` only (`br-silent-math-bi6f2bam`).
- Do not create a Neon branch for development, testing, preview, staging, migration rehearsal, backup, experimentation, CI, recovery, or any other purpose.
- No exception is permitted, including an urgent fix or a request to parallelize work. If an operation or workflow requires an additional Neon branch, stop that operation and redesign it to work against the existing `main` branch safely.
- Do not create a branch automatically through a console, API, migration tool, CI workflow, or application integration.
- Before any Neon operation that could create a branch, inspect its arguments and explicitly ensure that it targets the existing project and existing `main` branch. Never use a branch-creation action.
- Run schema changes on the existing `main` branch only, with reviewed SQL, transaction boundaries, idempotency where appropriate, pre-change inventory, and post-change verification. Do not use a second branch as a migration rehearsal.
- Testing must use isolated schemas, clearly prefixed synthetic records, rollback/cleanup procedures, or disposable test fixtures within the existing branch. It must not require another Neon branch.
- Keep GitHub work on the repository's existing `main` branch as already instructed; do not create new Git branches either.

### Required controls and acceptance

1. Treat `edu3d-studio/main` as the sole permitted Neon branch for all future work.
2. Every database task must record the exact project ID and branch ID it targets before execution.
3. Review CI, scripts, documentation, and developer instructions for commands or automation that implicitly create Neon branches; disable or remove those paths.
4. Do not create a branch to satisfy a tool's default workflow. If the tool cannot operate on the existing branch, report the limitation and use a supported alternative.
5. Periodically list branches for project `lucky-block-98939555` and verify that no additional branch has appeared. Any unexpected branch is an incident to investigate, not permission to create more branches.

**Status:** POLICY RECORDED / ENFORCEMENT REVIEW REQUIRED. At this checkpoint, the provisioned Neon project has one known branch, the default `main`. This note does not claim that automatic branch creation has already been technically disabled at the Neon account level.


## 13.35 Neon Auth application integration — repository preflight — 13 December 2026

### Source inspection after the database-branch policy was recorded

- Re-inspected `package.json`, `package-lock.json`, `src/App.tsx`, `src/services/orchestrator.ts`, `api/auth/login.ts`, `api/auth/session.ts`, `api/_lib/http.ts`, `api/_lib/authorization.ts`, the authorization tests, and `.github/workflows/ci.yml` on `main`.
- The browser still uses the legacy administrator-password form and the `/api/auth/login` HMAC session. The shared API principal resolver accepts only the existing admin session or server API token.
- `package.json` does not yet declare a Neon Auth SDK or a direct PostgreSQL client. `jose` appears in the lockfile transitively but is not a direct dependency; do not rely on a transitive package for production JWT verification.
- The new Neon workspace and membership tables exist, but the application has no configured runtime database connection or code that reads those memberships. Provisioned tables alone do not authorize an application user.
- Targeted repository search did not surface a Neon branch-creation call. This is not a completed repository-wide scan; CI/scripts and the wider source tree still need explicit review for implicit branch creation.

### Official Neon integration contract checked

- Current Neon package guidance identifies `@neon/auth` as the maintained auth package; the older `@neondatabase/auth` package is deprecated. Do not introduce the deprecated package.
- Managed Better Auth uses the SDK's email sign-in/sign-up/session methods. The browser obtains a short-lived JWT and sends it to the application API as a Bearer token.
- The API must verify JWT signature against the exact Managed Auth JWKS endpoint and validate issuer and expiry before using the immutable `sub` as the Neon user ID.
- The server must then query `public.workspace_memberships` and require an active membership. A verified Neon identity with no active membership must receive 403; sign-up must never automatically grant workspace access or administrator privileges.
- References checked: Neon Auth SDK repository/package guidance (`https://github.com/neondatabase/neon-pkgs`), Managed Better Auth authentication flow (`https://neon.com/docs/auth/authentication-flow`), and Neon JWT verification guidance (`https://neon.com/docs/compute/functions/authentication`).

### Inputs and technical dependencies still required

1. The user must confirm the exact email address that should become the explicitly bootstrapped Edu3D Super Admin. No administrator identity is inferred from previous accounts or from the first registrant.
2. The user must confirm the exact browser origin/domain used by Edu3D. Add only that verified origin to Neon Auth trusted domains; do not guess a Vercel URL. Localhost can be configured separately for local development if needed.
3. Add the maintained `@neon/auth` client dependency and a supported direct server database connection dependency, with the package lock regenerated and CI validated. Do not hand-edit dependency integrity metadata.
4. Configure encrypted runtime variables for the Auth base URL, JWKS URL, and server-only database connection. Never expose the database connection string or private credentials to the browser.
5. Implement JWT/JWKS verification, membership resolution, explicit bootstrap-admin assignment, and role enforcement while preserving the legacy HMAC administrator login as a tested recovery path.
6. Backfill legacy Blob resources through an auditable dry-run and idempotent execution before removing the legacy default-workspace fallback.
7. Add route-level two-user IDOR tests across every protected resource route and method; verify OTP delivery, sign-in, sign-out, expiry, reset/revocation, and unauthorized/no-membership denial.

### Work performed and boundaries

- This checkpoint is source/configuration inspection and integration-contract research only. No application code, dependency manifest, Auth trusted-domain setting, user account, membership, or database schema was changed in this preflight.
- No Vercel environment variables were changed and no deployment was triggered.
- Neon branch policy remains absolute: all future DB operations must target only project `lucky-block-98939555`, branch `br-silent-math-bi6f2bam` (`main`). Never create a Neon branch for any purpose.

**Checkpoint status: PREFLIGHT COMPLETE / APPLICATION INTEGRATION NOT YET IMPLEMENTED.** The missing administrator email and verified app origin are user inputs; the package/connection dependencies and code integration remain implementation work. Do not label Neon Auth as integrated until the acceptance gates above pass.


## 13.36 Trial identity and deployment constraints — user confirmation — 13 December 2026

### Confirmed by user

- Designated Edu3D Studio Super Admin email: `koenbroto@gmail.com`.
- The application has no production/custom domain yet and remains in trial.
- Use localhost for trial development where supported by the existing Neon Auth configuration. Do not invent or register a Vercel deployment URL as a trusted origin.
- Vercel deployment is explicitly deferred until the application and integration are mature. Do not trigger Vercel deployment/build promotion as part of this work; avoid consuming deployment quota.
- Keep all implementation and documentation changes on the existing GitHub `main` branch.

### Consequences for the implementation

1. Treat `koenbroto@gmail.com` as the explicitly designated Super Admin identity, but grant the privileged role only after Neon Auth has verified that exact account identity. Do not grant privilege merely because an incoming registration claims this email.
2. If the account does not yet exist, the user must complete Neon Auth sign-up and email OTP verification first. Then an operator-controlled, idempotent bootstrap action may map the verified Neon user UUID to the existing `edu3d-studio` workspace as owner/admin.
3. Keep trusted origins restricted to supported localhost trial origins for now; no guessed Vercel origin and no wildcard origin.
4. Do not change Vercel environment variables, deployment settings, or trigger a deployment. Record all required future production variables and trusted-origin configuration in this roadmap.
5. The no-additional-Neon-branch rule in section 13.34 remains absolute. All checks and database changes must target only the existing Neon `main` branch.

### Current status

**USER INPUTS RECEIVED / TRIAL MODE CONFIRMED.** Super Admin email is designated, but account existence, OTP delivery, and verified user UUID must be checked before privileged membership is assigned. Production domain and Vercel deployment remain intentionally deferred.


## 13.37 Super Admin identity and trial-origin verification — 13 December 2026

### Live Neon verification on the only permitted branch

Target was explicitly fixed before querying:
- Neon project: `lucky-block-98939555`
- Database: `edu3d`
- Branch: `main` / `br-silent-math-bi6f2bam`

Read-only verification results:
- `neon_auth.user` contains no account matching `koenbroto@gmail.com`.
- `public.workspace_memberships` contains no membership for that email.
- Neon Auth email/password sign-up is enabled; email verification is required and uses OTP.
- `allow_localhost=true`; `trusted_origins=[]`.
- Shared sender is `auth@mail.myneon.app` with sender name `Neon Auth`. Live inbox delivery is not yet verified.
- Branch inventory still returns exactly one branch: `main`.

### Trial identity policy

- `koenbroto@gmail.com` is the user-designated Super Admin email.
- It is a designated identity only; it is not yet an authenticated Neon user and has no workspace membership.
- Do not insert an owner/admin membership until the account exists and its email is verified. Then resolve the exact immutable Neon user UUID from `neon_auth.user` and perform an explicit, auditable, idempotent bootstrap membership assignment.
- Do not grant admin based solely on an email string supplied in a request, a client-side flag, or first registration.
- There is no production domain yet. Do not add guessed Vercel/custom origins. Localhost remains enabled for trial; localhost ports are pre-approved by Neon Auth when this setting is enabled.
- Vercel deployment, production environment setup, production trusted-origin registration, and promotion are explicitly deferred until the user approves after the app is mature.

### Implementation research and current blocker

- Rechecked current Neon Managed Auth guidance for the Vite/React integration. The supported auth-only client is `@neon/auth`; React uses `createAuthClient` with `BetterAuthReactAdapter()`. The SDK exposes email sign-up/sign-in, session retrieval, sign-out, and `authClient.token()`.
- The managed SDK issues short-lived EdDSA JWTs (15-minute expiry). The server must verify them using the exact branch JWKS URL and issuer derived from the Auth base URL, then independently resolve active workspace membership. A valid JWT is identity, not workspace authorization.
- Current upstream package manifest inspected at `neondatabase/neon-pkgs/packages/auth/package.json`: `@neon/auth` version `0.8.2`.
- Attempted to query the npm registry from the execution environment to install the package and regenerate the lockfile; the command timed out. Therefore no package manifest, lockfile, application source, or CI workflow was changed in this step. Do not hand-edit lockfile integrity/dependency metadata or add SDK imports before a reproducible lockfile can be generated and CI-tested.
- The app remains on its legacy HMAC admin login. It is not yet connected to Neon Auth. Preserve this recovery path until the new flow passes the complete test matrix.

### Next implementation sequence

1. In a network-enabled repository workspace, install `@neon/auth` using the package manager and commit the generated lockfile on the existing GitHub `main` branch only.
2. Add the trial sign-up/sign-in/OTP verification/session/sign-out UI for the designated Super Admin identity; show explicit pending/error states and do not imply successful signup until Neon confirms it.
3. Add server-side Managed Auth JWT verification against the branch JWKS and issuer. Never trust browser-supplied user/workspace/role identifiers.
4. Add a server-only database connection and membership resolver. Fail closed when there is no active membership.
5. After the user completes sign-up and OTP verification, perform the explicit Super Admin membership bootstrap for the exact verified Neon user UUID.
6. Add two-principal cross-workspace IDOR tests, resource ownership migration/backfill dry-run, and route-level auth tests. Keep legacy HMAC login as recovery until all gates pass.
7. Verify signup, OTP delivery, login, session restoration, logout, wrong-password handling, expiry, password reset/session revocation, no-membership denial, and authorized Super Admin access.
8. Only after all tests and user acceptance: prepare Vercel environment variables and production trusted origin. Deployment remains a separate, explicit approval step.

**Status: IDENTITY DESIGN CONFIRMED / USER ACCOUNT NOT YET REGISTERED / APPLICATION INTEGRATION BLOCKED ON REPRODUCIBLE SDK INSTALL AND LOCKFILE GENERATION.** No Vercel deployment was run and no additional Neon branch was created.



## 13.38 Latest progress audit and next-stage execution gate — 13 December 2026

### Repository and CI re-check

Audit performed against the existing GitHub `main` branch after checkpoint 13.37.

- Latest repository commit at audit time: `1b25e6c4f778c7983bb517b39746227fa5f7c96d` — `docs(roadmap): verify trial Super Admin and auth integration blockers`.
- Latest GitHub Actions run: **Edu3D CI #373**, commit `1b25e6c4f778c7983bb517b39746227fa5f7c96d`, completed with conclusion **success**.
- The consecutive roadmap/provisioning runs #366–#373 were all completed successfully on `main`.
- CI workflow currently executes `npm ci`, dependency audit reporting, API helper tests, TypeScript typecheck, production build, and Playwright browser smoke tests. A successful run proves only those automated scopes; it does not prove Neon Auth integration, OTP delivery, live Blob/Gemini operations, or deployment.
- `package.json` still has no `@neon/auth` dependency or direct PostgreSQL driver. `package-lock.json` contains no `@neon/auth` entry.
- `src/App.tsx` still restores the legacy admin session and presents the administrator-password login. `api/auth/login.ts` still issues the legacy HMAC session; `api/auth/session.ts` still validates that session. `api/_lib/authorization.ts` still resolves the single-admin/service-token principals and does not validate Neon JWTs or query workspace memberships.
- Latest read-only Neon check: designated admin account count **0**, membership count **0**. No privilege was assigned.
- Neon branch inventory: exactly one branch, `main` / `br-silent-math-bi6f2bam`, ready and default. No additional branch was created.
- Auth configuration remains email/password sign-up with mandatory OTP verification; `allow_localhost=true`; no trusted origins are configured; shared sender delivery has not been live-tested.
- No Vercel deployment, promotion, environment-variable mutation, or production-domain assumption was made.

### Updated status matrix

| Gate | Current status | Evidence / remaining condition |
|---|---|---|
| Main-branch roadmap and CI baseline | **PASS** | Latest CI #373 success. |
| Neon single-branch governance | **PASS (inventory)** | One branch only; policy remains mandatory. Repository-wide implicit-branch-creation scan is still required. |
| Dedicated Neon Auth infrastructure | **PROVISIONED** | Auth endpoint and JWKS configured; localhost allowed. |
| Designated Super Admin account | **BLOCKED / WAITING FOR USER SIGN-UP** | No matching Neon user and no workspace membership. |
| Browser Neon Auth sign-up/sign-in/OTP/session | **NOT IMPLEMENTED** | UI still uses HMAC admin password. |
| API JWT/JWKS verification | **NOT IMPLEMENTED** | No Neon bearer-token validation. |
| Database-backed membership authorization | **NOT IMPLEMENTED** | No runtime DB connection or membership resolver in application. |
| Cross-user / cross-workspace IDOR | **NOT ACCEPTED** | Requires a second verified identity and route-level denial/allow tests. |
| Legacy Blob ownership backfill | **NOT STARTED** | Inventory and dry-run required before migration. |
| Live OTP email delivery | **NOT VERIFIED** | Must be tested using the actual signup flow. |
| Vercel deployment | **INTENTIONALLY DEFERRED** | Trial mode; explicit user approval required later. |

### Next-stage work order (do not bypass gates)

1. Complete a repository-wide read-only scan of source, scripts, CI, and documentation for Neon branch-creation APIs/commands. Record exact findings. Do not invoke any branch-creation tool or workflow.
2. Resolve the reproducible dependency-install constraint. The prior npm registry request timed out; do not hand-edit `package-lock.json`. Use a network-enabled package-manager environment to add the maintained `@neon/auth` package and a supported direct server-side database driver, then regenerate the lockfile with `npm install` and validate with `npm ci`.
3. Implement the browser auth flow with explicit pending, OTP-required, success, and error states. Do not claim registration or login succeeded until the provider confirms it.
4. Implement API-side JWT verification (signature, issuer, expiry, audience where applicable) using the exact Managed Auth JWKS endpoint; never trust client-supplied user IDs, workspace IDs, or roles.
5. Implement server-only database access and fail-closed active-membership lookup. A valid JWT without active membership must be denied.
6. Keep the HMAC administrator login as a controlled recovery path until the Neon Auth flow passes its acceptance matrix. Do not let the legacy single-admin workspace fallback authorize a newly introduced non-admin principal.
7. Inventory Blob projects, assets, and jobs; produce an ownership backfill dry-run with counts and collision/orphan reporting. Do not mutate legacy ownership until the dry-run is reviewed and idempotency is proven.
8. Add automated tests for missing/invalid/expired JWT, unknown user, no membership, inactive membership, cross-workspace resource access, method/origin rules, service-token scope, and legacy recovery.
9. After the designated account has completed OTP verification, map its exact Neon user UUID to the existing workspace through an explicit, auditable, idempotent bootstrap. Never grant owner/admin on first registration.
10. Run full CI and the live trial acceptance matrix. Mark each gate PASS only with direct evidence. Production origin, Vercel variables, deployment, and promotion remain separate future approvals.

### Execution safety controls

- GitHub: existing `main` only; no new Git branches.
- Neon: project `lucky-block-98939555`, database `edu3d`, branch `br-silent-math-bi6f2bam` only. No migration-preparation, query-tuning, or other workflow that creates a temporary Neon branch may be used.
- Database changes, if later needed, must be reviewed and applied directly to the existing branch with explicit user authorization, transaction safety, and post-change verification.
- Vercel: read-only status inspection only; do not deploy, promote, or change project/environment configuration.
- Never expose database connection strings, passwords, signing secrets, or OTP values in source control or reports.

**Checkpoint status: CI BASELINE PASS / NEON AUTH APPLICATION INTEGRATION STILL BLOCKED / TRIAL DEPLOYMENT DEFERRED.** The next implementation gate is a reproducible dependency installation followed by the browser auth and server authorization work. A green CI run alone does not close these blockers.



## 13.39 Repository branch-creation audit and post-roadmap CI result — 13 December 2026

### Branch-creation audit

Read-only scan performed against the current `main` tree (79 tracked paths). Executable application/API source, tests, package manifests/lockfile, Vite/Playwright configuration, GitHub Actions workflow, environment example, README, integration notes, and operational documentation were inspected for branch-creation indicators, including `create_branch`, `branches.create`, `neonctl`, `prepare_database_migration`, temporary-branch helpers, and Neon branch API patterns.

- No branch-creation implementation or command was found in the inspected application code, tests, package scripts, CI workflow, or integration/configuration files.
- The only relevant branch references found were the explicit governance and audit instructions in this roadmap.
- This is a source-tree audit, not a provider-level permission lock. The connected Neon account/tooling may still technically expose branch creation; the operational prohibition remains absolute.
- No branch creation, migration-preparation workflow, query-tuning workflow, or branch-mutating operation was invoked.

### Post-update validation

- Roadmap update commit: `277c989b85225c090e49c94f67c30f330c14b48b`.
- GitHub Actions **Edu3D CI #374** ran for that exact commit on `main` and completed with conclusion **success**.
- Neon inventory was checked again after CI: exactly one ready/default branch remains, `main` / `br-silent-math-bi6f2bam`.

**Checkpoint status: ROADMAP UPDATE CI PASS / SOURCE SCAN FOUND NO BRANCH-CREATION PATHS / NEON SINGLE-BRANCH INVENTORY PASS.** This does not remove the outstanding Neon Auth implementation blockers in section 13.38.


## 13.40 Neon Auth application integration — implementation checkpoint, 13 December 2026

### Implemented on the existing main worktree

- Added maintained dependencies `@neon/auth` 0.8.2, `@neondatabase/serverless` 1.2.2, and direct `jose`; regenerated `package-lock.json`. Clean `npm ci` completed successfully.
- Replaced the password-only login screen with Neon Auth email/password sign-in, trial sign-up, OTP verification/resend, membership-pending messaging, and a legacy HMAC recovery path.
- Added server-side Managed Auth JWT verification using the JWKS endpoint, EdDSA-only signatures, issuer/expiry/subject validation, UUID subject validation, and cached remote JWKS.
- Added server-only PostgreSQL membership lookup against the provisioned workspace. Only active `owner` and `admin` memberships are admitted; editor/viewer/student roles remain denied until capability-level RBAC is implemented.
- Made Bearer tokens authoritative: invalid JWTs and verified identities without active owner/admin membership cannot fall back to the legacy HMAC cookie.
- Routed the generic AI generation endpoint through the same principal resolver and attached Neon JWTs to protected browser API calls.
- Updated environment documentation. Database credentials remain server-only; no secrets were committed or configured in Vercel.
- Confirmed the public Neon JWKS endpoint is reachable and publishes an Ed25519/EdDSA signing key. The actual JWT issuer still requires confirmation from a real authenticated session.
- No migration, data mutation, membership creation, or ownership backfill was performed.

### Local verification after clean install

- `npm ci`: **PASS**, 0 vulnerabilities.
- `npm run typecheck`: **PASS**.
- `npm test`: **76/76 PASS**, including JWT signature/issuer/expiry/subject rejection, membership role mapping, and invalid-Bearer no-fallback.
- `npm run build`: **PASS**; existing bundle-size warning remains non-blocking.
- `npm run test:e2e`: **10/10 PASS**.
- `npm audit --omit=dev`: **0 vulnerabilities**.
- `git diff --check`: **PASS**.

### Remaining live acceptance gates

1. Configure the real server-only `DATABASE_URL`; without it, membership authorization fails closed.
2. `koenbroto@gmail.com` has not registered through Neon Auth; no matching Neon user or workspace membership exists.
3. Real OTP email delivery and sign-up → OTP → sign-in have not yet been tested with a user-controlled mailbox.
4. Confirm the exact JWT `iss` claim from the first real Managed Auth session before finalizing `NEON_AUTH_ISSUER`.
5. After verified sign-up only, explicitly bootstrap the exact Neon user UUID as workspace owner/admin. Never promote the first registrant automatically.
6. Inventory legacy Blob ownership and complete a reviewed idempotent backfill before new principals access those resources.
7. Complete cross-user/workspace IDOR acceptance with at least two real identities and the role/capability matrix.

### Governance

- Only the existing GitHub `main` branch is used; no Git branch was created.
- Neon remains exactly one branch: `main` / `br-silent-math-bi6f2bam`. No Neon branch, migration, or data mutation was performed.
- No Vercel deployment, promotion, or environment mutation was performed.
- The ephemeral development sandbox is not an application deployment.

**Checkpoint: LOCAL AUTH INTEGRATION BASELINE PASS / LIVE AUTH + DATABASE ENVIRONMENT + SUPER ADMIN BOOTSTRAP STILL BLOCKED.**


## 13.41 GitHub CI acceptance result for Neon Auth integration — 13 December 2026

- Implementation commit: `5a33e8bb148532aad1768b1bf144ce4cfe94bd82`.
- GitHub Actions run **#376** for that exact commit completed with overall conclusion **success**.
- `validate` job: dependency installation, vulnerability report, API helper tests, TypeScript typecheck, and production build all **PASS**.
- `browser-e2e` job: Chromium installation, application build, and browser smoke tests all **PASS**.
- Local confirmation on the same implementation: `npm ci`, typecheck, `npm test` (76/76), build, `npm run test:e2e` (10/10), production dependency audit (0 vulnerabilities), and `git diff --check` all **PASS**.
- The preceding CI #375 had a transient browser job failure at the Chromium installation step only; its `validate` job passed. CI #376 reran the complete pipeline successfully, including Chromium installation and browser tests.
- The implementation commit updated only the existing `main` branch. No new Git branch was created.
- Neon branch inventory rechecked after CI #376: exactly one ready/default branch, `main` / `br-silent-math-bi6f2bam`.
- No Vercel deployment, promotion, environment mutation, Neon branch creation, migration, or database data mutation occurred.

### Final gate classification at this checkpoint

**PASS:** code-level Neon Auth UI integration, JWT verifier unit tests, owner/admin membership gate, invalid-Bearer no-fallback, CI validation, build, browser smoke tests, dependency audit, single-Neon-branch governance.

**NOT YET PASS:** real OTP delivery; actual user sign-up and JWT issuer confirmation; server-only `DATABASE_URL` runtime connectivity; verified Super Admin membership bootstrap; legacy Blob ownership backfill; multi-identity cross-workspace IDOR acceptance.

**Next action:** configure the private runtime database connection and have the designated Super Admin complete the Neon Auth sign-up/OTP flow. Only after those steps can the actual user UUID and JWT issuer be confirmed and the owner/admin membership be explicitly bootstrapped. Vercel deployment remains deferred until the complete live acceptance matrix passes and is separately approved.


## 13.42 — Vercel Hobby function-count refactor (2026-12-14)

**Scope:** Reduce the Vercel function inventory without changing the public AI API paths or weakening authorization.

- Consolidated the seven `/api/ai/*` endpoints behind one dynamic Vercel route, `api/ai/[action].ts`.
- Moved the seven original handler implementations to `src/server/ai/`; the router delegates to the same handlers, preserving their validation, authorization, HTTP methods, and response behavior.
- Public endpoint names retained: `generate-learning`, `generate-project`, `generate`, `models`, `regenerate-section`, `tts`, and `voiceover`.
- Function inventory is now **9** TypeScript API entrypoints (previously 15), within the Vercel Hobby limit of 12.
- Validation on the cloud sandbox: `npm run typecheck` PASS; `npm test` PASS; `npm run build` PASS. Build emits existing dependency annotation and large-chunk warnings only.
- No Neon schema/data changes; no new GitHub branch; no Production deployment or promotion.

**Remaining verification:** deploy a Preview from existing `main`, confirm Vercel reports READY and 9 functions, resolve Preview access protection for the owner, then test signup/OTP delivery end-to-end. Neon Auth account creation and OTP delivery are not claimed complete until verified directly.


## 13.43 — Preview deployment acceptance checkpoint (2026-12-14)

- Corrected refactor commit on existing `main`: `b23d1257227bb6ee0775dfba9db2b9bcd2b3edbf`.
- Cloud sandbox validation on that exact `main` snapshot: `npm run typecheck`, `npm test`, and `npm run build` all exited successfully.
- Vercel Preview deployment `dpl_7MgNcgHge77AiVqcVgEcvvwLaGbZ` reached **READY**. The previous Hobby-plan error for more than 12 Serverless Functions did not recur after consolidation; the source API entrypoint count is 9.
- Added the public `VITE_NEON_AUTH_URL` environment variable to **Preview only**. No private database URL, API token, session secret, or other secret was added to browser-visible configuration.
- Vercel SSO protection remains enabled. A user-scoped access grant was issued for the designated email; access requires the owner to authenticate with that Vercel identity.
- No Production deployment or promotion; no Neon schema/data mutation; no Neon branch creation; no GitHub branch creation.

**Still unverified:** browser signup completion, OTP email delivery, OTP verification, JWT issuer acceptance, `DATABASE_URL` runtime configuration, and owner membership bootstrap. These remain explicit live UAT gates; no account creation or OTP delivery is claimed.


## 13.44 — Neon Auth Preview runtime import failure (2026-12-14)

- Live signup successfully delivered an email OTP after the Preview origin was added to Neon Auth trusted origins. The user reached the email verification screen; this proves delivery, not verification or account activation.
- The subsequent browser request to `GET /api/auth/session` returned HTTP 500. Vercel runtime logs identified the exact startup failure: `ERR_MODULE_NOT_FOUND`, unable to resolve `/var/task/api/_lib/http` imported from `api/auth/session.js`.
- Root cause: ESM API handlers used extensionless relative imports for local modules; the Vercel Node.js runtime could not resolve them after TypeScript compilation.
- Corrective changes on the existing `main` branch: change auth route imports to explicit `.js` specifiers and align the authorization helper's internal relative imports with ESM output.
- Neon Auth trusted origin now includes the exact Preview deployment URL. Email/password signup with mandatory OTP remains enabled. No role, workspace membership, or Super Admin grant was created by this change.
- Required re-acceptance: clean install, typecheck, unit tests, production build, CI; new Preview deployment; verify `/api/auth/session` no longer crashes; request a fresh OTP and complete verification from the browser; confirm the resulting Neon user and membership state independently.
- Security note: the OTP displayed in the user's screenshot is considered exposed and must not be reused. No OTP or password is stored in this repository or roadmap.
- No new GitHub branch, Neon branch, schema migration, database data mutation, or Production deployment/promotion.

**Checkpoint: OTP EMAIL DELIVERY LIVE-VERIFIED / OTP VERIFICATION BLOCKED BY PREVIEW ESM MODULE RESOLUTION / FIX COMMITTED, REDEPLOY AND RE-TEST REQUIRED.**


### CI follow-up — 14 December 2026

- GitHub Actions run #385 for checkpoint commit `97ab28945d1755da60cf7f040c4574ff33bad954` completed **FAILURE**. The `browser-e2e` job passed (Chromium install, production build, browser smoke tests); the `validate` job failed at `npm test`, so typecheck/build steps in that job were skipped.
- Inspection of the test source identified the compatibility boundary: `authorization.test.mjs` imports TypeScript source files directly using `.ts` specifiers under Node's `--experimental-strip-types`. Changing those internal helper imports to `.js` breaks the test runtime even though Vercel API entrypoint imports need explicit runtime extensions.
- Corrected `api/_lib/authorization.ts` to retain its direct-TypeScript `.ts` imports. Explicit `.js` specifiers remain limited to the three deployed API auth route files.
- Follow-up commit: `ddb394292e18a41db65a3fe37b3fbbb9f2600487`. A new CI run is required; no pass is claimed until that run completes.

**Current gate: API auth route import correction committed / CI re-run pending / Preview redeployment pending.**


## 13.45 — Correct deployed Neon Auth helper resolution (2026-12-14)

- CI #386 (`ddb3942`) and #387 (`5011ccb`) both completed PASS: API helper tests, typecheck, build, and browser smoke tests.
- A real unauthenticated request to the newly built Preview `/api/auth/session` still returned HTTP 500. Vercel runtime logs provided the next precise root cause: `ERR_MODULE_NOT_FOUND`, missing `/var/task/api/_lib/neon-auth.ts` imported from `api/auth/session.js`.
- Corrective source changes: `api/auth/session.ts` now imports `neon-auth.js` and `authorization.js`; `api/_lib/authorization.ts` now imports its sibling helpers with explicit `.js` specifiers for Vercel's bundled ESM runtime.
- To preserve direct Node TypeScript source tests, added test-only loader `api/_lib/ts-source-loader.mjs` mapping relative `.js` specifiers to corresponding `.ts` source files when present; updated `npm test` to use this loader with Node type stripping.
- Relevant commits on the existing `main`: `c3e8a16`, `2ece57a`, `5aaa179`, `e92cc8a`.
- Preview build for `5011ccb` completed READY but runtime smoke test exposed the missing `.ts` import. New Preview deployment for `e92cc8a` was created as `dpl_2Jy54FbLPwma1LrqJRSz1Tgbrqjx`; at the time of this roadmap update it remains QUEUED. GitHub CI #391 for `e92cc8a` is also PENDING, so no pass is claimed for the latest loader change yet.
- Required closure: wait for CI #391; confirm Preview deployment READY; call `/api/auth/session` and verify it returns HTTP 200; inspect runtime logs for absence of module-resolution crashes; only then ask user to request a fresh OTP and complete verification. OTP displayed in earlier screenshot is exposed and must not be reused.
- Production remains untouched. No Neon schema/data changes, no new GitHub branch, no new Neon branch, and no role or workspace membership granted.

**Checkpoint: CI #386/#387 PASS / runtime ESM resolution failure identified and corrected in source / latest CI #391 and Preview redeployment pending.**


## 13.46 — CI PASS, Preview auth runtime wiring, and verified trial identity (2026-12-14)

- GitHub Actions run #392 for commit `82a224c935eadb15ec3026a223ea5d5bc19ae35f` completed **SUCCESS**. Both jobs passed: `validate` (dependency vulnerability report, API helper tests, TypeScript typecheck, production build) and `browser-e2e` (Chromium setup, build, browser smoke tests).
- Preview deployment `dpl_9MhiJLJPHi8AwwoBDsVhXynXyaqw` for the same commit is **READY** at `https://edu3d-studio-f563raajp-apphubsite.vercel.app`.
- Preview-only server environment wiring was added: `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, and `NEON_AUTH_ISSUER` (public endpoint/issuer configuration); `DATABASE_URL` was added as a sensitive Preview-only value. Production and Development targets were not changed.
- Created dedicated Neon Postgres role `edu3d_authz_reader` on the existing `main` branch. It is read-only and narrowed to SELECT on exactly `public.workspaces` and `public.workspace_memberships`; SELECT access to `public.auth_audit_events` was verified false. Default privileges were revoked so future public tables are not automatically readable by this role. The role connection URL is stored only as the encrypted Vercel Preview `DATABASE_URL`; its password is not recorded here.
- Read-only DB tests using `edu3d_authz_reader` passed for both required tables. Permission check: `can_read_workspaces=true`, `can_read_memberships=true`, `can_read_audit_events=false`.
- Neon Auth directory contains the designated trial user `koenbroto@gmail.com`: `emailVerified=true`, Better Auth role `user`, `banned=false`; one account row and one session row exist. This confirms OTP verification/account provisioning has completed. No workspace membership exists (count 0); no owner/admin membership or Super Admin grant was created. The user is authenticated at Neon Auth level but is not yet authorized for workspace resources.
- Live Preview smoke test after environment wiring: `GET /api/auth/session` returned HTTP 200 with unauthenticated state for a request without a bearer token; `authorizationAvailable=true`. No runtime errors were found for this deployment in the checked window. This does not yet prove a real browser bearer JWT is accepted by the API.
- Remaining acceptance gates: verify a real Neon-issued browser JWT against the configured issuer/JWKS on Preview; verify membership lookup returns denied until explicit workspace membership approval; after any authorized membership bootstrap, test owner/admin access and negative cross-workspace/unauthenticated cases. Do not assign membership automatically from email identity.
- No new GitHub branch, no new Neon branch, no schema migration, and no Production deployment/promotion. Existing single Neon `main` branch remains the target.

**Checkpoint: CI #392 PASS / Preview READY / Neon Auth email verified and account/session provisioned / least-privilege DB reader wired to Preview / real bearer-JWT acceptance and membership authorization remain open.**


## 13.47 — Trusted-origin alignment and roadmap CI re-acceptance (2026-12-14)

- Neon Auth configuration was re-read from the existing Neon `main` branch. Its authoritative `base_url` and `jwks_url` exactly match the Preview-only `NEON_AUTH_BASE_URL`, `NEON_AUTH_ISSUER`, and `NEON_AUTH_JWKS_URL` values configured for the app.
- Added the current Preview deployment origin `https://edu3d-studio-f563raajp-apphubsite.vercel.app` to Neon Auth trusted origins. The previous Preview origin was retained; no wildcard origin was added.
- Vercel Preview root returned HTTP 200 through the deployment fetch check. The Preview session endpoint continues to return HTTP 200 and `authorizationAvailable=true` when no bearer token is supplied.
- GitHub Actions run #393 for roadmap commit `e749db3` completed SUCCESS. The refreshed control-panel commit `867e2eef7a8f5241212beef5252bf3c4e35e8397` was then validated by CI run #394; both `validate` and `browser-e2e` completed SUCCESS.
- The Preview deployment currently tested remains `dpl_9MhiJLJPHi8AwwoBDsVhXynXyaqw`, READY on code commit `82a224c`; no Production promotion occurred.
- No workspace membership was inserted. The verified user remains Neon Auth role `user`, with no workspace authorization. The remaining live gate is a browser-originated Neon JWT request to `/api/auth/session`, followed by explicit authorization policy approval before any owner/admin membership assignment.

**Checkpoint: Neon Auth base/JWKS configuration aligned / current Preview trusted origin added / CI #394 PASS / Preview READY / workspace membership intentionally absent.**


## 13.48 — Trial login bearer-token handoff correction (14 December 2026)

**Observed acceptance failure:** the trial login screen continued to show “Sesi belum dapat diverifikasi oleh API Edu3D.” after sign-in. Source tracing established that `src/services/orchestrator.ts` obtains a bearer token through `getNeonAccessToken()` before calling `GET /api/auth/session`. The prior helper relied only on the SDK convenience method `getJWTToken()`; if that method returned an empty result while the current adapter session already held `session.access_token`, the API request was sent without a bearer token. The session endpoint then correctly reported an unauthenticated identity, and the UI displayed its generic verification message.

**Change committed to main:** `f44ed45a5c8c07c7b043b97adc73334edf6a73b5`. The token helper now tries `getJWTToken()` first and falls back to `adapter.getSession().data.session.access_token`, returning only a non-empty string. No token, password, OTP, or other credential is logged or exposed. This is a narrowly scoped client-side handoff correction; it does not grant workspace membership or elevate account roles.

**Verification state:** GitHub Actions run #396 was triggered for this commit and was still in progress at the time of this revision. Do not mark the fix CI-verified until the run and its required jobs complete successfully. After CI, create/inspect a Preview deployment and validate a real browser-originated session. The trial identity still has no active workspace membership; even a valid identity JWT must remain denied workspace access until a separately approved owner/admin bootstrap is completed.

**Safety and release boundary:** no database schema/data change, no Neon branch creation, no branch creation in GitHub, and no Production deployment or promotion. The only code target is the existing `main` branch.


## 13.49 — Preview frontend Neon Auth build-time configuration (14 December 2026)

**User-reported symptom:** the active trial page displayed “Neon Auth belum dikonfigurasi. Atur VITE_NEON_AUTH_URL untuk mode trial.”

**Configuration audit:** the Vercel project already contained `VITE_NEON_AUTH_URL` with the correct public Neon Auth base URL and Preview-only target. This is a public client configuration value, not a secret. The user's open Vercel Preview context pointed at an older deployment/commit (`5011ccb9...`), not the latest bearer-token fix. Vite embeds `VITE_*` variables at build time, so changing/confirming the project environment does not retrofit an already-built frontend bundle.

**Corrective action:** created a fresh explicit Preview deployment from GitHub `main` at code commit `f44ed45a5c8c07c7b043b97adc73334edf6a73b5`. Deployment ID `dpl_EqYbUFcaBmyDWiSjTXiTPtP8fsQ2`, URL `https://edu3d-studio-2t0x040ac-apphubsite.vercel.app`, state READY, target Preview. Inspected its served lazy frontend auth bundle and confirmed it contains the configured Neon Auth base URL. This validates that the client bundle now has the config value; it does not yet prove a browser login or API JWT acceptance.

**Release boundary:** this was an explicit Preview deployment only. No Production promotion, Neon schema/data change, membership grant, or role elevation was performed. Use this fresh Preview URL for the next browser acceptance test; do not use the older Preview deployment currently open in the Vercel panel.


## 13.50 — Neon Auth Invalid origin on current Preview (14 December 2026)

**UAT evidence:** browser screenshot showed Neon Auth `POST /sign-in/email` returning HTTP 403 and the UI displaying `Invalid origin`. The separate `/favicon.ico` 404 is unrelated to authentication.

**Root cause confirmed:** Neon Auth trusted-origin allowlist contained the two older Preview hostnames but did not contain the newly created Preview deployment hostname `https://edu3d-studio-2t0x040ac-apphubsite.vercel.app`. This is distinct from the Vite build-time `VITE_NEON_AUTH_URL` configuration, which had already been verified in the new bundle.

**Fix applied:** added the exact current Preview origin to Neon Auth trusted origins using the Neon Auth configuration API. Re-read configuration and verified the new origin is present alongside the two existing entries. No wildcard origin was added.

**Next acceptance gate:** retry sign-in from the current Preview URL. Confirm the `Invalid origin`/403 response is gone; then verify session/JWT acceptance and workspace authorization separately. A successful sign-in alone does not confer workspace membership or Super Admin privileges.


## 13.51 — Live JWT issuer mismatch found and corrected in Preview (14 December 2026)

**Evidence from user-supplied DevTools request:** `GET /api/auth/session` includes an Authorization Bearer header. The token claims show a valid UUID subject, `emailVerified=true`, `alg=EdDSA`, and an issuer equal to the Neon Auth host origin (no `/edu3d/auth` path). The request was made within the token's validity window. This rules out missing frontend bearer-token injection for this request.

**Confirmed configuration defect:** Preview `NEON_AUTH_ISSUER` was configured as the SDK base URL ending in `/edu3d/auth`, while the live JWT `iss` claim is the host origin only. `jose.jwtVerify(..., { issuer })` therefore rejects the otherwise valid token. This explains why `/api/auth/session` returned HTTP 200 with an unauthenticated status and the UI showed the generic session-verification warning.

**Correction applied:** upserted Preview-only `NEON_AUTH_ISSUER` to the exact host origin from the JWT `iss` claim. `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `VITE_NEON_AUTH_URL`, and Production variables were not changed. Triggered a fresh Preview redeployment from `main` commit `f44ed45a5c8c07c7b043b97adc73334edf6a73b5`: deployment `dpl_6A6pkU9jUQU2iAjXxj8p1z1hRPBp`, URL `https://edu3d-studio-7cd9t6lxg-apphubsite.vercel.app`. Build was still in progress at the time of this entry; do not treat as READY until rechecked.

**Security response:** the user inadvertently included an active Neon Auth bearer JWT and a Vercel access cookie in a DevTools paste. Do not quote, reuse, or log their values. Treat them as exposed and require sign-out/session revocation and fresh authentication before further UAT. No user role or workspace membership was changed.

**Remaining acceptance:** after Preview is READY and a fresh browser session is established, confirm `identityVerified=true` in the API response. Current account has no workspace membership, so `membershipActive=false` and `authenticated=false` remain the expected authorization result until an explicit membership bootstrap is approved. A verified identity must not be conflated with workspace authorization.


## 13.52 — Latest immutable Preview hostname added to Neon Auth trusted origins (14 December 2026)

**Why the prior UAT still showed HTTP 403 / `Invalid origin`:** the issuer-fix redeployment created a new immutable Vercel hostname, `https://edu3d-studio-7cd9t6lxg-apphubsite.vercel.app`. Neon Auth trusted origins still contained the earlier Preview hostnames, including the preceding `2t0x040ac` URL, but not this newly generated `7cd9t6lxg` origin. Thus the user tested a hostname that had never been allowlisted. This was a deployment-hostname allowlist gap, not evidence that the issuer correction failed.

**Fix applied and verified:** added the exact current deployment origin `https://edu3d-studio-7cd9t6lxg-apphubsite.vercel.app` to Better Auth trusted origins. Re-read Neon Auth configuration and confirmed the exact origin is present alongside the three prior explicit Preview origins. No wildcard was added. No redeployment is required for this allowlist-only change.

**Next UAT:** hard-refresh the exact `7cd9t6lxg` Preview URL and retry sign-in. Expected: the `Invalid origin` / 403 error should disappear. Then inspect `/api/auth/session` response for `identityVerified=true`. If the identity is verified but workspace membership is absent, keep workspace access denied pending explicit authorization approval.


## 13.53 — Explicit Super Admin owner bootstrap completed (14 December 2026)

**Approval:** the user explicitly approved assigning the verified account `koenbroto@gmail.com` as the primary Super Admin for the existing `edu3d-studio` workspace.

**Preflight checks:** confirmed exactly one matching Neon Auth user row; `emailVerified=true`, `banned=false`; confirmed workspace `edu3d-studio` exists and is active; confirmed no pre-existing membership row for this account/workspace; reviewed the membership role constraint and server authorization mapping. In this application, workspace membership role `owner` is accepted by `neonStateToPrincipal` as the workspace admin principal. The Better Auth global user role remains `user`; no global Neon Auth administrator privilege was granted.

**Production database change:** on the existing Neon `main` branch only, inserted an active `owner` membership for the verified account in workspace `1fd74cb7-94af-4b1e-947a-34953af91f08`. In the same SQL transaction, inserted audit event `workspace.owner.bootstrap` with outcome `success`, recording explicit approval, verified identity, single-workspace scope, and actor user ID. Transaction committed successfully.

**Post-change verification:** queried the database and confirmed exactly the expected membership: role `owner`, status `active`, matching verified email and workspace slug. Confirmed the audit event exists. Confirmed Neon Auth user remains `role=user`, `banned=false`, `emailVerified=true`. No other user, workspace, role, or membership was changed.

**Remaining acceptance:** sign out/in with a fresh Neon Auth session, then confirm the live `GET /api/auth/session` response returns `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, and `authenticated=true`. Then test owner-only dashboard access and a safe read/write smoke test. Do not call the bootstrap live-verified until the browser/API acceptance succeeds.

**Release boundary:** no GitHub branch created, no Neon branch created, no schema migration, and no Vercel Production deployment/promotion performed.


## 13.54 — Roadmap control-panel reconciliation after owner bootstrap (14 December 2026)

- Re-read the complete current `docs/ROADMAP.md` from `main`, the repository metadata, the current `.github/workflows/ci.yml`, recent commit history, and GitHub Actions run metadata.
- Current canonical repository branch is `main`. Latest head at this audit is `b6225d42035efda84267fcbd192a6e8676ebcaee` (`docs(roadmap): record approved workspace owner bootstrap`).
- GitHub Actions run #402 for that exact head completed `success`; run metadata confirms both required workflow jobs, `validate` and `browser-e2e`, completed successfully.
- Reconciled the top control panel, which was stale at audit 13 December / CI #394 and incorrectly said no owner membership existed. The detailed historical entry 13.53 is retained unchanged and remains the record of the approved Neon membership insertion and database post-check.
- Correct current authorization status: the active `owner` membership and `workspace.owner.bootstrap` audit event were verified in Neon on its existing `main` branch. This establishes the database membership bootstrap only. It does **not** establish that a fresh browser JWT is accepted by the current Preview API or that the owner dashboard works.
- Remaining owner acceptance: sign out/in to obtain a fresh session; verify browser-originated `GET /api/auth/session` returns `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, and `authenticated=true`; test owner-only dashboard access and a safe read/write smoke test.
- The latest recorded CI workflow at `.github/workflows/ci.yml` runs `npm ci`, API helper tests, typecheck, build and browser E2E. Its dependency audit step writes JSON reports but deliberately uses `|| true` for both `npm audit` commands. Therefore it is report-only, not a blocking security gate; review findings and establish a severity policy before release.
- No result from CI #402 proves real external GLB/device acceptance, live Gemini or Blob operations, YouTube/Canva authorization, durable MP4 worker operation, branch protection, or Production deployment.
- No code behavior, database data, Neon schema, Vercel environment, or deployment was changed by this documentation reconciliation.

**Checkpoint: roadmap synchronized to `main` head `b6225d4` / CI #402 PASS / database owner membership bootstrapped / browser owner acceptance OPEN / dependency audit non-blocking / Preview and Production acceptance remain separate gates.**


## 13.55 — R0 authorization hardening, API runtime repair, and live negative acceptance (14 December 2026)

- Closed the legacy shared-password fallback by requiring explicit `EDU3D_ALLOW_LEGACY_ADMIN_SESSION=true`. The default is deny. The legacy `/api/auth/login` route returns HTTP 410 unless explicitly opted in; `/api/auth/session` no longer treats a legacy cookie as authenticated by default. The general `authorized()` helper applies the same opt-in gate.
- Added automated tests proving: legacy cookie denied by default; legacy recovery works only under explicit opt-in; invalid Bearer token cannot fall back to a cookie; active owner/admin membership is required; editor/viewer/inactive/unverified identities are denied; server stamps owner/workspace fields; two principals in different workspaces cannot read each other's resources; Neon workspace principals cannot inherit legacy unscoped resources; and legacy login/session endpoints are closed by default.
- Restricted `api/migrate-legacy-projects` to an admin principal in the configured primary Edu3D workspace. It cannot be invoked by a service principal or an admin from another workspace.
- Changed CI dependency checks from report-only commands with `|| true` to blocking `npm audit --audit-level=high` and `npm audit --omit=dev --audit-level=high`. CI #413 passed both audits.
- Live deployment testing exposed a Vercel Node.js ESM failure that CI had not caught: API handlers imported local modules without explicit `.js` extensions. The failure affected `/api/projects`, `/api/jobs`, and `/api/assets` with `ERR_MODULE_NOT_FOUND`. Corrected relative import specifiers across API routes and server-side AI handlers.
- GitHub Actions run #413 for commit `c6f82774da62af999f77b42c1129037ec41c844d` completed SUCCESS: dependency security gate, API helper tests, typecheck, build, and Chromium browser E2E all passed.
- Created explicit Preview deployment `dpl_5ZDEhZQCqfubVXTHzKvXTVYHAfFp`, READY at `https://edu3d-studio-q4nw4k26r-apphubsite.vercel.app`, from the exact CI-verified commit. Confirmed the lazy frontend auth bundle embeds the Preview Neon Auth base URL.
- Live unauthenticated checks against that Preview deployment returned: `GET /api/auth/session` → HTTP 200 with `authenticated=false`; `GET /api/projects`, `/api/jobs`, `/api/assets`, and `/api/ai/models` → HTTP 401. This proves the handlers load in Vercel and deny anonymous access; it does not prove an authenticated owner JWT is accepted.
- The current Neon Auth trusted-origin allowlist contains four older explicit Preview origins and does not contain the new `q4nw4k26r` hostname. Do not ask the user to sign in on this new immutable hostname until the exact origin is added. The available Neon integration in this session can read trusted origins but does not expose a trusted-origin update action.
- Vercel Git integration automatically created Production-target deployments for commits pushed to `main`. The current Production-target deployment is READY, but the production environment does not contain `VITE_NEON_AUTH_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `NEON_AUTH_ISSUER`, or the least-privilege `DATABASE_URL` used by Preview. The Production frontend therefore is not an accepted login environment. No explicit Production promotion action was performed; Vercel's Git integration assigned Production target/aliases automatically.
- GitHub repository `/rulesets` returned an empty list. Classic branch-protection endpoint returned 403 `Resource not accessible by integration`; branch protection and required-check enforcement remain unverified and require owner-level settings access.
- Neon `main` was checked read-only: workspace `edu3d-studio` is active with one active owner/admin membership; role `edu3d_authz_reader` is not superuser and can read only the workspace/membership tables among the checked tables, with audit-event SELECT denied.
- No Neon schema migration or database write was made during this R0 pass. The earlier explicit owner membership bootstrap remains the only database data mutation recorded in this sequence.

**Checkpoint: R0 code hardening and live anonymous-denial checks PASS / CI #413 PASS / API ESM runtime fixed / owner browser JWT acceptance BLOCKED until Preview origin is added to Neon Auth trusted origins / second real principal and private Blob ownership tests OPEN / GitHub branch protection unverified / Production auth configuration not ready.**


## 13.56 — Production auth and least-privilege database configuration (14 December 2026)

- Reconciled Production runtime configuration against the known-good Preview trial. Added Production-only `DATABASE_URL` using the existing Neon `edu3d_authz_reader` role on Neon main; it is stored as a Vercel sensitive variable and was not exposed in this roadmap. The role is non-superuser and its verified table privileges are SELECT only on `public.workspaces` and `public.workspace_memberships`; SELECT on project memberships and auth audit events is denied.
- Verified the least-privilege role can query the active `edu3d-studio` workspace membership and sees the expected active owner membership.
- Production already had matching `VITE_NEON_AUTH_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, and `NEON_AUTH_ISSUER` values aligned with the same Neon Auth service used by Preview. Neon Auth trusted origins include `https://edu3d-studio.vercel.app`.
- Triggered a fresh Production redeployment from `main` commit `fab3e0d5238248de1645480abf70dcf9f7092376` after adding the database variable. Deployment `dpl_HyVFKd9MEvYfaTwCxHVy6kQUoHPj` at `https://edu3d-studio-r74zoi9zf-apphubsite.vercel.app` reached `READY`; Vercel assigned the primary alias `https://edu3d-studio.vercel.app` with no alias error.
- Build log confirms TypeScript/Vite production build completed. Remaining non-blocking build warnings: oversized main JS chunk and npm install-script allowlist warning.
- Production release is now configured and deployed, but final positive browser acceptance remains open: sign in with a fresh verified Neon Auth session and confirm `/api/auth/session` reports identity and active owner membership, then verify owner dashboard and a safe authenticated read/write operation. Anonymous runtime denial checks from the earlier R0 acceptance remain valid; do not mark full authenticated UAT complete until the live browser check passes.
- No schema migration, new Git branch, or user/membership mutation was made in this pass.

**Checkpoint: Production environment variables aligned with Preview / least-privilege DB reader verified / Production deployment READY and primary alias assigned / authenticated owner browser acceptance OPEN.**


## 13.57 — Main Production owner login confirmed and next release gates (14 December 2026)

- User confirmed that sign-in to the Main Production application at https://edu3d-studio.vercel.app now succeeds. This closes the previously open user-reported login availability gate from section 13.56.
- Production environment remains configured with the same Neon Auth service as Preview and the sensitive Production DATABASE_URL backed by the existing least-privilege edu3d_authz_reader role. The role's verified scope remains SELECT on public.workspaces and public.workspace_memberships only.
- Production deployment dpl_HyVFKd9MEvYfaTwCxHVy6kQUoHPj was confirmed READY and assigned the primary alias https://edu3d-studio.vercel.app. A subsequent documentation-only commit triggered the normal Git Production build; that deployment was still BUILDING at the time of this entry. The already READY deployment above remains the last directly confirmed release carrying the auth/database environment configuration.
- CI run #414 for the prior roadmap baseline passed. CI run #415 for this roadmap update was still in progress at the time of recording; do not claim it passed until rechecked.
- Evidence boundary: the successful login is confirmed by the user. No browser trace or API response was supplied in this turn, so the exact post-login claims (identityVerified, membershipActive, membershipRole, authenticated) and owner API authorization are not independently evidenced here. Do not silently mark the owner dashboard, data read/write, or full UAT gates as passed based on login alone.

### Next execution order

1. Close Production owner acceptance: with the user's successful live session, verify GET /api/auth/session returns the verified identity and active owner membership; verify the owner dashboard loads; run a harmless authenticated read and a controlled create/update/delete round-trip on a disposable test record, then verify cleanup and audit behavior. Confirm anonymous requests and a non-owner principal remain denied.
2. Tenant-isolation acceptance: use a second explicitly authorized test principal in a separate workspace; prove cross-workspace reads/writes are denied for projects, jobs, assets, and private Blob/object access. Keep test data synthetic and remove it after the test.
3. Private storage and asset lifecycle: test authenticated upload, metadata ownership, download authorization, cross-workspace denial, deletion/cleanup, and object retention against the live storage provider. Do not infer this from mocked unit tests.
4. External integration acceptance: test the actual configured Gemini provider and key, and document the availability/authorization state for YouTube and Canva integrations. A passing local build or mocked test is not proof of live provider connectivity.
5. Media pipeline acceptance: prove the MP4 render/export worker runs durably beyond a request lifecycle, reports progress, handles retry/failure, and stores output privately with correct owner/workspace authorization.
6. Release governance: verify GitHub main branch protection / required checks and review the current dependency audit results. The branch-protection API access limitation recorded in 13.54 remains unresolved unless verified through repository owner settings. Keep Production deploys tied to successful CI and avoid unverified manual promotion.
7. UX and operational readiness: perform role-based walkthroughs (owner/admin/editor/viewer/student), check empty/loading/error states, responsive layouts, and recovery flows; add monitoring/alerts and a rollback checklist before broad rollout.

Priority: execute gate 1 first, then tenant isolation and private storage (gates 2–3); these are the critical authorization/data-protection checks. External providers, durable media processing, and release governance follow. Do not label the product fully production-accepted until these live gates have evidence.

**Checkpoint: USER CONFIRMED MAIN PRODUCTION LOGIN SUCCESS / Production auth + least-privilege DB configuration deployed / exact session claims, owner dashboard and authenticated data round-trip still need evidence / tenant-isolation, live integrations, durable media worker and branch protection remain open.**


## 13.58 — P0 acceptance re-audit after Main Production login (14 December 2026)

**Latest verified source and release**
- Canonical branch remains `main`; no new branch was created.
- Roadmap/source commit checked: `546e320e83f12710adb6f1af8d62528cd907c16e`.
- GitHub Actions run **#416** for that exact commit completed **SUCCESS**.
- Vercel Production deployment `dpl_G8RHAtraJrcm8Q64AsxFZT31SzA3` is **READY**, built from that commit, and its aliases include `https://edu3d-studio.vercel.app`. No alias error was reported.
- Vercel documents that commits to the configured production branch can automatically create/promote Production deployments; the observed Production target and alias are consistent with this behavior. This is deployment evidence, not a substitute for authenticated application acceptance.

**P0 checks completed in this audit**
- Read the deployed Production `GET /api/auth/session`: HTTP 200, `authorizationAvailable=true`, anonymous identity correctly remains unauthenticated.
- Read the deployed Production `GET /api/projects`, `/api/jobs`, and `/api/assets` without credentials: all returned HTTP 401 `Unauthorized`. This confirms the current production handlers are reachable and deny anonymous access.
- Re-read the authorization implementation: Neon JWT identity must verify; active workspace membership must exist; only `owner` and `admin` membership roles map to the application admin principal; write requests also enforce same-origin. Project and asset reads filter by workspace ownership.
- Queried Neon `main` through the restricted `edu3d_authz_reader` role: exactly one active membership was returned for the configured `edu3d-studio` workspace, with role `owner`; workspace status is active.
- Re-read Neon Auth configuration: the primary Production origin `https://edu3d-studio.vercel.app` is in the explicit trusted-origin list; email/password authentication and email verification are enabled.
- Production runtime error scan for the latest 30 minutes returned no error logs. A separate aggregated 24-hour error group reported five `Application exited with code 1` occurrences on `/api/auth/session`, all attributed to an older deployment `dpl_CHEAZFsCL4wtAu8LUG869eafRuNK`; the 30-minute log query for current Production returned no matching error/fatal entries. Vercel Hobby retention prevented a 24-hour individual-log query, so do not infer that the older group belongs to the current deployment.

**P0 remains OPEN — evidence that cannot be generated from an anonymous server-side probe**
1. User-reported login success is recorded, but the connected deployment fetch cannot reuse the user's browser session. Therefore the authenticated browser response has not been independently observed with `identityVerified=true`, `membershipActive=true`, `membershipRole=owner`, and `authenticated=true`.
2. Owner dashboard and authenticated data read/write round-trip have not been executed with the user's live browser session.
3. Cross-workspace live IDOR denial and private Blob ownership/download denial have not been exercised using a second valid principal in a different workspace. Automated authorization tests do not replace this live two-principal acceptance.
4. GitHub branch protection / required-check enforcement remains unverified because the repository protection API previously returned 403 and no ruleset was visible. CI passing does not itself prove branch protection is enforced.

**P0 disposition:** code-level authorization, CI, deployment readiness, owner membership record, and anonymous-denial checks are verified. Do **not** mark P0 fully closed until the authenticated owner session and live two-principal/private-storage tests are evidenced, and branch protection is confirmed or explicitly accepted as a governance exception.

**Single remaining owner-session evidence request:** from the already signed-in Main Production browser, inspect the response body (not request headers) for `GET /api/auth/session` and share only the JSON fields listed above; do not share Authorization headers, cookies, JWTs, OTPs, or other credentials. Then perform a harmless owner dashboard read and a disposable test-record round-trip with cleanup. A second authorized test principal/workspace is still required for the live tenant-isolation test.

**Checkpoint: CI #416 PASS / Production deployment READY and primary alias active / Neon owner membership verified / anonymous API denial PASS / no current 30-minute error logs / authenticated owner acceptance, live cross-workspace + private Blob acceptance, and branch protection verification remain OPEN.**


## 13.59 — P0 progress recheck and release reconciliation (14 December 2026)

**Fresh status recheck**
- Re-read the complete canonical roadmap before continuing. Its P0 closure conditions from section 13.58 remain controlling; no prior open acceptance item is silently downgraded.
- CI run **#417** for commit `e14c00329bc1e3cc58dc44dc3a4fd8907de26fed` has now completed with conclusion **SUCCESS**.
- Vercel Production deployment `dpl_A7zeCA9z56ptMCjNjASCktwVHrND`, built from that exact `main` commit, has now reached **READY**. It has no alias error and the production aliases include `https://edu3d-studio.vercel.app`.
- The Vercel status check attached to the same commit is now **success**.
- Repeated live anonymous probes against the primary Production alias: `GET /api/auth/session` returned HTTP 200 with `authenticated=false`, `identityVerified=false`, `membershipActive=false`, and `authorizationAvailable=true`; `GET /api/projects` returned HTTP 401. These are expected anonymous outcomes, not a test of the user's authenticated browser.
- Re-queried Neon `main` with the restricted read-only authorization role: the configured active workspace still has exactly one active membership, role `owner`; workspace is active.
- Re-read Neon Auth configuration: the primary Production origin remains trusted; email/password and email verification remain enabled. The shared Neon Auth email provider now reads successfully as `auth@mail.myneon.app`; no provider secrets were retrieved or exposed.
- Re-read frontend token handling and API authorization code. The frontend obtains a Neon access token and attaches it as a Bearer token to API calls; the server verifies JWT issuer/signature and resolves active workspace membership before issuing the application admin principal. The frontend transitions to signed-in only after the API's authorization status is positive.
- Re-read `api/jobs.ts`, `api/projects.ts`, and `api/assets.ts`: each route resolves a principal before serving requests; persisted jobs/projects/assets are stamped with ownership; GET/PATCH paths check workspace membership/ownership. Asset download requires a principal and checks the asset metadata workspace before returning bytes.

**Progress since section 13.58**
- The previous CI and deployment uncertainty is now closed: CI #417 PASS and the latest roadmap commit is deployed READY to Production.
- Production anonymous denial and Neon owner membership were reconfirmed.
- No new code, schema migration, membership mutation, branch, or destructive storage operation was introduced in this recheck.

**P0 still not fully closed**
1. The connected Vercel fetch executes without the user's browser session. It cannot independently observe the signed-in browser's `/api/auth/session` response or exercise owner-only dashboard interactions. User-reported login success remains recorded, but authenticated owner claims and a real owner data round-trip are still not evidenced in the connected test context.
2. No second valid principal in a separate workspace is available in the current test evidence. Live cross-workspace IDOR denial for projects/jobs/assets and private Blob download remains open.
3. GitHub `main` branch protection / required-check enforcement remains unverified: rulesets endpoint returned an empty list and branch protection endpoint returned HTTP 403 `Resource not accessible by integration`. This is an access limitation, not proof that protection is absent.
4. Current build still emits a non-blocking main JavaScript chunk warning (~935 kB minified). This is a performance follow-up, not an authorization P0 blocker.

**Next execution**
- Keep current Production release in place; do not create a new branch or alter live owner data to simulate user activity.
- Obtain only the sanitized JSON body from the already signed-in browser's `GET /api/auth/session` response (never request or accept cookies, bearer tokens, OTPs, or request headers). Then complete a harmless owner dashboard read and a disposable record create/update/delete with cleanup.
- Provision/use a second explicitly authorized test identity and a separate test workspace only through an approved, non-production test setup; execute cross-workspace negative tests and private object download denial without touching real user data.
- Have a repository owner verify branch protection and required checks in GitHub settings, or explicitly record an approved governance exception. The connected integration cannot inspect that setting.
- After these acceptance results, revise the P0 disposition; until then retain status **IMPLEMENTED / CI PASS / PRODUCTION READY / ANONYMOUS DENIAL PASS / AUTHENTICATED AND TWO-PRINCIPAL ACCEPTANCE OPEN**.

**Checkpoint: CI #417 PASS / Production deployment for commit e14c003 READY / primary alias active / Neon owner membership reconfirmed / anonymous API denial PASS / authenticated owner read-write, live two-principal private-storage isolation, and branch-protection evidence still OPEN.**


## 13.60 — P0 latest CI/Production recheck and explicit closure tasks (14 December 2026)

**Latest exact-commit release evidence**
- Rechecked canonical `main` commit `cbce7d51bbea5dae6387393c47d95056f6ac5567`.
- GitHub Actions run **#418** (run ID `49275430700`) completed with conclusion **SUCCESS**.
- GitHub combined commit status for this SHA reports the Vercel check **success**.
- Vercel Production deployment `dpl_DuZZJyDjhRwAT9m4g8Vuf1TAu24o` was confirmed **READY**, built from the same commit, with aliases `https://edu3d-studio.vercel.app`, `https://edu3d-studio-apphubsite.vercel.app`, and `https://edu3d-studio-git-main-apphubsite.vercel.app`; `aliasError=null`.
- Fresh unauthenticated requests against the primary alias returned: `GET /api/auth/session` → HTTP 200 with `authenticated=false`, `identityVerified=false`, `membershipActive=false`, `authorizationAvailable=true`; `GET /api/projects`, `GET /api/jobs`, and `GET /api/assets` → HTTP 401 Unauthorized.
- No new code change, migration, membership mutation, second test identity, workspace, or storage mutation was made during this recheck.

**P0 work that is complete from the connected environment**
1. Rechecked the latest CI run and Vercel status against the exact same commit.
2. Confirmed the latest Production deployment is READY and the primary alias is attached.
3. Repeated the anonymous access-denial probes on that current primary alias.
4. Kept the P0 boundary evidence-based: anonymous denial is not misreported as authenticated owner acceptance.

**Explicit tasks requiring the user / repository owner**
1. **Owner browser session proof:** open `https://edu3d-studio.vercel.app` in the browser where the owner is already signed in. In DevTools → Network, select `GET /api/auth/session` and share only its JSON response body. Expected fields: `authenticated=true`, `identityVerified=true`, `membershipActive=true`, `membershipRole="owner"`, and `authorizationAvailable=true`. Do not share request headers, cookies, Authorization values, JWTs, OTPs, passwords, or screenshots containing them.
2. **Owner functional check:** in that same browser, confirm the owner dashboard loads and perform one harmless authenticated read. If a disposable test record workflow is available, create/update/delete only a clearly synthetic test record and confirm it is cleaned up. Report the visible result and any error text; do not use real project data as test data.
3. **Second-principal isolation test:** provide/authorize a second test identity and a separate test workspace through a safe test setup. This is required to prove cross-workspace project/job/asset access is denied and private Blob/object downloads cannot cross workspace boundaries. Do not create this principal or mutate Production data without explicit authorization and a safe isolated setup.
4. **GitHub governance check:** as repository owner, open GitHub repository Settings → Rules → Rulesets and Settings → Branches. Verify that `main` requires the intended CI checks and disallows unreviewed direct changes as appropriate. Send the enabled rule names and required-check names, or explicitly approve recording a governance exception. The connected GitHub integration cannot inspect classic branch protection (403), and the rulesets query returned no visible rules; this is an access limitation, not proof that protection is absent.

**Current P0 status**
- **PASS:** CI #418; Production deployment READY for exact commit `cbce7d51`; primary alias active; anonymous session response and anonymous project/job/asset denial.
- **OPEN — user browser evidence:** authenticated owner session claims and owner dashboard/data read-write acceptance.
- **OPEN — controlled second identity:** live cross-workspace IDOR and private Blob/object denial.
- **OPEN — repository owner:** branch protection / required-check verification or an approved governance exception.
- The non-blocking large JavaScript bundle warning remains a performance follow-up, not a P0 authorization gate.

**Checkpoint: latest CI and Production deployment are aligned and PASS; anonymous denial PASS; P0 is not closed until the three explicitly assigned acceptance/governance tasks above have evidence.**

## 13.61 — Authenticated Production owner browser evidence received (14 December 2026)

**Evidence supplied by the user from the signed-in Production browser**
- The response body for `GET /api/auth/session` is:
  - `authenticated=true`
  - `role=admin`
  - `identityVerified=true`
  - `membershipActive=true`
  - `membershipRole=owner`
  - `authorizationAvailable=true`
- The accompanying DevTools Network screenshot shows successful HTTP 200 fetch requests named `get-session`, `session`, `projects`, `jobs`, and `assets` while the application displays an Admin Session.
- This is direct user-provided browser evidence that the Production browser session is authenticated, the Neon identity is verified, the active owner membership is resolved, and the session endpoint authorizes the owner principal. The visible 200 statuses for projects/jobs/assets establish successful HTTP responses in that browser, but response bodies and request methods were not supplied; do not infer successful data mutation or full CRUD from these statuses alone.

**P0 status update**
- **CLOSED/PASS:** owner browser session identity and active owner membership proof.
- **PARTIAL/PASS:** owner-facing projects/jobs/assets requests return HTTP 200 in the signed-in browser; payload correctness and operation semantics still need confirmation.
- **OPEN:** harmless owner data read and controlled synthetic create/update/delete round-trip with cleanup; live second-principal cross-workspace IDOR and private Blob/object denial; GitHub `main` branch protection/required-check verification or approved governance exception.
- The prior anonymous-denial tests remain valid and are complementary; they prove unauthenticated callers are denied, while this new evidence proves the signed-in owner session is accepted.

**Next user acceptance tasks**
1. In the signed-in Production app, confirm the Projects, Jobs, and Assets views actually render the expected records (or a valid empty state), not just HTTP 200.
2. If the app has a disposable test workflow, create one clearly synthetic test record, update it, then delete it; confirm cleanup. Do not use real teaching/project data.
3. Arrange an authorized second test identity and isolated second workspace for cross-workspace negative tests. Do not use or mutate real user data.
4. Verify `main` branch rules in GitHub Settings → Rules → Rulesets and Settings → Branches; report the required CI checks or approve an explicit governance exception.

**Checkpoint: Production owner session identity and membership are now LIVE VERIFIED from the user's browser; resource endpoint HTTP 200 statuses are visible but not yet semantically inspected; full P0 remains open for safe owner write/cleanup, two-principal isolation/private Blob, and branch governance.**

## Product vision lock — source-to-learning-experience production engine (14 December 2026)

**This is the product direction, not a claim that the full pipeline is already implemented.** The reference implementation and dossier are [CADAS G04-M01](https://github.com/saintmi/cadas-video-production/tree/main/production/chapters/mathematics/sd/g04-m01). Edu3D Studio must evolve beyond a generic HTML generator into an AI-directed multimedia learning production engine. The user expresses the desired learning outcome in ordinary language and can optionally add raw materials/references. The system, not the user, derives and manages the production settings.

### Reference-derived production model (G04-M01)
G04-M01 separates three key source dossiers:
- `references.md`: pinned authoritative sources, source mapping, scope boundaries, prerequisite context, and verification status.
- `raw-materials.md`: academic content, competencies, worked examples, methods, questions/answer keys, misconception patterns, hints, feedback, and student/teacher separation.
- `thematic-concept.md`: student-facing theme/story, character and conflict, session plan, video design, interactive practice mechanics, art direction, and accessibility requirements.
Its `chapter.json` links these dossiers and records chapter scope, production state, session architecture, and approval/audit gates.

For G04-M01 specifically, the student experience is themed as **“Operasi Arsip Rahasia: Buka Kode Kota Numeria”**. It maps scanner/rack/ordering/decomposition mechanics to number reading, place value, compare/order, and composition/decomposition. It plans three online session segments (6 + 5 + 6 minutes) plus one manual Teacher Clinic for this chapter. These are chapter-specific planning decisions and must not be generalized as fixed counts for every subject or chapter.

The chapter delivery invariant is: video demonstration embedded in the same integrated HTML lesson → a different guided HTML task immediately afterwards → staged hints → explanatory feedback → independent practice → transfer task. A teacher clinic uses saved evidence for diagnosis and intervention. Teacher answer keys/rubrics remain private and are removed from the student projection. Game rewards are motivational, not evidence of mastery. Timers are not used for initial concept introduction. The design also requires mobile/touch/keyboard support, visible focus, reduced-motion alternatives, captions/transcripts, and visual explanations that do not rely on color alone.

**Reference readiness caveat:** the G04-M01 README records the chapter as academic DRAFT/HOLD: final MP4/audio and verified YouTube publication are unavailable; academic audit/approval and other release gates remain outstanding. Its CI PASS is technical evidence only, not academic approval or a media release. Edu3D must preserve this distinction.

### Required end-to-end user journey
1. **One natural-language request:** user describes the goal, learners, desired outcome, constraints, and quality expectation in one prompt. Optional source intake accepts text, PDF/document, image, audio, URL, and structured chapter files where technically supported. Missing details are inferred conservatively and surfaced as draft assumptions, not forced into a settings form.
2. **AI source analyst:** extract and inventory all raw materials; identify source authority, version/commit, page/section anchors, rights/attribution and missing sources; distinguish facts, source statements, teacher-authored additions, and AI proposals.
3. **AI instructional architect:** create a traceable learning blueprint: scope/crosswalk, learning objectives, prerequisites, concept sequence, worked examples, assessment blueprint, misconceptions, differentiated practice, transfer tasks, and teacher-only answer/rubric data.
4. **AI thematic/art director:** propose an age-appropriate coherent theme, story, characters, visual system, interaction mechanics and accessibility plan. Each mechanic must serve a learning objective; visuals and gamification cannot substitute for conceptual evidence.
5. **AI production planner:** derive lesson/session segmentation, scripts, storyboards, shot lists, narration, captions, asset requirements, interactive HTML activities, question banks, hints/feedback and export/package plan. Session counts/durations are generated from the source scope and validated workload rules; never hardcode G04-M01's 3+1 schedule across all topics.
6. **Parallel production pipeline:** generate structured lesson content, safe HTML/Three.js scene data, student activities and question data, video/audio assets when provider capability is enabled, thumbnails/illustrations, and teacher resources. All artifacts share a single versioned chapter/project manifest and stable IDs.
7. **Automated QA and repair:** run schema/source traceability checks, item/answer verification, prerequisite and scope checks, answer-key leakage checks, cross-artifact ID/link/timing consistency, HTML sanitization/security, mobile/browser/accessibility checks, captions/media integrity and export reproducibility. Repair bounded failures automatically, rerun tests, and preserve logs.
8. **Integrated student experience:** deliver a single responsive learning module with video and transcript/captions, lesson content, embedded 2D/3D visualizations, guided practice, hint ladder, explanatory feedback, independent questions, transfer assessment, progress/resume and offline-capable export where feasible.
9. **Teacher/author review and release:** show a clean preview and a concise QA/review summary. Keep teacher keys/rubrics private. Release labels must distinguish generated draft, source-verified, academically reviewed, media-QA passed, approved and published. Human approval and real learner/pilot evidence are never fabricated by AI.
10. **Natural-language revision:** user can request "make it simpler", "change the theme", "add a simulation", "make the video shorter", or "add more challenging transfer questions". The AI updates only affected artifacts, revalidates dependencies and preserves prior revisions.

### UX contract — user must not configure the production system
- Primary interface is a single prompt/source drop-zone and a clear **Create learning experience** action.
- No required manual fields for output type, HTML structure, scene manifest, camera, model name, video count, technical format, prompt templates, or AI pipeline steps.
- Subject, grade, curriculum, audience, lesson count, theme, video segmentation, and output selection are auto-detected or proposed from user prompt and source dossier. Show assumptions only when materially uncertain and let the user correct them conversationally.
- Advanced controls belong in an optional collapsed expert/admin area, not the standard creation flow.
- Gemini API keys, model fallback, token budget, provider routing, retries, media tooling and storage are operator-managed server configuration. Users must never paste keys into the creation UI.
- The UI should communicate progress in meaningful production stages (source analysis → learning design → theme/storyboard → content/media generation → QA/repair → preview), with actionable errors rather than technical stack traces.
- The first useful result should be a complete reviewable draft; the system must not imply a final video exists until a real media asset has been rendered and passed media QA.

### Edu3D current-state gap (based on inspected main source)
- Current code has separate Gemini-backed `generate-project` and `generate-learning` endpoints, `regenerate-section`, TTS/voiceover handlers, a project manifest with HTML/learning/Three.js/video/YouTube output targets, and a safe student learning projection that strips answer keys/explanations.
- The current `generate-project` contract accepts title, brief, kind and audience, then asks Gemini only for 1–6 HTML pages using a narrow set of safe section types. It does not analyze chapter source dossiers or orchestrate a complete learning/video/interactive package.
- `generate-learning` separately requires title, brief, subject and grade and returns structured lessons/activities/questions; it does not on its own produce the G04-style source dossier, thematic concept, session delivery map, video assets, or integrated student chapter package.
- Current `HtmlStudioPanel` asks users to fill title, output kind, audience and brief; the learning flow separately asks subject, grade and optional curriculum. This is the wrong default UX for the requested vision.
- `.env.example` includes server-side `GOOGLE_API_KEY_1` and `GOOGLE_API_KEY_2`; their existence in the example file is not evidence that Production credentials are configured, reachable, quota-healthy, or successfully used. Verify provider readiness through a protected server-side health/generation test without exposing keys.
- Current project manifest can describe several output targets, but target types alone do not prove that full video production, durable rendering, captions, session orchestration, or release QA exists.

### Implementation workstreams and acceptance gates
| Workstream | Required implementation | Acceptance evidence |
|---|---|---|
| W1 Natural-language intake | Unified prompt + multi-source upload; AI intent/context extraction; assumption detection | User can provide one plain-language brief and optional source files; no mandatory technical settings |
| W2 Source dossier engine | Versioned sources, raw-material extraction, thematic concept and source mapping | Reproducible dossier with source anchors, provenance, rights and unresolved-source flags |
| W3 Learning design | Objectives, prerequisites, scope, methods, worked examples, misconceptions, question/answer blueprint, hint/feedback ladder, transfer | Every student-facing element maps to objective/source or is labeled original; answer verification and leakage tests pass |
| W4 Theme/story/art direction | Coherent learner narrative, visual language, interaction-to-objective mapping | Theme and mechanics remain consistent across lessons, video and HTML; age/accessibility review passes |
| W5 Multimedia planning and production | Per-session script/storyboard, shot list, narration, captions, media generation/rendering and playlist/package | Actual playable media files, duration, caption synchronization, media QA; no placeholder claimed complete |
| W6 Interactive learning runtime | Integrated HTML player with lessons, Three.js/2D, practice, hints, feedback, quiz, transfer and progress | Browser tests prove the whole learner journey, mobile/touch/keyboard/reduced-motion and safe offline export |
| W7 Orchestration and resilience | Durable jobs/queue, dependency graph, stage progress, retries, cancellation, checkpoint/resume, partial repair | Jobs survive request lifecycle, retry safely, show real progress and retain deterministic artifact lineage |
| W8 QA, governance and release | Academic/source checks, technical/accessibility/media QA, teacher/student separation, approval and release manifest | Fail-closed gates, reproducible evidence, role separation, no release on HOLD/PENDING gates |
| W9 Natural-language revision | Change request planning and dependency-aware regeneration | Targeted edits preserve unaffected artifacts and re-run impacted QA only |
| W10 Operator-managed AI | Gemini model discovery/default/fallback, key rotation, quota/error telemetry, server-side key security | Protected live provider smoke test + actual generation evidence; no secret in client bundle/logs |

**Non-negotiable release invariant:** technical CI PASS, AI JSON validity, or successful HTML rendering must never automatically imply source validity, academic approval, video/media availability, student outcome efficacy, or publication approval. Use explicit states and evidence references for each.

**Product direction locked:** Edu3D Studio is an AI-operated source-to-learning-experience production system. The user is a learning-product requester/reviewer, not a production technician.

## 13.62 — First implementation sprint: unified AI learning-experience blueprint (14 December 2026)

**Scope completed in code on `main`; verification is pending against the latest commit.** This is the first vertical slice toward the product vision in the preceding section.

### Changes committed
- Added `src/domain/learning-experience.ts`: strict normalization and validation for the composite learning-experience output. It validates the learning artifact through the existing normalizer, requires a source dossier and thematic concept, enforces three staged hints per session, bounds video/session counts and durations, checks unique IDs and validates video references.
- Added `src/server/ai/generate-experience.ts`: authenticated Gemini endpoint that accepts one natural-language production prompt and optional raw source text, then requests a structured package containing:
  - learning objectives, lessons, activities, questions and teacher-side answer explanations;
  - source scope, source basis, assumptions and verification needs;
  - thematic premise, learner role, guide character, visual direction and objective-linked interaction mechanics;
  - per-segment video plan and narration outline;
  - session delivery with distinct guided activity, independent practice, transfer task, three staged hints, explanatory feedback and evidence.
- Registered `POST /api/ai/generate-experience` through the existing `/api/ai/[action]` router. The endpoint uses the existing Neon principal authorization and server-side Gemini key rotation; it does not accept provider credentials from the browser.
- Added `generateLearningExperience` to `src/services/orchestrator.ts`.
- Added an AI Learning Experience Factory section to `HtmlStudioPanel`: one natural-language instruction, optional pasted raw-material text (up to 30,000 characters), and a single generation action. The generated blueprint populates the existing learning artifact and video storyboard draft, and displays the thematic concept, source assumptions/verification needs, interaction mechanics, video plan, and session flow.

### Exact code commits
- `0ac7162d669048667d12613507ab540cef2f1d65` — learning experience domain validator.
- `3aa11f42a957462f4355da7208c44363c7bc0448` — generation endpoint.
- `caf6904a198a98d835b45a7894bec5eadde4ceea` — API route registration.
- `c7979b3e1691b959a4a8db731693dbd91c62d2bd` — client service.
- `c9687c40a6363f300aa1102a74f976dded9c49d5` — initial UI.
- `c0beb62c79728cf99fe435683b22a9c59a3930d7` and `64dd5a96ef1076fe1e457208c78730bffd9a3ed9` — corrected server import paths.
- `47d9597656866d13969d76cab1e130e5c8e4c965` — raw-material text intake in UI.

### Verification state at this checkpoint
- Earlier CI run #427 exposed a TypeScript import-path error in the first endpoint revision. That path was corrected in a subsequent commit; do not count #427 as passing.
- Latest commit under validation: `47d9597656866d13969d76cab1e130e5c8e4c965`.
- CI run #429: queued/pending at the time this checkpoint was written. No PASS claim.
- Vercel Production deployment for the same commit: queued at the time this checkpoint was written. No READY or live-route claim.
- No authenticated live Gemini generation has yet been executed through this new endpoint. No media file has been rendered by this feature.

### Known remaining work — do not treat this slice as full vision completion
1. Run CI/typecheck/build and repair every failure; then verify the matching Vercel deployment and live authenticated route.
2. Add automated unit/contract tests for malformed output, duplicate IDs, missing video references, incorrect hint counts, answer leakage and untrusted source prompt injection.
3. Persist the composite dossier/theme/delivery metadata in a versioned project manifest; current UI stores the LearningArtifact and video storyboard in existing manifest fields, while the full composite blueprint is presently in client state.
4. Replace the old mandatory title/output-kind/audience/subject/grade form as the default creation experience. The new prompt-first section is additive at this stage; the legacy editor remains visible.
5. Add file intake and extraction for PDF/DOCX/PPTX/images/URLs with page/section provenance, rights and source anchors. Current first slice accepts pasted text only; it does not claim file parsing.
6. Add durable production job orchestration with stage-level progress, checkpoint/resume, retries and dependency-aware repair. A synchronous generation request is not a production queue.
7. Connect storyboard to actual video/audio generation and rendering, captions/transcripts, media integrity and playable asset storage. A generated storyboard is not a video.
8. Integrate a dedicated student runtime for embedded media, 2D/3D visualization, interactive questions, staged hints, feedback, progress/resume and student/teacher separation.
9. Implement fail-closed source, academic, accessibility, browser, media and release QA with evidence manifests and human approval gates.

**Checkpoint:** first source-to-learning blueprint vertical slice has been committed to `main`. CI #429 and its Production deployment are pending. The full multimedia production engine is still in progress; actual video rendering, durable orchestration, source-file extraction, full student runtime and persisted composite manifest remain open.


## 13.63 — Persisted learning blueprint and contract-test sprint (14 December 2026)

### Delivered on canonical `main`
- Extended `ProjectManifest` with optional `learningExperience` so the complete source dossier, thematic concept, video plan, delivery plan, and release-gate state can travel with the saved project rather than existing only in transient UI state.
- Added a manifest validation guard for the composite blueprint and its fail-closed release-gate invariant: all four gates must remain `pending` when a draft is saved. This does not mark academic or media approval.
- Updated the Studio panel to restore the composite blueprint when a saved project is opened, clear it when starting a new project, and include it in project-manifest saves and local draft recovery.
- Added domain contract tests covering valid normalization, forced-pending release gates, incorrect hint count, missing video references, duplicate IDs, and invalid video duration. Added the domain test glob to the CI test command.

### Commits
- `2be8d0bbf3ee5e43604a30483b86cd7a98e29d2d` — add composite blueprint field and manifest guard.
- `11379da236d95cc381b0048cd9caefee9e6ec9f1` — initial UI restore/save wiring.
- `7b92e6e8c081a4e5a88cd101dfe61f9772fccaf3` — complete manifest/local-draft persistence wiring.
- `cfdd763643c9ec4f0cfe592d2bceb1f8cc24bea4` — add blueprint contract tests.
- `6cc7ecf9e6836d329435ad519014ac4063978cbc` — include domain contract tests in `npm test`.

### Live and CI evidence at the start of this sprint
- CI #430 for roadmap commit `94110f47a4c964084d1eeecb44f9ac4017516393`: SUCCESS; both `validate` and `browser-e2e` jobs passed, including dependency security gate, API helper tests, typecheck, build and browser smoke tests.
- Vercel deployment `dpl_3zDy8NybQ1bAUGFF9Hnzpc8zeoBY` for that same commit: READY.
- Deployment root returned HTTP 200 with the Edu3D Studio HTML shell.
- `GET /api/ai/generate-experience` returned HTTP 405 and `Allow: POST`, confirming the route is deployed and method-restricted. This is not proof of an authenticated Gemini generation; that still requires a signed-in browser session and successful provider call.
- CI for the newly added persistence and contract tests has not yet been observed at the time this section is written. Do not treat the new sprint as verified until the latest main commit's CI is green.

### Remaining gaps and next marathon queue
1. Verify the latest CI on `main`; fix type/test/build failures before expanding scope.
2. Add explicit persistence round-trip tests for `learningExperience`, including project create, read, revision update and old manifests without the optional field.
3. Add student projection tests proving answer keys and teacher explanations never enter learner-facing HTML/runtime exports; audit generated pages because the current HTML conversion path must not leak teacher-only material.
4. Implement robust source intake for PDF/DOCX/PPTX/images and URL extraction with per-page/section provenance, attribution/rights and source-anchor validation. Pasted text alone is not the completed source engine.
5. Replace the additive factory UI as the default learning-creation flow with prompt-first intake; keep technical controls in an advanced/editor area.
6. Add durable stage orchestration with job records, retry/idempotency, cancellation, checkpoint/resume and honest stage-level progress.
7. Connect the storyboard to actual audio/video rendering, captions/transcripts, playable asset storage and integrity checks. A storyboard is not a media deliverable.
8. Build the learner runtime with integrated content, media, 2D/3D interaction, guided practice, staged hints, feedback, assessment, transfer task and progress/resume.
9. Add source/academic/accessibility/media/release QA evidence and role-separated teacher approval; all release gates remain fail-closed.
10. Run an authenticated production smoke test for the new endpoint without exposing or requesting bearer tokens, cookies or provider secrets in chat.

**Checkpoint:** the full blueprint now has a path into the durable project manifest and local draft recovery, and focused validator contract tests have been added. This sprint remains pending CI verification. No claim is made that file parsing, video rendering, durable job orchestration, the complete student runtime, or release approval is finished.


## 13.64 — CI repair and learner answer-key isolation (14 December 2026)

### Roadmap alignment
This sprint follows the existing W3 (Learning Design) and W8 (QA, governance and teacher/student separation) acceptance gates. It also closes the immediate verification blocker from 13.63 before moving deeper into source ingestion or media production. The sequence is intentional: persist the teacher blueprint, prove learner-safe projection, then expand intake and production.

### CI #436 failure and repair
- CI #436 (run `49292680881`) failed at TypeScript typecheck/build. API helper tests passed (84 tests), but the new domain test file was included in the application TypeScript compilation, Node test typings were not configured, a deliberately invalid hint fixture used an unsafe tuple cast, and the manifest validator did not narrow `releaseGates` before reading its keys.
- Corrected the test layout to JavaScript `.test.mjs` executed by the Node test runner, removed the TypeScript test file from the application compilation path, and retained the five contract cases in the domain test glob.
- Narrowed the release-gate object before reading its properties.
- Follow-up CI #440 for commit `fa74b0689f17dab2c27b26489e8418489087fb9d`: dependency security gate, API helper tests, typecheck and build passed. Browser E2E was still running at the last observation. This is a partial green result, not a complete CI PASS.

### Security issue found and fixed
- Audit of `src/services/html-renderer.ts` found that static learner HTML included `correctAnswer` and teacher `explanation` in DOM data attributes, then used browser-side JavaScript to grade responses. This exposed the answer key to anyone inspecting the exported HTML, despite the separate learner projection helper.
- Removed answer and explanation data attributes and removed client-side self-grading from the static export. The student package still displays the questions and answer controls, but now tells learners to submit/discuss their work with a teacher for review. Static offline HTML cannot securely conceal an answer key while also performing trusted grading entirely in the same browser; trusted automatic grading belongs in an authenticated server/runtime path.
- Added `src/services/html-renderer-security.test.mjs` to assert that prompts remain visible while known answer keys, explanations and teacher-only data attributes do not appear in the learner HTML.
- The learner-safe export change is committed separately and must pass CI before it is considered verified.

### Commits in this continuation
- `d04f5f826f1f7bfe8c8b16a175c5a934288e8f25` — move contract tests to JavaScript test runner.
- `041cd5a00b2edc2ee5d5e3da3f1341c63af1c449` — update the test command glob.
- `e8186ef081c3935d8d7187004a73bca8b6392028` — narrow manifest release-gate validation.
- `fa74b0689f17dab2c27b26489e8418489087fb9d` — remove TypeScript test from application compilation.
- `fbaf116bc697a4f8e37064ac24af6d71c59f44b3` — remove answer-key leakage from student HTML export.
- `5cc07e27428d938a7df07be4959447965e57f14f` — add learner HTML leakage regression test.

### Next work, still ordered by the roadmap
1. Verify full CI including browser E2E for the latest commit; repair any failures and update this checkpoint with final evidence.
2. Add server persistence round-trip tests for blueprint create/read/revision and backward compatibility for manifests without `learningExperience`.
3. Keep teacher answer keys only in teacher-authorized views and introduce a trusted grading endpoint/runtime before restoring automatic scoring for students.
4. Implement source file intake and extraction with page/section provenance, attribution, rights and source anchors.
5. Convert prompt-first intake into the default creation flow.
6. Implement durable job orchestration with retry/idempotency, cancellation and checkpoint/resume.
7. Implement actual video/audio rendering and caption QA; storyboard alone remains a planning artifact.
8. Build integrated student runtime and accessibility/browser evidence.
9. Maintain fail-closed source, academic, media and teacher approval gates.

**Checkpoint:** the latest observed validate/build jobs passed on CI #440, but its browser E2E was still running; the answer-key isolation fix and regression test were committed after that run and therefore require a newer CI run. No claim is made that the latest security change has passed CI, nor that static HTML has trusted automatic grading.


## 13.65 — CI follow-up and regression alignment (14 December 2026)

### CI progress checked
- CI #443 (run `49293654522`) completed with failure in API helper tests; 82 of 85 tests passed.
- The three failures were all outdated assertions in the static HTML renderer tests after the intentional security change:
  1. A broad `/4000/` assertion matched an unrelated substring in rendered HTML rather than a specific answer payload.
  2. A legacy test expected the former local auto-grading button/score behavior, which was intentionally removed because it exposed answer keys in learner HTML.
  3. A legacy test expected browser-side grading feedback and answer-bearing DOM data, also intentionally removed.
- The renderer's intended behavior remains: learner prompts/options are exported, answer keys and teacher explanations are not embedded, and completion is acknowledged without claiming a trusted score.
- Updated regression tests to assert the new security contract and preserve prompt/option visibility. Follow-up commit: `0ed8b91fb30f91745ee08cac8bd395c6e9d5a835`.
- CI #446 (run `49294552781`) was queued/pending for that commit at the time of this update. No green claim yet.

### Work performed during this continuation
- Inspected the private Vercel Blob-backed project CRUD endpoint. It validates the entire manifest on create/update and validates stored manifests on read; the composite blueprint is therefore covered by the manifest validator at the persistence boundary.
- Confirmed that the static HTML export was a separate learner delivery path and required its own explicit security regression test; the domain-level learner projection alone did not protect that export.
- No database schema change or destructive storage migration was needed for this work.

### Next marathons
1. Complete CI #446 and fix any remaining test, typecheck, build or browser E2E failures.
2. Add project API persistence tests for create/read/revision round-trip of `learningExperience`, including legacy manifests where the optional field is absent. Test through mocked private Blob operations and principal authorization; do not write synthetic data to production user storage.
3. Add a server-authorized grading workflow so students can submit answers without shipping teacher keys to the browser; keep the current static export as teacher-reviewed practice.
4. Implement controlled source file intake and extraction (PDF, DOCX, PPTX, images and URLs), including MIME/size validation, malware-safe handling, page/section anchors, rights/attribution and source provenance.
5. Convert the prompt-first factory into the default creation path while preserving an advanced editor for technical controls.
6. Add durable production job state, idempotency, retry, cancellation and checkpoint/resume.
7. Connect storyboard to actual audio/video rendering, captions/transcripts, asset storage and media QA.
8. Complete integrated learner runtime, accessibility and teacher approval/release gates.

**Checkpoint:** the CI #443 failures were traced to three stale renderer tests, not to the typecheck/build path. Those assertions have been updated. CI #446 is pending; the latest answer-key isolation work is not yet declared verified.


## 13.66 — Blueprint persistence round-trip regression coverage (14 December 2026)

### CI #443 → #446 follow-up
- CI #443 failed with 3 stale HTML renderer assertions after the deliberate removal of client-side answer-key grading. The failure report identified:
  - a broad numeric regex that matched unrelated output;
  - an expectation for the removed local auto-grading button/score;
  - an expectation for answer-bearing DOM data and old feedback text.
- Updated the renderer tests to reflect the security contract: questions/options remain available to learners, teacher keys/explanations are absent from exported HTML, and completion does not claim a score.
- Corrected the regression fixture so teacher-only explanation text is unique and cannot be confused with visible question text.
- CI #446 was queued when last checked; the latest renderer-test correction and roadmap update generated subsequent runs. Do not infer a pass from queued state.

### Persistence coverage added
- Added `src/domain/project-manifest-learning-experience.test.mjs`.
- Test 1 creates a complete normalized learning blueprint, assigns it to a project manifest, validates it, JSON-serializes/deserializes it (the same representation boundary used by private Blob storage), validates the restored manifest and checks that thematic metadata and pending release gates survive.
- Test 2 confirms backward compatibility: legacy manifests with no optional `learningExperience` still validate.
- This is a manifest serialization/validation round-trip test. It does not replace a full API integration test against mocked Vercel Blob `POST/GET/PATCH` or a production storage write.
- Test commit: `4714585e2ae6f1dac3ff77f39d6eb4e9c4a6e14d`.

### Current verification
- CI #448 (run `49294765093`) was queued/pending for the persistence-test commit at the time this section was written.
- The security change is implemented, but it remains subject to passing the latest CI and browser E2E.
- No production deployment or authenticated Gemini generation is claimed for these newest commits.

### Next execution queue
1. Poll CI #448 and its successor for full API tests, typecheck, build and browser E2E; fix failures before expanding.
2. Add API-level tests around private Blob project create/read/revision update using isolated mocks, including authorization and optimistic revision conflict behavior.
3. Add server-authorized grading submission with role-checked teacher key retrieval and no answer material in learner responses.
4. Build source intake with strict file type/size validation and extraction adapters for PDF, DOCX, PPTX, images and URLs; attach page/section provenance, source attribution/rights and unresolved verification flags.
5. Make prompt-first intake the default user journey.
6. Implement durable production jobs, checkpoint/resume, retries, cancellation and idempotency.
7. Implement real video/audio render, captions/transcripts and media QA.
8. Integrate the student runtime, accessibility tests and fail-closed academic/teacher release workflow.

**Checkpoint:** manifest-level persistence round-trip and legacy compatibility tests are now committed. API-level Blob persistence tests and all later production workstreams remain open; CI #448 is pending.


## 13.67 — CADAS G04-M01 Numeria learning package and exact-head CI follow-up (17 December 2026)

### Delivery added on the draft PR
- Added `projects/cadas-g04-m01-numeria/` as a concrete end-to-end learning-content proof package.
- Pinned source provenance to CADAS Production snapshot `a1ac37b6e8ea533c31cc36d11a5b359c085edefb`; reviewed production README, complete Grades 4–9 Regular session plan, G04-M01 references/raw materials/thematic concept/chapter metadata, G04 shared student delivery map, and relevant cross-cutting standards.
- Scope is explicitly bounded to G04-M01: reading/writing numbers to 10,000, place value, compare/order, compose/decompose, estimation/reasonableness. Arithmetic operations and factors/multiples are excluded.
- Deliverables: project manifest; student landing page; three standalone O1/O2/O3 session HTML pages; separate three-mission Game Practice; teacher scripts/storyboards and Teacher Clinic guide; teacher worksheet/rubric; production-proof QA report.
- Delivery allocation: three online sessions plus one Teacher Clinic. O1 includes explicit teaching/modeling, not merely drill. Planned video duration is 17 minutes total (6+5+6); no media has yet been rendered.
- Source discrepancy recorded: thematic concept describes one Core Learning HTML with three checkpoints, while mandatory production README/session planning requires one integrated HTML per online session. Draft follows the mandatory production rule (three session pages plus Game Practice); owner/academic confirmation remains pending.
- No CADAS-specific shortcut was invented. Nearest-hundred tasks are labelled contextual estimation, not formal rounding mastery.
- Answer keys are not stored in the public manifest, student HTML, or public teacher worksheet. Student response notes/progress stay local in the browser; they are not sent to a teacher/server.

### Regression and security test additions
- Added `src/services/cadas-g04-m01.test.mjs` to validate the manifest through the runtime schema, preserve the 3+1 delivery allocation and fail-closed release gates, and verify student HTML package separation and absence of answer-key leakage.
- The first exact-head CI attempt on `3ab29b0e7dd94e7b24feb92e8e939f4cebf44319` passed dependency audit, API tests, TypeScript and build, but browser E2E failed 1/10.
- Root cause was a stale pre-hardening browser assertion: it expected the removed `Periksa jawaban` local auto-grading button and answer-feedback/score behavior. The current renderer intentionally exports learner prompts and input controls only, excludes answer keys/teacher explanations, and acknowledges completion without claiming a trusted score.
- Updated the E2E test to assert the current security contract: learner prompts remain visible, no answer-key fields leak, student completion is acknowledged, no external network request occurs, and the layout remains usable at 375px viewport.
- Fix commit: `bbf789a606c69fb48e3df5cd4753ee2af99bad5b`.
- Exact-head CI run #898 (run `49877599758`) was queued/in progress when this section was written. Do not declare it green until both `validate` and `browser-e2e` complete successfully on the same SHA.

### Release and governance status
- Draft PR #10 remains open and unmerged. No merge is authorized by this work.
- Academic review, teacher/owner approval, student usability testing, media QA, and release approval remain pending.
- Gemini live generation, voice/audio, captions, Three.js learning-scene production, MP4 render/inspection, YouTube/Canva OAuth/publishing, and live private Blob round-trip have not been performed.
- No production database mutation, Vercel deployment, paid Gemini call, secret provisioning, or external publication was performed.

### Next execution sequence
1. Exact-head CI #900 was green. The added five-page desktop/mobile Playwright test caused CI #901 to fail before browser tests started due to an over-escaped slash in the external-link regex. The app build and validate job passed. Corrected the regex in commit `df44b37e1965d7a50ed33b9a2af4c2972b1ae30c`; require a fresh exact-head CI run before claiming browser coverage passes.
2. Add source-level academic crosswalk review with teacher/owner approval before academic lock; resolve the Core Learning HTML versus three-session HTML discrepancy explicitly.
3. Add an authenticated project-manifest create/read/revision round-trip test using isolated mocked private Blob operations; do not write synthetic data to production storage.
4. Add a server-authorized grading workflow if automatic grading is required; never ship teacher keys to learner HTML.
5. Implement controlled source intake, source anchors/rights, Gemini generation, narration/audio/captions, Three.js scenes and MP4 rendering only behind the respective release gates.
6. Keep YouTube/Canva publishing and live external-provider tests gated until authorized OAuth and provider acceptance are available.

**Checkpoint:** G04-M01 content artifacts are committed to draft PR #10. Exact-head CI #900 passed in full. Five-page desktop/mobile Playwright coverage is now added in commit `9d44edfe3f62bd810684d0dec45bff2cf7391ac4`; its own CI result is pending. No release-ready or merge-ready claim is made.


## 13.68 — Exact-head Numeria retest passed (17 December 2026)
- Corrected the stale over-escaped external-link regex in the five-page Numeria Playwright test.
- CI #903 on fix commit `df44b37e1965d7a50ed33b9a2af4c2972b1ae30c`: SUCCESS.
- CI #904 on then-current branch head `265ea3ddab93872b9b6c217955a58f7e5df71143`: both `validate` and `browser-e2e` SUCCESS. Full validate pipeline and browser E2E completed, including five student pages at desktop/mobile widths, internal links, no viewport overflow, localStorage-only Game Practice, and no external requests.
- Updated the production-proof QA report with exact run IDs and remaining release blockers.
- Keep PR #10 draft/open/unmerged. CI success is not academic approval or release approval.

### Next execution queue
1. Add authenticated Project Manifest create/read/revision API tests using isolated private-Blob mocks, including authorization and revision-conflict behavior; never write synthetic data to production storage.
2. Complete academic crosswalk and resolve the one-Core-Learning-HTML versus three-session-HTML source discrepancy with owner/teacher approval.
3. Conduct teacher/owner review and supervised student usability checks before academic lock.
4. Keep Gemini paid calls, audio/captions, Three.js render, MP4 generation, and YouTube/Canva publishing gated until explicitly authorized and their QA gates are ready.

## 13.69 — Gemini-first autonomous parallel execution architecture (17 December 2026)

### Decision
Edu3D Studio workstreams should run through a durable AI orchestration control plane rather than serial manual prompts. Gemini is the planner/reasoner and specialist-agent engine; deterministic repository tools, test runners, policy checks and CI remain the authority for whether a task is actually complete. The system must never equate a model's claim with verified success.

### Target architecture
1. **Goal intake and task planner:** turn a user goal into a versioned plan with acceptance criteria, constraints, required evidence, risk class and estimated token/API budget. Gemini emits schema-validated JSON task definitions, not free-form execution instructions.
2. **Dependency DAG and scheduler:** represent tasks as a directed acyclic graph. Start independent tasks concurrently; release dependent tasks only when their prerequisites pass. Use bounded concurrency, priority, per-task timeouts, idempotency keys and cancellation.
3. **Specialist workers:** use scoped agents for repository reconnaissance, implementation, tests, security/privacy review, academic/content review, UX review, documentation/roadmap and release evidence. Each worker receives only the files/tools and task context it needs.
4. **Isolated execution and integration:** parallel workers produce isolated patchsets/worktrees and test evidence. A single integrator resolves conflicts, applies approved patches to the active feature branch, runs format/typecheck/build/tests, and commits coherent checkpoints. Do not let parallel workers push conflicting changes to the same branch simultaneously.
5. **Verification and repair loop:** run targeted tests after each task, then full CI at integration checkpoints. Parse failing logs into structured defects, route each defect to the appropriate worker, apply bounded repair attempts, and rerun the exact failing test plus regression suite. Escalate rather than loop indefinitely.
6. **Durable state and audit trail:** persist run/task status, plan version, parent/dependency IDs, model and prompt version, selected key alias (never the secret), token/cost estimates, patch/commit SHA, test evidence, retries, approvals and timestamps. Resume interrupted runs from the last verified checkpoint.
7. **Policy and approval gate:** enforce allowlisted tools and paths, least-privilege credentials, secret redaction, branch protection, no unapproved production writes/deploys/publishing, and explicit human approval for irreversible or externally visible actions.

### Gemini API key router
- Keep Gemini keys server-side in secret storage; never expose keys to browser bundles, logs, model prompts, artifacts or GitHub commits.
- Implement health-aware round robin across configured key aliases, not blind rotation: track per-key quota/429 state, cooldown, latency and recent failures; skip unhealthy keys and resume them after cooldown.
- Apply per-model and per-key concurrency limits, request budgets, token ceilings, exponential backoff with jitter, idempotent retries for safe requests, and explicit handling for quota exhaustion. Do not retry non-idempotent external actions automatically.
- Record which key alias/model handled a request without recording the key value. Support a no-provider/mock mode for CI and local development.
- Keep provider calls disabled in this project until the owner explicitly authorizes live/paid Gemini execution and confirms the intended key pool and budget. The architecture can be implemented and tested with mocks first.

### Parallel work lanes for the current Edu3D backlog
- **Lane A — Manifest persistence:** authenticated create/read/revision API tests with isolated private-Blob mocks; authorization matrix, revision conflict, retry/idempotency and schema compatibility.
- **Lane B — Academic governance:** source crosswalk, lesson objective/assessment traceability, resolve Core Learning HTML versus three-session HTML discrepancy, teacher/owner approval evidence.
- **Lane C — Student/teacher UX and accessibility:** page-flow review, mobile/desktop checks, keyboard/focus/semantic checks and supervised usability protocol.
- **Lane D — Security and privacy:** answer-key isolation, role authorization, local-only student storage contract, external-request audit and secret-leak scanning.
- **Lane E — Orchestration foundation:** task/DAG schemas, durable run state, worker contracts, Gemini key-router abstraction, mock provider, retry/cancel/resume and audit events.
- **Lane F — CI and release evidence:** deterministic unit/API/E2E/security gates, artifact provenance, exact-head status and QA/roadmap updates.
- **Lane G — Media pipeline (blocked):** source intake, script/storyboard, voice/audio, captions, Three.js scenes, render and media QA remain gated until academic approval, rights checks and explicit provider/budget authorization.

### Execution policy and completion definition
- Run A–F concurrently where dependency edges permit; keep G blocked until its gates pass. Each task must declare files owned, dependencies, acceptance tests and rollback strategy.
- Merge parallel patchsets through one integrator; avoid multiple long-lived feature branches and do not merge PR #10 without explicit user approval.
- A task is complete only when implementation, deterministic tests, security checks, evidence and documentation are all green on the same commit SHA.
- A workflow is complete only when all required DAG nodes are terminal-success or explicitly human-blocked with an owner/action; never mark skipped or blocked work as passed.
- On CI failure: classify -> assign repair worker -> patch -> rerun exact failure -> run regression -> update QA/roadmap. Stop after a bounded retry budget and ask for human intervention when unresolved.
- Current safety boundary remains: no production DB/storage mutation, Vercel deployment, paid Gemini request, secret provisioning, media rendering or external publication without explicit authorization.

### Immediate implementation order
1. Build the orchestration contract and durable task/run state model, including DAG dependencies, worker inputs/outputs and evidence records.
2. Implement a mock Gemini provider and health-aware key-router interface; test round robin, 429 cooldown, key failover, retries, budget exhaustion and secret redaction without live provider calls.
3. Implement bounded parallel workers and a single integration queue with conflict detection, cancellation and resumable checkpoints.
4. Connect GitHub/CI tools through a strict allowlist; automate failure-log triage and bounded repair/retest cycles.
5. Pilot the orchestration against current backlog lanes A–F in mock/dry-run mode; enable paid Gemini only after explicit owner approval.
6. Keep media and external publishing workflows as separate approval-gated DAGs.

## 13.70 — Orchestrator kernel implementation checkpoint (17 December 2026)

### Implemented in the feature branch
- Added a deterministic orchestration kernel: versioned task/run contracts, DAG validation (missing dependencies, duplicate IDs, cycles), dependency scheduling, bounded concurrency, task timeout signals, bounded retries, cancellation checks, token-budget enforcement, task/run terminal states, and timestamped events.
- Added a RunStore contract and private Vercel Blob adapter. Checkpoint updates use ETag/If-Match to avoid blind concurrent overwrites; tests use an isolated in-memory Blob port and do not touch production storage.
- Added health-aware Gemini key routing by environment-variable alias, with round-robin selection, cooldown after quota/auth/transient failures, latency/failure tracking, and secret-free health snapshots. Existing Gemini requests now use this router. No key values are logged or returned.
- Added execution-time policy enforcement: high-risk/live-provider and external-effect tasks are blocked before worker dispatch unless the plan explicitly authorizes them.
- Added failure classification for test, typecheck, dependency, security, timeout, provider-quota and provider failures.
- Added a six-lane A–F mock-only pilot plan. Its final CI/evidence task depends on all five workstream dry-runs; successful tasks attach test evidence. Added explicit source-rights, academic, provider-budget, media-QA and publication approval gates.
- Added operating model documentation at docs/ORCHESTRATOR-OPERATING-MODEL.md.

### Verification and correction record
- The first CI attempts exposed Node 22 strip-only TypeScript incompatibility with constructor parameter properties in the new kernel/store. Both constructors were rewritten using explicit class fields and assignments.
- The initial short task-ID validator was corrected to accept one-character task IDs.
- The exact-head workflow for commit 7d06e151c26d00b193cf8806e5e0e1ab3d17d09c and subsequent code commits is still pending/queued at the time of this checkpoint. Do not claim the new kernel or pilot has passed CI until a fresh exact-head run reports both validate and browser-e2e successful.
- Previous green run #904 applies to earlier commit 265ea3ddab93872b9b6c217955a58f7e5df71143, not to the orchestrator implementation.

### Stage completion honesty
- Stage 1: contract and private Blob persistence adapter implemented; authenticated run API, ownership-scoped retrieval, and durable resume endpoint remain.
- Stage 2: health-aware key router is integrated into Gemini request selection; provider abstraction/mock provider and explicit budget enforcement at the Gemini transport boundary remain.
- Stage 3: deterministic parallel DAG scheduler implemented; isolated worktrees/patchsets and a single repository integration queue remain outside this kernel.
- Stage 4: failure classifier, bounded retries, task evidence and deterministic CI checks exist; automatic log-to-repair-worker-to-retest integration remains.
- Stage 5: six-lane mock/dry-run pilot is implemented as a deterministic test; real repository backlog execution through authenticated workers remains.
- Stage 6: media and publication approval gates are implemented; media rendering and external publication remain intentionally blocked pending approvals.

### Next execution gates
1. Pass exact-head CI for the current branch; fix only evidence-backed failures and rerun.
2. Add authenticated, workspace-scoped run create/read/resume API using private Blob, with mocked API tests and no production invocation.
3. Add a provider interface and mock Gemini-compatible provider; preserve live-provider disabled-by-default behavior and enforce request/token/cost budgets.
4. Add CI job-log classification and bounded repair/retest orchestration, with no automatic commit, merge, deploy or publication.
5. Execute the six-lane pilot against real repository tasks in dry-run mode, attach commit/test evidence, and report any human-blocked academic or release gate.


## 13.71 — Authenticated pilot API and mock-first Gemini provider (17 December 2026)

- Added POST /api/orchestration for the fixed six-lane pilot only and GET by run ID. The endpoint is fail-closed unless EDU3D_ORCHESTRATOR_ENABLED=true, requires an authenticated admin to start a run, and scopes reads to the caller's workspace. Arbitrary user-supplied task plans are not accepted.
- Pilot run IDs are unique per invocation. Run records are stamped with owner and workspace IDs before private Blob persistence. The route is present but remains disabled by default; CI route tests use an in-memory store.
- Added GeminiProvider contract, deterministic MockGeminiProvider, and an explicitly disabled-by-default LiveGeminiProvider. Live transport validates model, prompt size and output-token ceiling before calling the existing health-aware key router.
- Added route tests for disabled mode, authentication, admin-only start, action allowlisting, workspace isolation and successful mock pilot execution. Added provider tests for deterministic mock output and live-provider denial/validation.
- Updated CI concurrency grouping to isolate exact commit SHAs so a stale/hung browser job on an older SHA cannot indefinitely hold the newest exact-head verification in the same concurrency group.
- Exact-head CI after these additions remains pending. The last observed API test failure was traced to Node 22 strip-only TypeScript parameter properties; all three new constructors were changed to explicit fields. A fresh run must verify the route/provider code, TypeScript build, dependency audit and browser E2E before this checkpoint is marked green.

### Updated six-stage status
1. **Contracts and durable state:** run/task/DAG contract, private Blob ETag store, authenticated workspace-scoped pilot create/read route. Resume/recovery API and production persistence activation remain disabled/pending.
2. **Gemini abstraction and key routing:** provider interface, mock provider, guarded live provider, health-aware round robin/cooldown and secret redaction. Live calls remain disabled by default.
3. **Parallel execution:** bounded DAG scheduler, dependency gating, retries, timeouts, cancellation checks and token budget. Isolated worktrees and repository patch integration remain.
4. **Verification and repair:** CI classification, evidence capture, retry ceilings and policy gates exist. Automated CI-log retrieval, specialist repair dispatch, patch application and exact-failure retest are not yet wired end-to-end.
5. **Backlog pilot:** six-lane mock pilot and authenticated dry-run API exist; real repository task workers and commit-linked evidence are still pending.
6. **Media/release:** explicit approval gates exist; no media render, paid provider call or external publication is enabled.

**Do not mark stages 1–6 complete yet.** The kernel, store adapter, pilot route and provider boundary are implemented, but exact-head CI and the remaining end-to-end repair/recovery/repository-worker integrations are required before the automation is considered production-ready.


## 13.72 — Goal-to-DAG planner and hardened execution contracts (17 December 2026)

- Added Gemini goal-to-DAG planning adapter. It requires JSON output, validates task contracts and dependency graphs, enforces the registered worker allowlist, rejects secret-like task input fields, clamps concurrency, and forces live-provider/external-effect permissions off regardless of model output.
- Hardened run IDs and relative worker path allowlists before persistence/execution. Pilot runs receive unique IDs.
- Exact-head validation for ab9f7355823cbd984f65e52276dd555efad62c83: dependency audit, API helper tests, TypeScript typecheck and production build all passed. Browser E2E was still running at this checkpoint.
- Full CI on earlier commit 131dea2ab850e6ac4e3f1ce01e0a0485154aa0af passed both validate and browser-e2e. That success predates the planner adapter and its subsequent hardening; it is not a substitute for the current exact-head run.
- A first planner hardening test run exposed a missing local task-array binding; the declaration was restored. A strict relative-path policy also required removing trailing slashes from allowlisted directory roots; fixtures and pilot paths were normalized.
- Stage 4 remains incomplete: failure classification and bounded task retries exist, but CI-log retrieval, specialist repair dispatch, patch integration and exact-failure retesting are not yet connected end-to-end. Stage 5 remains a mock-only pilot rather than real repository task execution. Stage 6 remains approval-gated with no media render or external publication.


## 13.73 — Checkpoint recovery, real-repository pilot and CI failure triage (17 December 2026)

### New implementation
- Run records now persist the original versioned plan alongside task state, owner/workspace scope, events, evidence and token usage.
- Added checkpoint recovery for the fixed six-lane mock-only pilot. A resume preserves succeeded task outputs/evidence, requeues interrupted/ready/cancelled tasks, retries eligible failed tasks only within the configured attempt ceiling, and refuses succeeded or modified/high-risk/external plans.
- Added POST action `resume` to `/api/orchestration`. It requires Admin authentication, the feature flag, matching workspace and exact run owner. The API does not accept arbitrary plans. Route tests cover successful recovery and cross-owner denial.
- Added a bounded verification → repair → retest coordinator (maximum two repair attempts). It requires patch references and evidence, refuses automatic handling of security, dependency and provider failures, and redacts bearer tokens, Google API keys, GitHub tokens and secret-like key/value pairs before repair dispatch.
- Added an actual read-only repository pilot script for CADAS G04-M01 Numeria. It checks manifest JSON/identity/routes, three-session lesson/delivery alignment, fail-closed academic/media gates, teacher artifacts, five student pages and mobile metadata, student input controls, answer-key isolation, local-only progress storage, Orchestrator recovery/planner/provider tests and CI gate configuration.
- Added `npm run test:repo-pilot` to CI. The pilot ran successfully on commit 86dee49af2a963a7ec50740ea9d1f9f1db06c42f: 16/16 checks passed across lanes A–F (A 3/3, B 5/5, C 3/3, D 2/2, E 2/2, F 1/1). This is repository-integrity and release-gate verification, not independent academic approval or student usability certification.
- Added sanitized CI failure summary generation. CI commands write temporary logs; the summary categorizes likely failure type and suggests a specialist queue, redacts secret patterns, and uploads only the sanitized JSON summary (not raw logs).
- CI remains push-on-main and pull-request-to-main. A feature-branch push trigger experiment produced GitHub runs with zero jobs, so it was reverted; the PR workflow remains the intended validation path.

### Verification evidence
- Run 49906039967 on 7c087e4cf09d986b62591ba83c6e3d4a85181731 passed after checkpoint resume and owner-scoped API tests were added.
- Run 49906254571 on 86dee49af2a963a7ec50740ea9d1f9f1db06c42f passed both validate and browser-e2e; validate included the real repository pilot with 16/16 checks passed.
- Run 49906463831 on 2feee2b7c42b23f24866fb503f417665d1d220d5 passed both validate and browser-e2e after the bounded repair loop, redaction tests and repository-pilot script were present.
- Workflow logging/artifact changes and feature-branch push trigger are later than that green exact-head run. They require a fresh exact-head CI run; do not infer they passed from earlier runs.

### Updated stage status
1. **Contracts and durable state:** persisted plan + task checkpoints, private Blob adapter, ETag writes, authenticated owner/workspace-scoped pilot create/read/resume. Resume currently restricted to the fixed mock-only pilot.
2. **Gemini and key routing:** goal-to-DAG planner, allowlisted worker contracts, mock/live provider abstraction, health-aware round-robin key selection and cooldown. Live provider remains disabled by default and is not enabled in CI.
3. **Parallel execution:** bounded dependency-aware scheduler, concurrency, retries, timeout signals, cancellation checks, token budget, state/evidence events.
4. **Verification and repair:** bounded verify/repair/retest coordinator, failure classification, secret redaction, CI log summary and sanitized artifact. The CI summary currently recommends a specialist; it does not autonomously apply code patches or commit them.
5. **Real backlog pilot:** six-lane mock orchestration plus read-only checks against the real Numeria project repository. The pilot verifies structural product evidence; academic review and student validation remain human gates.
6. **Media/release:** approval gates remain fail-closed. No paid Gemini generation, media rendering, production Blob mutation, Vercel deployment or external publication was performed.

### Remaining completion criteria
- Fresh exact-head CI for the workflow log capture and artifact upload changes.
- Connect a permitted specialist repair adapter to the bounded repair/retest coordinator. No unattended commits, merges or deployments.
- Expand repository pilot from static integrity checks to browser assertions for the Numeria pages and API/manifest round-trip tests.
- Obtain owner/teacher academic decision on the documented packaging discrepancy, independent academic review and student usability evidence.
- Only then consider any approved media production and publication gates.


### CI triage instrumentation note
- The workflow now tees dependency audit, API tests, real-repository pilot, typecheck, build and browser E2E output into runner-temporary files.
- An always-run summarizer emits a redacted failure-category JSON and uploads only that summary artifact; raw CI logs are not uploaded by this workflow.
- This workflow-only instrumentation was committed after the last full green PR run. It still needs an exact-head PR workflow run before its execution and artifact upload can be called verified.


## 13.74 — Exact-head CI closure and verified automation boundary (17 December 2026)

### Exact-head evidence
- Current branch/PR head: `62d7a420e9088a1a91abbf80755ca796f8a912dc`.
- Workflow run `49907323445` completed successfully on that exact head: both `validate` and `browser-e2e` are **PASS**.
- `validate` included dependency security audit, API/helper tests, the real Numeria repository pilot (16/16), TypeScript typecheck, production build, sanitized failure-summary generation and artifact upload.
- `browser-e2e` completed successfully, including the existing desktop/mobile browser regression suite for the five Numeria student pages.
- Sanitized artifacts were uploaded for both jobs: `edu3d-ci-triage-validate-450feb7745e05b99292d7b6d860909be47cdb9b9` (495 bytes) and `edu3d-ci-triage-browser-450feb7745e05b99292d7b6d860909be47cdb9b9` (412 bytes). Raw runner logs were not uploaded.
- The current workflow file includes push validation for `main` and `feat/cadas-g04-m01-production-proof`, plus pull requests targeting `main`. This supersedes the earlier note that the feature-branch push trigger had been reverted.

### Honest completion boundary
- The six-lane orchestrator remains mock-only for task execution. The real Numeria pilot is read-only structural/browser verification, not an autonomous code-changing production run.
- The bounded repair/retest coordinator is implemented and tested as an injected interface. CI failure triage classifies and summarizes failures; it does not yet dispatch a real code-patching worker, integrate a patch, or commit a repair.
- Live Gemini requests and paid generation remain disabled. No production Blob writes, Vercel deployment, media rendering, or external publishing occurred.
- Academic packaging discrepancy, independent academic review, teacher/owner approval, and student usability validation remain open human gates.
- PR #10 remains Draft/Open/Unmerged. Do not merge or publish without explicit approval and closure of the human release gates.

### Next engineering closure sequence
1. Implement a sandboxed, mock-first specialist patch adapter with strict changed-file allowlists, patch-size limits, secret redaction, and no direct commit/push capability.
2. Wire CI failure summaries to an opt-in repair queue; require human approval before patch application, then run the exact failed test plus full CI.
3. Add manifest/API round-trip contract tests and browser-to-manifest assertions for the Numeria project.
4. Keep Gemini live calls, production storage writes, deployment and publication separately approval-gated.


## 13.75 — Fail-closed automatic patch approval policy (17 December 2026)

### Implemented policy kernel
- Added deterministic `evaluatePatchAutoApproval` for patch approval decisions. The policy is fail-closed and does not call a model or infer trust from a patch author's claims.
- Auto-approval is restricted to patches that modify only documentation or test/spec files, touch at most three files, and remain at or below 16 KiB.
- Requires all four independent signals: exact-head verification, full CI pass, security scan pass and dependency audit pass.
- Only test/typecheck failure categories are eligible. Security, dependency, provider, timeout, unknown and other categories remain manual-review or rejected.
- Application source, API/auth/security, database/migration, infrastructure, workflow, deployment and package/lock/configuration files are explicitly excluded from automatic approval.
- The decision is recorded with policy identity `system:auto-policy:v1`; pending human-review records remain pending when any criterion is missing. Expired records are rejected.
- The approval record is immutable after decision. Automatic approval does **not** apply patches, commit, push, merge, deploy, call paid Gemini, or publish media.

### Verification
- Added tests for eligible auto-approval, restricted paths, file/size ceilings, missing verification signals, unsafe failure categories and expiration.
- CI is running on the updated PR head; record exact-head results here only after both validate and browser-e2e complete successfully.

### Remaining work / boundary
- This is the deterministic policy engine and unit-test layer, not yet a durable, end-to-end approval queue. Persistent storage, authenticated Admin review UI/API, verified CI-evidence ingestion, and sandbox-only patch application/retest remain to be wired.
- Keep PR #10 Draft/Open/Unmerged. Do not merge, deploy, enable live Gemini or write production storage without separate explicit approval.


## 13.76 — Persistent patch approval queue and authenticated API (17 December 2026)

### Implemented
- Added private Vercel Blob persistence for patch approval records with identity/schema checks, create-only writes, and ETag-conditional updates to prevent concurrent decisions silently overwriting one another.
- Added `api/patch-approvals.ts` with `submit`, `GET by proposal ID`, `decide`, and `auto-approve` actions.
- All actions require an authenticated Admin principal. Records are scoped to the Admin's workspace; another workspace receives 404. Human decisions enforce separation of duties and one immutable decision.
- Submission validates unified diffs and retains the validated diff in the private record for a future isolated apply stage.
- Auto-approval does not accept CI/security/dependency booleans from the HTTP client. It requires an injected server-side verified-evidence provider. If no provider is configured or evidence is unavailable, the API returns 503 and leaves the record pending.
- Feature flag `EDU3D_PATCH_APPROVALS_ENABLED` defaults to disabled unless explicitly set to `true`. No production Blob write was performed during implementation.

### Tests added
- Route tests cover submission, different-reviewer decisions, duplicate decisions, non-admin denial, disabled behavior, client-evidence spoofing, trusted-evidence auto-approval, and workspace isolation.
- Store tests cover private record create/read, duplicate creation, path validation, ETag conditional writes, and stale-write conflict behavior.

### Remaining integration gates
- The production route currently has no configured trusted-evidence provider. Automatic approval therefore remains fail-closed (503) until a signed/verified GitHub Actions evidence handoff is implemented.
- The persistent queue is an API foundation, not yet an Admin dashboard.
- Approved patches are not yet applied. The next stage must implement an isolated disposable worktree/sandbox apply + diff revalidation + test/retest flow, with no merge, deploy, production data write, or paid Gemini call.
- Keep PR #10 Draft/Open/Unmerged. Do not enable the feature flag in production before security review and end-to-end verification.

### Verification
- New store and API tests are included in the existing `npm test` glob. Record final CI results against the exact PR head after the latest code and tests complete.

## 13.77 — Exact-commit GitHub evidence verification (17 December 2026)

### Implemented in follow-up PR
- Added a server-side GitHub Actions evidence provider. It accepts no caller-supplied pass/fail booleans.
- Every approval proposal must bind to a 40-character candidate commit SHA. Evidence lookup is pinned to that SHA and the configured expected branch.
- The provider requires a completed successful `Edu3D CI` workflow, successful `validate` and `browser-e2e` jobs, and successful named security scan, production dependency audit, API tests, typecheck, build, and browser smoke steps.
- It independently fetches the candidate commit and requires its changed-file set to exactly match the proposal's validated file list; unexpected, missing, created, deleted, or renamed paths fail closed.
- The production route is wired to this provider. Missing GitHub token, expected branch, candidate SHA, workflow evidence, or commit metadata returns no evidence; the approval remains pending.
- Split the CI audit into distinct `Security scan gate` and `Dependency security gate` steps so the provider can require both signals independently.

### Verification and deployment gates
- Added unit tests for exact SHA, branch, workflow, required steps, changed-file identity, missing configuration, and API failure cases.
- GitHub token environment variable expected by the API: `GITHUB_ACTIONS_READ_TOKEN` (read-only Actions/checks and contents metadata permissions). Expected branch is `EDU3D_PATCH_APPROVAL_BRANCH`; repository defaults to `koenbroto25/edu3d-studio`.
- No production token or Blob write was used. Do not enable `EDU3D_PATCH_APPROVALS_ENABLED` until the secret and expected branch are configured and reviewed.
- This evidence verifier checks commit path identity and successful CI gates; a later sandbox apply stage must still revalidate patch content against the candidate diff before applying anything.

## 13.78 — Patch approval hardening checkpoint (17 December 2026)

### Implemented on follow-up branch `feat/approval-hardening`
- Restored an explicit fail-closed failure-category gate in `evaluatePatchAutoApproval`. Only trusted `test` or `typecheck` classifications are eligible; `security`, `dependency`, `timeout`, `provider`, `provider-quota`, and `unknown` remain manual-review.
- Added regression tests for unsafe/unknown failure categories.
- Strengthened GitHub evidence verification to require the stored proposal's unified-diff hunks to match the per-file patch returned for the exact candidate commit. Missing patch content, missing GitHub patch hunks, renamed/created/deleted paths, path mismatch or hunk mismatch fail closed.
- Until trusted CI failure-triage artifact ingestion is implemented, the evidence provider returns `failureCategory: unknown`; therefore a green CI run alone cannot auto-approve a proposal. This is intentional fail-closed behavior, not a completed auto-approval trigger.
- Added a dedicated CI job for the patch-approval policy and evidence regression tests.

### Not yet verified / blocked
- The new hardening branch has not yet completed its own CI run; run a fresh exact-head validation before treating the changes as tested.
- Vercel Sandbox provisioning was attempted against this project's existing Vercel team/project, first with a Git source and then a public GitHub tarball source. Both source acquisition attempts failed at the Vercel Sandbox service. No sandbox was created. Do not substitute an unrestricted or credential-bearing environment.
- The Vercel environment inspection did not identify `GITHUB_ACTIONS_READ_TOKEN` or `EDU3D_PATCH_APPROVAL_BRANCH` among the returned entries; the response was truncated, so absence is not established. No environment variable was created or changed.
- No `workflow_run` approval callback is configured. The current CI workflow validates commits only; a future callback needs a separately authenticated endpoint and a trusted failure-category artifact, with no fork-controlled scripts or artifacts executing in a privileged workflow.

### Required next steps
1. Run CI on the exact `feat/approval-hardening` head and fix any real test/type/build issues.
2. Implement CI-triage artifact ingestion that validates schema, artifact/run identity, candidate SHA, and permitted category before returning anything other than `unknown`.
3. Provision a disposable sandbox through an approved source path; install dependencies without exposing credentials, restrict egress, validate full patch application, run targeted test and complete CI, and export evidence only.
4. Implement an authenticated post-CI trigger after the API and evidence contract are deployed in a non-production environment.
5. Keep feature flag disabled; do not merge PR #10/#11, deploy, write production Blob, activate live Gemini, commit/push generated patches, or publish media as part of this checkpoint.


## 13.79 — CI failure analysis and triage correction (17 December 2026)

### Verified findings
- PR #12 run `49946297832` executed against head `7ed3b1eff345ebec5cd60e26e32d79915dd81abf` and failed in `validate` API tests and `patch-approval-policy`; browser E2E passed.
- Both failures point to the same evidence-verifier test: it returned `null` where the fixture expected evidence. The new hunk comparator treated a trailing empty line from the stored unified diff as part of the hunk. The parser was corrected to ignore the terminal split artifact while preserving actual context/add/remove lines.
- The failure summary also produced a false positive: passing TAP test names mentioning quota/failure were classified as a provider-quota failure. The triage parser now considers explicit failed TAP assertions, command errors and vulnerability findings rather than generic occurrences of words such as `failure`, `failed`, or `429`.
- CI push filtering was expanded to include `feat/approval-hardening` so the follow-up branch can be validated directly.

### Current verification status
- The fixes are committed on `feat/approval-hardening`; latest observed PR #12 head at this update is `8ddc487fb5cd1e96b863ddfbb345812dc012bb3a`.
- A new completed workflow run for the latest head has not yet been observed. Do not mark the parser correction or PR as passing until a fresh exact-head run finishes.
- Trusted triage ingestion is still not wired into the GitHub evidence provider. It continues to return `failureCategory: unknown`, so auto-approval remains disabled by policy.
- Vercel Sandbox source acquisition remains blocked; no sandbox was created.

### Next gates
1. Confirm fresh CI on the exact latest PR head; inspect every failed job log and correct only evidenced failures.
2. Add focused unit tests for triage false-positive suppression and explicit failure extraction.
3. Implement trusted triage ingestion using GitHub run/job/step identity and artifact SHA binding; reject untrusted or fork-controlled artifact claims.
4. Re-test diff application and the resulting tree in a disposable sandbox with no production credentials or unrestricted network.
5. Keep all production activation, merge, deployment, Blob writes and external publishing disabled.

## 13.80 — Exact-head CI recovery and triage regression coverage (17 December 2026)

### Corrections implemented
- Fixed unified-diff hunk parsing to recognize context, added, removed and no-newline marker lines explicitly. This corrected the earlier mismatch where altered proposal hunks were not rejected.
- Corrected the CI failure summarizer's regular-expression escaping and newline joining. It now detects explicit failed TAP assertions, command errors and vulnerability findings while ignoring passing TAP test names that merely mention quota or failure.
- Added `api/_lib/summarize-ci-failures.test.mjs` regression tests for both false-positive suppression and explicit failed-assertion extraction.

### Exact-head verification
- Commit `122be3f870fe1915cba53232e05b92ab2ad00f91`: push run #1023 (`49947963054`) and PR run #1024 (`49947968749`) both completed SUCCESS. The dedicated patch-approval policy job, API helper tests, repository pilot, security scan, production dependency audit, typecheck, build and browser E2E all passed.
- Commit `9dc1b1bc8debdcd1dceee63aee00c77f4743c558`: push run #1025 (`49948191083`) and PR run #1026 (`49948195950`) both completed SUCCESS. The added triage regression tests passed within API helper tests; all three jobs (validate, patch-approval-policy, browser-e2e) passed.
- Sanitized triage artifacts were uploaded by the CI jobs. They are diagnostic artifacts only; the production evidence provider does not yet ingest or trust them.

### Remaining hard blockers — do not bypass
- The evidence provider still returns `failureCategory: unknown`. A green workflow alone does not establish why a patch was proposed, so automatic approval remains fail-closed/manual-review.
- Trusted triage ingestion still requires a verifier that binds artifact metadata/digest to the exact GitHub workflow run, repository ID, workflow identity, event, branch and head SHA, and rejects PR-controlled or otherwise untrusted artifact claims. The current artifact is not yet an approval credential.
- Disposable isolated apply/retest is not operational. Earlier Vercel Sandbox Git-source and tarball source acquisition attempts failed; no sandbox was created. Do not use a credential-bearing or unrestricted environment as a substitute.
- No authenticated post-CI approval callback, production feature-flag activation, production Blob write, patch application, merge, deployment, live Gemini call or publication was performed.
- PR #12 remains Draft/Open/Unmerged and targets PR #11's feature branch. PR #10 and #11 also remain Draft/Open/Unmerged.

### Next safe sequence
1. Implement trusted triage verification from authoritative GitHub run/job metadata and a digest-bound artifact; keep unknown classifications manual.
2. Establish an approved disposable execution environment with no production secrets, read-only source access and restricted egress; apply and retest only bounded allowlisted patches.
3. Add an authenticated callback that re-fetches all evidence server-side and rechecks the exact candidate head immediately before recording a low-risk auto-approval.
4. Complete security review and end-to-end tests before any feature-flag activation. Human release approval remains separate from low-risk patch approval.
## 13.81 — Proven-product release program: evidence, integration, and customer-ready proof (17 December 2026)

### Product outcome (not merely infrastructure completion)
The objective is a releasable Edu3D Studio product demonstrated through a reproducible, end-to-end proof package. A green CI pipeline is necessary but is not a product release. Work is organized as parallel tracks with one integration owner and a single release evidence index.

### Release workstreams
1. Approval trust chain: ingest GitHub Actions evidence only after verifying repository ID, workflow identity/path, event, protected branch, run conclusion, exact head SHA, job IDs/conclusions, artifact name/size/digest, schema, and expiry. Derive test or typecheck only from server-allowlisted job/step identifiers. Everything else remains unknown and manual-review.
2. Isolated apply/retest: provide a disposable worker with ephemeral credentials, read-only source checkout, no production secrets, restricted egress, bounded CPU/time/disk, and no GitHub write scope. Apply only validated allowlisted diffs; verify resulting tree and rerun targeted tests plus full CI.
3. Authenticated approval lifecycle: implement idempotent callback processing with signature/authentication, replay protection, exact-candidate re-fetch, separation of duties, immutable audit evidence, and a final head-SHA compare immediately before decision persistence. No PR-controlled code may run in a privileged callback.
4. Product workflow proof: demonstrate proposal → validation → CI evidence → isolated apply/retest → risk decision → approval queue/audit → user-visible result. Include low-risk eligible and unsafe/manual-review scenarios.
5. User experience and operability: expose clear statuses, reasons, next actions, progress and evidence links; never present approved where only CI passed or awaiting trusted evidence is true. Add recovery, retry, timeout and stale-candidate states.
6. Release QA and operations: run exact-head unit/API/security/dependency/type/build/browser E2E, clean-environment install, secret scan, accessibility/responsive checks, smoke test, rollback rehearsal, operator guide and release notes.
7. Release candidate and proof bundle: publish a versioned internal RC artifact with commit SHA, workflow run URLs, test matrix, security findings, known limitations, demo script, screenshots/video only after generated and inspected, and explicit sign-off gates.

### Parallel execution model
- Track A: trusted GitHub evidence contract and verifier.
- Track B: disposable apply/retest environment and patch execution boundary.
- Track C: authenticated approval lifecycle and audit persistence.
- Track D: product UX/status surfaces and operator experience.
- Track E: release proof harness, end-to-end tests, threat-model and QA.
- Integrator: reconcile interfaces, update this roadmap, run exact-head CI, and maintain the release evidence index.
- Parallel changes must use isolated branches/PRs; integration is serialized by exact commit SHA and contract tests. Do not let independent workers modify the same file concurrently.

### Release acceptance gates
- No automatic approval from a green workflow alone or from PR-authored artifact claims.
- No patch application outside the disposable isolated worker.
- No production credentials, production Blob writes, production feature-flag activation, merge, deployment, live paid Gemini generation, or external publication during internal proof.
- Automatic approval can be enabled only for strictly allowlisted documentation/test-only low-risk proposals after all trust-chain checks and full apply/retest pass; application, auth, security, dependency, database, infrastructure, unknown or stale candidates remain manual.
- Release candidate is not proven until a clean end-to-end demonstration produces immutable, independently verifiable evidence and the exact release commit passes all required checks.

### Current starting point and immediate execution order
- Exact head before this roadmap update: 98222656206d67d73dfea99a5bbbacda5b27ae6c.
- Push run #1027: 49948452285; PR run #1028: 49948456346. At planning time, push run #1027's three jobs were successful; PR run #1028's validate and patch-approval-policy jobs were successful while browser E2E was still running.
- Next: (1) finish and record exact-head run #1028; (2) inspect existing workflow artifacts and current verifier contract; (3) implement trust-chain verifier tests without trusting artifact self-claims; (4) establish an isolated apply/retest path or document a hard blocker with evidence; (5) add product-level E2E proof and operator-facing release evidence; (6) keep PRs Draft until integration and release criteria pass.
## 13.82 — Trusted origin-run classification, approval race hardening, and product proof (17 December 2026)

### Implemented on feat/approval-hardening
- Added originRunId to the approval record. The provider derives test/typecheck only from GitHub Actions run/job/step metadata for the same repository, workflow ID, canonical workflow path, branch and direct parent SHA. Ambiguous or multiple failed jobs/steps remain unknown.
- The candidate run must pass validate, dedicated patch-approval-policy and browser-e2e jobs, including security scan, production dependency audit, API tests, read-only repository pilot, typecheck and build. Stored proposal paths and every hunk must match GitHub's exact candidate commit patch.
- CI artifacts were downloaded and inspected for run #1028. Both ZIPs contained only sanitized failure-summary.json with no-failure-markers. Their SHA-256 metadata is useful diagnostic provenance; artifacts are not treated as approval credentials or trusted category inputs.
- The auto-approval route now re-reads the queue record and re-fetches evidence immediately before persistence. Approval records have monotonic revisions and the private Blob store rejects stale revision writes.
- Added regression tests for direct-parent binding, exact workflow identity, unique failure-step classification, unknown/multiple failures, missing/stale source runs, required candidate gates, approval races and revision conflicts.

### Disposable product proof
- Created non-persistent Vercel Sandbox edu3d-proof-98222656 in Singapore with a custom outbound allowlist and no production secrets or write credentials.
- On code commit e4c02b59848ecf75ed62cf18a2d0cd8e67ec6fe7: clean npm ci succeeded; npm test passed 145/145; npm run test:repo-pilot passed 16/16 read-only checks; npm run typecheck passed; npm run build passed; npm audit and npm audit --omit=dev each reported 0 vulnerabilities.
- The read-only product pilot verified manifest and route integrity, lesson/academic alignment, learner answer-key isolation, mobile/language metadata, security/privacy boundaries, orchestrator contracts and CI evidence aggregation.
- Exact code-head GitHub push run #1055 (49952225766) and PR run #1056 (49952230330) both completed SUCCESS; validate, patch-approval-policy and browser-e2e all passed, including Chromium browser smoke tests.
- Local sandbox browser launch could not be completed because the universal sandbox image lacked Chromium system shared libraries. This does not replace or override the successful GitHub-hosted browser E2E result.

### Real-world fail-closed evidence
- GitHub source run #1050 (49952110912) is a real failed push on the expected branch/workflow and direct parent of a later candidate, but it contains two failing jobs: API helper tests and patch approval policy tests. The verifier must and does classify this as unknown, not test. This is an observed negative proof of the ambiguity guard.
- A positive live-token provider call has not yet been run. The production provider still requires a configured read-only GITHUB_ACTIONS_READ_TOKEN and EDU3D_PATCH_APPROVAL_BRANCH; no production token was copied into the sandbox.

### Product/release status
- The HTML/learning/3D core has a clean-environment automated proof and exact-head browser E2E proof for the code commit above. The Numeria package remains a separate Draft product proof with academic, teacher, learner and media acceptance gates pending.
- At the time of this section no patch had yet been applied in the sandbox; the real test-only apply/retest proof was completed later and is recorded in section 13.83. Productizing the worker and operator-facing approval queue UI remain release blockers.
- Vercel automatic deployment remains intentionally blocked by the project's Ignored Build Step. The roadmap-only preview attempt was canceled by that guard. No preview or production deployment, production Blob write, feature-flag activation, paid Gemini call, merge or external publication occurred.
- PR #10, #11 and #12 remain Draft/Open/Unmerged. The code commit e4c02b59848ecf75ed62cf18a2d0cd8e67ec6fe7 is fully CI-verified; later proof-ledger and README commits require their own exact-head CI completion.

### Next parallel release work
1. Complete exact-head CI for the current documentation-updated branch tip.
2. Configure and verify the read-only GitHub provider only in a non-production environment; test both a positive single-failure case and the real ambiguous negative case.
3. Implement isolated patch apply/retest with bounded diff, no secrets, restricted egress and complete result evidence.
4. Build the Admin approval queue/status UX and demonstrate proposal → evidence → decision → apply/retest result end to end.
5. Complete live acceptance for the selected product scope and create a signed-off internal RC proof bundle before any deployment approval.
## 13.83 — Real patch application and exact-tree retest proven in disposable worker (17 December 2026)

- In disposable sandbox edu3d-proof-98222656, fetched real source commit a0b3c8db0edd46af77dada0d4e7211253adba23c and candidate commit d68e8885d80f020f50c03ee4428ec450c1b7d842.
- Extracted the single-file test-only diff from the actual Git commit range, checked it with git apply --check, applied it using git apply --index, and compared the staged and working trees to the exact candidate commit. Both comparisons were clean.
- After applying the patch, clean npm ci succeeded (0 vulnerabilities), npm test passed 145/145, typecheck passed, and production build passed.
- The origin run is deliberately not eligible for automatic approval: run #1050 had two failed job lanes (API helper tests and patch-approval policy tests), so trusted classification remains unknown/manual. This validates that patch application can succeed while the policy still correctly refuses ambiguous approval.
- The sandbox had no production secrets or write credentials. No PR/branch writes, merge, deployment, Blob write, Gemini request or external publication occurred.
- Remaining work is now a product integration task: wire the trusted evidence and isolated apply/retest contracts into an operator-visible proposal → review/auto-decision → retest result lifecycle, configure read-only GitHub access in non-production, and complete selected live product acceptance.

## 13.84 — CADAS learning product branch: CI regression repair and clean-room proof (17 December 2026)

- Inspected PR #10 exact-head CI run #1003. Browser E2E passed; API helper tests exposed two genuine policy/fixture gaps.
- Fixed the automatic-approval policy to accept only trusted test/typecheck failure categories; security and all other categories now remain manual-review.
- Fixed patch approval API test fixtures to include the required exact candidate SHA. The API's required candidate-head behavior was correct; the tests were stale.
- Re-ran the PR #10 branch in the disposable Singapore sandbox at commit 3b277745e0a05594785ceacf017494616da2a00b: clean npm ci succeeded, 132/132 tests passed, repository pilot 16/16 passed, TypeScript typecheck passed, production build passed, and npm audit reported 0 vulnerabilities.
- The previous PR #10 exact-head CI run #1003 is no longer a valid final result because it predates these fixes. A fresh exact-head push/PR run is required before this branch can leave Draft.
- The CADAS G04-M01 Numeria package remains a product candidate, not a released learning asset. Source/academic validation, teacher review, learner usability acceptance, media inspection and owner release sign-off remain separate gates.
- No Vercel deployment, production database write, paid Gemini call, external publication or PR merge was performed.

## 13.85 — CADAS Numeria release proof artifact and learner acceptance gates (17 December 2026)

- Added docs/CADAS_G04_M01_RELEASE_PROOF.md and linked it from README. It separates automated structure/learner-safety verification from academic, teacher, learner, media and owner acceptance.
- The product candidate is five offline learner routes (landing, three sessions, one game/practice page); teacher answer keys remain excluded from learner HTML.
- Automated proof at 3b277745e0a05594785ceacf017494616da2a00b: 132/132 tests, repository pilot 16/16, typecheck, production build and dependency audit all passed in a disposable sandbox.
- Exact branch head 17a20f900939ca4e4f53be3e629d4be5a2b815dc passed push run #1074 and PR run #1075; validate and browser-e2e both passed. PR #10 remains Draft pending human instructional acceptance.

## 13.86 — Evidence foundation integration and triage false-positive repair (17 December 2026)

- CI run #1080/#1081 exposed two integration gaps after the PR #10 base refresh: the foundation evidence provider did not populate the newly required failureCategory, and the old triage script classified passing TAP test names mentioning quota/failure as a real provider-quota failure.
- The PR #11 foundation provider now explicitly returns failureCategory=unknown. This is deliberate: exact-head CI evidence alone cannot classify the originating failure; PR #12 adds the trusted source-run classifier.
- Ported the strict CI triage classifier and its regression tests from PR #12. Passing TAP names are ignored; only explicit failed TAP assertions, command errors and vulnerability findings are eligible for diagnostic classification.
- The branch was re-run in the disposable Singapore sandbox at a5759dd4cae3cc2d90d820f4da9ab599b3b4f957: npm ci succeeded with 0 vulnerabilities, 137/137 tests passed, repository pilot 16/16 passed, typecheck passed, production build passed and npm audit reported 0 vulnerabilities.
- The build emits a 939.54 kB minified main-chunk warning (258.44 kB gzip). It is not a correctness failure, but it is a product performance improvement target before a public release; do not hide it by only raising the warning threshold.
- The real origin run with multiple failed jobs must remain unknown/manual. PR #11 remains Draft pending exact-head CI and the subsequent PR #12 integration.

## 13.87 — Product startup performance and lazy editor loading (17 December 2026)

- Replaced eager imports of SceneCanvas, SceneStudioPanel and HtmlStudioPanel with React lazy imports and explicit Suspense fallbacks. This separates the sign-in shell from the heavier 3D/HTML editor modules.
- Added a dedicated Three.js vendor chunk so the scene runtime remains independently cacheable and is only requested with the lazy 3D editor.
- Disposable sandbox build at ae1deee24d4caa0ced886c737c618b1eb8db2112 passed. Output: main entry 248.08 kB / 77.36 kB gzip; HTML Studio 49.15 kB / 15.95 kB gzip; Three.js vendor 614.84 kB / 157.83 kB gzip.
- Vite's >500 kB advisory remains visible for the Three.js vendor chunk; do not suppress it by raising the warning threshold. The chunk is lazy and isolated, but deeper renderer optimization remains a performance follow-up.
- Exact product branch head 5855c96197e6796954f95ee4ef7847e413f4f44e passed push run #1105 and PR run #1106; validate and browser-e2e succeeded on both runs. The code change at ae1deee was therefore browser-verified.

### 13.87.1 — Clean-room verification after lazy-loading changes

- At branch tip d17e146aa451c3904e2e102eb61f11938f0a3002, the disposable sandbox completed npm ci (0 vulnerabilities), 132/132 tests, repository pilot 16/16, typecheck, production build and npm audit (0 vulnerabilities).
- Lazy-loading is verified in the production bundle: initial entry 248.08 kB / 77.36 kB gzip, HTML Studio 49.15 kB / 15.95 kB gzip, Three.js vendor 614.84 kB / 157.83 kB gzip. The vendor warning remains visible; it is not suppressed.
- Fresh exact-head push/PR CI and browser E2E for d17e146aa451c3904e2e102eb61f11938f0a3002 are required; prior #1074/#1075 do not prove this new head.
## 13.88 — Integrated product/evidence/hardening stack exact-head proof (17 December 2026)

- PR #10 CADAS product branch exact head a9644c64936221e3fee323020c3aea607aa666c5: push #1108 and PR #1109 PASS. Browser E2E passed after lazy-loading SceneCanvas, SceneStudioPanel and HtmlStudioPanel; clean-room branch proof was 132/132 tests, repository pilot 16/16, typecheck/build PASS, audit 0 vulnerabilities.
- PR #11 evidence foundation exact head 3e0973b9d9968f13ea6a838c109fe0804b66bda2: push #1110 and PR #1111 PASS. The provider remains deliberately unknown until the hardening layer supplies trusted origin-run classification.
- PR #12 hardening exact head 6bd5a632dc8aa233d582a058cb0ab409f9318e54: push #1112 and PR #1113 PASS. All three jobs passed: validate (145 tests, repository pilot, typecheck, build and security/dependency gates), patch-approval-policy and browser-e2e.
- PR #12 mergeability check reports mergeable=true. PRs #10, #11 and #12 remain Draft/Open/Unmerged; no branch was merged to main.
- The disposable sandbox proved one real test-only patch apply/retest from a failed source commit to a passing candidate tree. This does not yet constitute a repeatable automated worker or positive auto-approval case; the ambiguous origin run correctly remains unknown.
- The integrated product branch has lazy-loaded 3D/HTML modules. Main entry is 248.08 kB / 77.36 kB gzip; Three.js vendor is 614.84 kB / 157.83 kB gzip. Keep the >500 kB advisory visible and continue renderer optimization.
- Vercel automatic deployment remains disabled by the Ignored Build Step; no preview/production deployment, production Blob write, live Gemini call, feature-flag activation, external publication or production merge occurred.

### Remaining release blockers
- Configure and test read-only GitHub Actions access in a non-production environment, including a positive single-failure origin and the ambiguous multiple-failure negative case.
- Productize the isolated apply/retest worker and persist its immutable run/result evidence.
- Complete operator-facing approval status/review experience and an end-to-end proposal-to-result demonstration.
- Complete live Neon Auth, Gemini, Blob and any selected output-channel acceptance, plus CADAS academic/teacher/learner sign-off.
- Complete rollback rehearsal, security review, owner sign-off and explicit deployment approval.
## 13.89 — Non-production approval setup and rollback runbook (17 December 2026)

- Added docs/PATCH_APPROVAL_SETUP.md and linked it from README. The runbook defines server-only environment variables, minimum GitHub read-only permissions, negative/positive test sequence, feature-flag guard, credential rotation and rollback.
- The runbook explicitly distinguishes approval decision from patch application/retest execution; no UI or API response may imply that a patch was applied merely because it was approved.
- Current feature gate remains disabled. No live token was added and no production environment was changed.
- This closes the operator documentation gap, not the live integration gap. A positive live-token provider run, automated isolated worker, operator-visible queue and owner sign-off remain open.

## 13.90 — Disposable patch retest runner implementation (17 December 2026)

- Added `scripts/verify-patch-retest.mjs`: strict full-SHA validation, direct-parent requirement, documentation/test-only allowlist, binary/rename/traversal/duplicate/oversize rejection, exact candidate path-set and tree comparison, and SHA-256 patch fingerprint.
- Patch application now occurs in a detached temporary Git worktree. The original checkout is never patched; the runner removes/prunes the worktree on completion and writes a machine-readable result even when a test command fails.
- Child processes receive an explicit minimal environment only; no GitHub write token, production credentials or application service secrets are forwarded.
- Added runner policy tests and included them in the dedicated patch-approval CI job. Exact runner-policy job passed on PR #12 run #1143 (SHA 2c02c2d263df3d6521d982155f05adf83219027f); full push/PR CI for that code SHA is still running.
- The first fresh sandbox attempt correctly refused execution because a newline-parsing bug misclassified `.env.example`; this was fixed. A subsequent real disposable candidate invocation passed all 12 runner steps, and the compact acceptance record is persisted at docs/evidence/patch-retest-runner-2026-12-17.json.
- Runbook docs/PATCH_APPROVAL_SETUP.md now documents invocation and warns to use a fresh ephemeral, secret-free runner. Do not enable auto-approval or deploy production.

## 13.91 — Restricted Vercel preview release (17 December 2026)

- Vercel project build-ignore rule now permits only branch `feat/approval-hardening`; all other refs, including `main`, are skipped. Preview deployment remains protected by Vercel SSO.
- Preview deployment `dpl_Gabs3FEbxoRwKe2R7YqpaywZAPZK` is READY for exact commit `26597c5690c4e223d103522a51ee0474da9a1ba4`. Branch alias: `edu3d-studio-git-feat-approval-hardening-apphubsite.vercel.app`.
- Exact-head GitHub push CI #1147 and PR CI #1148 passed all jobs (validate, patch-approval-policy, browser-e2e).
- Vercel production deployment remains disabled by the branch-specific ignore rule. No production domain alias was assigned, no production feature flag was activated, and no production data or Blob was written.
- The build retains the Three.js >500 kB advisory; no warning threshold was raised.
- Remaining: live preview smoke test through SSO-authenticated browser, exact end-to-end disposable runner invocation, live trusted GitHub origin-run integration, owner/teacher/learner sign-off, rollback rehearsal and explicit production release approval.

## 13.92 — Real disposable patch apply/retest acceptance (17 December 2026)

- A fresh Vercel sandbox was created without repository source injection, then the public repository was cloned manually. Network egress was allowlisted to GitHub and npm registry hosts only; no application secrets or GitHub write credentials were supplied.
- The first run failed closed because the tracked-file inventory split on the literal characters `\\n`, treating `.env.example` plus the remaining file list as one path. This defect was corrected and covered by CI.
- A real local candidate commit was created as a direct child of source `d458c272e1f7e68f5380d210d4562cb27ef60230`, changing only `docs/RELEASE_PROOF.md`. Final candidate SHA: `05be1cb0fdfb95ec72641dab2f31ffd9e00f6f45`; final source SHA: `971a45dcb1da50ded8bc76f53851f8a383fc9bfc`; patch SHA-256: `f29849c660a2ede300a5d9ad4dd365ee3135f9a355f1b99934dc9dcbc5f1379c`.
- The final hardened runner applied the patch in a detached temporary worktree, compared both index and worktree against the exact candidate tree, then passed clean install, 152/152 tests, repository pilot 16/16, typecheck, production build, full dependency audit and production dependency audit. All 12 runner steps returned exit code 0; both audits reported 0 vulnerabilities. The dedicated runner policy suite passed 7/7 after adding empty-path and symlink/file-mode rejection.
- The first runner build was accidentally using `NODE_ENV=test` and produced a 481 kB main entry. The runner was corrected to set `NODE_ENV=production` for the build; the verified production output returned to 248.08 kB (77.36 kB gzip), HTML Studio 49.15 kB (15.95 kB gzip), Three.js vendor 614.84 kB (157.83 kB gzip). The >500 kB vendor advisory remains visible.
- Evidence summary: [patch-retest-runner-2026-12-17.json](evidence/patch-retest-runner-2026-12-17.json). Final detailed sandbox evidence SHA-256: `51d1e6157c4e78a2b8a7988b00384dbaa6ce7717233b30a55f752fc3256fa38e`.
- The sandbox checkout remained clean and the detached worktree was removed. The local candidate commit was never pushed. No merge, deployment, GitHub write, production API, Blob write, live Gemini call or publication occurred during this test.
- This proves the isolated apply/retest mechanism on a documentation-only candidate. It does not yet prove the trusted GitHub origin-run classifier, operator approval UI, positive automatic approval decision, or full proposal-to-apply lifecycle.

## 13.93 — Unsafe application patch negative control (17 December 2026)

- A second synthetic local candidate modified only `src/App.tsx`. The runner rejected it before creating a worktree with exit code 1 and exact reason: `Path is outside the docs/test-only allowlist: src/App.tsx`.
- Negative candidate: `a522ddda9a84939f174adc9c613721e4bf52c165`; patch SHA-256: `538758e61b85dfae747872877a98f1d890a7b3f67f494a6aa103e5d6f67129bb`.
- The checkout remained clean after rejection. This confirms that application-code changes do not enter the low-risk auto-retest path. Evidence is appended to docs/evidence/patch-retest-runner-2026-12-17.json.

## 13.94 — Final runner hardening and exact-head verification (17 December 2026)

- Added rejection of file creation/deletion, old/new mode metadata, symlinks and empty path segments. This closes a path where an otherwise allowed docs/test path could be replaced by a symlink.
- The first test commit at `fb7f614` exposed one incorrect test expectation: the parser rejected an empty path segment with the generic absolute/backslash/traversal error. The assertion was corrected; the runner behavior was already fail-closed.
- Final dedicated runner policy suite: 7/7 PASS in the disposable sandbox. Final positive apply/retest source `971a45dcb1da50ded8bc76f53851f8a383fc9bfc`, local candidate `05be1cb0fdfb95ec72641dab2f31ffd9e00f6f45`, 152/152 full tests, pilot 16/16, typecheck/build PASS, both audits 0 vulnerabilities.
- Push CI #1175 passed on source `971a45dcb1da50ded8bc76f53851f8a383fc9bfc`. Latest evidence-ledger commit is `d0def7db311d1bc43d3f09c2fd2521d014279637`; its push run #1177 and PR run #1178 were in progress at the time of this roadmap update. Do not mark the latest head CI complete until both finish.
- The synthetic application-code patch negative control remains rejected before worktree creation; the checkout remains clean. Evidence JSON contains both positive and negative controls.
- PR #12 remains Draft/Open/Unmerged. Preview is READY for product commit `26597c5690c4e223d103522a51ee0474da9a1ba4`; this later runner hardening changes no application UI.

## 13.95 — Trusted GitHub origin-run workflow integrity (17 December 2026)

- Strengthened `getGitHubVerifiedPatchEvidence` so the failed origin run and passing candidate must use the exact same `.github/workflows/ci.yml` Git blob SHA. Workflow changes between source and candidate force `unknown`.
- Origin run job set must contain exactly one `validate`, `patch-approval-policy` and `browser-e2e` job. Missing/duplicate jobs or ambiguous failed steps force `unknown`.
- Candidate and origin repository IDs, workflow ID/path, branch, event, exact SHA and direct-parent relationship remain independently verified. The candidate must also pass every required job and required step.
- Added tests for workflow-revision mismatch and missing origin jobs. Targeted evidence/orchestration/runner tests passed 42/42 on disposable sandbox commit `070f972c26f5687369e149a41726683e38dd5f14`.
- Full disposable validation at that commit passed 154/154 tests, repository pilot 16/16, typecheck, production build, full audit and production audit (0 vulnerabilities). Main entry 248.08 kB (77.36 kB gzip); HTML Studio 49.15 kB (15.95 kB gzip); Three.js vendor 614.84 kB (157.83 kB gzip).
- The Vercel project environment contains no `GITHUB_ACTIONS_READ_TOKEN`, `EDU3D_GITHUB_*` or `EDU3D_PATCH_APPROVALS_ENABLED` variables. The absent feature flag means the route remains disabled; no live token was added and no live auto-approval was attempted.
- Push/PR CI #1186/#1187 for code commit `070f972c26f5687369e149a41726683e38dd5f14` was in progress at verification time. The runbook now records the exact token and environment prerequisites.

## 13.96 — Exact-head CI and preview release status (17 December 2026)

- Exact integrated branch head `7363e275674937294849fc870f3ae6e787f7ba52`: push run #1191 (`49981353711`) and PR run #1192 (`49981356004`) both completed SUCCESS. All three jobs passed on both runs: validate, patch-approval-policy and browser-e2e.
- Disposable sandbox at code commit `070f972c26f5687369e149a41726683e38dd5f14`: targeted evidence/orchestration/runner tests 42/42; full suite 154/154; repository pilot 16/16; typecheck/build pass; full and production dependency audits both report 0 vulnerabilities.
- Existing preview `dpl_Gabs3FEbxoRwKe2R7YqpaywZAPZK` remains READY with branch alias `edu3d-studio-git-feat-approval-hardening-apphubsite.vercel.app`. Its product UI code is from commit `26597c5690c4e223d103522a51ee0474da9a1ba4`; subsequent changes in this stack are approval evidence/provider hardening and documentation, not user-facing product UI.
- A new preview for head `7363e275674937294849fc870f3ae6e787f7ba52` was blocked by Vercel API 402 `api-deployments-free-per-day` (more than 100 deployments; retry after 24 hours). The mapped CLI fallback was attempted but the sandbox CLI is logged out. No temporary or production deployment was created. User action is required to resolve the quota or authenticate CLI; do not retry until permitted.
- The Vercel ignored-build rule remains restricted to `feat/approval-hardening`; main and all other refs are skipped. Production remains disabled.
- No `GITHUB_ACTIONS_READ_TOKEN`, `EDU3D_GITHUB_*` or `EDU3D_PATCH_APPROVALS_ENABLED` variable exists in the Vercel project. The approval API remains disabled; live auto-approval has not been activated.
- PR #12 remains Draft/Open/Unmerged and GitHub reports it mergeable. No production merge, feature-flag activation, production Blob write, live Gemini call or external publication occurred.

## 13.97 — CADAS Numeria source and learning-product audit (17 December 2026)

- Reviewed the official 2025 Mathematics Phase A–F guide and official 2022 Grade IV Mathematics textbook against the G04-M01 dossier and all three session plans.
- Phase B guide confirms number sense through 10,000, reading/writing/comparing/ordering, place value, composition/decomposition, and estimation as part of number sense. The 2022 book's Chapter 1 sections A–D align with the selected submodule. Arithmetic operations and factors/multiples are intentionally outside this G04-M01 dossier scope; the package does not claim to cover the full textbook chapter.
- Spot-checked all instructional examples: 7.003, 6.080, 8.006, digit 8 in 2.083 = 80, 5.040 = 5.000 + 40, 4.582 > 4.528, 3.480 nearest hundred = 3.500 (20 away vs 80 away). All are correct.
- Clarified the Game Practice hint to name the tens column explicitly.
- Product limitations are now stated in the QA proof: learner responses are browser-local only, not teacher/server synced; Game Practice is guided written practice, not a scored game engine; the 17-minute video plan is not rendered media.
- Remaining human gates: resolve one-HTML-vs-three-session-HTML source discrepancy with CADAS owner, independent academic review, teacher approval, learner usability/load test, media production/inspection, manifest runtime/API/Blob round-trip and owner release sign-off.
- Exact product/QA branch head `7f286089dd2f5b098f823c20fe0ca1a31400316e` push run #1200 and PR run #1201 were queued when recorded; do not mark this product revision CI-verified until both complete.

## 13.98 — Product-source gates and exact-head regression pass (17 December 2026)

- Added automated product regression checks for official source pins, bounded G04-M01 learning scope, mathematically consistent teacher examples, local-only student data, non-scored Game Practice disclosure, media-not-produced status and explicit tens-place hint.
- Expanded read-only repository pilot to 19 checks across manifest/academic, UX, security, orchestrator, CI and product-proof lanes. Exact output on the product head: 19/19 PASS.
- Exact product/QA/runner head `bd94ef0a73d6953d094bee11fd6f2e880ff930b5`: push CI #1212 (`49982423240`) and PR CI #1213 (`49982428167`) both completed SUCCESS. All three jobs passed on both runs: validate, patch-approval-policy and browser-e2e.
- Full API/unit suite: 158/158 PASS. Security scan, dependency audit, repository pilot, TypeScript, production build and browser E2E all passed.
- Earlier CI failures #1206–#1211 were test-assertion mismatches in the new product-proof tests, not product defects; assertions were aligned with the QA wording and the final exact-head runs are green.
- Product release gates remain pending for independent teacher/owner review, learner usability, the CADAS source-packaging discrepancy, media generation/inspection, and manifest API/Blob round-trip.

## 13.99 — Disable automatic Vercel Git deployments (17 December 2026)

- Added root `vercel.json` with `git.deploymentEnabled: false` on `feat/approval-hardening` at commit `466039dff914f052ea112867bf8da10ace630f63`. This is Vercel's documented project configuration to stop automatic deployments triggered by Git pushes; future Preview/Production releases must be deliberately initiated through the approved manual deployment path.
- Verified the exact configuration by fetching `vercel.json` from that commit. After the configuration commit, the latest Vercel deployment list still shows the prior manually created Preview for `7c04d05`; no deployment for the configuration commit appeared in the returned recent history at verification time.
- The Vercel team is on the Hobby plan. The account API rejected deployment-source policy configuration with `403 pro_plan_required`; do not claim Pro-only deployment policies are active. The repository-level `vercel.json` setting is the control used here.
- Exact configuration commit CI push run #1217 and PR run #1218 were still running at the time of this note. Await both exact-head results before treating the commit as fully verified.
- Existing Preview `dpl_82g6UvfAeZu9QvYSJQVe4RNJzTsE` remains READY for code head `7c04d05c79d7f284b90738faf05e85c5f5930666`. No production deployment or merge was performed.


## 14.00 — Preview provider credentials and SSO access verification (17 December 2026)

- Re-resolved the Vercel project and team scope before querying environment metadata: project `edu3d-studio`, project ID `prj_GsC3AqqLsm9ophsMMwCQnBS9gaVf`, team ID `team_ZSpwwL9NiuhstzRw4wt9ArBh`.
- Queried Preview environment variables for branch `feat/approval-hardening` with decryption disabled. Vercel returned an empty list. No GitHub read-only provider credential or approval enable flag is configured for this Preview branch; live provider verification and auto-approval remain disabled.
- Project SSO protection is enabled with deployment type `all_except_custom_domains`. An authorized browser session may be required for the deployment alias. This prevents us from treating the READY build as a public runtime smoke pass; do not weaken project-wide SSO to bypass the gate.
- The latest roadmap/configuration commit `466039dff914f052ea112867bf8da10ace630f63` was independently checked: push CI #1217 and PR CI #1218 both completed SUCCESS. The checked-in `vercel.json` disables automatic Git-triggered deployments. No new deployment for this config commit was observed; the existing Preview remains tied to code head `7c04d05c79d7f284b90738faf05e85c5f5930666`.
- Safe next steps require owner action: configure a least-privilege read-only GitHub credential and Preview-only enable flag in Vercel; provide an authorized SSO browser route for Preview runtime testing. Then run positive and negative approval tests against actual GitHub run/commit/patch metadata. Never place credentials in repository files, CI logs, PR comments or chat. Production remains disabled.

## 14.00 — Runtime safety smoke and approval integration gate (17 December 2026)

- Rechecked exact-head CI for `9f9d6dbfad6b03e790d93388888139269928da43`: push run #1219 and PR run #1220 both completed SUCCESS; all three jobs passed (`validate`, `patch-approval-policy`, `browser-e2e`).
- Reached the existing Preview without creating a deployment. `GET /api/health` returned HTTP 200 and service status `ok`; `GET /api/patch-approvals` returned HTTP 404 with `Patch approval queue is not enabled.`; `GET /api/orchestration` returned HTTP 404 with `Orchestrator is not enabled.`. These confirm both sensitive features remain disabled in the deployed Preview.
- Anonymous `GET /api/auth/session` returned HTTP 200 with `authenticated:false`; anonymous `GET /api/projects` returned HTTP 401. No authenticated owner/admin session was used and no data was written.
- Source audit confirms `auto-approve` is fail-closed: the route requires an authenticated admin, a configured trusted evidence provider, exact candidate-head evidence, a fresh re-read, and store revision CAS. The production provider requires `GITHUB_ACTIONS_READ_TOKEN` and `EDU3D_PATCH_APPROVAL_BRANCH`; without those values it returns unavailable and leaves proposals pending. Do not activate the feature or claim live auto-approval until a least-privilege read-only token and branch binding are configured and positive/negative live GitHub evidence tests pass.
- Existing Preview is still deployment `dpl_82g6UvfAeZu9QvYSJQVe4RNJzTsE` on code head `7c04d05`, not the later docs/configuration commits. No deployment was initiated because Git-triggered Vercel deployment is disabled in repository configuration.
- No merge, production deployment, live provider call, approval write, or production data mutation was performed.


## 14.01 — Latest exact-head CI and deployment-quota protection (17 December 2026)

- Latest branch head: `4ad973451cbc76b533cab0dec5b6969cf799a35d`. Push workflow run #1223 (`49994215394`) completed SUCCESS; all three jobs passed: `patch-approval-policy`, `browser-e2e` and `validate`.
- PR #12 remains Draft/Open/Unmerged, targeting `feat/verified-approval-evidence`; GitHub currently reports it mergeable. No merge or approval action was taken.
- Queried Vercel deployments for the exact head SHA `4ad973451cbc76b533cab0dec5b6969cf799a35d`: zero deployments returned. No deployment was triggered. Existing READY Preview remains on older product code head `7c04d05c79d7f284b90738faf05e85c5f5930666` and is not evidence that the latest branch head is deployed.
- Repository-level `vercel.json` keeps Git-triggered deployments disabled. Vercel Hobby does not permit the project-level deployment-source policy API (previous response: `403 pro_plan_required`); do not represent that Pro-only control as configured. Preserve manual-only release behavior and do not spend the daily deployment quota on documentation/approval-only commits.
- The approval setup runbook remains fail-closed. No live provider credentials or enable flag were present in the last branch-scoped Preview environment query; runtime routes remain disabled. The next integration gate is an owner-provisioned, repository-scoped read-only GitHub credential and Preview-only controlled verification, not a production enablement.
- No production merge, deployment, alias change, live auto-approval, approval write, Blob mutation or Gemini call occurred.


## 14.02 — Exact-head CI confirmation after roadmap update (17 December 2026)

- The roadmap update commit `8b544209de59f036910d9b358f64fefd38b9b243` completed both exact-head workflows successfully: push run #1225 (`49996573831`) and PR run #1226 (`49996580693`). Each run completed all three jobs successfully: `validate`, `browser-e2e` and `patch-approval-policy`.
- PR #12 remains Draft/Open/Unmerged, with head `8b544209de59f036910d9b358f64fefd38b9b243` and base `feat/verified-approval-evidence`; no merge or owner approval was inferred from the clean/mergeable status.
- Vercel returned zero deployments for this exact head. The repository `vercel.json` still contains `git.deploymentEnabled: false`; no manual deployment was requested or initiated.
- CADAS Numeria release-proof review confirms its remaining gates are human/operational: academic confirmation of the HTML packaging discrepancy, independent academic and teacher review, learner usability, manifest API/Blob round-trip, and actual media generation/inspection. Existing browser CI is not a substitute for those gates.
- Approval runbook still requires a repository-scoped read-only GitHub token and Preview-only enable flag for live evidence-provider testing. Do not enable it or claim operational automatic approval before the controlled positive/negative integration tests pass.


## 14.02 — Exact-head parallel CI verification (17 December 2026)

- Exact PR #12 head `8b544209de59f036910d9b358f64fefd38b9b243`: push CI #1225 (run `49996573831`) and PR CI #1226 (run `49996580693`) both completed SUCCESS; all three jobs passed on both runs (`validate`, `browser-e2e`, `patch-approval-policy`).
- The branch advanced during the audit. The subsequent roadmap update commit is `10a64220bab874d9d86a56cd7f8f24d67cb00ac5`, which is now the current PR #12 head and was verified independently: push CI #1230 (run `49997295087`) and PR CI #1231 (run `49997300930`) both completed SUCCESS; all three jobs passed on both runs.
- PR #12 remains Draft/Open/Unmerged, targeting `feat/verified-approval-evidence`. PR #11 remains Draft/Open/Unmerged targeting the Numeria production-proof branch; PR #10 remains Draft/Open/Unmerged targeting `main`. These dependent PR stages are not release approval.
- Passing CI validates repository checks only. It does not configure the missing Preview GitHub read-only credential/enable flag, bypass Vercel SSO, prove authenticated runtime acceptance, or authorize production activation. Keep approval automation and production release gates disabled until owner-controlled credentials and positive/negative live evidence tests are completed.
- No PR merge, production deployment, live auto-approval, approval write, or production data mutation was performed.


## 14.03 — Authenticated Vercel Preview API smoke (17 December 2026)

- Used the Vercel account-authorized deployment fetch path to exercise the existing Preview deployment `dpl_82g6UvfAeZu9QvYSJQVe4RNJzTsE` (branch `feat/approval-hardening`, code head `7c04d05c79d7f284b90738faf05e85c5f5930666`). This is the older READY deployment, not the latest PR #12 commit.
- `GET /`: HTTP 200; HTML shell served with Indonesian document language and mobile viewport metadata.
- `GET /api/health`: HTTP 200; service reports `edu3d-studio-api` status `ok`, AI gateway `protected`.
- `GET /api/auth/session`: HTTP 200; `authenticated:false`, no role, identity not verified, membership inactive.
- `GET /api/projects`: HTTP 401 Unauthorized, confirming anonymous access is denied.
- `GET /api/patch-approvals`: HTTP 404 `Patch approval queue is not enabled.`; `GET /api/orchestration`: HTTP 404 `Orchestrator is not enabled.`. Both sensitive features remain disabled in this Preview.
- These are authenticated-fetch/anonymous-application API smoke checks, not a logged-in browser acceptance test. No credentials were supplied, no POST/PATCH/DELETE requests were sent, no approval state was changed, and no data was written.
- Deployment Git-triggered builds remain disabled; no new deployment was triggered. Do not infer that the current PR #12 head is deployed from this older Preview.


## 14.03 — Exact-head marathon verification and live integration boundary (17 December 2026)

- Re-read the live branch ref: `feat/approval-hardening` points to exact HEAD `1fcb758cc6c5e90fdab9d07e762c5fb542fa6b5b`.
- Exact-head push workflow #1232 (run `49997524343`) and PR workflow #1233 (run `49997532844`) both completed SUCCESS. All three jobs passed in each run: `validate`, `browser-e2e`, and `patch-approval-policy`. The validate lane also passed the security scan, dependency security gate, API helper tests, real-repository orchestrator pilot, typecheck and production build; browser E2E installed Chromium and passed browser smoke tests.
- PR #12 remains Draft/Open/Unmerged, head `1fcb758cc6c5e90fdab9d07e762c5fb542fa6b5b`, base `feat/verified-approval-evidence`; GitHub reports mergeable. PR #11 and PR #10 remain Draft/Open/Unmerged. No review approval or merge was performed.
- Vercel Preview environment metadata was queried with decryption disabled and filtered to `feat/approval-hardening`: `envs=[]`, `hiddenProductionEnvCount=0`. No branch-scoped token or enable flag is configured. Do not retrieve/decrypt secrets as part of this audit.
- Vercel deployment query for exact HEAD `1fcb758cc6c5e90fdab9d07e762c5fb542fa6b5` returned zero deployments. Repository `vercel.json` continues to set `git.deploymentEnabled=false`; no deployment was created and no quota was consumed.
- Code review confirms the approval provider is server-side and fail-closed; the route requires an authenticated Admin, the feature flag, configured evidence provider, fresh evidence re-read and revision-safe store decision. The runner only accepts docs/test paths and uses a detached worktree with a reduced child environment; its CI policy tests pass. These controls do not substitute for live credential integration or a complete automated apply-worker lifecycle.
- Remaining operational gates: owner-provisioned least-privilege read-only GitHub credential in Vercel Preview, explicit Preview-only authorization/feature gate, authorized SSO browser path, positive and negative live evidence tests, and end-to-end disposable apply/retest worker invocation. Production remains disabled.
- CADAS Numeria remains a draft learning package pending owner/academic resolution of the one-versus-three HTML packaging discrepancy, independent academic and teacher review, learner usability testing, manifest API/Blob round-trip, and actual media production/inspection.
- No PR merge, production deployment, approval decision/write, production Blob mutation, Gemini paid call, or external publication occurred.


## 14.04 — Exact-head PR CI #1240 and browser E2E completion (17 December 2026)

- Re-read the live branch ref: `feat/approval-hardening` points to exact HEAD `20b5c3296bf616e81bba76bc66f3fc7918df4e58`; PR #12 head matches this SHA.
- PR workflow #1240 (run `50004888378`) completed SUCCESS on this exact head. All three required jobs completed successfully: `validate` (job `154139812870`), `patch-approval-policy` (job `154139812163`), and `browser-e2e` (job `154139812644`). Browser E2E installed Chromium, built the application, and completed browser smoke tests successfully.
- PR #12 remains Draft/Open/Unmerged and targets `feat/verified-approval-evidence`. A green exact-head PR workflow is repository CI evidence only; it is not owner approval, authenticated Admin acceptance, live GitHub token integration, or release authorization.
- The restricted Preview smoke results in §14.03 remain tied to older deployed code head `7c04d05c79d7f284b90738faf05e85c5f5930666`. No deployment of `20b5c3296bf616e81bba76bc66f3fc7918df4e58` was established by this CI run. Git-triggered deployments remain disabled; do not infer current-head Preview coverage.
- Remaining gates: provision an owner-controlled repository-scoped read-only GitHub credential and explicit Preview-only feature gate; perform authorized SSO browser acceptance as Admin; test positive and negative live evidence-provider cases; execute the complete disposable apply/retest worker lifecycle; then obtain owner review. Keep auto-approval and Production disabled until all gates pass.
- No merge, deployment, approval write, production data mutation, paid Gemini call, or external publication was performed.


## 14.05 — Roadmap evidence commit exact-head push and PR CI (17 December 2026)

- The roadmap evidence commit `556b95bb8dd17b25549d9a47260b462f05860315` is the current PR #12 head on `feat/approval-hardening`; PR #12 remains Draft/Open/Unmerged and targets `feat/verified-approval-evidence`.
- Exact-head push workflow #1241 (run `50005536817`) and PR workflow #1242 (run `50005544328`) both completed SUCCESS. Both runs passed all three jobs: `validate`, `patch-approval-policy`, and `browser-e2e`.
- The Vercel deployment lookup for exact SHA `556b95bb8dd17b25549d9a47260b462f05860315` returned no deployment. No new deployment was triggered; the existing READY Preview remains older code and must not be used as current-head product acceptance.
- PR review and inline review endpoints returned no submitted reviews or review comments. The PR remains Draft; CI success and GitHub mergeability are not owner approval.
- The last PR discussion includes a Vercel deployment-quota failure (>100 deployments/day). Preserve manual-only deployment behavior and avoid spending quota on documentation-only commits.
- Outstanding gates remain unchanged: owner-provisioned least-privilege repository read-only GitHub credential, Preview-only feature authorization, authenticated Admin browser acceptance through SSO, positive/negative live evidence-provider tests, end-to-end disposable apply/retest worker lifecycle, and owner review. Keep live auto-approval and Production disabled.
- No merge, deployment, approval write, production data mutation, paid Gemini call, or external publication occurred.

## 14.06 — Exact-head CI completion and product release boundary (17 December 2026)

- PR #12 current exact head: `c8654f21cfeecb1cdfdbeeb4f8624b42bc81d1b0`, branch `feat/approval-hardening`, base `feat/verified-approval-evidence`. PR remains Draft/Open/Unmerged; GitHub reports mergeable.
- Exact-head push workflow #1243 (run `50009829348`) completed SUCCESS. Jobs: `validate`, `patch-approval-policy`, and `browser-e2e` all completed successfully.
- Exact-head PR workflow #1244 (run `50009840783`) completed SUCCESS. The same three required jobs all completed successfully.
- These checks prove repository CI only. They do not prove current-head Vercel deployment, authenticated Admin acceptance, live GitHub credential integration, live automatic approval, or the complete proposal-to-apply/retest lifecycle.
- CADAS G04-M01 remains an internal product candidate, not a learner release. Its current proof still requires owner/academic resolution of the one-Core-Learning-HTML versus three-session-HTML packaging discrepancy, independent academic/teacher review, learner usability testing, manifest API/Blob round-trip, and actual voice/audio/caption/scene/MP4 production and inspection.
- The Vercel Preview branch currently has no configured repository-scoped read-only GitHub credential or explicit approval enable flag. Preserve fail-closed behavior. Do not activate live auto-approval, perform production writes, or bypass SSO.
- Next parallel work is limited to source-level product QA, automated regression coverage and release-proof consolidation until the owner supplies the required academic decisions, authorized test account/session and Preview-only integration configuration. No merge, deployment, paid Gemini call or external publication is authorized by this CI result.

## 14.07 — CADAS Numeria source-level product audit (17 December 2026)

- Parsed the checked-in `projects/cadas-g04-m01-numeria/project-manifest.json` successfully. Its five learner routes (home, O1, O2, O3, Game Practice) each map to an existing checked-in HTML page; the manifest contains three online lessons and one Teacher Clinic delivery record.
- The canonical `learning.lessons` and `learningExperience.learning.lessons` both contain three lesson records. The assessment arrays are empty by design; do not imply that a scored assessment or automated teacher analytics workflow exists.
- Static source checks across all five learner HTML pages confirm Indonesian document language and viewport metadata. Session/game pages use browser-local storage; the landing page does not. No answer-key identifiers were detected in the five learner pages and no external URL literals were detected in those HTML files.
- The manifest release gates `sourceReview`, `academicReview`, `mediaQA`, and `teacherApproval` remain explicitly pending. Three video plans total 17 target minutes, but these are plans, not rendered audio/video assets.
- This was a read-only source audit, not a browser usability study, manifest API/Blob round-trip, teacher/learner acceptance, or media QA. The package remains an internal candidate. Keep the one-versus-three HTML packaging decision open for owner/academic resolution before release.
- CI evidence for the prior code head `c8654f21cfeecb1cdfdbeeb4f8624b42bc81d1b0`: push run `50009829348` and PR run `50009840783` both passed all three jobs. The present roadmap-only commit requires its own exact-head CI before claiming a current-head pass.


## 14.08 — Full-scope completion boundary and next acceptance sprint (17 December 2026)

### Current exact repository state
- PR #12 remains Draft/Open/Unmerged at `5ddd0898e0dd881605bbde8e7086f55c64247e12`, targeting `feat/verified-approval-evidence`, not `main`. This is a nested feature branch; passing its checks is not permission to merge it or evidence that its target is release-ready.
- Exact-head push run `50010959674` and PR run `50010965858` each completed with all three jobs successful: `validate`, `patch-approval-policy`, and `browser-e2e`. These are repository CI results only.
- No Vercel Preview deployment for this exact SHA was found. No deployment was triggered. The branch-specific Preview environment lookup returned no overrides; shared/default Preview variables were not established by that query.
- No authenticated Admin browser acceptance, live trusted GitHub evidence integration, live approval decision, patch application in an isolated sandbox, or end-to-end worker recovery has been demonstrated.

### Workstream disposition — do not mark complete from CI alone
1. **Automatic patch approval:** policy/evidence unit and route tests pass. Keep live approval disabled until a dedicated least-privilege read-only GitHub credential, Preview-only enablement, exact repository/branch binding, authenticated Admin test, positive/negative provider tests, and independent apply/retest sandbox are proven. Approval decision and patch execution remain separate capabilities.
2. **Production job orchestration:** current claim/state API persists transitions but is not yet a demonstrated autonomous worker. Still required: server-side dispatcher, bounded lease/heartbeat, stale-lease recovery, idempotent attempt handling, competing-claim race test, and storage-adapter integration across restart.
3. **Gemini gateway:** current key rotation/cooldown is process-local best effort. It is not a globally coordinated quota allocator. Stubbed fetch tests do not prove live provider credentials, generated media, or deployed runtime behavior. Do not make quota multiplication claims or run paid provider calls without explicit authorization.
4. **CADAS Numeria:** internal candidate only. The five checked-in learner routes/pages and manifest source consistency have been inspected; release gates for source review, academic review, media QA, and teacher approval remain pending. Resolve the one-core-HTML versus three-session-HTML packaging decision with the owner/academic reviewer; complete independent review, learner usability, API/Blob manifest round-trip, and actual audio/video/caption/scene asset generation and inspection.
5. **Release/deployment:** exact-head Preview and authenticated role-based acceptance are still absent. Do not merge to `main`, activate production approval, change deployment triggers, write production data, publish externally, or spend paid Gemini quota as a substitute for acceptance evidence.

### Completion criteria for this release sprint
- Each code workstream has implementation plus focused unit, race, integration, and failure/recovery tests; CI is green on the final exact head.
- A Preview built from that exact head is available without bypassing SSO; authorized Admin/teacher/learner sessions complete role-separated browser acceptance.
- The worker lifecycle proves create → claim → execute → checkpoint → restart/recover → complete, with duplicate execution prevented.
- Provider smoke tests are owner-authorized, use controlled test inputs, and log aliases/status/latency only (never key values).
- Numeria release gates are signed off with source provenance, academic review, teacher approval, learner usability evidence, and inspected real media deliverables.
- Only after these criteria are met should release readiness and merge/deployment approval be requested.

**Status:** this roadmap checkpoint records the verified state and remaining acceptance gates. It does not claim that every workstream is complete. No merge, deployment, live approval, production mutation, paid Gemini call, or external publication occurred in this sprint.

## 14.09 — Patch-retest credential inheritance hardening (17 December 2026)

### Finding and implementation
- A source-level security review found that the disposable patch-retest runner inherited the invoking user's `HOME`/`USERPROFILE` and temporary-directory locations. Candidate package lifecycle scripts could therefore potentially read user-level npm configuration or other credentials mounted in the home directory, despite the child environment variable allowlist.
- The runner now provisions a per-run private temporary home and temp directory, replaces inherited home/temp variables, and supplies empty per-run npm user/global configuration files. The child receives only `PATH`, required Windows system-root variables, and explicit CI/runtime settings; it does not inherit arbitrary provider, cloud, npm, or GitHub credentials.
- Added regression coverage asserting that caller home/temp paths and `NPM_TOKEN`/`GOOGLE_API_KEY_1` are not propagated and npm config files are empty.
- Updated `docs/PATCH_APPROVAL_SETUP.md` and `docs/RELEASE_PROOF.md` with the security boundary and evidence.

### Verification and operational boundary
- Code commits: `5d9ede7a2c4c791bafe0d03d0985c664a2f1e038`, `04bb7c7135d01860c24090a022776ea2dfd0bcbf`, `3d9dc60a0a5236a6da2238f59fc890a67533bcad`, `02df55f00f892b142b560533808bf9dd7ec024c2`.
- The code-head push workflow #1268 (run `50023305093`) was observed in progress after the final code commit. The documentation commits that follow require their own exact-head CI check before any pass claim.
- This change is environment hygiene only; it does not create an OS/container/network sandbox. Run the CLI only in an ephemeral, credential-free environment with restricted egress and no mounted host secrets.
- PR #12 remains Draft/Open/Unmerged and targets `feat/verified-approval-evidence`, not `main`. Keep live approval disabled. No Vercel deployment was triggered; the owner reports the Vercel Git integration is now disconnected. No merge, production write, paid Gemini call, or external publication was performed.

**Next gate:** wait for exact-head CI on the updated PR, then continue the independent orchestration-worker recovery and live integration acceptance work. A green CI result does not close those product gates.
