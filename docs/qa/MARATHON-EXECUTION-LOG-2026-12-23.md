# Marathon execution log — Edu3D Studio — 23 December 2026

Repository: `koenbroto25/edu3d-studio`  
Branch: `main`  
Final code checkpoint: `4a69d51e90316c009d190e081b37e1b56d5d2860`  
Final CI: [#2077 / run 51367622064](https://github.com/koenbroto25/edu3d-studio/actions/runs/51367622064) — SUCCESS 4/4.

## Change set

- `api/projects.ts`: fixed the missing closing parenthesis in `restore_revision` request validation.
- `api/_lib/project-revision-history.ts`: reject restore snapshots from a different workspace than the current project.
- `api/_lib/project-revision-history.test.mjs`: add a cross-workspace rejection regression; keep the owner-preservation fixture in the same workspace while testing owner metadata preservation.

## CI remediation loop

| Run | SHA | Result | Finding / action |
|---|---|---|---|
| #2075 / 51355657295 | `f05e04614d5c9ffc4d912ca413a72b19dfbf800f` | FAIL | TypeScript parser error at `api/projects.ts:64`; browser build failed for the same syntax error. Video-render passed. |
| #2076 / 51366804703 | `4168f0fd684b4a2fed4952ed50e162d71ae25561` | FAIL | 281/282 tests passed; the old ownership-preservation fixture crossed workspace IDs and conflicted with the new invariant. Browser E2E and video-render passed. Fixture corrected without removing the new isolation assertion. |
| #2077 / 51367622064 | `4a69d51e90316c009d190e081b37e1b56d5d2860` | PASS 4/4 | Validate, browser E2E, video-render and release scorecard all terminal SUCCESS. |

## Final test evidence

- Unit/helper tests: 282 PASS, 0 FAIL, 0 SKIP.
- Browser E2E: 18 PASS.
- Renderer tests: 15 PASS, 0 FAIL, 0 SKIP.
- Typecheck and build: PASS.
- RV-03 canonical MP4, frame snapshots and metadata: PASS.
- RV-04 audio/video stream verification: PASS.
- W9: `TECHNICAL-READY`, `unresolvedCount=0`, `errors=[]`.

## Artifacts (all from exact final code SHA)

| Artifact | ID | SHA-256 |
|---|---:|---|
| validate-evidence | 17678380062 | `d73c44cb6cbd818197c81fa41f893abbdd6138ec35d4de9a9f0913a4208d337d` |
| browser-evidence | 17676673245 | `90f9ec1e932e7a1b17733fdcc575629102899ca0e0c7008c06a6d3816c196e0b` |
| RV-03/RV-04 acceptance | 17678130785 | `021e7c6fd9cd43716810c2eed77005e7f8345a3b478bf6bac15dda2a5291f749` |
| release-readiness-evidence | 17678310633 | `4f9ffcca311ad942a5a352d842dbb029857af2bdcb05aaa7b152ba8114628c25` |
| video-render-package-lock | 17678670137 | `4a378861ab7f7efb40dea3360899ba211f07c172d13882b40edfedbf0ed25380` |

## Honest remaining status

PRODUCT remains ACCEPTANCE_PENDING because authenticated review persistence/queue, server-side publication, complete route-level roles/capabilities, Admin provisioning, learner-delivery scope and portable offline package closure are still open. CONTENT remains CONTINUOUS_REVIEW. DEPLOYMENT remains NOT_DEPLOYED. No production migration, production storage mutation, live worker activation, paid provider call or external publishing occurred.
