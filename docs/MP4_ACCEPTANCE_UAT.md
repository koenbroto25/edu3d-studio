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

Current worker cleanup is best-effort and fenced by lease ownership. A durable reconciler is not implemented yet. Do not mark this gate complete until the implementation has an atomic durable enqueue with terminal state transitions, lease-safe claims, idempotent MP4/SRT deletion, bounded exponential retry, observability for exhausted cleanup attempts, and disposable-PostgreSQL race tests. A schema-only migration is not sufficient and must not be applied.

## 4. Live auth and workspace isolation UAT

Use two disposable verified Neon Auth identities with active owner/admin membership in separate workspaces. Exercise login/session resolution and API calls from both identities. Verify each principal can list/read/create/cancel only resources within its workspace, while viewer/editor roles and inactive/unverified memberships are denied where required. Record sanitized request IDs, status codes, workspace IDs, and job IDs; never record session tokens or secrets.

Existing unit tests cover principal mapping and two-workspace ownership rules. Live Neon Auth membership and end-to-end HTTP UAT remain pending until isolated test identities and environment credentials are available.

## Release gate

Do not call the MP4 feature production-ready until all four gates have execution evidence on one exact source SHA. Do not merge, deploy, provision paid workers, or mutate Production as part of this runbook.
