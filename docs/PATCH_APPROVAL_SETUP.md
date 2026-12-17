# Patch Approval — Non-Production Setup and Release Runbook

**Default posture: disabled and fail-closed.** This integration is an internal release-control tool. It must not be enabled for production until the isolated apply/retest worker, live evidence verification and security review are complete.

## Required server-only environment

| Variable | Purpose | Example / rule |
|---|---|---|
| EDU3D_PATCH_APPROVALS_ENABLED | Feature gate | Keep `false` until all gates below pass |
| GITHUB_ACTIONS_READ_TOKEN | Read-only GitHub API credential | Fine-grained token; server-only; never use a VITE_ prefix |
| EDU3D_GITHUB_REPOSITORY | Repository slug | `koenbroto25/edu3d-studio` |
| EDU3D_GITHUB_REPOSITORY_ID | Stable repository ID | `1494583390` |
| EDU3D_GITHUB_WORKFLOW_ID | Trusted workflow ID | `452024902` |
| EDU3D_PATCH_APPROVAL_BRANCH | Exact protected branch to verify | Set to the branch under controlled trial |

The GitHub token must be restricted to this repository and read-only access to Actions, Contents and repository metadata. It must not have Contents write, Pull Requests write, Actions write, Secrets write or Administration permissions. Prefer an organization-managed GitHub App installation token if available; otherwise use a narrowly scoped fine-grained token with rotation and expiry.

## Safe enablement sequence

1. Create a dedicated non-production Vercel environment and add the variables above as server-only secrets/configuration. Do not add the token to frontend variables, build logs, source code, GitHub artifacts or client requests.
2. Keep the feature gate false while checking the provider's ability to read the workflow, exact candidate commit, changed files, stored patch hunks, candidate jobs and originating failed run.
3. Test a known test-only/typecheck-only source failure whose run is on the candidate's direct parent. The provider must return the category only when exactly one trusted failure step is present.
4. Test security/dependency/provider failures, multiple failed jobs, missing origin run, wrong branch, wrong repository, wrong workflow, stale head, changed hunks and unknown steps. Every such case must remain manual-review/unknown.
5. Confirm the API rejects non-admin principals and cross-workspace reads, returns no-store headers, and rejects stale revision writes and candidate changes between initial and final verification.
6. Verify the isolated worker applies only allowlisted patches in a disposable environment, with no production secrets, no write token, restricted egress and bounded execution. Compare the resulting tree to the exact candidate SHA and retain retest evidence.
7. Run the full exact-head CI/browser suite and review the release proof ledger. Only then request explicit owner approval for enabling the non-production feature gate.

## Runtime behavior and interpretation

- A green candidate CI run is necessary but not sufficient. The provider also verifies the trusted originating failed push run and derives the category from authoritative GitHub job/step metadata.
- PR-authored artifacts are diagnostic only; their claimed categories are never approval credentials.
- A missing or ambiguous source run returns unknown/manual-review.
- The automatic decision is an approval decision, not proof that a patch has been applied. The UI and logs must keep approval state separate from apply/retest execution state.
- Human decisions remain required for security, dependency, authentication, database, infrastructure, application code, unknown or stale candidates.

## Rollback and credential hygiene

- Immediate disable: set EDU3D_PATCH_APPROVALS_ENABLED to false in the affected environment.
- Revoke/rotate GITHUB_ACTIONS_READ_TOKEN if it is exposed, no longer needed or the trial ends.
- Preserve audit records; do not delete evidence to hide a failed trial.
- Never activate the feature flag, write production Blob data, merge a Draft PR or deploy production as part of this runbook.

## Current status

The code and exact-head CI/browser proof are in Draft PR #12. A real disposable patch apply/retest was demonstrated for one test-only patch, but the automated worker lifecycle and positive live-token integration are not yet complete. Therefore this runbook is preparatory only; do not enable the feature gate yet.
## Disposable patch apply/retest runner

A fail-closed CLI runner is available at `scripts/verify-patch-retest.mjs`. It is not a production API and does not provision a sandbox. Invoke it only after creating a disposable Vercel Sandbox with restricted egress and no secrets:

```bash
node scripts/verify-patch-retest.mjs \
  --source-sha <full-source-commit-sha> \
  --candidate-sha <full-candidate-commit-sha> \
  --patch-file /tmp/proposal.patch \
  --evidence-file /tmp/patch-retest-evidence.json
```

The runner requires a clean checkout at the exact source SHA and a candidate whose first parent is that source SHA. It accepts only Markdown documentation and test files, rejects binary/renamed/traversal/duplicate/oversized patches, rejects secret-bearing runtime variables and tracked/root environment files, checks that patch paths exactly match the candidate commit, applies with `git apply --check` and `git apply --index`, and compares both index and working tree to the exact candidate tree. Before candidate code runs, it creates a private temporary runtime home and temp directory, uses empty per-run npm user/global config files, and does not inherit the caller's HOME/USERPROFILE, npm credentials, cloud credentials, or arbitrary environment variables. It then runs clean install, full tests, repository pilot, typecheck, production build, and full/production dependency audits. It writes a mode-0600 JSON evidence file for both pass and test-command failure. This is environment-variable/home-directory hygiene, not an OS/container/network sandbox: run only inside a disposable, credential-free environment with restricted egress and no mounted host secrets.

This runner does not call GitHub write APIs, merge branches, deploy, write Blob data, or invoke Gemini. It cannot prove sandbox isolation itself; the operator must provision the disposable environment and verify its network policy before invoking it. Do not invoke it in a production runtime or credential-bearing shell.


## Disposable apply/retest runner

The repository includes `scripts/verify-patch-retest.mjs`. It accepts only full commit SHAs, requires the candidate to be a direct child of the exact source SHA, restricts patch paths to Markdown documentation and existing test files, checks the patch's file set against the candidate tree, and applies the patch in a detached temporary Git worktree. It then runs clean install, tests, repository pilot, typecheck, production build, and full/production dependency audits.

Example (run only in an ephemeral, secret-free CI runner with full Git history):

```bash
git checkout --detach "$SOURCE_SHA"
git diff --binary "$SOURCE_SHA" "$CANDIDATE_SHA" > /tmp/candidate.patch
node scripts/verify-patch-retest.mjs \
  --source-sha "$SOURCE_SHA" \
  --candidate-sha "$CANDIDATE_SHA" \
  --patch-file /tmp/candidate.patch \
  --evidence-file /tmp/retest-evidence.json
```

The runner does not call GitHub write APIs, merge branches, deploy, or contact production services. It emits a machine-readable result with the patch SHA-256 and per-command exit codes. Run it only in a fresh ephemeral runner; do not run candidate code in a developer workstation that holds credentials. GitHub CI currently tests the runner's policy guards; an end-to-end invocation against a real disposable candidate is still required before treating it as an operational approval worker.

## Trusted origin-run integrity checks

The GitHub evidence provider now requires all of the following before it derives a low-risk failure category:

- The candidate run must be an exact-head successful run from the configured repository, workflow ID/path and expected branch; all required candidate jobs and required steps must be completed successfully.
- The origin must be a failed push run from the same repository, workflow and branch, and its SHA must be the candidate commit's direct first parent.
- The GitHub blob SHA for `.github/workflows/ci.yml` at the origin SHA must equal the workflow blob SHA at the candidate SHA. A workflow change between the failed run and candidate forces `unknown`.
- The origin run must contain exactly one record for each required job: `validate`, `patch-approval-policy` and `browser-e2e`. Missing or duplicate jobs force `unknown`.
- Exactly one failed step across the origin run must map to the bounded test/typecheck category. Multiple failures, security/dependency failures, missing steps, cancelled jobs and unknown step names remain manual review.

The provider tests include positive test/typecheck cases and negative cases for changed workflow revision, missing origin jobs, unrelated historical runs, stale identities and ambiguous failures.

## Current Vercel preview environment check

At the latest inspection, the project had no `GITHUB_ACTIONS_READ_TOKEN`, `EDU3D_GITHUB_*` or `EDU3D_PATCH_APPROVALS_ENABLED` environment variables. The absent feature gate evaluates to disabled. Do not add a token or enable the flag until the owner provisions a repository-scoped, read-only credential and explicitly authorizes the non-production live integration trial.
