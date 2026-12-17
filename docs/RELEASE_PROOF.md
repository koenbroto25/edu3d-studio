# Edu3D Studio — Release Proof Ledger

**Status: Internal release-candidate proof in progress. This is not a production release.**

This ledger separates source implementation, automated verification, browser acceptance, live service acceptance, and deployment. A green CI result alone is not a release claim.

## Candidate under verification

- Repository: https://github.com/koenbroto25/edu3d-studio
- Working branch: feat/approval-hardening
- Verified product-code commit: e4c02b59848ecf75ed62cf18a2d0cd8e67ec6fe7 (later commits in this ledger are documentation-only).
- Approval-hardening PR: https://github.com/koenbroto25/edu3d-studio/pull/12
- Learning-product proof PR: https://github.com/koenbroto25/edu3d-studio/pull/10
- Evidence run links are recorded below and must always be checked against the exact candidate SHA.

## Verified in a disposable environment

Sandbox: `edu3d-proof-98222656`, Vercel Sandbox, Singapore region, 2 vCPU / 4 GB RAM, non-persistent, 30-minute maximum lifetime, custom outbound allowlist. No production credentials, database secrets, Blob tokens, Gemini keys, or GitHub write token were injected.

At candidate commit `e4c02b59848ecf75ed62cf18a2d0cd8e67ec6fe7`:

| Check | Result |
|---|---:|
| Clean dependency install (`npm ci`) | PASS |
| Full Node/API/domain/service test suite | 145 / 145 PASS |
| TypeScript typecheck | PASS |
| Vite production build | PASS |
| Full dependency audit (high threshold) | 0 vulnerabilities |
| Production dependency audit (high threshold) | 0 vulnerabilities |
| Read-only real-repository pilot | 16 / 16 PASS |

The read-only pilot covers six lanes: manifest (3), academic governance (5), UX (3), security (2), orchestration (2), and CI/evidence (1). It verified five student routes against checked-in HTML, lesson delivery alignment, release gates, and learner answer-key isolation. The pilot did not write to the repository or any production service.

## Browser acceptance

- The CI browser suite has previously passed on exact commit `98222656206d67d73dfea99a5bbbacda5b27ae6c` in PR run #1028.
- The current candidate's exact-head PR run #1056 (`49952230330`) and push run #1055 (`49952225766`) must complete successfully before this ledger marks the candidate browser-verified.
- The disposable sandbox downloaded Chromium but could not launch it because the universal image lacked required system shared libraries. This is an environment limitation, not an application defect or an E2E pass. The authoritative browser acceptance is the successful GitHub-hosted CI run above.
- The preview deployment for the roadmap-only commit was intentionally skipped by the project's Vercel Ignored Build Step. Automatic deployments remain disabled; no production deployment was performed.

## Approval evidence chain

The approval provider now checks:

1. The active GitHub Actions workflow identity and canonical workflow path.
2. Repository ID, workflow ID, expected branch, event, exact candidate SHA, run conclusion, and repository identity.
3. All required candidate gates: security scan, dependency audit, API tests, read-only repository pilot, typecheck, build, dedicated patch-approval policy tests, and browser E2E.
4. Exact changed-file identity and equality of stored proposal hunks to GitHub's patch for the candidate commit.
5. An originating failed push run from the same repository, workflow, and branch, bound to the direct parent of the candidate commit.
6. Exactly one recognized failed step in that originating run. Ambiguous, multiple, unknown, cancelled, or unrelated failures remain unknown/manual-review.
7. A final queue reread and fresh evidence fetch immediately before recording an automatic decision, plus optimistic revision checks in durable storage.

The real GitHub run #1050 (`49952110912`) is an intentional negative proof: both the API helper test job and patch-approval policy job failed. The verifier must therefore return `unknown`, not guess that this was a single test failure. This is the correct fail-closed result.

A real positive live-token integration has not yet been performed. The provider requires a read-only GitHub Actions token and an explicit expected branch in the deployment environment. No such secret was injected into the sandbox. The feature flag remains disabled.

## Product proof: what is and is not proven

| Product capability | Evidence state |
|---|---|
| Project Manifest validation and persistence contracts | Automated tests PASS |
| HTML page/section generation and portable website export | Automated tests PASS |
| Learning artifact and learner-safe export (answer keys excluded) | Automated tests and repository pilot PASS |
| Three.js scene manifest validation and GLB integrity contracts | Automated tests PASS |
| Editor browser interaction, transforms, GLB import, offline export | GitHub browser E2E; exact candidate run must pass |
| Gemini generation with a real configured key | Not live-verified |
| Neon Auth OTP delivery and real account bootstrap | Not live-verified |
| Production Blob writes and recovery | Not live-verified |
| YouTube OAuth/upload, Canva connection, MP4 rendering | Not release-proven |
| End-user/teacher acceptance and academic approval | Pending |
| Production deployment | Not performed |

The CADAS G04-M01 Numeria learning package is a separate Draft product proof. It contains a landing page, three session pages, a separate game-practice page, teacher materials, and QA evidence. Its student content is local-only and answer keys are excluded. Academic/source confirmation, teacher review, learner usability testing, media generation/inspection, and owner release approval remain open.

## Release gates still open

- Complete exact-head browser E2E and retain its CI evidence.
- Configure and verify the read-only GitHub evidence provider in a non-production environment; do not copy a token into client-visible variables.
- Demonstrate a positive single-failure origin run and the ambiguous/multiple-failure negative case using real GitHub metadata.
- Implement the disposable patch apply/retest operation. The current sandbox proves clean checkout and validation, not automatic patch application.
- Add the operator-facing approval queue/status UI and demonstrate proposal-to-result workflow.
- Complete live Neon Auth, Gemini, Blob, GLB runtime, and product-specific acceptance only where those features are included in the chosen release scope.
- Complete security review, rollback rehearsal, release notes, owner sign-off, and explicit deployment approval.

## Release boundary

Until all gates for the selected release scope pass: do not enable automatic approvals, production feature flags, production Blob writes, live paid Gemini generation, production deployment, merge of Draft PRs, or external publishing. Documentation/test-only auto-approval remains a future controlled capability; application, authentication, security, dependency, database, infrastructure, and unknown changes remain manual-review.
### Actual isolated patch apply/retest proof
- In the same disposable sandbox, fetched the real source commit a0b3c8db0edd46af77dada0d4e7211253adba23c and candidate commit d68e8885d80f020f50c03ee4428ec450c1b7d842.
- Extracted the single-file test-only diff, ran git apply --check, applied it with git apply --index, and verified both the staged tree and working tree exactly matched the candidate commit for the changed file.
- Re-ran clean npm ci, the full suite (145/145 PASS), typecheck, and production build; npm ci reported 0 vulnerabilities.
- This is an actual patch-application proof, but not an auto-approval proof: the originating run had two failed jobs and therefore remains unknown/manual-review. No GitHub write, PR mutation, merge or deployment occurred.
