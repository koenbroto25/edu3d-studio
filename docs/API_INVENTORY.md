# Edu3D Studio API and Resource Inventory

**Audit baseline:** 13 December 2026  
**Branch:** `main`  
**Purpose:** WP-00 security and integration inventory. This is a code-derived inventory, not an authorization certification or live-service test.

## Authentication model currently implemented

- `authorized(req)` accepts a configured server-side API bearer token (or `x-edu3d-api-token`) and otherwise checks the signed administrator session.
- Administrator session is an HMAC-signed `edu3d_session` cookie, HttpOnly, Secure, SameSite=Strict, with an eight-hour maximum lifetime.
- Session authentication currently represents one `admin` role. It is not workspace membership or tenant isolation.
- Mutating cookie-authenticated requests are same-origin checked. Do not treat this as tenant authorization.
- Provider credentials and Blob access must remain server-side.

## Endpoint inventory

| Endpoint | Methods | Current auth | Resource / side effect | Validation and error behavior | Remaining security / test work |
|---|---|---|---|---|---|
| `/api/auth/login` | POST | Public entry; same-origin required | Creates administrator session | Password length/configuration, constant-time-style comparison; 401/403/503 | Rate limit, credential lifecycle, account identity and audit |
| `/api/auth/logout` | POST | Session cookie cleared | Ends local admin session | Method restriction | Verify cookie attributes and no-store response |
| `/api/auth/session` | GET | Session checked | Returns authenticated boolean | Method restriction | Add explicit session/role expiry test matrix |
| `/api/projects` | GET, POST, PATCH | Admin/API token | Reads and writes private project manifests and revision records | Manifest validation, UUID, revision checks, ETag conditional write; 400/404/409/502 | No user/workspace ownership yet; revision partial-write reconciliation; live Blob tests |
| `/api/assets` | GET, POST | Admin/API token | Lists, uploads, downloads private assets | MIME allowlist, 3 MiB limit, binary/base64 decode; 400/401/404/413/502 | Project ownership/asset association and live Blob integrity/access tests |
| `/api/jobs` | GET, POST, PATCH | Admin/API token | Reads/writes job status JSON | UUID, title, stage, progress and ETag checks; 400/404/409/502 | No tenant owner; metadata schema/size constraints; concurrency tests |
| `/api/ai/generate-project` | POST | Admin/API token | Calls Gemini and returns normalized project pages | Input bounds, model allowlist, JSON/schema normalization; 400/401/429/502 | Live provider and usage/quota/idempotency tests |
| `/api/ai/generate-learning` | POST | Admin/API token | Calls Gemini and returns teacher learning artifact | Input bounds, model allowlist, normalizer and manifest validation; 400/401/429/502 | Add student-safe delivery endpoint and live quality tests |
| `/api/ai/regenerate-section` | POST | Admin/API token | Calls Gemini for targeted section revision | Required fields, allowed section type/model, normalizer; 400/401/429/502 | Live provider, usage tracking and replay controls |
| `/api/ai/tts` | POST | Admin/API token | Generates and stores WAV asset | Text/model/voice/style bounds; audio payload validation; 400/401/413/429/502 | Live TTS/storage playback and usage tests |
| `/api/ai/voiceover` | POST | Admin/API token | Converts SRT cues to audio and stores WAV | SRT validation, cue/group limits and duration fit; 400/401/413/422/429/502 | Long-job worker, live audio sync and storage tests |
| `/api/migrate-legacy-projects` | POST | Admin/API token | Copies compatible legacy job manifests into Project Manifest | Compatibility checks and duplicate-skip behavior | Dry-run evidence, migration idempotency and explicit operator confirmation |
| `/api/health` | GET | To verify in source/test | Health response | To verify | Confirm no secrets/provider details leak |

## Resource authorization matrix — current and target

| Resource | Current principal | Current scope enforcement | Target principal/scope |
|---|---|---|---|
| Project manifest | Admin/API token | Authentication only; no per-user owner | Workspace member with project capability |
| Project revision | Admin/API token | Parent project ID path; no tenant owner | Inherited project/workspace access |
| Asset record and bytes | Admin/API token | Authentication only; metadata projectId is not an authorization rule | Workspace and explicit project attachment |
| Production job | Admin/API token | Authentication only; no tenant owner | Workspace/project authorization |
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
