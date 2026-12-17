import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../../scripts/summarize-ci-failures.mjs", import.meta.url));

async function summarize(log) {
  const directory = await mkdtemp(join(tmpdir(), "edu3d-ci-triage-"));
  try {
    await writeFile(join(directory, "job.log"), log, "utf8");
    const result = spawnSync(process.execPath, [script], {
      cwd: process.cwd(),
      env: { ...process.env, ORCHESTRATOR_LOG_DIR: directory },
      encoding: "utf8"
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return JSON.parse(await readFile(join(directory, "failure-summary.json"), "utf8"));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("CI triage ignores passing TAP names that mention failure or quota", async () => {
  const summary = await summarize([
    "# Subtest: provider quota failure handling",
    "ok 1 - quota failure is cooled down",
    "ok 2 - failure messages are redacted",
    "1..2",
    "# pass 2",
    "# fail 0"
  ].join("\n"));
  assert.equal(summary.status, "no-failure-markers");
  assert.deepEqual(summary.failures, []);
});

test("CI triage extracts explicit failed TAP assertions", async () => {
  const summary = await summarize([
    "ok 1 - passing test",
    "not ok 2 - expected value",
    "  error: AssertionError",
    "  operator: strictEqual"
  ].join("\n"));
  assert.equal(summary.status, "failures-detected");
  assert.equal(summary.failures.length, 1);
  assert.equal(summary.failures[0].category, "test");
  assert.equal(summary.failures[0].suggestedWorker, "test-repair");
});
