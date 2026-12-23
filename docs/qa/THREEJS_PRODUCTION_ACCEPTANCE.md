# LLM 3 — Three.js Production Acceptance Contract

**Status:** implementation-ready QA contract; not a claim of live/device acceptance.
**Owner:** Senior Product Engineer & QA Automation (LLM 3).
**Base:** `99bd0e592ba43422db8a94ffd3b1a45b811cae82` (`main`, audited 17 December 2026).
**Scope:** client-side Three.js scene renderer and portable scene package. No API/backend, DB, secrets, deployments, or provider calls.

## Evidence-based baseline

Inspected on `main`:
- `src/components/SceneCanvas.tsx` creates a Three.js scene, camera, WebGL renderer, TransformControls, raycaster selection, resize observer, animation loop, GLTFLoader fetch/parse, context-loss listeners and cleanup.
- `src/components/SceneStudioPanel.tsx` edits manifest nodes, uploads GLB through the existing asset API, and exports scene JSON.
- `src/domain/project-manifest.ts` validates scene IDs, node IDs, parent references/cycles, vector/color/material fields, and GLB asset registry references.
- `src/data/demo-three-scene.ts` is a deterministic solar-system scene fixture.

The renderer currently shows a WebGL-unavailable fallback, resizes from its host, caps pixel ratio, handles GLB fetch/parse failure, and disposes geometry/materials/textures on unmount. Existing automated tests cover the manifest scene graph and transform immutability. These source facts do not prove runtime/device acceptance.

## Production acceptance gates

A release candidate must prove every applicable gate on one exact commit SHA:

1. **Scene contract:** invalid schema, duplicate node IDs, missing parent, cyclic hierarchy, unregistered GLB asset, non-finite transform/material values and unsupported node type are rejected before renderer construction. Reuse the canonical manifest validator; do not fork validation rules.
2. **Renderer lifecycle:** mount/unmount/remount, animation-loop shutdown, event-listener removal, ResizeObserver disconnect, TransformControls disposal, geometry/material/texture cleanup, and late GLB completion after unmount.
3. **Asset handling:** successful GLB load, HTTP denial/not-found, invalid GLB parse, network failure, and fetch completion racing with unmount. Errors remain visible and actionable; never report a missing asset as loaded.
4. **WebGL recovery:** unavailable context fallback; context-lost event prevents default and pauses rendering; restoration resumes a valid render loop without allocating duplicate listeners or controls. A synthetic event test is not physical GPU acceptance.
5. **Responsive/touch:** host sizes at 360×800, 768×1024 and 1440×900; canvas fits without horizontal page overflow; camera aspect and renderer dimensions track ResizeObserver. Verify touch selection/gizmo interactions with a real browser.
6. **Performance:** stable scene over repeated renders; capped pixel ratio; bounded animation delta; no unbounded listeners, geometries, materials or textures after repeated mount/unmount. Capture frame/renderer metrics where supported; do not invent thresholds without agreed device baseline.
7. **Portable export:** package contains manifest, viewer/runtime and all referenced local assets; reopening from extracted package works offline, with no authenticated API dependency or hidden external asset URLs. GLB binaries must retain byte identity and package checksums must validate.
8. **Browser acceptance:** Chromium desktop and mobile emulation, plus at least one real WebGL-capable device/browser check before release. Mock renderer/context tests are labelled synthetic.

## Suggested test inventory

- Pure tests: scene-contract cases and asset-reference closure.
- Component tests with a controllable WebGL/ResizeObserver/GLTFLoader test double: lifecycle, fallback, resize, asset success/error/race, context loss/restore.
- Playwright: load demo scene, select node, change transform, save/reopen project, resize desktop/mobile, export package and reopen it in a fresh browser context.
- Real-device checklist: WebGL availability, representative GLB texture/material complexity, touch controls, context recovery, memory stability.

## Boundaries and reporting

- Keep API/backend work with LLM 2; coordinate the accepted asset URL/manifest contract through LLM 1.
- Do not alter academic or teacher approval states.
- Do not use paid providers, production storage, live secrets, or deployment.
- Mark mock tests as synthetic and authenticated runtime/device verification separately.
- This contract itself is not implementation or product proof. Record each test command, exact SHA, artifact/checksum, browser/device, and result before changing a gate to PASS.

## Current known gaps

- The canonical `main` CI run for `99bd0e592ba43422db8a94ffd3b1a45b811cae82` failed: three learner HTML assertions still expected answer-key/client-grading behavior and conflict with the learner-safe export contract; browser E2E also looked for the removed “Periksa jawaban” control. Fix belongs to the learner HTML test owner, not Three.js.
- Numeria production package is in open Draft PR #10 and is not approved for release.
- The complete renderer-level browser acceptance and real-device GLB/GPU checks have not been demonstrated from the main-branch evidence inspected here.
- Production-ready disposition remains blocked pending exact-head green CI, integration of open feature work under LLM 1's release control, and required live/service/owner reviews.

