# P1 STORY execution log — 20 December 2026

**Overall status: IN_PROGRESS — implementation on main, exact-head CI pending, teacher acceptance not granted.**

## Baseline and controls
- Baseline: `17870f9d2360a0fd8da7fa2113393e2efeee230c`.
- Work is directly on `main`; no branch or PR created.
- No Vercel deployment, worker activation, paid provider call, external publishing, or production Neon/Blob mutation performed.
- Existing Project Manifest v1.1.0, generator, learner-safe projection, HTML renderer, and Remotion mapping are retained.

## STORY-01 — contract and fixture
- Added `docs/qa/P1-STORY-ACCEPTANCE.md`.
- Added deterministic representative fixture tests in `src/domain/learning-story-quality.test.mjs`.
- Contract identifies acceptance IDs, compatibility, human review, and non-goals.

## STORY-02 — source and curriculum integrity
- Added optional structured `sourceRefs` to the existing `LearningExperience.sourceDossier` contract without changing manifest schema version.
- Source references carry `sourceId`, `locator`, and `claim`; source IDs are checked against canonical `ProjectManifest.sources`.
- Supplied source text is saved as a text source record with stable ID `source-material-1`; no rights or attribution are invented.
- Missing source material remains an explicit teacher-review condition. Official curriculum claims remain unverified until teacher review.

## STORY-03 — deterministic learning/story quality checks
- Added `src/domain/learning-story-quality.ts`.
- Blocking checks cover objective-to-lesson coverage, lesson objectives, explanatory/example activity, purposeful practice, assessment presence, narrative frame, objective-linked mechanics/video/delivery, source-reference resolution, and fail-closed release gates.
- Ambiguous assessment alignment and absent source material are surfaced as review findings rather than auto-approved.

## STORY-04 — generator integration
- The existing authenticated experience endpoint normalizes output, runs deterministic quality validation, fails closed on blocking issues, and returns review findings.
- Prompt and source remain untrusted input; no live generation was run during this implementation.

## STORY-05 — manifest and authoring integration
- The existing authoring panel persists source text and learning experience in local draft recovery.
- Saved manifests retain the source text as a canonical source record.
- Manifest validation checks source reference IDs and prevents divergent learning snapshots in `learning` and `learningExperience.learning`.

## STORY-06 — regression and acceptance
- Added baseline fixture, objective coverage, practice requirement, missing-source review, and release-gate regression tests.
- Remaining before CI verification: add negative tests for unknown source IDs and manifest snapshot mismatch; verify current root/browser/renderer CI on one exact SHA; inspect any failures and correct them without weakening assertions.
- Existing answer-key stripping remains an independent regression gate and must remain passing.

## Current implementation commits
- Acceptance contract: `b4c1670782e2d83cb7dd7e8e49fe9e24f8076277`
- Quality validator: `ed32f43a17d8e53d124c5bb29ab48ba24703f0a2`
- Fixture tests: `1985e3075800595f3dadf3d360fd28b2458f113e`
- Generator / provenance / manifest / authoring follow-up commits are recorded in main history after these commits.
- Latest known source SHA at log creation: `9900557fe06a83f21a72b70ae640c300d5c2cd76`; CI #1660 / run `50581002929` was pending when this log was written.

## Acceptance boundary
P1 STORY is not accepted, released, or teacher-approved. Deterministic checks cannot establish factual correctness, curricular alignment, narrative quality, age suitability, or source rights by themselves. Those require a teacher/academic review record. P1 VISUAL, P1 MEDIA, P1 LINKAGE, P1 QA, P2 AW-01 and P2 RV-05 remain outside this workstream.
