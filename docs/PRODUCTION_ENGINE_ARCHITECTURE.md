# Production Engine Architecture

**Status:** IMPLEMENTED + TESTED  
**Components:** PE-0 through PE-4

## PE-0: Engine-neutral Production Specification (`api/_lib/production/production-spec.ts`)

The canonical contract every production engine accepts. Engines translate the spec into their native representation; they never mutate the input.

- **ProductionSpecification**: id, engineId, projectId, workspaceId, title, learningObjective, variationSeed, assets, renderSettings, timeline, scene, createdAt, specVersion.
- **Engine Registry**: motion-graphics, threejs, blender, hybrid.
- **validateProductionSpec**: checks missing fields, engine registration, render setting ranges, timeline consistency, duration match, scene camera/node validation, asset workspace ownership + size limits.
- **ArtifactManifest + validateArtifactManifest**: required artifact kinds must be present; sha256 must be 64 hex; blobPath must be workspace-owned (no external URLs, no path traversal).

## PE-1: Motion Graphics Engine (`api/_lib/production/motion-graphics-engine.ts`)
In-process. Produces deterministic frame plan from timeline. Motion presets: fade-in/out, slide, zoom, static. Artifacts: MP4 + SRT always; WAV when audio assets present. Text overlays with fade-in/fade-out opacity.

## PE-2: Three.js Engine (`api/_lib/production/threejs-engine.ts`)
In-process. Produces interactive HTML (format=html) or PNG sequence (format=png-sequence). HTML loads Three.js from workspace-owned vendor path (never CDN). User content HTML-escaped (XSS prevention). Scene graph cycle detection via DFS. GLTF asset ref verification.

## PE-3: Blender Worker Engine (`api/_lib/production/blender-worker-engine.ts`)
Out-of-process worker abstraction (mocked for tests). Job lifecycle: queued → claimed → rendering → uploading → succeeded|failed|cancelled|timed-out. submit/claim/heartbeat/timeout/retry/cancel/succeed/cleanup/healthCheck. Retry budget bounded (maxRetries=2). succeed() validates manifest AND verifies all required artifact kinds present. Workspace isolation enforced. **Never exposes script execution API** — untrusted generated scripts never run on host.

## PE-4: Hybrid Engine (`api/_lib/production/hybrid-engine.ts`)
Routes single spec across multiple sub-engines based on scene content + render format. Aggregates artifacts into one manifest. Fails if any sub-engine fails.

## Test Coverage
`production-engines.test.mjs`: 37 tests (PE-0 validation: 12; PE-1 motion graphics: 6; PE-2 threejs: 5; PE-3 blender worker: 9; PE-4 hybrid: 5). All PASS.
