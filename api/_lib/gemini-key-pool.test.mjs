import test from "node:test";
import assert from "node:assert/strict";
import {
  createGeminiKeyPool,
  discoverGeminiKeyEntries,
  getSharedGeminiKeyPool,
  resetSharedGeminiKeyPool
} from "./gemini-key-pool.ts";
import { fetchGemini } from "./http.ts";

// Every test that mutates pool-related environment variables must restore
// the original state and reset the shared pool so ordering/pollution can not
// leak between tests.
const POOL_ENV_PATTERN = /^GOOGLE_API_KEY(?:_\d+)?(_PROJECT)?$/;
const TUNING_ENV_NAMES = [
  "GEMINI_QUOTA_COOLDOWN_MS",
  "GEMINI_BACKOFF_BASE_MS",
  "GEMINI_BACKOFF_MAX_MS",
  "GEMINI_MAX_KEY_ATTEMPTS",
  "EDU3D_AI_KEYPOOL_PAUSED"
];

function snapshotPoolEnv() {
  const saved = {};
  for (const name of Object.keys(process.env)) {
    if (POOL_ENV_PATTERN.test(name) || TUNING_ENV_NAMES.includes(name)) {
      saved[name] = process.env[name];
    }
  }
  return saved;
}

function clearPoolEnv() {
  for (const name of Object.keys(process.env)) {
    if (POOL_ENV_PATTERN.test(name) || TUNING_ENV_NAMES.includes(name)) {
      delete process.env[name];
    }
  }
}

function restorePoolEnv(saved) {
  for (const name of Object.keys(saved)) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
}

function withPoolEnv(overrides, fn) {
  const saved = snapshotPoolEnv();
  return (async () => {
    clearPoolEnv();
    resetSharedGeminiKeyPool();
    for (const [name, value] of Object.entries(overrides)) {
      process.env[name] = value;
    }
    try {
      return await fn();
    } finally {
      restorePoolEnv(saved);
      resetSharedGeminiKeyPool();
    }
  })();
}

function syntheticEntries(count) {
  return Array.from({ length: count }, (_unused, index) => ({
    id: "key-" + (index + 1),
    key: "synthetic-secret-" + (index + 1),
    projectId: "solo:key-" + (index + 1)
  }));
}

// ---------------------------------------------------------------------------
// AI-KEY-POOL criterion 1: deterministic round-robin distribution across
// eligible keys, including concurrent cursor advancement.
// ---------------------------------------------------------------------------

test("round robin distributes every eligible key exactly evenly at 152-key scale", () => {
  const pool = createGeminiKeyPool({ keys: syntheticEntries(152) });
  const counts = new Map();
  const ROUNDS = 3;
  for (let i = 0; i < 152 * ROUNDS; i += 1) {
    const entry = pool.acquire(1000);
    assert.ok(entry, "an eligible key must always be returned");
    counts.set(entry.id, (counts.get(entry.id) ?? 0) + 1);
  }
  assert.equal(counts.size, 152);
  for (const count of counts.values()) assert.equal(count, ROUNDS);
});

test("round robin order is deterministic and cycles in key order", () => {
  const pool = createGeminiKeyPool({ keys: syntheticEntries(4) });
  const order = [pool.acquire(1), pool.acquire(1), pool.acquire(1), pool.acquire(1), pool.acquire(1)];
  assert.deepEqual(order.map((entry) => entry?.id), ["key-1", "key-2", "key-3", "key-4", "key-1"]);
});

