# P1 STORY — Human Academic & Teacher Review Packet

**Status:** READY FOR REVIEW PREPARATION — NOT A CURRICULUM ACCEPTANCE RECORD  
**Workstream:** P1 STORY / STORY-HUMAN-01  
**Canonical branch:** `main`  
**Review target:** Synthetic contract fixture in `src/domain/learning-story-quality.test.mjs`  
**Important boundary:** This fixture is a structural test example, not a real curriculum-grounded lesson and not eligible for academic approval.

## 1. Why this review packet exists

P1 STORY has passed deterministic CI checks, but automated structure checks cannot establish factual correctness, official curriculum alignment, source rights, narrative quality, or age suitability. Human review must be performed against an actual lesson brief and source material before STORY can be accepted.

The current fixture uses Grade 4 mathematics and place value as an illustrative topic. Its curriculum field is explicitly marked **Belum diverifikasi (fixture sintetis)**. The source description is also explicitly marked synthetic and must not be represented as an official textbook, CP/TP document, or teacher-provided source.

## 2. Evidence required before review can begin

The reviewer should receive one real lesson package containing:

1. Grade, subject, semester/phase, and the intended curriculum/school scope.
2. Actual source documents or links supplied/approved by the teacher, with page/section locators where available.
3. Official CP/TP or school learning objectives when the lesson claims alignment to them.
4. The complete generated learning experience and its canonical Project Manifest revision.
5. Learner-facing HTML projection or preview, with teacher-only answers excluded.
6. Video/storyboard proposal if media is included in the acceptance scope.
7. Exact code SHA and test/CI evidence for the reviewed revision.

If any item is missing, record it as a limitation. Do not infer official curriculum alignment from a subject, grade, or generic objective.

## 3. Review criteria

| ID | Review area | Questions for reviewer | Required outcome |
|---|---|---|---|
| H-01 | Source integrity | Are sources real, accessible, correctly attributed, and accurately represented? Do locators support the claims? | Pass / revise / blocked |
| H-02 | Curriculum alignment | Do objectives match the supplied official/school documents and grade/phase scope? Are CP/TP references exact? | Pass / revise / blocked |
| H-03 | Factual and subject accuracy | Are explanations, examples, calculations, and answer keys correct? | Pass / revise / blocked |
| H-04 | Objective coverage | Does each objective appear in teaching, guided practice, independent practice, and assessment where appropriate? | Pass / revise / blocked |
| H-05 | Learning progression | Is the sequence understandable and scaffolded, without unexplained jumps or unnecessary repetition? | Pass / revise / blocked |
| H-06 | Story quality | Does the story provide a meaningful context and learner agency without distracting from the learning objective? | Pass / revise / blocked |
| H-07 | Practice and assessment | Do tasks measure the intended learning, and are hints/feedback useful without revealing answers prematurely? | Pass / revise / blocked |
| H-08 | Age and language suitability | Is language, context, cognitive load, and activity complexity suitable for the intended learners? | Pass / revise / blocked |
| H-09 | Learner safety | Are answer keys and teacher-only explanations absent from learner-facing output? | Pass / revise / blocked |
| H-10 | Release gates | Do source review, academic review, media QA, and teacher approval remain pending until authorized sign-off? | Pass / revise / blocked |

## 4. Finding severity

- **BLOCKER:** factual error, unsupported official curriculum claim, invalid source attribution, wrong answer key, learner data/answer leakage, or unsafe/age-inappropriate content.
- **MAJOR:** objective not taught or assessed, weak progression, unusable activity, misleading story mechanic, or material accessibility/readability issue.
- **MINOR:** wording, formatting, or non-blocking presentation improvement.
- **OBSERVATION:** suggestion or limitation that does not prevent acceptance.

Every finding must include the affected lesson/activity/assessment/source locator, evidence, recommended correction, and retest requirement.

## 5. Review record — intentionally blank

| Field | Record |
|---|---|
| Reviewer / role | Pending |
| Review date | Pending |
| Project / manifest ID | Pending |
| Manifest revision | Pending |
| Source document(s) and version(s) | Pending |
| Grade / subject / phase / semester | Pending |
| Code SHA reviewed | Pending |
| CI run and result | Pending |
| Decision | NOT REVIEWED |
| Findings | Pending |
| Required corrections | Pending |
| Retest evidence | Pending |
| Teacher approval | NOT GRANTED |

## 6. Acceptance rule

P1 STORY may move from **CI-VERIFIED / HUMAN ACCEPTANCE OPEN** to **ACCEPTED** only when:

- a real curriculum/source-grounded lesson package has been reviewed;
- all BLOCKER and MAJOR findings are corrected and retested;
- source and curriculum claims are verified by the responsible reviewer;
- learner-safe output is checked;
- the reviewer records an explicit acceptance decision against the exact manifest revision and code SHA.

A synthetic fixture passing CI is evidence of contract behavior only. It is never a substitute for the review above.

## 7. Next action

Provide one real lesson brief and its approved source material for the review target. Until then, keep STORY-HUMAN-01 open and continue only with technical work that does not imply academic approval.
