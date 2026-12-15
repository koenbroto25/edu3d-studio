declare const process: { env: Record<string, string | undefined> };

/**
 * Gemini API key pool: project-aware round-robin scheduling.
 *
 * Owner-mandated requirement (docs/ROADMAP.md, "AI API key pool and
 * round-robin execution policy", 15 December 2026): the AI runtime must use
 * round-robin scheduling across the configured pool of Google AI Studio API
 * keys (owner reports 152 keys from ~140 distinct projects). Keys that belong
 * to the same Google project share project-level quota, so they must be
 * grouped into one quota domain and cooled down together on 429 responses.
 *
 * This module implements the scheduling core; `http.ts#fetchGemini` wires it
 * into the outbound provider request path. All identifiers used in telemetry,
 * snapshots, and events are non-secret: stable key IDs derived from the
 * environment variable name and non-secret project labels. Key material is
 * never included in any state that leaves this module.
 *
 * Environment contract (key values are secrets; `_PROJECT` labels are not):
 *   GOOGLE_API_KEY            = <secret>          single legacy key
 *   GOOGLE_API_KEY_1          = <secret>          numbered pool entry
 *   GOOGLE_API_KEY_1_PROJECT  = my-studio-project non-secret project label
 * A key without a `_PROJECT` label is assigned a solo quota domain, because
 * its real project grouping is unknown. Operators should label keys so
 * sibling keys from one project share a quota domain. The same secret value
 * configured twice is de-duplicated to one entry (it is one credential and
 * shares one quota).
 *
 * Failure semantics:
 *   429 / quota    -> cool down the key AND its project domain (all sibling
 *                     keys in that project become ineligible for the window),
 *                     then continue with the next eligible key.
 *   401 / 403      -> quarantine only the affected key (invalid credential).
 *                     Sibling keys stay eligible. Quarantine is not
 *                     auto-recovered; it is retained for observability and
 *                     cleared by reload/operator validation.
 *   5xx / network  -> bounded exponential backoff (with jitter) on the key
 *                     only. Implemented as a short per-key cooldown window
 *                     so request latency is never blocked by sleeping.
 *   cooldown expiry-> keys and project domains are re-admitted automatically.
 */

/** A discovered key with its non-secret identity metadata. */
export type GeminiKeyEntry = {
  /** Non-secret stable ID derived from the environment variable name. */
  id: string;
  /** Secret key material. Never logged, never included in snapshots. */
  key: string;
  /** Non-secret quota-domain label. Solo domain when grouping is unknown. */
  projectId: string;
};

export type GeminiPoolEventKind =
  | "success"
  | "quota"
  | "auth"
  | "transient"
  | "client-error"
  | "retry-exhausted"
  | "reload"
  | "pause"
  | "resume";

export type GeminiPoolEvent = {
  kind: GeminiPoolEventKind;
  at: number;
  keyId: string | null;
  projectId: string | null;
  model: string | null;
};

export type GeminiKeyState = "eligible" | "cooling" | "quarantined";

export type GeminiPoolSnapshot = {
  configured: number;
  eligible: number;
  cooling: number;
  quarantined: number;
  paused: boolean;
  distinctProjects: number;
  totalAttempts: number;
  totalSuccesses: number;
  retryExhausted: number;
  errors: { quota: number; auth: number; transient: number; client: number };
  requestsByProject: Record<string, number>;
  requestsByModel: Record<string, number>;
  keys: Array<{ id: string; projectId: string; state: GeminiKeyState; coolingForMs: number }>;
};

