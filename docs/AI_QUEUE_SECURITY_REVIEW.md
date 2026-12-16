# AI Generation Queue — Independent Security Review Pack

**Status:** READY FOR INDEPENDENT REVIEW; review not yet performed.  
**Scope:** AI generation queue, tenant-context HMAC verifier, PostgreSQL RLS/grants, API/worker role separation, lease/checkpoint lifecycle.  
**Safety boundary:** This document is an inspection checklist only. It does not authorize applying migrations to Production, provisioning secrets, changing roles, or enabling the live queue.

## 1. Review objectives

The reviewer should determine whether:
- A compromised or malformed client request cannot choose another owner/workspace.
- The API can read and mutate only the authenticated principal's job rows.
- The API cannot read worker checkpoints or the tenant signing secret.
- The worker uses a separate non-login-group membership and a dedicated database credential, and cannot bypass RLS.
- A fabricated PostgreSQL custom setting is insufficient to cross the tenant boundary without the matching server-generated HMAC.
- The SECURITY DEFINER verifier cannot be redirected through an unsafe search path or executed by PUBLIC.
- A stale worker cannot overwrite a newer lease holder's checkpoint or terminal result.
- Cancellation, retry exhaustion, worker crash, and restart do not leave jobs permanently locked or falsely successful.

## 2. Identity and privilege map to verify

| Identity | Intended authority | Must not have |
|---|---|---|
| Migration/operator identity | Apply reviewed schema/role changes and provision the secret | Runtime use by API/worker |
| `edu3d_ai_api` NOLOGIN group | Authenticated owner-scoped enqueue/read/cancel operations | Secret-table access, checkpoint access, BYPASSRLS |
| API LOGIN role | Inherit only the API group privileges | SUPERUSER, BYPASSRLS, worker membership, secret access |
| `edu3d_ai_worker` NOLOGIN group | Claim/process jobs, read/write checkpoints, heartbeat/recovery/finalize | SUPERUSER, BYPASSRLS, API secret-table access |
| Worker LOGIN role | Inherit only worker group privileges | API credentials, secret access, SUPERUSER, BYPASSRLS |

Reviewer must inspect actual catalog state, memberships, ownership, default privileges, schema CREATE rights, table grants, and function grants—not infer them from migration text alone.

## 3. Tenant-context verifier review

Inspect migration `db/migrations/20261216_ai_generation_signed_tenant_context.sql` and confirm:

- Canonical signed payload is exactly workspace ID, newline, owner ID, UTF-8.
- HMAC algorithm is SHA-256 and the key is exactly 32 bytes.
- Runtime API secret comes only from server-side `AI_TENANT_CONTEXT_SECRET`; no client input can set or override it.
- Database secret table is inaccessible to PUBLIC, API role, and worker role.
- Function is SECURITY DEFINER with a fixed search_path containing only the trusted application schema and actual pgcrypto extension schema after `pg_catalog`.
- Function is owned by an appropriately controlled migration/security identity; inspect whether that owner is SUPERUSER or BYPASSRLS and whether the function's narrow SQL body makes that privilege exposure acceptable.
- PUBLIC EXECUTE is revoked; only the intended API role can execute the verifier.
- Schema CREATE privileges cannot let an untrusted runtime replace objects resolved by the function.
- Missing secret, mismatched secret, malformed signature, wrong owner, and wrong workspace all fail closed.

The current automated disposable-PostgreSQL test covers correct signature, forged GUCs, incorrect signature, wrong-owner signature, missing database secret, API secret-table denial, API checkpoint denial, function SECURITY DEFINER, pinned search_path, and no PUBLIC EXECUTE. It does not replace independent review of actual live role ownership and privileges.

## 4. Queue and worker review

Inspect:
- Atomic claim query and `FOR UPDATE SKIP LOCKED` semantics.
- Lease token generation and fencing predicates on heartbeat, checkpoint save, progress, success, and failure.
- Stale lease recovery boundaries, attempts/max-attempts behavior, retry backoff, and cancellation precedence.
- Whether heartbeat operations can overlap or continue after lease loss; whether an old worker can write after a new worker reclaims a job.
- Checkpoint integrity, size bounds, stage allowlist, prompt/model provenance, and behavior when a checkpoint is malformed or incompatible.
- Worker shutdown behavior and recovery after SIGKILL, host termination, database disconnect, or provider timeout.
- Whether worker cross-workspace queue access is an intentional, documented privilege limited to the worker identity.

Automated evidence on PR #3 includes two concurrent worker LOGIN sessions, checkpoint persistence across stale-lease recovery, actual process kill/restart, deterministic remaining-stage completion, all four checkpoint writes, and fenced terminal success. Live provider completion is not yet evidenced.

## 5. API and project ownership review