## CI revalidation note — 17 December 2026

The earlier PR validation run #50025968564 failed because its merge candidate still contained stale learner-export assertions and an E2E expectation for the removed client-side grading button. The learner-safe contract is now corrected and passes exact-head CI on the PR #14 base branch (run #50030026477). This QA contract does not change learner grading behavior. The base branch now explicitly enables pull-request CI for this stacked acceptance branch. A documentation-only head refresh follows this workflow change to trigger a new exact-head validation. Treat the contract as unintegrated until that run completes. The earlier failure is retained as evidence and is not represented as a current pass.


## Marathon 23 — late GLTF completion and abort lifecycle

- `src/domain/gltf-asset-lifecycle.ts` centralizes GLTF asset fetch/parse completion handling for SceneCanvas.
- The SceneCanvas effect owns an AbortController and aborts in-flight `/api/assets` fetches during unmount.
- If parsing completes after unmount, the parsed GLTF scene is disposed rather than attached to a detached scene graph. Parse errors are ignored after unmount; active parse/fetch failures remain visible.
- Automated tests use injected fetch/parse callbacks and Three.js disposable objects. They prove late parse disposal and abort-without-false-error; they are synthetic unit evidence, not real GLB/GPU/device acceptance.
- Remaining gates: real GLB success/404/403/invalid parse, viewport/touch matrix, repeated mount/unmount performance, portable GLB export/reopen and physical WebGL device check.
## Exact CI confirmation — Marathon 23

- CI #1907 on `eba0d20f56576e108c1b8ec2719a9665df2c64b7` passed validate 259/259, browser 13/13 and video-render including canonical MP4, frame snapshots, RV-03 and RV-04.
- GLTF abort, late parse disposal and response-body/unmount race tests are synthetic unit evidence and passed the validate job. This does not replace real GLB 403/404/invalid-file testing or physical GPU/device acceptance.
- Latest main SHA `49a86c6f41954b978a9cfa98ba5cb2c8e380ff7f` passed browser 13/13 including the 360×800, 375×812, 768×1024 and 1440×900 viewport matrix; video-render was still running at checkpoint.

## Product-first release policy clarification — 23 December 2026

This renderer acceptance contract governs the Three.js subsystem only. Its test limitations must be classified against actual product requirements and declared support targets; do not use unperformed physical-device tests as generic academic/content blockers. G04 item-level verification, M03/M09/Q07 and curriculum review are outside this renderer's release gates. The overall application must separately pass its supported 3D creation, save/reopen, asset-failure/recovery and export journeys. Synthetic tests must remain labelled synthetic; do not claim physical GPU acceptance without it.

The human content-review lifecycle is a separate product acceptance requirement. It is not part of this renderer contract, but it must be functional at application level. A content item awaiting review after product release does not reopen the renderer or product release decision.


## Marathon 69 — portable package implementation checkpoint (24 December 2026)

- Added `edu3d-portable-scene` JSON packages that embed referenced GLB bytes, record SHA-256 checksums, validate the scene contract and verify byte integrity on import.
- Imported GLB files are loaded through local Blob URLs; renderer loading no longer requires a private API fetch for embedded assets.
- Added a server-side approved-only static package route. It combines learner-safe HTML, G04 chapter pages where applicable, offline Three.js viewer/runtime files and referenced GLB assets, then emits a ZIP32 archive.
- The ZIP writer uses STORE/no compression, UTF-8 paths, CRC32, local headers and central-directory records; traversal and ZIP32 overflow are rejected.
- Publication package generation is gated by a server-owned `content_reviews` record with `status=approved`, `published=true`, and approved/content version equal to the current project revision.
- The offline package explicitly records that local progress is device-local and an already downloaded offline copy cannot be remotely revoked.
- **Remaining:** exact-head CI, fresh-context offline reopen E2E, responsive/touch checks and real-device WebGL acceptance. Synthetic tests are not represented as physical-device proof.


## Superseding portable acceptance checkpoint — 24 December 2026

- Portable scene JSON now embeds all referenced GLB bytes and verifies SHA-256 before accepting import.
- The renderer loads embedded GLB assets from Blob URLs, enabling asset reopen without a private API request after import.
- Server-side publication ZIP combines learner-safe HTML, G04 chapter players when applicable, bundled Three.js viewer/runtime and referenced GLB assets. It requires server-owned approval/publication for the exact current project revision.
- ZIP writer uses UTF-8 names, CRC32, ZIP32 bounds and traversal-path rejection.
- CI #2101 validate PASS (288 tests, typecheck/build PASS) and browser E2E PASS (20/20); video-render still running. This is not yet a full acceptance PASS.
- Remaining PFA-07: fresh-context offline package reopen E2E, responsive/touch browser matrix and real-device WebGL/GPU evidence. Synthetic/Chromium checks are not physical-device proof.