export type GeminiKeyPool = {
  /** Number of configured key records (eligible or not). */
  configuredSize(): number;
  /** Select the next eligible key, advancing the round-robin cursor. */
  acquire(now?: number): GeminiKeyEntry | null;
  /** True when the operator paused the pool. */
  isPaused(): boolean;
  pause(reason?: string, now?: number): void;
  resume(now?: number): void;
  /** Bounded per-request retry budget across keys. */
  maxAttempts(): number;
  /** Record a successful provider request on this key. */
  reportSuccess(keyId: string, meta?: { model?: string }, now?: number): void;
  /** Record HTTP 429: cool down the key and its whole project domain. */
  reportQuota(keyId: string, meta?: { model?: string }, now?: number): void;
  /** Record 401/403: quarantine this key only. */
  reportAuth(keyId: string, meta?: { model?: string }, now?: number): void;
  /** Record 5xx/network: bounded backoff on this key only. */
  reportTransient(keyId: string, meta?: { model?: string }, now?: number): void;
  /** Record a non-retryable 4xx (telemetry only). */
  reportClientError(keyId: string, meta?: { model?: string }, now?: number): void;
  /** Record that a request exhausted its bounded retry budget. */
  recordRetryExhausted(now?: number): void;
  /** Record that the shared pool was rebuilt from changed configuration. */
  noteReload(now?: number): void;
  /** Current entries (identity metadata plus secret material). */
  entries(): GeminiKeyEntry[];
  /** Health snapshot with non-secret data only. */
  snapshot(now?: number): GeminiPoolSnapshot;
  /** Recent telemetry events (redacted, ring buffer). */
  events(): GeminiPoolEvent[];
};

export type GeminiKeyPoolOptions = {
  keys?: GeminiKeyEntry[];
  quotaCooldownMs?: number;
  transientBackoffBaseMs?: number;
  transientBackoffMaxMs?: number;
  maxAttempts?: number;
  eventLogLimit?: number;
  paused?: boolean;
};

const DEFAULT_QUOTA_COOLDOWN_MS = 60_000;
const DEFAULT_BACKOFF_BASE_MS = 500;
const DEFAULT_BACKOFF_MAX_MS = 30_000;
const DEFAULT_EVENT_LOG_LIMIT = 128;
const DEFAULT_MAX_ATTEMPTS = 8;

function jitter(baseMs: number): number {
  return baseMs * (0.75 + Math.random() * 0.5);
}

