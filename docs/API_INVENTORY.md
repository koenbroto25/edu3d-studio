# Edu3D Studio API and Resource Inventory

**Audit baseline:** 13 December 2026  
**Branch:** `main`  
**Purpose:** WP-00 security and integration inventory. This is a code-derived inventory, not an authorization certification or live-service test.

## Authentication model currently implemented

- Protected routes use `resolvePrincipal(req)` from `api/_lib/authorization.ts`. It resolves either the signed administrator session or the server-side API token into a server-derived principal; request payloads cannot select principal or workspace IDs.
- Administrator session is an HMAC-signed `edu3d_session` cookie, HttpOnly, Secure, SameSite=Strict, with an eight-hour maximum lifetime.
- The current deployment deliberately resolves both accepted principals into the single `workspace:single-admin` workspace. The API token is a service principal, not an end-user identity.
- Mutating cookie-authenticated requests are same-origin checked. Resource routes enforce workspace scope, but this is still a single-workspace/single-admin boundary, not multi-user membership or tenant isolation.
- Provider credentials and Blob access must remain server-side.

## Endpoint inventory

| Endpoint | Methods | Current auth | Resource / side effect | Validation and error behavior | Remaining security / test work |
|---|---|---|---|---|---|
| `/api/auth/login` | POST | Public entry; same-origin required | Creates administrator session | Password length/configuration, constant-time-style comparison; 401/403/503 | Rate limit, credential lifecycle, account identity and audit |
| `/api/auth/logout` | POST | Session cookie cleared | Ends local admin session | Method restriction | Verify cookie attributes and no-store response |
| `/api/auth/session` | GET | Session checked | Returns authenticated boolean | Method restriction | Add explicit session/role expiry test matrix |
| `/api/projects` | GET, POST, PATCH | Resolved admin/service principal | Reads and writes private project manifests and revision records | Manifest validation, server-stamped owner/workspace, workspace-scoped list/read/history/update, UUID, revision checks, ETag conditional write; 400/404/409/502 | Single workspace only; multi-user membership, revision partial-write reconciliation, live Blob tests |
| `/api/assets` | GET, POST | Resolved admin/service principal | Lists, uploads, downloads private assets | Server-stamped owner/workspace metadata, workspace-scoped list/read, optional project attachment verified against project workspace, MIME allowlist, 3 MiB limit; 400/401/404/413/502 | Single workspace only; explicit per-project membership/role checks after multi-user auth; live Blob integrity/access tests |
| `/api/jobs` | GET, POST, PATCH | Resolved admin/service principal | Reads/writes job status JSON | Server-stamped owner/workspace, workspace-scoped list/read/update, UUID, title, stage, progress and ETag checks; 400/404/409/502 | Single workspace only; metadata schema/size constraints; concurrency tests |
| `/api/ai/generate-project` | POST | Resolved admin/service principal | Calls Gemini and returns normalized project pages | Input bounds, model allowlist, JSON/schema normalization; 400/401/429/502 | Single workspace only; live provider and usage/quota/idempotency tests |
| `/api/ai/generate-learning` | POST | Resolved admin/service principal | Calls Gemini and returns teacher learning artifact | Input bounds, model allowlist, normalizer and manifest validation; 400/401/429/502 | Single workspace only; add student-safe delivery endpoint and live quality tests |
| `/api/ai/regenerate-section` | POST | Resolved admin/service principal | Calls Gemini for targeted section revision | Required fields, allowed section type/model, normalizer; 400/401/429/502 | Single workspace only; live provider, usage tracking and replay controls |
| `/api/ai/tts` | POST | Resolved admin/service principal | Generates and stores WAV asset | Text/model/voice/style bounds; generated asset is stamped with server owner/workspace; audio payload validation; 400/401/413/429/502 | Single workspace only; live TTS/storage playback and usage tests |
| `/api/ai/voiceover` | POST | Resolved admin/service principal | Converts SRT cues to audio and stores WAV | SRT validation, cue/group limits, duration fit and server-stamped asset owner/workspace; 400/401/413/422/429/502 | Single workspace only; long-job worker, live audio sync and storage tests |
| `/api/migrate-legacy-projects` | POST | Resolved admin/service principal | Copies compatible legacy job manifests into Project Manifest | Compatibility checks, server-assigned default workspace, and duplicate-skip behavior | Dry-run evidence, migration idempotency and explicit operator confirmation |
| `/api/health` | GET | To verify in source/test | Health response | To verify | Confirm no secrets/provider details leak |

## Resource authorization matrix — current and target

