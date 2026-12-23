# P1 STORY — Learning & Story Director Acceptance Contract

**Status:** Implementation contract, not teacher acceptance.  
**Scope:** STORY-01 through STORY-06 only.  
**Canonical branch:** `main`.  
**Compatibility:** Project Manifest v1.1.0 remains canonical; no parallel manifest and no schema bump in this workstream.

## Purpose

Convert the existing learning-experience generator into a reviewable learning and story blueprint with explicit source provenance, curriculum boundaries, objective coverage, coherent narrative progression, purposeful practice, and fail-closed teacher review. Preserve the existing generator, `LearningExperience`, Project Manifest, learner-safe projection, HTML export, and Remotion mapping.

## Existing components to extend

- `src/server/ai/generate-experience.ts`: complete blueprint generator.
- `src/domain/learning-experience.ts`: normalized experience contract; release gates are forced to pending.
- `src/domain/ai-project-output.ts`: learning artifact normalization.
- `src/domain/project-manifest.ts`: canonical sources, learning, learningExperience, revisions, and learner-safe projection.
- `src/components/HtmlStudioPanel.tsx`: authoring/review/save workflow.
- `src/services/orchestrator.ts`: authenticated generator client.

No second generator pipeline, duplicate lesson/story manifest, or automatic approval is permitted.

## STORY-01 — Contract and representative fixture

Define a representative Indonesian learning blueprint containing:
- grade/subject/curriculum scope and measurable objectives;
- at least two ordered lessons with objective references;
- explanations, worked examples, guided and independent practice;
- a story premise, learner role, guide, and objective-linked interaction mechanics;
- video segments and delivery sessions that connect to the same objectives;
- assessment, staged hints, feedback, transfer, assumptions, and verification needs.

The fixture is synthetic and deterministic. It must not call an AI provider or write to production storage.

## STORY-02 — Source and curriculum integrity

- Distinguish supplied source material, the user brief, model-created examples, assumptions, and unresolved verification.
- Never invent official CP/TP/KD or curriculum quotations, source titles, page numbers, URLs, citations, or approvals.
- If no source material is supplied, record assumptions and verification requirements; do not claim source-backed status.
- Any source reference must resolve to a real `ProjectManifest.sources[].id` and a meaningful locator before it is presented as traceable evidence.
- Curriculum may remain explicitly unspecified; do not silently infer official standards.

## STORY-03 — Pedagogical and narrative validation

Blocking validation:
- non-empty measurable objectives, lessons, lesson objectives, activities, and assessment;
- every global objective is represented by at least one lesson objective;
- every lesson has explanatory content and at least one purposeful activity;
- practice/assessment is present and not replaced by game rewards;
- video and delivery objectives map to the learning objective set;
- story premise, learner role, guide, and mechanics are present;
- release gates remain pending.

Semantic checks that cannot be safely inferred by deterministic code must be surfaced for teacher review, not silently auto-approved.

## STORY-04 — Generator integration

- Treat prompt and source text as untrusted data.
- Normalize model JSON before use.
- Run deterministic contract and quality validation after normalization.
- Return a draft only; never approve its own output.
- Fail closed with actionable validation messages; do not return a partial accepted blueprint.

## STORY-05 — Manifest and authoring integration

- Preserve one canonical Project Manifest and its revision.
- Preserve supplied source text as a source record when the user saves the project; do not invent rights/attribution metadata.
- Keep `learning` and `learningExperience.learning` consistent when both are present.
- Preserve local draft recovery for source text and the complete learning experience.
- Keep answer keys and teacher-only explanations out of learner projections and HTML.

## STORY-06 — Regression and acceptance

Required deterministic tests:
1. representative valid fixture passes;
2. missing objectives/lessons/activities/assessment fail;
3. uncovered global objective fails;
4. unsupported curriculum/source claims are not synthesized by validators;
5. missing source evidence is explicitly marked for review;
6. duplicate/missing references fail when source references are enabled;
7. model output with malformed structure fails closed;
8. release gates cannot be model-approved;
9. manifest learning copies remain consistent;
10. learner projection omits answer keys and explanations;
11. old v1.0.0/v1.1.0 manifests remain readable without forced migration;
12. prompt-injection-like source text is treated as data.

## Acceptance IDs

| ID | Criterion | Evidence |
|---|---|---|
| ST-01 | Contract and fixture | Versioned deterministic fixture and contract tests |
| ST-02 | Source/curriculum integrity | Source boundary tests and teacher verification flags |
| ST-03 | Objective coverage | Deterministic objective-to-lesson/activity/assessment tests |
| ST-04 | Story coherence | Story structure and objective linkage tests |
| ST-05 | Manifest consistency | Canonical save/load and compatibility tests |
| ST-06 | Learner safety | Existing answer-key isolation tests remain passing |
| ST-07 | Fail-closed review | All release gates remain pending |
| ST-08 | Regression | Root unit, typecheck, build, browser E2E and renderer CI on one exact SHA |

## Non-goals

P1 VISUAL, P1 MEDIA expansion, P1 LINKAGE runtime lifecycle, P1 QA human sign-off, P2 AW-01, P2 RV-05, deployment, live provider calls, production Neon/Blob mutation, worker activation, and publishing remain outside STORY-01..06.

## Status policy

Source code presence is only IMPLEMENTED. CI-VERIFIED requires passing exact-head CI. Teacher/academic/source approval remains a human gate and cannot be inferred from automated tests.


## Product release versus story/content approval — 23 December 2026

The release gates in this contract apply to an individual generated learning/story artifact, not to release of the Edu3D Studio application. A generated artifact may remain pending teacher/source review and must not be learner-published until the required human approval is recorded. This does not block product finalization. The application's ability to retain the pending state, route review, capture comments/revisions/approval and prevent premature publication is itself a product acceptance requirement. Model output or automated tests must never impersonate teacher approval.