/** Build a pool from explicit entries (tests and programmatic use). */
export function createGeminiKeyPool(options: GeminiKeyPoolOptions = {}): GeminiKeyPool {
  const quotaCooldownMs = options.quotaCooldownMs ?? DEFAULT_QUOTA_COOLDOWN_MS;
  const backoffBaseMs = options.transientBackoffBaseMs ?? DEFAULT_BACKOFF_BASE_MS;
  const backoffMaxMs = options.transientBackoffMaxMs ?? DEFAULT_BACKOFF_MAX_MS;
  const eventLogLimit = options.eventLogLimit ?? DEFAULT_EVENT_LOG_LIMIT;
  const attemptsBudget = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;

  type KeyState = {
    entry: GeminiKeyEntry;
    coolingUntil: number;
    transientFailures: number;
    quarantined: boolean;
    requests: number;
    errors: { quota: number; auth: number; transient: number; client: number };
  };

  type ProjectState = { coolingUntil: number; requests: number; quotaHits: number };

  const keyStates = new Map<string, KeyState>();
  const projects = new Map<string, ProjectState>();
  const requestsByModel = new Map<string, number>();
  const log: GeminiPoolEvent[] = [];
  let cursor = 0;
  let paused = options.paused ?? false;
  let totalAttempts = 0;
  let totalSuccesses = 0;
  let retryExhausted = 0;

  for (const entry of options.keys ?? []) {
    keyStates.set(entry.id, {
      entry,
      coolingUntil: 0,
      transientFailures: 0,
      quarantined: false,
      requests: 0,
      errors: { quota: 0, auth: 0, transient: 0, client: 0 }
    });
    if (!projects.has(entry.projectId)) {
      projects.set(entry.projectId, { coolingUntil: 0, requests: 0, quotaHits: 0 });
    }
  }

  function record(event: GeminiPoolEvent): void {
    log.push(event);
    if (log.length > eventLogLimit) log.splice(0, log.length - eventLogLimit);
  }

  function keyState(keyId: string): KeyState {
    const state = keyStates.get(keyId);
    if (!state) throw new Error("Unknown key id.");
    return state;
  }

  function projectState(projectId: string): ProjectState {
    let project = projects.get(projectId);
    if (!project) {
      project = { coolingUntil: 0, requests: 0, quotaHits: 0 };
      projects.set(projectId, project);
    }
    return project;
  }

  function eligibleAt(state: KeyState, now: number): boolean {
    if (state.quarantined) return false;
    if (state.coolingUntil > now) return false;
    const project = projects.get(state.entry.projectId);
    if (project && project.coolingUntil > now) return false;
    return true;
  }

  function keyStateLabel(state: KeyState, now: number): GeminiKeyState {
    if (state.quarantined) return "quarantined";
    if (!eligibleAt(state, now)) return "cooling";
    return "eligible";
  }

  function bumpModel(meta?: { model?: string }): void {
    const model = meta?.model;
    if (typeof model === "string" && model.length > 0) {
      requestsByModel.set(model, (requestsByModel.get(model) ?? 0) + 1);
    }
  }

  return {
    configuredSize() {
      return keyStates.size;
    },

    acquire(now = Date.now()) {
      const ids = [...keyStates.keys()];
      if (ids.length === 0 || paused) return null;
      for (let offset = 0; offset < ids.length; offset += 1) {
        const index = (cursor + offset) % ids.length;
        const id = ids[index];
        const state = keyStates.get(id);
        if (!state) continue;
        if (!eligibleAt(state, now)) continue;
        cursor = (index + 1) % ids.length;
        totalAttempts += 1;
        state.requests += 1;
        projectState(state.entry.projectId).requests += 1;
        return state.entry;
      }
      // Every configured key is cooling or quarantined (or the pool is paused).
      return null;
    },

    isPaused() {
      return paused;
    },

    pause(reason, now = Date.now()) {
      paused = true;
      record({ kind: "pause", at: now, keyId: null, projectId: null, model: reason ?? null });
    },

    resume(now = Date.now()) {
      paused = false;
      record({ kind: "resume", at: now, keyId: null, projectId: null, model: null });
    },

    maxAttempts() {
      return attemptsBudget;
    },

    reportSuccess(keyId, meta, now = Date.now()) {
      const state = keyState(keyId);
      state.transientFailures = 0;
      totalSuccesses += 1;
      bumpModel(meta);
      record({ kind: "success", at: now, keyId, projectId: state.entry.projectId, model: meta?.model ?? null });
    },

    reportQuota(keyId, meta, now = Date.now()) {
      const state = keyState(keyId);
      state.errors.quota += 1;
      state.coolingUntil = Math.max(state.coolingUntil, now + quotaCooldownMs);
      const project = projectState(state.entry.projectId);
      project.coolingUntil = Math.max(project.coolingUntil, now + quotaCooldownMs);
      project.quotaHits += 1;
      bumpModel(meta);
      record({ kind: "quota", at: now, keyId, projectId: state.entry.projectId, model: meta?.model ?? null });
    },

    reportAuth(keyId, meta, now = Date.now()) {
      const state = keyState(keyId);
      state.errors.auth += 1;
      state.quarantined = true;
      bumpModel(meta);
      record({ kind: "auth", at: now, keyId, projectId: state.entry.projectId, model: meta?.model ?? null });
    },

    reportTransient(keyId, meta, now = Date.now()) {
      const state = keyState(keyId);
      state.errors.transient += 1;
      state.transientFailures += 1;
      const rawBackoff = Math.min(
        backoffBaseMs * Math.pow(2, Math.min(state.transientFailures - 1, 10)),
        backoffMaxMs
      );
      state.coolingUntil = Math.max(state.coolingUntil, now + jitter(rawBackoff));
      bumpModel(meta);
      record({ kind: "transient", at: now, keyId, projectId: state.entry.projectId, model: meta?.model ?? null });
    },

    reportClientError(keyId, meta, now = Date.now()) {
      const state = keyState(keyId);
      state.errors.client += 1;
      bumpModel(meta);
      record({ kind: "client-error", at: now, keyId, projectId: state.entry.projectId, model: meta?.model ?? null });
    },

    recordRetryExhausted(now = Date.now()) {
      retryExhausted += 1;
      record({ kind: "retry-exhausted", at: now, keyId: null, projectId: null, model: null });
    },

    noteReload(now = Date.now()) {
      record({ kind: "reload", at: now, keyId: null, projectId: null, model: null });
    },

    entries() {
      return [...keyStates.values()].map((state) => state.entry);
    },

    snapshot(now = Date.now()) {
      const requestsByProject: Record<string, number> = {};
      for (const [projectId, project] of projects) {
        requestsByProject[projectId] = project.requests;
      }
      const byModel: Record<string, number> = {};
      for (const [model, count] of requestsByModel) {
        byModel[model] = count;
      }
      let eligible = 0;
      let cooling = 0;
      let quarantined = 0;
      const keys: GeminiPoolSnapshot["keys"] = [];
      for (const state of keyStates.values()) {
        const label = keyStateLabel(state, now);
        if (label === "eligible") eligible += 1;
        else if (label === "cooling") cooling += 1;
        else quarantined += 1;
        const effectiveCooling = Math.max(
          state.coolingUntil,
          projects.get(state.entry.projectId)?.coolingUntil ?? 0
        );
        keys.push({
          id: state.entry.id,
          projectId: state.entry.projectId,
          state: label,
          coolingForMs: Math.max(0, effectiveCooling - now)
        });
      }
      const errors = { quota: 0, auth: 0, transient: 0, client: 0 };
      for (const state of keyStates.values()) {
        errors.quota += state.errors.quota;
        errors.auth += state.errors.auth;
        errors.transient += state.errors.transient;
        errors.client += state.errors.client;
      }
      return {
        configured: keyStates.size,
        eligible,
        cooling,
        quarantined,
        paused,
        distinctProjects: projects.size,
        totalAttempts,
        totalSuccesses,
        retryExhausted,
        errors,
        requestsByProject,
        requestsByModel: byModel,
        keys
      };
    },

    events() {
      return log.map((event) => ({ ...event }));
    }
  };
}

