# Isolated private Blob provider acceptance

This gate is intentionally manual. It must use a dedicated, non-production Vercel Blob store and a token scoped to that store.

## Configure once

1. Create or select a disposable Blob store that contains no user data and is not attached to Production.
2. Add its token as the GitHub Actions secret `EDU3D_BLOB_ACCEPTANCE_TOKEN`.
3. Run **Isolated Blob Provider Acceptance** from Actions.
4. Enter `I_CONFIRM_ISOLATED_BLOB_STORE` exactly.

The script uploads synthetic MP4-signature and SRT fixtures beneath a unique `edu3d/acceptance/<uuid>/` prefix with private access, reads both back, verifies byte-for-byte equality, and deletes both objects in a finally block. It refuses production runtime markers. The workflow does not deploy the application or access Neon.

## Evidence boundary

A successful workflow run proves the configured isolated provider token can create, privately read, and delete these fixture objects. It does not prove production credentials, production bucket policy, or full application worker/API end-to-end authorization. The workflow remains blocked until the dedicated secret and explicit manual confirmation are supplied.
