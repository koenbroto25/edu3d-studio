# Mandatory Repository Working Rules

These rules apply to every AI agent, LLM, human contributor, planning session, implementation task, audit, test, refactor, and release activity in this repository.

## 1. Read the canonical documents before every task

**Before making any plan, recommendation that changes project direction, code edit, test change, migration, configuration change, integration, or release action, read the current versions from `main` of all applicable documents:**

1. `docs/ROADMAP.md` — product direction, scope, priorities, sequencing, and acceptance criteria.
2. `docs/STATUS-MATRIX.md` — current status, exact-SHA evidence, blockers, and ownership.
3. `docs/RELEASE-REPORT-2026-12-18.md` — release decisions, integration history, known limitations, and external gates.
4. `docs/ARCHITECTURE.md` — architectural invariants and subsystem boundaries.
5. `docs/AI_GATEWAY.md` — whenever AI providers, Gemini, models, API keys, generation, or AI orchestration are involved.
6. Relevant subsystem acceptance documents and tests, including `docs/qa/THREEJS_PRODUCTION_ACCEPTANCE.md`, for the subsystem being changed.

Do not rely on remembered summaries, old chat messages, stale local copies, prior agent plans, or a previous reading. Re-read the current `main` version at the start of each new task and again when a task resumes after a context switch or a material repository update.

## 2. Record a pre-work alignment check

Before implementation, record in the task notes or PR/commit description:
- current `main` commit SHA;
- documents and relevant sections read;
- roadmap workstream / acceptance criterion being addressed;
- current status and evidence (PLANNED, IMPLEMENTED, TESTED, LIVE-VERIFIED, ACCEPTED);
- scope, dependencies, risks, and explicit non-goals;
- tests and acceptance evidence required for completion.

If the request conflicts with the canonical roadmap or architecture, stop and resolve the discrepancy with the repository owner before changing scope. Do not silently create a parallel roadmap or duplicate subsystem.

## 3. Work on the canonical branch only

- `main` is the sole working branch. **Do not create, checkout, or use another branch for any reason**, unless the repository owner explicitly changes this rule in writing.
- Do not open a PR or claim a change is integrated unless the owner explicitly authorizes that workflow.
- Never rewrite history, bypass branch protection, fake approvals, or force-push.
- Make the smallest coherent, reviewable change directly on the authorized `main` workflow.

## 4. Evidence and production safety

- A source file, mock, environment-variable name, green remote check, or UI placeholder is not proof of a working capability.
- Report exact commit SHA, exact commands, pass/fail/skip counts, and environment for tests.
- Distinguish IMPLEMENTED, TESTED, LIVE-VERIFIED, ACCEPTED, and RELEASED. Never promote status without its required evidence.
- Never expose credentials, perform production database mutations, incur paid provider usage, publish externally, or deploy/promote without explicit owner authorization.
- Preserve existing tests and security controls; do not weaken assertions to obtain a green result.

## 5. Completion report

Every task must end with: changed files, commit SHA, roadmap mapping, verification evidence, unresolved blockers, and the next roadmap-aligned action. Update the relevant canonical documents in the same task when status, evidence, decisions, risks, or sequencing change.

**This read-before-plan/read-before-work requirement is mandatory and takes precedence over an agent's default workflow.**