/**
 * Shared pool --------------------------------------------------------------
 * The shared instance is rebuilt when the environment fingerprint changes so
 * tests and runtime secret rotation take effect immediately. Quarantine
 * state for surviving (id, value) key pairs is carried over on reload.
 */

const KEY_ENV_PATTERN = /^GOOGLE_API_KEY(?:_(\d+))?$/;
const PROJECT_ENV_SUFFIX = "_PROJECT";
const TUNING_ENV_NAMES = [
  "GEMINI_QUOTA_COOLDOWN_MS",
  "GEMINI_BACKOFF_BASE_MS",
  "GEMINI_BACKOFF_MAX_MS",
  "GEMINI_MAX_KEY_ATTEMPTS",
  "EDU3D_AI_KEYPOOL_PAUSED"
];

function sanitizeProjectLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!/^[A-Za-z0-9._:-]{1,64}$/.test(trimmed)) return "";
  return trimmed;
}

/**
 * Discover pool entries from `env`. Key values are secret; project labels
 * are operator-provided non-secret metadata. A key without a project label
 * gets a solo quota domain so unknown grouping is never assumed to be
 * independent quota. The same secret configured under two names is
 * de-duplicated: it is one credential and shares one quota.
 */
export function discoverGeminiKeyEntries(
  env: Record<string, string | undefined> = process.env
): GeminiKeyEntry[] {
  const discovered: Array<{ id: string; key: string; suffix: number; projectEnvName: string }> = [];
  for (const [name, value] of Object.entries(env)) {
    const match = name.match(KEY_ENV_PATTERN);
    if (!match || typeof value !== "string" || value.trim().length === 0) continue;
    const suffix = match[1] ? Number(match[1]) : 0;
    const projectEnvName = "GOOGLE_API_KEY" + (suffix === 0 ? "" : "_" + suffix) + PROJECT_ENV_SUFFIX;
    discovered.push({ id: "key-" + suffix, key: value.trim(), suffix, projectEnvName });
  }
  discovered.sort((a, b) => a.suffix - b.suffix);
  const seenSecrets = new Set<string>();
  const entries: GeminiKeyEntry[] = [];
  for (const found of discovered) {
    if (seenSecrets.has(found.key)) continue;
    seenSecrets.add(found.key);
    const label = sanitizeProjectLabel(String(env[found.projectEnvName] ?? ""));
    entries.push({ id: found.id, key: found.key, projectId: label || "solo:" + found.id });
  }
  return entries;
}

