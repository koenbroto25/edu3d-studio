# Edu3D Studio — Release Readiness Report
**Date:** 24 December 2026  
**Repository:** `koenbroto25/edu3d-studio`  
**Branch:** `main`  
**Audited SHA:** `0af5ed1f2412a699013d214c8aee54b8b73c47f3`

## Executive disposition

**CI: PASS (4/4). Product: ACCEPTANCE_PENDING. Production RLS: BLOCKED. Browser authentication: OPEN. Deployment: NOT_DEPLOYED.**

The code checkpoint is green, but the product is not release-accepted. The outstanding gaps are security- and runtime-critical and must not be hidden by the green CI scorecard.

## Verified CI

[GitHub Actions run #2174](https://github.com/koenbroto25/edu3d-studio/actions/runs/51495321696) completed on the exact audited SHA.

| Job | Result | Verified coverage |
|---|---|---|
| validate | PASS | Dependency/security gate, API helper tests, W1 evidence, typecheck, build |
| browser-e2e | PASS | Chromium setup, application build, browser smoke suite |
| video-render | PASS | Renderer tests/build, canonical MP4, frame snapshots, RV-03 metadata, RV-04 audio/video streams |
| release_scorecard | PASS | W1–W8 evidence bundle generation and W9 scorecard |

The CI result verifies the committed test pipeline. It does not independently prove live Production credentials, all user-role journeys, physical-device behavior, or external provider operations.

## Neon Production findings

Target: `lucky-block-98939555` / `edu3d` / branch `main` (`br-silent-math-bi6f2bam`). The branch is READY and is the only active branch.

| Finding | Observed state | Consequence |
|---|---|---|
| `edu3d_app` | Missing | No dedicated runtime identity for RLS-protected application queries |
| `edu3d_authz_reader` | LOGIN, non-superuser, non-BYPASSRLS | Role exists, but its runtime URL must still be provisioned/verified |
| `edu3d_owner` | BYPASSRLS=true | Cannot be treated as the tenant-isolated runtime role |
| `neon_service` | BYPASSRLS=true | Cannot be treated as the tenant-isolated runtime role |
| `content_reviews` | RLS on, FORCE off, 0 policies | RLS enforcement not accepted |
| `workspace_membership_events` | RLS on, FORCE off, 0 policies | RLS enforcement not accepted |
| `workspace_memberships` | RLS off, FORCE off, 0 policies | Membership tenant isolation not enabled |
| `project_memberships`, `auth_audit_events`, `workspaces` | RLS off | Not covered by current RLS policies |

Migrations `20261224_002_rls_enforcement.sql` and `20261224_003_membership_rls.sql` are source artifacts and were verified on disposable test infrastructure. They are **not confirmed applied to Production**.

## Product gap register

| ID | Scope | Status | Exit evidence required |
|---|---|---|---|
| P0-01 | Principal-bound least-privilege runtime and Production RLS | BLOCKED | Dedicated role + secret wiring + applied policies/FORCE + live negative tests |
| P0-02 | Neon Auth browser/CORS | OPEN | Real-origin sign-in/OTP/session/refresh/logout/reset acceptance |
| P0-03 | Admin membership lifecycle | PARTIAL | Authenticated live API and browser lifecycle, including suspension/reactivation/revocation and audit |
| P0-04 | Author/Reviewer review lifecycle | PARTIAL | Live submit/assign/request-change/resubmit/approve/reject/publish/unpublish and audit |
| P1-01 | Revision restore and workspace snapshot isolation | ACCEPTANCE PENDING | Positive and cross-workspace negative tests after final changes |
| P1-02 | Offline learner package | ACCEPTANCE PENDING | Download and reopen in a fresh browser context with network disabled |
| P1-03 | Three.js portability | ACCEPTANCE PENDING | Fresh-context offline reopen, asset integrity, responsive/touch and physical WebGL evidence |
| P1-04 | Worker and provider runtime | NOT LIVE-VERIFIED | Safe job lifecycle/recovery and approved live provider smoke tests |
| REL-01 | W1–W8 and W9 | CI PASS | Preserve exact-head artifacts; regenerate after any code change |
| REL-02 | Deployment | NOT_DEPLOYED | Separate explicit release authorization |

## Required actions

1. Provision and verify `edu3d_app` and `EDU3D_APP_DATABASE_URL` through the approved secret-management path; verify `EDU3D_AUTHZ_DATABASE_URL`.
2. Confirm every protected route uses the verified Principal transaction wrapper, with no owner/service bypass path.
3. Test migrations 002/003 on a disposable branch, then apply them to Production only under the approved change window; verify catalog, grants, policies, FORCE RLS, and negative cross-workspace tests.
4. Fix and test Neon Auth trusted-origin/session behavior without weakening origin or cookie protections.
5. Complete real authenticated role journeys, revision restore, offline package, and Three.js acceptance. Record physical-device tests separately from CI browser emulation.
6. Regenerate W1–W8/W9 and wait for all four jobs on one final SHA. Synchronize roadmap, master plan, status matrix, and release report.
7. Keep `DEPLOYMENT=NOT_DEPLOYED` until separately authorized.

## Change and safety record

This report records a read-only audit and documentation checkpoint. It does not claim that credentials were provisioned, Production migrations 002/003 were applied, CORS was fixed, provider operations were run, or physical-device acceptance was performed. No Production deployment was performed.

