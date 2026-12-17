# Edu3D Studio — Release Proof Ledger

**Status: Internal release-candidate proof in progress. This is not a production release.**

This ledger separates source implementation, automated verification, browser acceptance, live service acceptance, and deployment. A green CI result alone is not a release claim.

## Candidate under verification

- Repository: https://github.com/koenbroto25/edu3d-studio
- Working branch: feat/approval-hardening
- Current integrated release-candidate branch head: 4fc9f2a30fa48c1278b94c18caabfb8f05c91865 (product UI code remains the previously browser-verified commit; subsequent commits harden the approval runner and evidence ledger). It includes the trusted approval hardening and the lazy-loaded CADAS/3D/HTML product shell.
- Approval-hardening PR: https://github.com/koenbroto25/edu3d-studio/pull/12
- Learning-product proof PR: https://github.com/koenbroto25/edu3d-studio/pull/10
- Evidence run links are recorded below and must always be checked against the exact candidate SHA.

## Verified in a disposable environment

Sandbox: `edu3d-proof-98222656`, Vercel Sandbox, Singapore region, 2 vCPU / 4 GB RAM, non-persistent, 30-minute maximum lifetime, custom outbound allowlist. No production credentials, database secrets, Blob tokens, Gemini keys, or GitHub write token were injected.

Clean-room sandbox verification at code commit `e4c02b59848ecf75ed62cf18a2d0cd8e67ec6fe7`:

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

- The integrated candidate exact-head push run #1112 (`49954892531`) and PR run #1113 (`49954900022`) both completed SUCCESS. Validate (145 tests, repository pilot, typecheck, build and security/dependency gates), patch-approval-policy and browser-e2e all passed.
- The product base branch exact-head push run #1108 (`49954747831`) and PR run #1109 (`49954755960`) both completed SUCCESS, including browser E2E after lazy loading.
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
| Editor browser interaction, transforms, GLB import, offline export | Exact integrated PR run #1113 browser E2E PASS |
| Gemini generation with a real configured key | Not live-verified |
| Neon Auth OTP delivery and real account bootstrap | Not live-verified |
| Production Blob writes and recovery | Not live-verified |
| YouTube OAuth/upload, Canva connection, MP4 rendering | Not release-proven |
| End-user/teacher acceptance and academic approval | Pending |
| Production deployment | Not performed |

