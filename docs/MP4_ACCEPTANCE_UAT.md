# MP4 render acceptance and workspace UAT

This runbook separates automated contract coverage from provider-backed evidence. It must be executed only against disposable Neon and Blob resources, never Production.

## 1. Private Blob provider round-trip

The manual workflow **Isolated Blob Provider Acceptance** runs `worker/blob-provider-acceptance.mjs`. Configure a dedicated non-production Vercel Blob token as `EDU3D_BLOB_ACCEPTANCE_TOKEN`, then manually dispatch with the exact confirmation string `I_CONFIRM_ISOLATED_BLOB_STORE`.

Expected evidence: private MP4 and SRT fixtures uploaded under a unique acceptance prefix, read back byte-for-byte, and deleted. A missing secret is a setup blocker; do not substitute the production token.

## 2. Download authorization UAT

In a disposable environment, create two workspaces (A and B), two verified owner/admin identities, and render jobs for each. Verify:

- No session / invalid bearer: both MP4 and SRT endpoints return 401.
- Workspace A owner + A succeeded job: only A's output is downloadable.
- Workspace A owner + B job: 404 for both endpoints.
- Queued, processing, failed, and cancelled jobs: 404 for both endpoints.
- A succeeded job with an unexpected output pathname, byte count, or invalid file signature is rejected.
- Responses include `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`.

The repository has automated authorization and endpoint contract tests; these do not replace this provider-backed HTTP test.

## 3. Durable orphan reconciliation

The durable queue is implemented in `db/migrations/20261215_mp4_render_artifact_cleanup.sql` and `worker/mp4-worker.mjs`. It atomically enqueues cleanup after fenced failure/cancellation transitions and stale lease recovery; claims with `FOR UPDATE SKIP LOCKED`; fences completion by worker lease; retries with bounded exponential backoff; and records exhausted attempts as `failed`. A queued render retry is blocked until its prior cleanup is `completed`.

To enable it in an isolated environment, apply `20261215_mp4_render_jobs.sql` followed by `20261215_mp4_render_artifact_cleanup.sql`, then set `EDU3D_MP4_CLEANUP_QUEUE_ENABLED=true` for the worker. Do not enable the flag before both migrations are applied. CI applies both migrations in a disposable PostgreSQL schema and tests claim, stale-owner fencing, retry, completion, and exhausted-cleanup blocking. Production rollout remains separately gated and is not performed by this branch.

## 4. Live auth and workspace isolation UAT

Neon Auth membership lookup now accepts an optional `x-edu3d-workspace-id` request header. The value is only a workspace selector: the backend still verifies the signed identity token and active owner/admin membership for that exact workspace in Neon before issuing a principal. If omitted, the configured `EDU3D_WORKSPACE_ID` (or default workspace) remains in effect.

Use two disposable verified Neon Auth identities with active owner/admin membership in separate workspaces. Exercise login/session resolution and API calls from both identities. Verify each principal can list/read/create/cancel only resources within its workspace, while viewer/editor roles and inactive/unverified memberships are denied where required. Record sanitized request IDs, status codes, workspace IDs, and job IDs; never record session tokens or secrets.

Existing unit tests cover principal mapping and two-workspace ownership rules. Live Neon Auth membership and end-to-end HTTP UAT remain pending until isolated test identities and environment credentials are available.

## Release gate

Do not call the MP4 feature production-ready until all four gates have execution evidence on one exact source SHA. Do not merge, deploy, provision paid workers, or mutate Production as part of this runbook.


## Operator setup for the two manual gates

### Blob provider
- Create a dedicated disposable Vercel Blob store with no production/user content.
- Add its token to GitHub Actions Secrets as `EDU3D_BLOB_ACCEPTANCE_TOKEN`.
- In Actions, run **Isolated Blob Provider Acceptance** and enter `I_CONFIRM_ISOLATED_BLOB_STORE`.
- The workflow must report PASS and cleanup must not report orphan fixture paths.

### Neon Auth two-workspace UAT
Configure GitHub Actions Secrets using a disposable Neon Auth + Neon database environment:
- `EDU3D_AUTH_UAT_BASE_URL`
- `EDU3D_AUTH_UAT_JWKS_URL`
- `EDU3D_AUTH_UAT_ISSUER`
- `EDU3D_AUTH_UAT_DATABASE_URL`
- `EDU3D_AUTH_UAT_USER_A_TOKEN`
- `EDU3D_AUTH_UAT_USER_B_TOKEN`

Configure GitHub Actions Variables:
- `EDU3D_AUTH_UAT_WORKSPACE_A_ID`
- `EDU3D_AUTH_UAT_WORKSPACE_B_ID`

The two test users must be distinct, verified identities with active owner/admin membership in their own respective workspaces and no membership in the other workspace. In Actions, manually run **Edu3D CI** and enter `I_CONFIRM_DISPOSABLE_NEON_AUTH`. The script checks both positive memberships and both cross-workspace denials without printing tokens. Never use Production database credentials or production user tokens.

### Worker deployment configuration (not performed here)
After a separately approved isolated migration rehearsal, apply both MP4 migrations in order and set `EDU3D_MP4_CLEANUP_QUEUE_ENABLED=true` only on the worker environment where both tables exist. The application branch does not apply migrations or change environment variables. Keep the flag off until the migration and provider round-trip are verified.