| Resource | Current principal | Current scope enforcement | Target principal/scope |
|---|---|---|---|
| Project manifest | Admin/service principal | Server-stamped `ownerId` + `workspaceId`; list/read/history/update restricted to the one configured workspace | Verified workspace member with project capability |
| Project revision | Admin/service principal | Revisions are returned only after parent current manifest is confirmed in the principal workspace | Inherited project/workspace access |
| Asset record and bytes | Admin/service principal | Server-stamped workspace metadata; scoped list/read; optional project attachment checked against project workspace | Workspace and explicit project attachment |
| Production job | Admin/service principal | Server-stamped workspace metadata; scoped list/read/update | Workspace/project authorization |
| AI generation | Admin/API token | Admin-only route access | Member capability, quotas and workspace budget |
| Provider credentials | Server environment | Not exposed intentionally to client | Encrypted connection per workspace/user |
| Student attempt (future) | Not implemented | None | Learner identity bound to assigned activity and workspace |

## Required status codes for API contract tests

- 401: unauthenticated or invalid credentials.
- 403: origin or explicit authorization denied.
- 400: malformed or schema-invalid request.
- 404: resource absent or not visible to caller (avoid existence leaks in multi-tenant mode).
- 409: duplicate resource, stale revision, or conditional-write conflict.
- 413: request or asset exceeds the documented limit.
- 422: syntactically valid request whose operation cannot satisfy semantic constraints.
- 429: provider or application rate limit.
- 502/503: upstream provider/storage unavailable or server configuration missing.

## Required changes before multi-user launch

1. Persist user/workspace membership and project ownership.
2. Resolve principal from verified server-side identity, not a client-supplied user ID.
3. Authorize project read/write, revision history, asset upload/read, job access, AI calls and provider connections against workspace membership and role.
4. Make list endpoints workspace-scoped; do not return all resources merely because the caller is authenticated.
5. Add cross-workspace IDOR tests for every resource identifier and every HTTP method.
6. Keep administrator bootstrap as an explicit privileged role, not as a hidden bypass for ordinary users.
7. Add an auditable, reversible migration plan before moving existing records into workspaces.

## Test references

- `api/_lib/http.test.mjs`: auth/session helper tests.
- `api/_lib/assets.test.mjs`: private asset helper tests.
- `src/services/project-manifest.test.mjs`: Project Manifest validation, AI normalization and learner projection tests.
- `e2e/editor-smoke.spec.ts` and `e2e/workspace-smoke.spec.ts`: isolated browser fixtures.
- `.github/workflows/ci.yml`: unit/API helper tests, typecheck, build and browser E2E jobs.

**Caution:** this inventory describes the current single-admin implementation. It must be updated as endpoints or authorization policies change. Never infer production/live verification from this table.


## Addendum — private asset integrity hardening (13 December 2026)

The private asset helper now validates asset records against an exact
UUID-scoped path and manifest path, a restricted filename, an allowlisted MIME
type, a 64-character SHA-256 digest, a safe non-negative integer size, a valid
timestamp, and object metadata. Asset reads recompute both byte length and
SHA-256 before returning bytes to the caller.

Pure helper tests exercise valid and invalid metadata, expected-ID mismatch,
path traversal, MIME rejection, malformed digest/size, correct bytes, wrong
length and mutated bytes. These tests do not perform a live Blob read/write;
the live storage smoke test remains outstanding.


## Addendum — P0 authorization foundation implementation (13 December 2026)

### Implemented in source

- Added `api/_lib/authorization.ts` as the common principal resolver. A valid server API token resolves to a service principal; a valid signed administrator session resolves to the bootstrap administrator principal. Both are deliberately mapped to the single existing workspace.
- Added server-owned `ownerId` and `workspaceId` metadata to newly created project manifests, jobs, uploaded assets, TTS assets, and voiceover assets. Client-supplied ownership fields are overwritten or ignored at write boundaries.
- Project list, direct read, revision-history read, and update now verify workspace scope. A non-visible project is returned as 404 to avoid disclosing resource existence.
- Asset list and byte retrieval now verify workspace scope. When an upload supplies `projectId`, the API verifies that the referenced project exists, validates its manifest, and belongs to the principal workspace before attaching the asset.
- Job list, direct read, and update now verify workspace scope.
- Legacy project records and assets without scope metadata remain accessible only through the explicitly documented single-admin fallback. This fallback must be removed or migrated before any non-admin principal is enabled.
- TTS and SRT voiceover assets are stamped with server-derived ownership. AI generation/model routes now use the same principal resolver.
- Added unit coverage for principal resolution, API-token service identity, same-origin cookie mutation checks, server-side ownership stamping, legacy-scope fallback, foreign-workspace rejection, and Project Manifest scope metadata validation.

### P0 boundary and remaining blockers