The CADAS G04-M01 Numeria learning package is a separate Draft product proof. It contains a landing page, three session pages, a separate game-practice page, teacher materials, and QA evidence. Its student content is local-only and answer keys are excluded. The product branch passed 132/132 tests, repository pilot 16/16, typecheck, build, zero-vulnerability audit, and exact-head browser E2E (#1108/#1109). Its lazy-loaded main entry is 248.08 kB (77.36 kB gzip); the Three.js vendor remains 614.84 kB (157.83 kB gzip) and its warning is retained. Academic/source confirmation, teacher review, learner usability testing, media generation/inspection, and owner release approval remain open.

## Release gates still open

- Configure and verify the read-only GitHub evidence provider in a non-production environment; do not copy a token into client-visible variables.
- Demonstrate a positive single-failure origin run and the ambiguous/multiple-failure negative case using real GitHub metadata.
- Integrate the repeatable disposable patch apply/retest worker into the approval lifecycle. One real test-only patch was applied and retested in the sandbox, but the worker orchestration and immutable result recording are not yet productized.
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


## Integrated exact-head evidence — 17 December 2026

| Stack | Exact head | Push / PR CI | Result |
|---|---|---|---|
| PR #10 CADAS product | a9644c64936221e3fee323020c3aea607aa666c5 | #1108 / #1109 | PASS |
| PR #11 evidence foundation | 3e0973b9d9968f13ea6a838c109fe0804b66bda2 | #1110 / #1111 | PASS |
| PR #12 approval hardening | 6bd5a632dc8aa233d582a058cb0ab409f9318e54 | #1112 / #1113 | PASS |

The three PRs are Draft and remain unmerged. GitHub reports the stack mergeable. This proves the internal code/CI/browser path, not live service readiness or owner approval to deploy.

## Operator runbook

The non-production setup, minimum GitHub read-only permissions, negative/positive test sequence, feature-gate controls and rollback steps are documented in [PATCH_APPROVAL_SETUP.md](PATCH_APPROVAL_SETUP.md). The feature gate remains disabled; this documentation does not constitute live integration or release approval.

## Repeatable apply/retest runner

Added `scripts/verify-patch-retest.mjs` with regression tests for the docs/test-only path allowlist, path traversal, renames, binary/duplicate/oversized patches, and secret/environment-file rejection. It verifies the exact source/candidate parent relationship and candidate tree, then runs clean install, tests, repository pilot, typecheck, build and dependency audits. It writes pass/fail evidence but does not provision a sandbox or call GitHub write APIs. Exact-head CI is required to verify this runner; live sandbox orchestration remains open.

## Disposable retest worker implementation

The code now contains a detached-worktree runner with docs/test-only path restrictions, exact candidate tree comparison, minimal child-process environment and machine-readable SHA-256 evidence. Its policy tests passed in PR #12 run #1143. The earlier Vercel sandbox stopped before a real end-to-end runner invocation, so operational worker proof remains open.

## Restricted Vercel preview evidence

- Deployment `dpl_Gabs3FEbxoRwKe2R7YqpaywZAPZK` reached READY for commit `26597c5690c4e223d103522a51ee0474da9a1ba4` on `feat/approval-hardening`.
- Preview branch alias: `edu3d-studio-git-feat-approval-hardening-apphubsite.vercel.app`; SSO protection remains enabled.
- GitHub push CI #1147 and PR CI #1148 passed validate, patch-approval-policy and browser-e2e.
- Vercel ignore-build rule permits only this feature branch; `main` and other refs remain skipped. No production deployment or production alias was created.

## Real disposable patch retest proof

A documentation-only candidate was successfully applied and retested in a fresh Vercel sandbox using a detached worktree. Exact evidence summary is [patch-retest-runner-2026-12-17.json](evidence/patch-retest-runner-2026-12-17.json). It records 151/151 tests, repository pilot 16/16, typecheck/build and both dependency audits passing, with 0 vulnerabilities. The original detailed evidence file SHA-256 is `756fd17b2a9a4da165718d2218554b973d71ddd5de236f9991d5a39bac388a5a`. This validates the isolated worker mechanics only; it is not proof of live trusted CI classification or automatic approval.

### Negative control

A synthetic `src/App.tsx` patch was rejected before worktree creation with the docs/test-only allowlist error (exit 1), and the checkout remained clean. Candidate and patch hashes are included in the retest evidence JSON.


## Final runner acceptance update

The final runner policy suite passed 7/7. A real documentation-only candidate passed all 12 isolated retest steps: 152/152 tests, repository pilot 16/16, typecheck, production build, full audit and production audit (0 vulnerabilities). The final candidate/source/patch fingerprints and the application-code rejection control are stored in [patch-retest-runner-2026-12-17.json](evidence/patch-retest-runner-2026-12-17.json). Exact-head push/PR CI for the latest evidence-only head d0def7db311d1bc43d3f09c2fd2521d014279637 is still running; do not treat it as passed until both workflows complete.

## Trusted GitHub origin-run integrity update

The provider now pins the workflow blob SHA across the origin and candidate commits and requires a complete, unique three-job origin run. The targeted suite passed 42/42; full disposable validation passed 154/154 tests, repository pilot 16/16, typecheck/build and both audits (0 vulnerabilities). No read-only GitHub token or patch-approval feature flag is configured in Vercel, so the live provider remains disabled. Exact-head CI #1186/#1187 was still running at the time of this update.

## Exact-head integrated verification and deployment limits

- Commit `7363e275674937294849fc870f3ae6e787f7ba52`: push #1191 and PR #1192 both PASS, including validate, patch-approval-policy and browser-e2e.
- Disposable verification at `070f972c26f5687369e149a41726683e38dd5f14`: 154/154 tests, repository pilot 16/16, typecheck/build PASS, full and production audits 0 vulnerabilities.
- Existing restricted preview remains READY at `https://edu3d-studio-git-feat-approval-hardening-apphubsite.vercel.app` for earlier product UI commit `26597c5690c4e223d103522a51ee0474da9a1ba4`.
- New preview redeployment for latest head was blocked by Vercel 402 daily deployment quota (>100 deployments; retry after 24h). CLI fallback was attempted but logged out. No alternate or production deployment was created.
- Vercel has no GitHub read-only token or approval feature flag; live auto-approval remains disabled. PR #12 remains Draft and unmerged.

## CADAS Numeria academic/source audit

Official 2025 Phase B guidance and the 2022 Grade IV textbook support the package's number-to-10,000, place-value, compare/order and composition/decomposition objectives. Arithmetic examples were spot-checked. The QA file records exact source references, scope boundaries, local-only learner data, non-scored Game Practice, and unresolved owner/teacher/learner/media gates. The 7f286089 product/QA head still requires its exact push and PR CI completion.

## Product proof regression gates — exact-head pass

Product source/scope/math/privacy/media/hint checks are now automated. Read-only repository pilot passed 19/19, full API/unit suite passed 158/158, and exact-head push #1212 plus PR #1213 both passed validate, patch-approval-policy and browser-e2e on `bd94ef0a73d6953d094bee11fd6f2e880ff930b5`. Human academic/teacher/learner/media and runtime integration gates remain pending.


## Exact-head CI and current release boundary — 17 December 2026

- Roadmap commit `8b544209de59f036910d9b358f64fefd38b9b243` passed exact-head push CI #1225 (`49996573831`) and PR CI #1226 (`49996580693`). Both runs passed `validate`, `browser-e2e` and `patch-approval-policy`.
- PR #12 remains Draft and unmerged. The latest checked head is mergeable, but mergeability and green CI do not constitute owner approval or release acceptance.
- Vercel returned no deployment for the exact latest head. Git-triggered deployments remain disabled in checked-in `vercel.json`; do not spend the daily deployment quota on documentation-only changes.
- The existing Preview is older than this branch head. Its availability must not be presented as acceptance of current code.
- Remaining CADAS Numeria release gates: owner/academic resolution of the one-Core-Learning-HTML versus three-session-HTML discrepancy; independent academic and teacher review; learner usability/load test; manifest runtime/API/Blob round-trip; and production plus inspection of voice/audio, captions, scene renders and MP4 media.
- Automatic patch approval remains non-operational in live Vercel: the runbook requires a least-privilege repository read-only GitHub credential and Preview-only feature flag, followed by positive and negative live evidence tests. The feature stays disabled until then.


## Exact-head marathon verification — 17 December 2026

- Current `feat/approval-hardening` HEAD: `1fcb758cc6c5e90fdab9d07e762c5fb542fa6b5`.
- Push workflow #1232 (run `49997524343`) and PR workflow #1233 (run `49997532844`) both completed SUCCESS on this exact SHA. Each run passed `validate`, `browser-e2e`, and `patch-approval-policy`. The validate job passed security scan, dependency gate, API tests, read-only repository pilot, typecheck and build; browser smoke tests passed after Chromium installation.
- PR #12 remains Draft/Open/Unmerged and targets `feat/verified-approval-evidence`. PR #11 and PR #10 remain Draft/Open/Unmerged. Green CI and mergeability are not owner approval.
- Vercel branch-scoped Preview environment metadata (decryption disabled) returned no environment variables; hidden production environment count was zero. No live GitHub read token or approval enable flag is configured for this branch.
- Vercel returned zero deployments for exact SHA `1fcb758cc6c5e90fdab9d07e762c5fb542fa6b5`. Git-triggered deployments remain disabled by `vercel.json`; existing Preview is older code and is not current-head acceptance.
- Live auto-approval remains disabled. The next gate is owner-provisioned least-privilege GitHub read-only credentials plus explicit Preview-only authorization, followed by positive and negative live evidence tests and an end-to-end disposable apply/retest worker run. Do not place credentials in chat, source files, PR comments or logs.
- CADAS Numeria still requires owner/academic resolution of the HTML packaging discrepancy, independent academic/teacher review, learner usability, manifest API/Blob round-trip, and generated/inspected audio, captions, scene renders and MP4 media.
- No merge, production deployment, approval write, production Blob mutation, paid Gemini call or external publication occurred.

## Patch-retest runtime credential hygiene — 17 December 2026

- Source audit found that the retest child process inherited the caller's home directory. Even with a filtered environment, that could expose user-level npm configuration or credentials to package lifecycle scripts.
- The runner now creates a per-run private temporary home and temp directory, replaces `HOME`/`USERPROFILE`/temporary-directory variables, and points npm at empty per-run user/global config files. It passes only the executable search path and required Windows system-root variables from the caller, plus explicit CI/runtime settings.
- Added a regression test proving inherited `HOME`, `USERPROFILE`, `TMPDIR`, `NPM_TOKEN`, and `GOOGLE_API_KEY_1` are not propagated and that both npm config files are empty.
- Code commits: `5d9ede7a2c4c791bafe0d03d0985c664a2f1e038`, `04bb7c7135d01860c24090a022776ea2dfd0bcbf`, `3d9dc60a0a5236a6da2238f59fc890a67533bcad`, and `02df55f00f892b142b560533808bf9dd7ec024c2`. The final code head started push workflow #1268 (run `50023305093`); the run was still in progress at the time this entry was written.
- This reduces accidental credential inheritance but is not a substitute for OS/container isolation or restricted network egress. The runner must still execute only in a disposable, credential-free environment with no mounted host secrets. No live approval, production write, deployment, or provider call was performed.
