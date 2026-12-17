import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { assertNoSensitiveRuntime, createSanitizedRuntimeEnv, isAllowedPath, isSensitiveEnvFile, parsePatchPaths } from "../../scripts/verify-patch-retest.mjs";

const diff = (path, body = "@@ -1 +1 @@\n-old\n+new") =>
  `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n${body}\n`;

test("patch retest allowlist accepts documentation and test files only", () => {
  assert.equal(isAllowedPath("docs/RELEASE_PROOF.md"), true);
  assert.equal(isAllowedPath("api/_lib/orchestration.test.mjs"), true);
  assert.equal(isAllowedPath("src/domain/example.test.ts"), true);
  assert.deepEqual(parsePatchPaths(diff("docs/RELEASE_PROOF.md")), ["docs/RELEASE_PROOF.md"]);
});

test("patch retest rejects application, workflow, dependency and secret files", () => {
  for (const path of ["src/App.tsx", ".github/workflows/ci.yml", "package.json", "package-lock.json", ".env"]) {
    assert.equal(isAllowedPath(path), false);
    assert.throws(() => parsePatchPaths(diff(path)), /allowlist/);
  }
});

test("patch retest rejects traversal, absolute, backslash and rename paths", () => {
  assert.throws(() => parsePatchPaths(diff("../.env")), /traversal|allowlist/);
  assert.throws(() => parsePatchPaths("diff --git a//etc/passwd b//etc/passwd\n"), /Absolute|allowlist/);
  assert.throws(() => parsePatchPaths("diff --git a/docs/a.md b/docs/b.md\n"), /Renames/);
  assert.throws(() => parsePatchPaths("diff --git a/docs\\a.md b/docs\\a.md\n"), /Quoted|backslash|allowlist/);
});

test("patch retest rejects empty path segments and file mode changes", () => {
  assert.throws(() => parsePatchPaths(diff("docs//release.md")), /Absolute|allowlist/);
  const modeChange = "diff --git a/docs/release.md b/docs/release.md\nold mode 100644\nnew mode 120000\n";
  assert.throws(() => parsePatchPaths(modeChange), /mode changes/);
});

test("patch retest rejects binary, duplicate and oversized patches", () => {
  assert.throws(() => parsePatchPaths(diff("docs/a.md", "GIT binary patch")), /Binary/);
  assert.throws(() => parsePatchPaths(diff("docs/a.md") + diff("docs/a.md")), /Duplicate/);
  assert.throws(() => parsePatchPaths("x".repeat(256 * 1024 + 1)), /256 KiB/);
});

test("patch retest detects ignored root environment files without blocking safe examples", () => {
  for (const name of [".env", ".env.local", ".env.production", ".env.development.local"]) assert.equal(isSensitiveEnvFile(name), true);
  for (const name of [".env.example", ".env.sample", "README.md"]) assert.equal(isSensitiveEnvFile(name), false);
});

test("patch retest builds an isolated home and empty npm configs without inheriting credentials", () => {
  const root = mkdtempSync(join(tmpdir(), "edu3d-runner-env-test-"));
  try {
    const env = createSanitizedRuntimeEnv({
      PATH: "/usr/bin", HOME: "/home/credentialed-user", USERPROFILE: "C:\\Users\\credentialed-user",
      TMPDIR: "/tmp/credentialed-user", NPM_TOKEN: "must-not-leak", GOOGLE_API_KEY_1: "must-not-leak"
    }, root);
    assert.notEqual(env.HOME, "/home/credentialed-user");
    assert.equal(env.USERPROFILE, env.HOME);
    assert.notEqual(env.TMPDIR, "/tmp/credentialed-user");
    assert.equal("NPM_TOKEN" in env, false);
    assert.equal("GOOGLE_API_KEY_1" in env, false);
    assert.equal(env.NPM_CONFIG_USERCONFIG.startsWith(root), true);
    assert.equal(readFileSync(env.NPM_CONFIG_USERCONFIG, "utf8"), "");
    assert.equal(readFileSync(env.NPM_CONFIG_GLOBALCONFIG, "utf8"), "");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("patch retest refuses secret-bearing environments and tracked env files", () => {
  assert.throws(() => assertNoSensitiveRuntime({ GITHUB_TOKEN: "x" }, []), /Sensitive runtime/);
  assert.throws(() => assertNoSensitiveRuntime({}, [".env.production"]), /environment files/);
  assert.doesNotThrow(() => assertNoSensitiveRuntime({ CI: "true", NODE_ENV: "test" }, [".env.example"]));
});

test("patch retest requires exact full commit identifiers before worktree creation", async () => {
  const { runPatchRetest } = await import("../../scripts/verify-patch-retest.mjs");
  await assert.rejects(
    runPatchRetest({ sourceSha: "deadbeef", candidateSha: "bad", patchFile: "missing.patch" }),
    /full 40-character commit SHAs/
  );
});


test("patch retest CLI exits non-zero and cleans worktree when a retest command fails", () => {
  const root = mkdtempSync(join(tmpdir(), "edu3d-runner-cli-test-"));
  const repo = join(root, "repo");
  const bin = join(root, "bin");
  mkdirSync(repo);
  mkdirSync(bin);
  const git = (args) => execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  try {
    git(["init", "-q"]);
    git(["config", "user.name", "Runner Test"]);
    git(["config", "user.email", "runner-test@example.invalid"]);
    mkdirSync(join(repo, "docs"));
    writeFileSync(join(repo, "docs", "README.md"), "baseline\n");
    git(["add", "docs/README.md"]);
    git(["commit", "-m", "source"]);
    const sourceSha = git(["rev-parse", "HEAD"]);
    writeFileSync(join(repo, "docs", "README.md"), "baseline\ncandidate\n");
    git(["add", "docs/README.md"]);
    git(["commit", "-m", "candidate"]);
    const candidateSha = git(["rev-parse", "HEAD"]);
    const patchFile = join(root, "candidate.patch");
    writeFileSync(patchFile, execFileSync("git", ["diff", "--binary", sourceSha, candidateSha], { cwd: repo }));
    git(["checkout", "--detach", sourceSha]);
    const fakeNpm = join(bin, "npm");
    writeFileSync(fakeNpm, "#!/bin/sh\nexit 42\n");
    chmodSync(fakeNpm, 0o755);
    const evidenceFile = join(root, "evidence.json");
    const runnerPath = resolve("scripts/verify-patch-retest.mjs");
    const result = spawnSync(process.execPath, [runnerPath,
      "--source-sha", sourceSha, "--candidate-sha", candidateSha,
      "--patch-file", patchFile, "--evidence-file", evidenceFile
    ], {
      cwd: repo, encoding: "utf8", timeout: 30000,
      env: { ...process.env, PATH: bin + ":" + process.env.PATH }
    });
    assert.equal(result.status, 1, "CLI must return non-zero when a retest command fails");
    const evidence = JSON.parse(readFileSync(evidenceFile, "utf8"));
    assert.equal(evidence.status, "failed");
    assert.match(evidence.failure, /clean dependency install failed/);
    assert.equal(git(["status", "--porcelain"]), "");
    assert.equal(git(["worktree", "list", "--porcelain"]).split("\n\n").length, 1);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
