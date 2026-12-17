# Edu3D Studio — P0–P4 Status Matrix (2026-12-17)

Live companion to `docs/ROADMAP.md` (the historical single source of truth) and to the tracking issue "STATUS: P0–P4 delivery matrix". This file is the current execution dashboard: statuses, exact-head evidence, and unblock actions.

## How to read statuses

`NOT_STARTED` → `IN_PROGRESS` → `IMPLEMENTED` (source exists) → `CI-VERIFIED` (automated tests/typecheck/build pass on an exact SHA) → `LIVE-VERIFIED` (real provider/storage run) → `ACCEPTED` → `RELEASED`. A status never skips levels: green CI is not live verification, and live verification is not deployment.

## P0 — Foundation (repo, CI, roadmap, acceptance harness)

| Area | Status | Evidence |
| --- | --- | --- |
| Repo + CI (validate: tests, typecheck, build; browser-e2e; worker jobs) | `CI-VERIFIED` | main @ `99bd0e5`: local typecheck PASS, build PASS, unit tests 84/87 — the 3 failures are learner-export assertion misalignment, fixed CI-green in #14 |
| Roadmap as single source of truth | `IN_PROGRESS` | `docs/ROADMAP.md` maintained via #4/#8/#14; this matrix file is the live dashboard |
| Integration to main | `BLOCKED_EXTERNAL` | #19 — ruleset requires approval from someone other than the last pusher; owner action required (second-account approve / admin bypass / reviewer bot) |

## P1 — Learning material production

| Area | Status | Evidence |
| --- | --- | --- |
| Server-side structured learning generator (lessons, activities, assessment) | `IMPLEMENTED` on main | learner-safe export keeps choices, strips teacher keys |
| Learner-safe HTML export + answer-key isolation tests | `CI-VERIFIED` | #14 head `e94882e`, run 50034198275 (validate + browser-e2e success) |
| Indonesian learning material production fixture | `IN_PROGRESS` | #17 (draft) |
| CADAS G04-M01 Numeria learning package | `IN_PROGRESS` | #10 (draft) |
| P0–P3 learning production acceptance | `IN_PROGRESS` | #18 (draft) |

## P2 — AI production engine

| Area | Status | Evidence |
| --- | --- | --- |
| Server-side Gemini structured page/section generation | `IMPLEMENTED` on main | server-side only; keys never reach the browser |
| Quota-aware Gemini key round-robin | `CI-VERIFIED` | #9 head `a2f07d1`, run 50011272404 success |
| AI Studio workflow + production media worker | `CI-VERIFIED` | #3 head `40332f0`, run 50052648972 — validate, blender-render, browser-e2e, worker-lifecycle-integration, worker-image all success |
| Durable workflow state machine for production jobs | `IN_PROGRESS` | #7 (draft) |
| Provider cancellation propagation + runtime acceptance register | `IN_PROGRESS` | #16 (draft, stacked on #3) |
| Live provider operation | `BLOCKED_EXTERNAL` | requires configured Gemini credentials + live run evidence; not provable from source |

## P3 — 3D & media production

| Area | Status | Evidence |
| --- | --- | --- |
| Manifest-driven Three.js scene studio + GLB assets | `IMPLEMENTED` on main | `SceneCanvas.tsx`, `SceneStudioPanel.tsx` |
| Scene validation before renderer construction | `CI-VERIFIED` | #14 (`fail closed before creating renderer for invalid scene`) |
| Resource lifecycle disposal (geometry/material/texture, GLTF after unmount) | `CI-VERIFIED` | #14 `src/domain/threejs-resource-lifecycle.ts` + tests |
| Actual WebGL context restoration | `CI-VERIFIED` | #20 head `798bc6e`, run 50093092044 success; 7 Node lifecycle tests; restore probes skip honestly on SwiftShader |
| Real GPU/device restoration gate | `NOT_STARTED` | release gate — physical device evidence required; mocks never count |
| Mobile viewport 3D acceptance | `NOT_STARTED` | next wave item |
| Blender-backed MP4 render | `IN_PROGRESS` | #3 carries `blender-render` CI job (green); end-to-end worker MP4 acceptance pending per #4 |
| Portable scene package (checksum byte identity, offline reopen) | `CI-VERIFIED` | #14 portable export + GLB offline tests |

## P4 — Product release

| Area | Status | Evidence |
| --- | --- | --- |
| Neon Auth (email/password + OTP, JWT verification, workspace membership) | `IMPLEMENTED`, live gates open | live OTP delivery, real issuer confirmation, runtime DB connectivity, Super Admin bootstrap = acceptance gates |
| `auth-workspace-uat` CI job | `BLOCKED_EXTERNAL` | job exists but is skipped — needs provisioned secrets/environment |
| Blob storage persistence + revisions | `IMPLEMENTED` | main; isolated acceptance dispatch enabled by #2 |
| Publishing (YouTube OAuth/upload, Canva) | `NOT_STARTED` | README release gap |
| Deployment | `NOT_STARTED` | explicitly gated: "Do not deploy or promote through Vercel until trial acceptance passes and the owner explicitly approves deployment" |

## Ready-to-merge queue (all CI-green on exact heads)

1. **#14** → 2. **#20** (retarget to main after #14) → 3. **#9** → 4. **#3** → 5. **#8**, **#4** → 6. **#2**

Then redirect drafts: #17, #18, #13, #16, #7, #10, #12/#11, #6. Closed as superseded in this pass: #1 (107-file scope mismatch), #5 (covered by #14).

## External actions required from owner

1. **Unblock merges (#19)**: approve the queued PRs from a second account, or grant admin bypass on the `main` ruleset, or add a reviewer bot. Keep branch protection otherwise intact.
2. **Live verification credentials**: Gemini API keys (P2), Neon live verification environment (P4 `auth-workspace-uat`), Blob acceptance dispatch secrets (P4).
3. **Deployment approval** (P4): explicit owner sign-off after acceptance gates pass.
