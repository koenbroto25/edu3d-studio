import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("CADAS live generator fails closed before network when key is absent", async () => {
  const temp = await mkdtemp(join(tmpdir(), "cadas-no-key-"));
  try {
    const result = spawnSync(process.execPath, [
      "src/server/audio/cadas-generate-local.mjs",
      "--srt", "fixtures/cadas/gemini-smoke.srt",
      "--out", ".local/cadas-runs/test-no-key"
    ], { encoding: "utf8", env: { ...process.env, GEMINI_API_KEY: "" } });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /GEMINI_API_KEY tidak tersedia/);
    assert.doesNotMatch(result.stdout + result.stderr, /AIza[\w-]{20,}/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test("CADAS live generator rejects an output path outside its local workspace", () => {
  const result = spawnSync(process.execPath, [
    "src/server/audio/cadas-generate-local.mjs",
    "--srt", "fixtures/cadas/gemini-smoke.srt",
    "--out", "../outside"
  ], { encoding: "utf8", env: { ...process.env, GEMINI_API_KEY: "not-a-real-key-for-path-test" } });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Output wajib berada di dalam/);
});