test("concurrent acquisitions never double-select a key: cursor advances atomically", async () => {
  const KEYS = 10;
  const WORKERS = 40;
  const ACQUIRES_PER_WORKER = 5;
  const pool = createGeminiKeyPool({ keys: syntheticEntries(KEYS) });
  const counts = new Map();
  const worker = async () => {
    for (let i = 0; i < ACQUIRES_PER_WORKER; i += 1) {
      const entry = pool.acquire(1000);
      assert.ok(entry);
      counts.set(entry.id, (counts.get(entry.id) ?? 0) + 1);
      await Promise.resolve(); // interleave workers like concurrent requests
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
  assert.equal(counts.size, KEYS);
  const total = WORKERS * ACQUIRES_PER_WORKER;
  for (const count of counts.values()) {
    assert.ok(count === total / KEYS, `key used ${count} times, expected ${total / KEYS}`);
  }
});

// ---------------------------------------------------------------------------
// AI-KEY-POOL criterion 2: keys sharing a project are grouped for quota
// cooldown and are not treated as independent quota pools.
// ---------------------------------------------------------------------------

test("429 on one key cools down sibling keys of the same project", () => {
  const pool = createGeminiKeyPool({
    keys: [
      { id: "key-1", key: "alpha-one-secret", projectId: "studio-alpha" },
      { id: "key-2", key: "alpha-two-secret", projectId: "studio-alpha" },
      { id: "key-3", key: "beta-one-secret", projectId: "studio-beta" }
    ]
  });
  const first = pool.acquire(1000);
  assert.equal(first?.id, "key-1");
  pool.reportQuota("key-1", {}, 1000);
  // Sibling key-2 was never asked, but shares the project quota domain.
  const next = pool.acquire(1100);
  assert.equal(next?.id, "key-3");
  const snap = pool.snapshot(1100);
  assert.equal(snap.configured, 3);
  assert.equal(snap.cooling, 2);
  assert.equal(snap.eligible, 1);
  assert.equal(snap.distinctProjects, 2);
  assert.equal(snap.requestsByProject["studio-alpha"], 1);
  assert.equal(snap.requestsByProject["studio-beta"], 1);
});

test("quota cooldown expiry automatically re-admits the project domain", () => {
  const pool = createGeminiKeyPool({
    keys: [
      { id: "key-1", key: "alpha-one-secret", projectId: "studio-alpha" },
      { id: "key-2", key: "beta-one-secret", projectId: "studio-beta" }
    ],
    quotaCooldownMs: 60_000
  });
  pool.reportQuota("key-1", {}, 1000);
  assert.equal(pool.acquire(30_000)?.id, "key-2");
  assert.equal(pool.acquire(60_999)?.id, "key-2");
  // Cooldown was scheduled for 1000 + 60000 = 61000; at 61000 the key and
  // its project domain are eligible again.
  assert.equal(pool.acquire(61_000)?.id, "key-1");
  const snap = pool.snapshot(61_000);
  assert.equal(snap.cooling, 0);
  assert.equal(snap.eligible, 2);
});

// ---------------------------------------------------------------------------
// AI-KEY-POOL criterion 3: 429 moves work to a different eligible project
// without repeatedly retrying sibling keys of the exhausted project.
// ---------------------------------------------------------------------------

test("fetchGemini skips sibling keys of an exhausted project and succeeds elsewhere", async () => {
  await withPoolEnv(
    {
      GOOGLE_API_KEY_1: "alpha-one-secret",
      GOOGLE_API_KEY_1_PROJECT: "studio-alpha",
      GOOGLE_API_KEY_2: "alpha-two-secret",
      GOOGLE_API_KEY_2_PROJECT: "studio-alpha",
      GOOGLE_API_KEY_3: "beta-one-secret",
      GOOGLE_API_KEY_3_PROJECT: "studio-beta"
    },
    async () => {
      const originalFetch = globalThis.fetch;
      const usedKeys = [];
      try {
        globalThis.fetch = async (_input, init) => {
          const key = new Headers(init?.headers).get("x-goog-api-key");
          usedKeys.push(key);
          return key === "alpha-one-secret"
            ? new Response("quota", { status: 429 })
            : new Response("ok", { status: 200 });
        };
        const response = await fetchGemini(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          { method: "POST" }
        );
        assert.equal(response.status, 200);
        // The sibling alpha key must never be retried: quota is shared.
        assert.deepEqual(usedKeys, ["alpha-one-secret", "beta-one-secret"]);
        const pool = getSharedGeminiKeyPool();
        const snap = pool.snapshot(Date.now());
        assert.equal(snap.errors.quota, 1);
        assert.equal(snap.eligible, 1); // both alpha keys cooling, beta eligible
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
  );
});

// ---------------------------------------------------------------------------
// AI-KEY-POOL criterion 4: authentication failures quarantine only the
// affected key; sibling keys from the same project stay eligible.
// ---------------------------------------------------------------------------

test("401 quarantines only the affected key and the same-project sibling remains usable", async () => {
  await withPoolEnv(
    {
      GOOGLE_API_KEY_1: "broken-secret",
      GOOGLE_API_KEY_1_PROJECT: "studio-alpha",
      GOOGLE_API_KEY_2: "healthy-sibling-secret",
      GOOGLE_API_KEY_2_PROJECT: "studio-alpha"
    },
    async () => {
      const originalFetch = globalThis.fetch;
      const usedKeys = [];
      try {
        globalThis.fetch = async (_input, init) => {
          const key = new Headers(init?.headers).get("x-goog-api-key");
          usedKeys.push(key);
          return key === "broken-secret"
            ? new Response("unauthorized", { status: 401 })
            : new Response("ok", { status: 200 });
        };
        const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
        assert.equal(response.status, 200);
        assert.deepEqual(usedKeys, ["broken-secret", "healthy-sibling-secret"]);
        const snap = getSharedGeminiKeyPool().snapshot(Date.now());
        const broken = snap.keys.find((key) => key.id === "key-1");
        const sibling = snap.keys.find((key) => key.id === "key-2");
        assert.equal(broken?.state, "quarantined");
        assert.equal(sibling?.state, "eligible");
        assert.equal(snap.quarantined, 1);

        // Quarantine is sticky: the next request must not select key-1 again.
        usedKeys.length = 0;
        const second = await fetchGemini("https://example.test/gemini", { method: "GET" });
        assert.equal(second.status, 200);
        assert.equal(usedKeys[0], "healthy-sibling-secret");
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
  );
});

// ---------------------------------------------------------------------------
// AI-KEY-POOL criterion 5: bounded retries, retry exhaustion, and safe
// handling of an empty / fully-ineligible pool.
// ---------------------------------------------------------------------------

test("retry budget is bounded by maxAttempts even with many configured keys", async () => {
  const overrides = {};
  for (let i = 1; i <= 10; i += 1) {
    overrides["GOOGLE_API_KEY_" + i] = "always-quota-secret-" + i;
  }
  await withPoolEnv(overrides, async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    try {
      globalThis.fetch = async () => {
        calls += 1;
        return new Response("quota", { status: 429 });
      };
      const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
      assert.equal(response.status, 429);
      assert.equal(calls, 8); // default bounded budget, not all 10 keys
      const snap = getSharedGeminiKeyPool().snapshot(Date.now());
      assert.equal(snap.errors.quota, 8);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

test("small pools stop when every key is cooling and count retry exhaustion", async () => {
  await withPoolEnv(
    { GOOGLE_API_KEY_1: "quota-a", GOOGLE_API_KEY_2: "quota-b" },
    async () => {
      const originalFetch = globalThis.fetch;
      let calls = 0;
      try {
        globalThis.fetch = async () => {
          calls += 1;
          return new Response("quota", { status: 429 });
        };
        const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
        assert.equal(response.status, 429);
        assert.equal(calls, 2);
        const pool = getSharedGeminiKeyPool();
        assert.equal(pool.snapshot(Date.now()).retryExhausted, 1);
        // Next request finds no eligible key and surfaces a clear error.
        calls = 0;
        await assert.rejects(
          fetchGemini("https://example.test/gemini", { method: "GET" }),
          /No eligible Google API keys are currently available\./
        );
        assert.equal(calls, 0);
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
  );
});

test("an empty key pool fails closed with a clear configuration error", async () => {
  await withPoolEnv({}, async () => {
    await assert.rejects(
      fetchGemini("https://example.test/gemini", { method: "GET" }),
      /No Google API keys are configured\./
    );
  });
});

test("network failures trigger bounded per-key backoff and are reported as transient", async () => {
  await withPoolEnv(
    { GOOGLE_API_KEY_1: "net-a", GOOGLE_API_KEY_2: "net-b" },
    async () => {
      const originalFetch = globalThis.fetch;
      let calls = 0;
      try {
        globalThis.fetch = async () => {
          calls += 1;
          throw new Error("simulated network failure");
        };
        await assert.rejects(
          fetchGemini("https://example.test/gemini", { method: "GET" }),
          /simulated network failure/
        );
        assert.equal(calls, 2);
        const snap = getSharedGeminiKeyPool().snapshot(Date.now());
        assert.equal(snap.errors.transient, 2);
        // Backoff is applied as a cooldown window (jittered, never sleeping).
        const cooling = snap.keys.map((key) => key.coolingForMs);
        assert.ok(cooling.every((ms) => ms > 0 && ms <= 30_000));
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
  );
});

// ---------------------------------------------------------------------------
// AI-KEY-POOL criterion 6: logs, snapshots, and telemetry never contain key
// material.
// ---------------------------------------------------------------------------

test("snapshots and events never contain key material", async () => {
  await withPoolEnv(
    {
      GOOGLE_API_KEY_1: "TOP-SECRET-ALPHA",
      GOOGLE_API_KEY_2: "TOP-SECRET-BETA"
    },
    async () => {
      const originalFetch = globalThis.fetch;
      try {
        globalThis.fetch = async () => new Response("quota", { status: 429 });
        await fetchGemini("https://example.test/gemini", { method: "GET" });
        const pool = getSharedGeminiKeyPool();
        const snapJson = JSON.stringify(pool.snapshot(Date.now()));
        const eventsJson = JSON.stringify(pool.events());
        assert.ok(!snapJson.includes("TOP-SECRET"), "snapshot must not contain key material");
        assert.ok(!eventsJson.includes("TOP-SECRET"), "events must not contain key material");
        assert.ok(snapJson.includes("key-1"), "snapshot uses non-secret key ids");
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
  );
});

// ---------------------------------------------------------------------------
// AI-KEY-POOL criterion 7: mocked integration with 152 keys across ~140
// projects, synthetic metadata, no live secret values.
// ---------------------------------------------------------------------------

test("152-key pool over 140 projects serves requests and skips cooled projects at scale", async () => {
  const overrides = {};
  // 128 solo projects for keys 1..128, then 24 keys sharing projects p129..p140.
  for (let i = 1; i <= 128; i += 1) {
    overrides["GOOGLE_API_KEY_" + i] = "scale-secret-" + i;
    overrides["GOOGLE_API_KEY_" + i + "_PROJECT"] = "studio-" + i;
  }
  for (let i = 129; i <= 152; i += 1) {
    const sharedProject = "studio-" + (128 + Math.ceil((i - 128) / 2));
    overrides["GOOGLE_API_KEY_" + i] = "scale-secret-" + i;
    overrides["GOOGLE_API_KEY_" + i + "_PROJECT"] = sharedProject;
  }
  await withPoolEnv(overrides, async () => {
    const pool = getSharedGeminiKeyPool();
    assert.equal(pool.configuredSize(), 152);
    assert.equal(pool.snapshot(Date.now()).distinctProjects, 140);

    const originalFetch = globalThis.fetch;
    const usedKeys = [];
    try {
      // First request: quota error on studio-1, must switch to another project.
      globalThis.fetch = async (_input, init) => {
        const key = new Headers(init?.headers).get("x-goog-api-key");
        usedKeys.push(key);
        return key === "scale-secret-1"
          ? new Response("quota", { status: 429 })
          : new Response("ok", { status: 200 });
      };
      const response = await fetchGemini(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        { method: "POST" }
      );
      assert.equal(response.status, 200);
      assert.equal(usedKeys.length, 2);
      assert.notEqual(usedKeys[1], "scale-secret-1");

      const snap = pool.snapshot(Date.now());
      assert.equal(snap.configured, 152);
      assert.equal(snap.quarantined, 0);
      // Only studio-1 is cooling; the other 139 projects stayed eligible.
      const coolingKeys = snap.keys.filter((key) => key.state === "cooling");
      assert.equal(coolingKeys.length, 1);
      assert.equal(coolingKeys[0]?.projectId, "studio-1");
      assert.equal(snap.requestsByModel["gemini-2.5-flash"], 2);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

test("round robin serves 152 sequential requests with exactly one use per key", async () => {
  const overrides = {};
  for (let i = 1; i <= 152; i += 1) {
    overrides["GOOGLE_API_KEY_" + i] = "cycle-secret-" + i;
    overrides["GOOGLE_API_KEY_" + i + "_PROJECT"] = "cycle-studio-" + ((i - 1) % 140 + 1);
  }
  await withPoolEnv(overrides, async () => {
    const originalFetch = globalThis.fetch;
    const counts = new Map();
    try {
      globalThis.fetch = async (_input, init) => {
        const key = new Headers(init?.headers).get("x-goog-api-key");
        counts.set(key, (counts.get(key) ?? 0) + 1);
        return new Response("ok", { status: 200 });
      };
      for (let i = 0; i < 152; i += 1) {
        const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
        assert.equal(response.status, 200);
      }
      assert.equal(counts.size, 152);
      for (const count of counts.values()) assert.equal(count, 1);
      assert.equal(getSharedGeminiKeyPool().snapshot(Date.now()).totalSuccesses, 152);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

// ---------------------------------------------------------------------------
// Operator controls, safe reload, and discovery hygiene.
// ---------------------------------------------------------------------------

test("operator pause stops acquisition and resume restores round robin", async () => {
  await withPoolEnv({ GOOGLE_API_KEY_1: "pause-secret" }, async () => {
    const pool = getSharedGeminiKeyPool();
    assert.equal(pool.acquire(1000)?.id, "key-1");
    pool.pause("maintenance", 1100);
    assert.equal(pool.isPaused(), true);
    assert.equal(pool.acquire(1200), null);
    pool.resume(1300);
    assert.equal(pool.acquire(1400)?.id, "key-1");
  });
});

test("EDU3D_AI_KEYPOOL_PAUSED builds the shared pool in the paused state", async () => {
  await withPoolEnv(
    { GOOGLE_API_KEY_1: "paused-pool-secret", EDU3D_AI_KEYPOOL_PAUSED: "true" },
    async () => {
      const pool = getSharedGeminiKeyPool();
      assert.equal(pool.isPaused(), true);
      const originalFetch = globalThis.fetch;
      let calls = 0;
      try {
        globalThis.fetch = async () => {
          calls += 1;
          return new Response("ok", { status: 200 });
        };
        await assert.rejects(
          fetchGemini("https://example.test/gemini", { method: "GET" }),
          /paused by the operator/
        );
        assert.equal(calls, 0);
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
  );
});

test("safe reload keeps quarantine for surviving keys and admits new keys", async () => {
  const saved = snapshotPoolEnv();
  const originalFetch = globalThis.fetch;
  try {
    clearPoolEnv();
    resetSharedGeminiKeyPool();
    process.env.GOOGLE_API_KEY_1 = "reload-a";
    process.env.GOOGLE_API_KEY_2 = "reload-b";
    globalThis.fetch = async (_input, init) => {
      const key = new Headers(init?.headers).get("x-goog-api-key");
      return key === "reload-a"
        ? new Response("unauthorized", { status: 401 })
        : new Response("ok", { status: 200 });
    };
    const response = await fetchGemini("https://example.test/gemini", { method: "GET" });
    assert.equal(response.status, 200);

    // Rotate configuration: add a third key. The fingerprint change
    // rebuilds the shared pool, but key-1 (same env name, same value)
    // must keep its quarantine state across the reload.
    process.env.GOOGLE_API_KEY_3 = "reload-c";
    const pool = getSharedGeminiKeyPool();
    const snap = pool.snapshot(Date.now());
    assert.equal(snap.configured, 3);
    assert.equal(snap.quarantined, 1);
    const quarantined = snap.keys.find((key) => key.state === "quarantined");
    assert.equal(quarantined?.id, "key-1");
    assert.ok(pool.events().some((event) => event.kind === "reload"));
    // New key participates in round robin; quarantined key is skipped.
    const ids = [pool.acquire(1000)?.id, pool.acquire(1000)?.id];
    assert.ok(!ids.includes("key-1"));
  } finally {
    globalThis.fetch = originalFetch;
    restorePoolEnv(saved);
    resetSharedGeminiKeyPool();
  }
});

test("duplicate secret values are de-duplicated into one pool entry", () => {
  const saved = snapshotPoolEnv();
  try {
    clearPoolEnv();
    process.env.GOOGLE_API_KEY_1 = "same-secret";
    process.env.GOOGLE_API_KEY_2 = "same-secret";
    process.env.GOOGLE_API_KEY = "same-secret";
    const entries = discoverGeminiKeyEntries();
    assert.equal(entries.length, 1);
    assert.equal(entries[0]?.id, "key-0"); // unsuffixed name wins by numeric order
  } finally {
    restorePoolEnv(saved);
  }
});

test("discovery assigns solo domains to unlabeled keys and honors project labels", () => {
  const saved = snapshotPoolEnv();
  try {
    clearPoolEnv();
    process.env.GOOGLE_API_KEY_1 = "secret-one";
    process.env.GOOGLE_API_KEY_2 = "secret-two";
    process.env.GOOGLE_API_KEY_2_PROJECT = "studio-two";
    process.env.GOOGLE_API_KEY_3 = "secret-three";
    process.env.GOOGLE_API_KEY_3_PROJECT = "not a valid label!"; // rejected: unsafe chars
    const entries = discoverGeminiKeyEntries();
    assert.equal(entries.length, 3);
    assert.equal(entries[0]?.projectId, "solo:key-1");
    assert.equal(entries[1]?.projectId, "studio-two");
    assert.equal(entries[2]?.projectId, "solo:key-3");
  } finally {
    restorePoolEnv(saved);
  }
});

test("backoff grows exponentially per consecutive transient failure and caps at max", () => {
  const pool = createGeminiKeyPool({
    keys: [
      { id: "key-1", key: "transient-secret", projectId: "studio-t" },
      { id: "key-2", key: "other-secret", projectId: "studio-u" }
    ],
    transientBackoffBaseMs: 100,
    transientBackoffMaxMs: 5_000
  });
  pool.reportTransient("key-1", {}, 0);
  const first = pool.snapshot(0).keys.find((key) => key.id === "key-1")?.coolingForMs ?? 0;
  pool.reportTransient("key-1", {}, 1000);
  const second = pool.snapshot(1000).keys.find((key) => key.id === "key-1")?.coolingForMs ?? 0;
  pool.reportTransient("key-1", {}, 2000);
  pool.reportTransient("key-1", {}, 3000);
  pool.reportTransient("key-1", {}, 4000);
  pool.reportTransient("key-1", {}, 5000);
  const capped = pool.snapshot(5000).keys.find((key) => key.id === "key-1")?.coolingForMs ?? 0;
  // Jitter keeps windows in [0.75x, 1.25x] of the exponential schedule.
  assert.ok(first > 70 && first < 130, "first backoff ~100ms");
  assert.ok(second > 140 && second < 260, "second backoff ~200ms");
  assert.ok(capped <= 6_250, "backoff capped near the 5s maximum");
});