function envFingerprint(env: Record<string, string | undefined> = process.env): string {
  const parts: string[] = [];
  for (const [name, value] of Object.entries(env)) {
    if (KEY_ENV_PATTERN.test(name) || /^GOOGLE_API_KEY(?:_\d+)?_PROJECT$/.test(name)) {
      parts.push(name + "=" + String(value ?? ""));
    }
  }
  for (const name of TUNING_ENV_NAMES) {
    parts.push(name + "=" + String(env[name] ?? ""));
  }
  parts.sort();
  return parts.join("|");
}

function readPositiveEnvNumber(name: string, fallback: number): number {
  const raw = Number(process.env[name]);
  if (Number.isFinite(raw) && raw > 0) return Math.floor(raw);
  return fallback;
}

let shared: { pool: GeminiKeyPool; fingerprint: string } | null = null;

/**
 * Get (or rebuild) the process-wide pool. Rebuilds when the environment
 * fingerprint changed so secret rotation, project labels, tuning, and the
 * pause switch apply without a restart. Quarantine state of surviving keys
 * (same env name and same secret value) is retained across the rebuild.
 */
export function getSharedGeminiKeyPool(): GeminiKeyPool {
  const fingerprint = envFingerprint();
  if (shared && shared.fingerprint === fingerprint) {
    return shared.pool;
  }
  const previous = shared?.pool ?? null;
  const pool = createGeminiKeyPool({
    keys: discoverGeminiKeyEntries(),
    quotaCooldownMs: readPositiveEnvNumber("GEMINI_QUOTA_COOLDOWN_MS", DEFAULT_QUOTA_COOLDOWN_MS),
    transientBackoffBaseMs: readPositiveEnvNumber("GEMINI_BACKOFF_BASE_MS", DEFAULT_BACKOFF_BASE_MS),
    transientBackoffMaxMs: readPositiveEnvNumber("GEMINI_BACKOFF_MAX_MS", DEFAULT_BACKOFF_MAX_MS),
    maxAttempts: readPositiveEnvNumber("GEMINI_MAX_KEY_ATTEMPTS", DEFAULT_MAX_ATTEMPTS)
  });
  if (previous) {
    // Carry over quarantine for keys that survived the reload unchanged.
    const survivors = new Map(previous.entries().map((entry) => [entry.id + "\u0000" + entry.key, entry.id]));
    const quarantinedIds = new Set(
      previous.snapshot().keys.filter((key) => key.state === "quarantined").map((key) => key.id)
    );
    for (const entry of pool.entries()) {
      const survivorId = survivors.get(entry.id + "\u0000" + entry.key);
      if (survivorId && quarantinedIds.has(survivorId)) {
        pool.reportAuth(entry.id, {}, Date.now());
      }
    }
    pool.noteReload(Date.now());
  }
  if (String(process.env.EDU3D_AI_KEYPOOL_PAUSED ?? "").trim().toLowerCase() === "true") {
    pool.pause("operator");
  }
  shared = { pool, fingerprint };
  return pool;
}

/** Reset the shared pool (test/operations helper; health state is dropped). */
export function resetSharedGeminiKeyPool(): void {
  shared = null;
}
