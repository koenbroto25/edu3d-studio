## MARATHON EXECUTION ADDENDUM — 16 DECEMBER 2026 (DURABLE AI RUNTIME AUDIT)

**Audited candidate:** PR #3, branch `feat/blender-real-render-acceptance`, exact head `fd7a6b7c150ab2f47441cfaf34d2c965142b212e`. PR #3 remains OPEN and UNMERGED; `main` is unchanged.

### Exact-head workflow evidence

- [Edu3D CI](https://github.com/koenbroto25/edu3d-studio/actions/runs/49750072180) — SUCCESS.
- [MP4 Worker Image Acceptance](https://github.com/koenbroto25/edu3d-studio/actions/runs/49750072206) — SUCCESS; image built/scanned, not published.
- [Blender Real Render Acceptance](https://github.com/koenbroto25/edu3d-studio/actions/runs/49750072193) — SUCCESS.

These results establish code/test acceptance for the exact docs-updated head. They do not close live Auth, RLS, private Blob, live Gemini, or durable AI runtime gates.

### Durable AI runtime — precise implementation status

**PARTIAL — NOT READY FOR PRODUCTION.** The SQL migration creates `ai_generation_jobs` and `ai_generation_stage_checkpoints`. Its disposable PostgreSQL acceptance script exercises idempotent insert, a sample `FOR UPDATE SKIP LOCKED` claim, checkpoint upsert, lease-owner predicates, stale-heartbeat requeue, and cancellation-versus-success fencing. The generation pipeline now emits each validated stage output via `onStageComplete` and can resume when prior stage values are explicitly supplied to a fresh orchestrator.

The current test does **not** yet prove two actual worker processes competing concurrently, a production repository abstraction, a running worker that executes the actual pipeline, or checkpoint loading from PostgreSQL after a process restart. The callback is a persistence seam, not durable persistence itself.

### Architecture decisions

1. PostgreSQL is the sole source of truth for AI job lifecycle, idempotency, leases, retry scheduling, cancellation, and stage checkpoints.
2. Private Blob stores private generated artifacts only. It must not become a second authoritative queue/job-state store.
3. Existing Blob-backed `/api/jobs` is a separate production-content task-DAG. Do not silently reuse it as the AI generation queue or create duplicate queue semantics.
4. The in-memory `UsageLedger` may remain a best-effort telemetry/cache/circuit optimization, but recovery and idempotency must never depend on it.
5. Gemini key rotation in PR #9 has a per-runtime in-memory cursor/cooldown. Global multi-instance round robin remains unimplemented until the cursor/health state is coordinated atomically through shared storage or a centralized gateway.

### Ordered implementation sprint

- **A. PostgreSQL repository:** parameterized transaction-based enqueue/get/list, hash-checked idempotency, atomic SKIP LOCKED claim, heartbeat, fenced checkpoint/finalize, cancel request, bounded retry/backoff, and stale lease recovery.
- **B. Dedicated AI worker:** long-running process/container entry point; poll/claim; heartbeat; load validated checkpoints from PostgreSQL; run only missing stages; persist each result before proceeding; abort on cancellation/lease loss; reject stale-worker writes.
- **C. AI Job API:** authenticated POST submit (202), GET status, POST cancel. Derive workspace and owner exclusively from verified server principal; never trust client tenant IDs. Bound request size; sanitize errors; return same job for identical idempotency key/request and 409 for key reuse with different request hash.
- **D. Acceptance:** two independent workers racing; duplicate submit across processes; restart after each stage; stale lease and stale commit; retry exhaustion/backoff; cancellation before/during/between stages; workspace A/B read/write/cancel denial.
- **E. Identity/RLS:** confirm Neon Auth identity-to-workspace context, then provision distinct non-owner, non-superuser, non-BYPASSRLS API/worker roles and table-specific ENABLE/FORCE RLS policies. Never use `edu3d_owner` for app or worker connections.
- **F. UI:** submit/poll/cancel against the durable job API and show queued, running, current stage, progress, retrying, failed, cancelled, and succeeded states. Keep the synchronous pipeline as an internal/test seam until cutover acceptance passes.

### Release boundary

No Production NeonDB migration/role change, Vercel deployment, worker-image publication, provider secret mutation, paid Gemini request, or external publishing was performed or authorized. PR #3 and the other feature PRs remain open. **Release disposition: NOT READY FOR PRODUCTION.**
