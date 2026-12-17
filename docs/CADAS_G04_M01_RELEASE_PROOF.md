# CADAS G04-M01 Numeria — Product Release Proof

**Status: Internal product candidate / Draft. Not released to learners.**

## Product artifact

- Product: CADAS G04-M01 Numeria learning package.
- Target: Grade 4 mathematics, numeracy.
- Delivery: local/offline learner HTML package with a landing page, three session pages and a game/practice page.
- Canonical source: Project Manifest and the learning experience data.
- Teacher-only assessment keys remain outside the learner-facing HTML package.

## Automated product verification

Clean-room proof at branch commit 3b277745e0a05594785ceacf017494616da2a00b in a disposable Singapore sandbox:

| Check | Result |
|---|---:|
| Clean npm ci | PASS |
| Full tests | 132 / 132 PASS |
| Read-only repository pilot | 16 / 16 PASS |
| TypeScript typecheck | PASS |
| Vite production build | PASS |
| npm audit (high threshold) | 0 vulnerabilities |

The read-only pilot verified:
- Manifest parses and identifies the project/language.
- Five manifest routes map to five checked-in learner HTML files.
- Three online lessons align with the delivery structure.
- Student pages are present and include language/mobile metadata.
- Learner pages do not contain teacher answer keys or explanations.
- Academic/source, teacher and media release gates remain pending rather than being silently treated as complete.
- Orchestrator and CI evidence contracts remain in mock/read-only mode.

## Browser acceptance

- Exact branch head 17a20f900939ca4e4f53be3e629d4be5a2b815dc: push run #1074 (49953190037) and PR run #1075 (49953196429) both completed SUCCESS. Validate and browser-e2e jobs passed on both runs.
- The later lazy-loading/performance changes at commit ae1deee24d4caa0ced886c737c618b1eb8db2112 require a new exact-head CI browser run; do not reuse the earlier E2E result for that commit.
- No learner-facing production deployment has been performed.

## Required human/product gates

1. Verify the mathematics content against the approved curriculum/source material and confirm terminology, worked examples and expected learning outcomes.
2. Teacher review of each session, activity, game and assessment item.
3. Learner usability test on desktop and mobile; check reading clarity, navigation, interaction and accessibility.
4. Confirm teacher answer-key separation and the intended assessment/feedback workflow.
5. Inspect any generated images/audio/video individually; no unreviewed AI media may be published.
6. Record owner sign-off, version, release date, change log and rollback/archive copy.

## Explicitly not proven

- Live Gemini generation or paid provider calls.
- Neon Auth live sign-up/OTP and production workspace authorization.
- Production Blob writes or recovery.
- Teacher/learner account operations.
- YouTube/Canva integration or MP4 rendering.
- Learner acceptance, academic approval or production deployment.

## Release decision

The artifact structure and learner-safety export rules are automated-test verified. The package is not yet a released instructional product: academic/source confirmation, teacher review, learner usability acceptance, media inspection and owner sign-off remain mandatory. Keep this PR Draft until those gates are documented.


## Product performance work

- SceneCanvas, SceneStudioPanel and HtmlStudioPanel are now lazy-loaded behind React Suspense boundaries so the initial authenticated shell does not bundle the entire 3D/HTML editor eagerly.
- The production build at ae1deee24d4caa0ced886c737c618b1eb8db2112 reports the main entry at 248.08 kB (77.36 kB gzip), HTML Studio at 49.15 kB (15.95 kB gzip), and the isolated Three.js vendor chunk at 614.84 kB (157.83 kB gzip).
- The Three.js vendor chunk remains above Vite's 500 kB advisory threshold. It is isolated and lazy-loaded; the warning is intentionally retained rather than hidden by increasing the threshold. Further renderer optimization remains a post-proof performance task.
