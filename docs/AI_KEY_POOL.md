# Gemini API Key Pool — Configuration and Operations

Status: **IMPLEMENTED / TESTED** (unit and mocked integration tests; no live
credential validation performed — see "Owner actions").

Implementation: `api/_lib/gemini-key-pool.ts` (pool) and `api/_lib/http.ts`
(`fetchGemini` request path). Tests: `api/_lib/gemini-key-pool.test.mjs` and
`api/_lib/http.test.mjs`. Policy source: `docs/ROADMAP.md`, "AI API key pool
and round-robin execution policy" (owner-mandated, 15 December 2026).

## 1. What this is

**Runtime scope:** the shared pool is a process-wide singleton, not a distributed singleton. Its cursor, cooldowns, quarantine, telemetry, and metrics are held in memory by each Node.js runtime. This gives atomic scheduling among concurrent requests handled by the same instance, but separate Vercel/serverless instances do not share state. Global fairness, cross-instance quota cooldown, and durable telemetry require a shared coordinator and are not claimed by this implementation.

The AI runtime schedules every outbound Gemini request through a
project-aware round-robin key pool. This is not a naive per-request rotation:

- **Round-robin** over all eligible keys with a stable, concurrency-safe
  cursor, so load spreads evenly instead of hammering one key.
- **Project quota domains.** Keys that belong to the same Google AI Studio
  project share that project's quota. On a 429 response, the whole project
  domain (every sibling key) is cooled down for the window, and scheduling
  continues on a different project. 152 keys do not mean 152 independent
  quota pools; grouping comes from configured metadata.
- **Key quarantine.** 401/403 responses quarantine only the offending key
  (its credential is invalid). Sibling keys stay in rotation. Quarantine is
  sticky: it is kept for observability and cleared by configuration reload
  or operator validation — it is never silently deleted.
- **Transient backoff.** 5xx and network failures apply bounded exponential
  backoff with jitter to the affected key only. Backoff is implemented as a
  short cooldown window, so a request never sleeps; latency stays bounded.
- **Automatic recovery.** Cooled-down keys and project domains are
  re-admitted automatically when their window expires.
- **Bounded retry budget.** A single request tries at most
  `GEMINI_MAX_KEY_ATTEMPTS` keys (default 8), then surfaces the last provider
  response or error. Non-retryable client errors (e.g. 400) are returned
  immediately and never retried.

## 2. Environment configuration

Key values are **secrets**. Project labels are **non-secret metadata**.

```
# Numbered pool entries (GOOGLE_API_KEY_N). The unsuffixed GOOGLE_API_KEY is
# also discovered and sorted first.
GOOGLE_API_KEY_1=<secret>
GOOGLE_API_KEY_1_PROJECT=ai-studio-project-a    # non-secret quota-domain label
GOOGLE_API_KEY_2=<secret>
GOOGLE_API_KEY_2_PROJECT=ai-studio-project-a    # sibling key: same quota domain
GOOGLE_API_KEY_3=<secret>                        # no label -> solo quota domain
```

Rules:

- A key without a `_PROJECT` label is assigned a solo quota domain. Unknown
  grouping is never assumed to be independent quota, but it also cannot be
  assumed shared; label keys whenever project identity is known.
- Labels must match `[A-Za-z0-9._:-]{1,64}`. Anything else is ignored and the
  key falls back to a solo domain.
- The same secret value configured under two names is de-duplicated to one
  pool entry: one credential, one quota.
- Empty values are ignored; missing numbers do not block later entries.

Optional tuning (positive integers, milliseconds; defaults in parentheses):

```
GEMINI_QUOTA_COOLDOWN_MS=60000   # 429 cooldown for a key and its project domain
GEMINI_BACKOFF_BASE_MS=500       # first transient backoff step
GEMINI_BACKOFF_MAX_MS=30000      # backoff ceiling
GEMINI_MAX_KEY_ATTEMPTS=8        # bounded per-request retry budget
EDU3D_AI_KEYPOOL_PAUSED=false    # build-time operator pause switch
```

All of these participate in the configuration fingerprint: changing any of
them (or any key/label) rebuilds the pool on the next request without a
restart. Quarantine state of surviving keys (same variable name, same value)
is carried across the reload; cooldowns are not (they are short and
time-bounded by design).

## 3. Observability

`pool.snapshot()` exposes non-secret health metrics only:

- `configured / eligible / cooling / quarantined` key counts,
  `distinctProjects`, `paused`.
- `requestsByProject`, `requestsByModel`, `totalAttempts`,
  `totalSuccesses`, `retryExhausted`.
- `errors: { quota, auth, transient, client }`.
- Per-key: non-secret id, project label, state, remaining cooldown ms.

`pool.events()` returns a bounded ring buffer of telemetry events (success,
quota, auth, transient, client-error, retry-exhausted, reload, pause,
resume) containing non-secret key ids, project labels, and model names only.

Redaction guarantees (tested): snapshots, events, and error messages never
contain key material, authorization headers, or raw learner prompts. Key
identity is always the derived id (`key-1`, `key-2`, ...), never the value.

## 4. Operator pause / resume

- `EDU3D_AI_KEYPOOL_PAUSED=true` builds the pool paused; requests fail fast
  with "Gemini key pool is paused by the operator."
- Programmatic `pool.pause(reason)` / `pool.resume()` is available to future
  admin tooling; the pause/resume events are recorded in telemetry.

## 5. Test evidence

`api/_lib/gemini-key-pool.test.mjs` covers the roadmap acceptance criteria:

1. Deterministic round-robin distribution at 152-key scale, plus concurrent
   acquisition fairness (cursor advances atomically, no double-select).
2. Same-project keys grouped for quota cooldown (sibling skipped while its
   project cools, was never contacted itself).
3. 429 moves work to a different project without retrying sibling keys of
   the exhausted project.
4. 401 quarantines only the affected key; same-project sibling remains
   usable.
5. Automatic cooldown re-admission, bounded retry budget (8 attempts with 10
   configured keys), retry exhaustion counting, empty-pool and
   all-keys-ineligible failure modes, network-failure backoff bounds.
6. Snapshots and events never contain key material (JSON scan assertions).
7. 152-key / 140-project mocked integration: quota error switches to
   another project; 152 sequential requests use each key exactly once.
8. Plus: operator pause/resume, `EDU3D_AI_KEYPOOL_PAUSED`, safe reload with
   quarantine carry-over, duplicate-secret de-duplication, solo-domain
   fallback for unlabeled or invalid labels.

Run: `npm test` (included in the `api/_lib/*.test.mjs` glob). No live keys
are required in CI; all provider responses are mocked.

## 6. Owner actions (cannot be done from the repository)

1. Configure the real 152-key pool in the deployment secret store, using
   `GOOGLE_API_KEY_N` plus `GOOGLE_API_KEY_N_PROJECT` labels reflecting the
   actual AI Studio project grouping. Never paste keys into chat, issues, or
   commits.
2. Verify label correctness in Google AI Studio (which key belongs to which
   project) so quota domains match reality.
3. Optional live validation run in an isolated environment (not production):
   confirm the health snapshot reports configured=152 and the expected
   project count, and that a deliberate 429 cools the right domain.
4. Decide the production values for the tuning variables above.

Live validation is deliberately NOT performed by CI: it requires real
credentials and must stay an operator-side action.
