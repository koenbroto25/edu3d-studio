import test from "node:test";
import assert from "node:assert/strict";
import { assertNoSensitiveRuntime, isAllowedPath, parsePatchPaths } from "../../scripts/verify-patch-retest.mjs";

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