This closes the **single-admin resource-scope foundation**, not multi-user authorization. The repository still has no verified end-user identity provider, persisted workspace membership, role/capability matrix, or project-level membership model. The API token is a trusted server service identity and must never be exposed to browser code. Do not onboard ordinary users or claim tenant isolation until verified identity and membership are implemented and cross-workspace IDOR tests exercise every protected resource route and HTTP method.

Live Vercel Blob tests and GitHub branch protection/ruleset verification are also not established by unit tests or source review. The branch-protection settings require repository administration access and remain an operational verification item.


## Neon Auth infrastructure checkpoint — 13 December 2026

- Dedicated Neon project: `edu3d-studio` (`lucky-block-98939555`), region Singapore `aws-ap-southeast-1`, PostgreSQL 18.
- Production-intended branch: `main` (`br-silent-math-bi6f2bam`); database: `edu3d`.
- Managed Better Auth is provisioned on this branch. Auth URL: `https://ep-autumn-waterfall-bi4i5s53.neonauth.c-5.ap-southeast-1.aws.neon.tech/edu3d/auth`; JWKS URL: `https://ep-autumn-waterfall-bi4i5s53.neonauth.c-5.ap-southeast-1.aws.neon.tech/edu3d/auth/.well-known/jwks.json`.
- New application tables: `public.workspaces`, `public.workspace_memberships`, `public.project_memberships`, and `public.auth_audit_events`. The initial workspace slug is `edu3d-studio`.
- Email/password is enabled with required OTP email verification; password reset revokes sessions. Shared Neon sender is configured but email delivery is not yet verified. Trusted origins are empty; localhost is allowed. No admin user is mapped yet.
- This infrastructure does not yet authenticate application API requests. The current HMAC admin session remains the only browser admin path until server-side JWT verification and workspace membership checks are implemented and tested.


## Current API security and workflow checkpoint — Marathon 69 (24 December 2026)

| Route | Method | Current authorization / behavior |
|---|---|---|
| `/api/projects` | GET/POST/PATCH | `project:read/write`; Authors are owner-scoped, Admin is workspace-scoped |
| `/api/assets` | GET/POST | `asset:read/write`; asset and linked project ownership enforced |
| `/api/jobs` | GET/POST/PATCH | `job:read/write`; Authors are owner-scoped |
| `/api/ai/[action]` | GET/POST | Admin/Author AI capability gate; model discovery uses `ai:read` |
| `/api/reviews` | GET/POST | Neon Auth Admin/Author/Reviewer only; reviewer queue is assignment-scoped; domain state machine enforces separation of duties |
| `/api/admin/memberships` | GET/POST | Admin only; verified existing Neon Auth identities; protected owner/Admin roles; membership audit events |
| `/api/published-package` | GET | Admin or owning Author only; server checks approved + published + exact current revision before ZIP creation |
| `/api/auth/session` | GET | Public session status; returns mapped role only for an active verified membership |
| `/api/job-worker` | worker/operator protocol | Separate environment-gated worker authentication; not a user role |

### Role mapping and migration boundary

- `owner/admin → admin`, `editor → author`, `reviewer → reviewer`, `student → learner`, `viewer → no application capability`.
- Service API credentials do not receive Admin, review, publication or learner capabilities.
- Reviewer role and the `content_reviews` / `workspace_membership_events` tables exist in source migrations only. Both migrations passed disposable-branch schema/SQL checks and were discarded. The default Neon branch was not modified.
- Admin provisioning attaches an already registered and email-verified Neon Auth user. It does not send an invitation email or create a Neon Auth identity.
- Learner delivery for this wave is a static/offline package. There is no authenticated course assignment or server-synced progress service. A downloaded offline copy cannot be remotely revoked.
- The inventory is code-derived; live API acceptance remains pending until migration authorization and exact-head tests.


## Superseding API status — 24 December 2026

Current implementation routes added after the previous inventory checkpoint:
- `GET/POST /api/reviews`: Admin/Author/Reviewer queue and transition API. Reviewer reads are assignment-scoped; Authors are project-owner-scoped. Approval and publication are bound to exact project revision.
- `GET/POST /api/admin/memberships`: Admin-only membership list, provisioning of existing verified Neon Auth users, role change, suspend/reactivate/revoke and audit event read.
- `GET /api/published-package?projectId=...`: Admin or owning Author only; checks approved status, published flag, and current revision before returning a ZIP.
- `api/auth/session` now returns mapped application role; unknown roles are fail-closed in the frontend.
- `/api/projects`, `/api/assets`, `/api/jobs`, and `/api/ai/[action]` enforce role capabilities and/or resource ownership.
- Reviewer and content-review tables are source migrations only. The default Neon branch was not changed; routes requiring those tables are not production-available until explicit migration authorization.
- CI #2101: validate and 20/20 browser E2E PASS; video-render and W9 pending. Exact-head final acceptance is not yet established.
