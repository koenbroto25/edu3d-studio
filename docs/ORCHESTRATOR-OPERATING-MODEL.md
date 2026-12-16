# Edu3D Autonomous Orchestrator — Operating Model

## Purpose
Use the real Edu3D backlog as a controlled pilot for automation. The orchestration kernel coordinates deterministic work; model output is advisory until code, tests, policy checks and evidence verify it.

## Six implementation stages
1. Contracts and durable state: versioned run/task schema, DAG dependencies, worker contracts, evidence, event semantics and a persistence adapter. The kernel exposes a RunStore adapter contract; production persistence is deliberately not enabled yet.
2. Gemini provider abstraction and key routing: inject providers; default CI/local worker is mock-only. GeminiKeyRouter rotates aliases, applies cooldown on quota/auth/transient failures, and returns a redacted health snapshot. Live calls remain disabled by policy.
3. Parallel execution: bounded concurrency (1–8), dependency scheduling, task timeouts, retry ceilings, cancellation checks, token budget enforcement, and terminal-state reporting.
4. Verification and repair: workers attach evidence; deterministic CI remains authoritative. Failed tasks are terminal after bounded retries; automated repair is a separately authorized worker/task and may not commit or merge by itself.
5. Real backlog pilot: exercise lanes A–F as mock/dry-run tasks first. Record outputs and evidence; only claim a lane passed when acceptance checks are green on one exact commit. No production data or paid API usage.
6. Approval-gated media/release: source rights, academic approval, provider budget, media QA and publication approvals are explicit gates. Rendering and publishing cannot start while any required gate is pending.

## Safety and repository policy
- No production DB/Blob mutation, Vercel deploy, paid Gemini request, secret provisioning, media rendering or external publication in the pilot.
- Persist key aliases only; never pass secret values to task input, logs, model prompts, snapshots or artifacts.
- Restrict worker file writes to declared relative allowlisted paths. Reject traversal and absolute paths.
- Parallel workers do not push to a shared branch. A single integrator reviews patchsets and commits.
- PR #10 remains draft/open/unmerged until owner approval.

## Current verified scope
The orchestration kernel and deterministic tests cover DAG validation, parallel scheduling, dependency release/blocking, concurrency bounds, retry ceilings, timeout signaling, cancellation, token budgets, worker registration, policy gates, Gemini key health/cooldown/redaction, and media approval gates. RunStore is an adapter contract, not a claim of production durability. CI must pass on the exact resulting commit before this work is called verified.