Inspect `api/ai/jobs.ts`, `api/_lib/ai/ai-generation-jobs.ts`, and `api/_lib/ai/project-ownership.ts`:
- Principal derives from server-side authentication, not request body.
- Project manifest is read privately, schema-validated, exact ID matched, and workspace matched before enqueue.
- Missing, malformed, unreadable, or cross-workspace project manifests fail closed.
- Request size, brief fields, idempotency key, and model policy are bounded.
- Idempotency conflicts do not reveal another owner's job existence.
- GET and DELETE always scope by both workspace and owner.
- API SQL is covered by the actual least-privilege grants, including column-level UPDATE privileges.

## 6. Secret provisioning and rotation review

No real secret has been generated or provisioned by this implementation.

Before live enablement:
1. Owner generates a 32-byte random secret in a controlled secret manager.
2. Same bytes are configured as server-side `AI_TENANT_CONTEXT_SECRET` and stored in the database secret table using a privileged identity.
3. Verify mismatch/missing-secret behavior returns unavailable/fail-closed and never falls back to unsigned GUC authorization.
4. Document a coordinated rotation procedure, recovery operator, rollback behavior, and expected downtime.
5. Do not paste secrets into source control, chat, issue comments, workflow logs, or this review document.

Current mechanism uses one active key, not a dual-key overlap rotation. Reviewer should explicitly assess the operational risk and whether a versioned dual-key rotation is required before production.

## 7. Required review evidence

The independent reviewer should attach:
- Reviewed commit SHA and migration SHA.
- Actual role membership and privilege/catalog query results with secrets redacted.
- RLS enabled/forced and policy inventory.
- SECURITY DEFINER owner, search_path, EXECUTE grants, and schema CREATE privilege findings.
- Threat-model findings and severity.
- Any required remediation commits and exact-head test runs.
- Explicit verdict: APPROVE, APPROVE WITH CONDITIONS, or REQUEST CHANGES.

## 8. Current external gates (not represented as passed)

- Live Neon Auth two-principal/two-workspace UAT: not run.
- Private Blob provider round-trip: not run.
- Synthetic live Gemini provider acceptance: not run.
- YouTube/Canva OAuth and publishing acceptance: not run.
- Independent security review: not yet performed.

**Release disposition remains NOT PRODUCTION-READY until these gates are closed with evidence and owner approval.**


## Graceful shutdown and retry-policy review addendum — 16 December 2026

New implementation to inspect on PR #3:
- SIGTERM/SIGINT sets a process shutdown signal; active pipeline work receives an AbortSignal.
- A shutdown interruption is not treated as a provider/job failure. The worker does not release or terminalize the job; the fenced lease is intentionally left to expire and be recovered by a replacement worker.
- A post-pipeline shutdown fence must prevent a late provider result from being persisted as success after shutdown.
- Disposable PostgreSQL integration acceptance sends SIGTERM to an actual worker child process, verifies non-terminal job state and retained lease, expires the lease, then proves replacement-worker completion with the deterministic test-only provider.
- The broad PostgreSQL `08xxx` retry fallback has been removed. Review the explicit SQLSTATE allowlist against operational failure semantics; unlisted connection exceptions must fail closed.

Reviewer must verify the new process test genuinely observes SIGTERM shutdown (not SIGKILL), that heartbeat activity stops after shutdown, no terminal state is written by the old process, lease fencing remains intact, and replacement recovery completes exactly once. Exact-head CI is required before accepting this evidence.

**Status:** implementation committed; exact-head automated acceptance not yet verified. This addendum does not represent an independent review or live provider/production acceptance.


## MP4 worker shutdown addendum — 16 December 2026

MP4 worker now propagates SIGTERM/SIGINT into the active render AbortController and exits the active job path without terminalizing or releasing its lease. The lease is intentionally left to expire so another worker can recover it. Static contract tests check the shutdown branch and ensure it is separate from failed-job retry release.

**Evidence limitation:** unlike the AI worker's disposable PostgreSQL child-process SIGTERM acceptance, MP4 worker currently has static contract coverage only. A full child-process test would require an isolated Blob-backed runtime fixture; do not treat this as live shutdown acceptance.


## Automated acceptance evidence — 16 December 2026

Reviewed code SHA: `7537a2835178e076b385d480ca7deb59097033da`.

Exact-head workflows all passed:
- Edu3D CI #49806427486 — SUCCESS.
- Blender Real Render Acceptance #49806427322 — SUCCESS.
- MP4 Worker Image Acceptance #49806427305 — SUCCESS; image not published.

Disposable PostgreSQL process acceptance passed SIGTERM interruption without job finalization, lease recovery, and replacement-worker completion. This is automated evidence only, not an independent security review. MP4 worker shutdown has static contract coverage only; full Blob-backed process-level shutdown remains unverified.

Independent reviewer verdict remains outstanding. Live Neon Auth, Private Blob, Gemini, YouTube/Canva, secret provisioning/rotation, and production authorization remain open release gates.
