#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SHA = /^[a-f0-9]{40}$/i;
const MAX_PATCH_BYTES = 256 * 1024;
export const isSensitiveEnvFile = name => /^\.env(?:\.|$)/.test(name) && !/^\.env\.(?:example|sample)$/.test(name);

export const isAllowedPath = path =>
  /^docs\/[A-Za-z0-9._/-]+\.md$/.test(path)
  || /^(?:api|src|scripts)\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.test\.(?:mjs|js|ts|tsx)$/.test(path);

export function parsePatchPaths(patch) {
  if (typeof patch !== "string" || !patch.length) throw new Error("Patch content is required.");
  if (Buffer.byteLength(patch, "utf8") > MAX_PATCH_BYTES) throw new Error("Patch exceeds the 256 KiB safety limit.");
  if (/^(?:GIT binary patch|Binary files )/m.test(patch)) throw new Error("Binary patches are not eligible for isolated auto-approval.");
  if (/^(?:new file mode|deleted file mode|old mode|new mode)\s/m.test(patch)) throw new Error("File creation, deletion, symlink or mode changes are not eligible for isolated auto-approval.");
  const paths = [];
  for (const line of patch.split(/\r?\n/)) {
    if (!line.startsWith("diff --git ")) continue;
    const match = line.match(/^diff --git a\/([^\s]+) b\/([^\s]+)$/);
    if (!match) throw new Error("Quoted or ambiguous Git diff paths are not allowed.");
    const [, oldPath, newPath] = match;
    if (oldPath !== newPath) throw new Error("Renames and path changes are not allowed.");
    if (oldPath.startsWith("/") || oldPath.includes("\\") || oldPath.split("/").some(part => !part || part === "." || part === "..")) {
      throw new Error("Absolute, backslash or traversal paths are not allowed.");
    }
    if (!isAllowedPath(oldPath)) throw new Error("Path is outside the docs/test-only allowlist: " + oldPath);
    if (paths.includes(oldPath)) throw new Error("Duplicate diff sections are not allowed: " + oldPath);
    paths.push(oldPath);
  }
  if (!paths.length) throw new Error("Patch contains no supported file sections.");
  return paths.sort();
}

export function createSanitizedRuntimeEnv(sourceEnv = process.env, isolatedRoot) {
  if (typeof isolatedRoot !== "string" || !isolatedRoot) throw new Error("An isolated runtime directory is required.");
  const home = resolve(isolatedRoot, "home");
  const temp = resolve(isolatedRoot, "tmp");
  mkdirSync(home, { recursive: true, mode: 0o700 });
  mkdirSync(temp, { recursive: true, mode: 0o700 });
  const userNpmrc = resolve(isolatedRoot, "user.npmrc");
  const globalNpmrc = resolve(isolatedRoot, "global.npmrc");
  writeFileSync(userNpmrc, "", { mode: 0o600 });
  writeFileSync(globalNpmrc, "", { mode: 0o600 });
  const env = Object.fromEntries(
    ["PATH", "SystemRoot", "WINDIR"].filter(key => sourceEnv[key]).map(key => [key, sourceEnv[key]])
  );
  Object.assign(env, {
    HOME: home, USERPROFILE: home, TMPDIR: temp, TEMP: temp, TMP: temp,
    CI: "true", NODE_ENV: "test",
    NPM_CONFIG_USERCONFIG: userNpmrc,
    NPM_CONFIG_GLOBALCONFIG: globalNpmrc
  });
  return env;
}

export function assertNoSensitiveRuntime(env = process.env, trackedFiles = []) {
  const sensitive = Object.entries(env)
    .filter(([key, value]) => typeof value === "string" && value.length > 0
      && /(?:^|_)(?:TOKEN|SECRET|PASSWORD|PRIVATE_KEY|API_KEY|DATABASE_URL)(?:_|$)/i.test(key))
    .map(([key]) => key);
  if (sensitive.length) throw new Error("Sensitive runtime variables are present; refusing sandbox execution.");
  const envFiles = trackedFiles.filter(path => /^\.env(?:\.|$)/.test(path) && !/^\.env\.(?:example|sample)$/.test(path));
  if (envFiles.length) throw new Error("Tracked environment files are present; refusing sandbox execution.");
}

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}
function command(name, cmd, args, cwd) {
  const result = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, timeout: 15 * 60 * 1000 });
  return {
    name,
    exitCode: Number.isInteger(result.status) ? result.status : 1,
    outputTail: String(result.stdout ?? "") + String(result.stderr ?? "")
  };
}

export async function runPatchRetest({ sourceSha, candidateSha, patchFile, evidenceFile } = {}) {
  if (!SHA.test(sourceSha ?? "") || !SHA.test(candidateSha ?? "")) throw new Error("Source and candidate must be full 40-character commit SHAs.");
  if (!patchFile) throw new Error("--patch-file is required.");
  const root = git(["rev-parse", "--show-toplevel"], process.cwd());
  const normalizedSource = sourceSha.toLowerCase();
  const normalizedCandidate = candidateSha.toLowerCase();
  if (git(["rev-parse", "HEAD"], root) !== normalizedSource) throw new Error("Checkout HEAD must equal the exact source commit.");
  if (git(["status", "--porcelain"], root)) throw new Error("Checkout must be clean before starting a disposable worktree.");
  if (git(["rev-parse", normalizedCandidate + "^1"], root) !== normalizedSource) throw new Error("Candidate must be a direct child of the exact source commit.");
  const tracked = git(["ls-files", "--cached", "--others", "--exclude-standard"], root).split("\n").filter(Boolean);
  const rootEnvFiles = readdirSync(root).filter(isSensitiveEnvFile);
  const resolvedPatchFile = resolve(patchFile);
  const patch = readFileSync(resolvedPatchFile, "utf8");
  const files = parsePatchPaths(patch);
  const candidateFiles = git(["diff", "--no-renames", "--name-only", normalizedSource, normalizedCandidate], root).split("\n").filter(Boolean).sort();
  if (JSON.stringify(files) !== JSON.stringify(candidateFiles)) throw new Error("Patch paths do not exactly match the candidate commit file set.");
  const patchSha256 = createHash("sha256").update(patch).digest("hex");
  const commands = [];
  let failure = null;
  const worktree = resolve(tmpdir(), "edu3d-patch-retest-" + normalizedCandidate + "-" + process.pid);
  const evidencePath = evidenceFile ? resolve(evidenceFile) : resolve(tmpdir(), "edu3d-patch-retest-" + normalizedCandidate + ".json");
  const isolatedRoot = mkdtempSync(resolve(tmpdir(), "edu3d-patch-retest-env-"));
  let safeRuntimeEnv;
  try {
    safeRuntimeEnv = createSanitizedRuntimeEnv(process.env, isolatedRoot);
    assertNoSensitiveRuntime(safeRuntimeEnv, [...tracked, ...rootEnvFiles]);
  } catch (error) {
    rmSync(isolatedRoot, { recursive: true, force: true });
    throw error;
  }
  const safeEnv = safeRuntimeEnv;
  const run = (name, cmd, args, cwd, envOverrides = {}) => {
    const result = spawnSync(cmd, args, {
      cwd, env: { ...safeEnv, ...envOverrides }, encoding: "utf8", maxBuffer: 16 * 1024 * 1024,
      timeout: 15 * 60 * 1000, shell: false
    });
    const exitCode = Number.isInteger(result.status) ? result.status : 1;
    commands.push({ name, exitCode, outputTail: (String(result.stdout ?? "") + String(result.stderr ?? "")).slice(-4000) });
    if (exitCode !== 0) throw new Error(name + " failed with exit code " + exitCode);
  };
  try {
    run("create detached disposable worktree", "git", ["worktree", "add", "--detach", worktree, normalizedSource], root);
    run("git apply --check", "git", ["apply", "--check", resolvedPatchFile], worktree);
    run("git apply --index", "git", ["apply", "--index", resolvedPatchFile], worktree);
    run("candidate tree comparison (index)", "git", ["diff", "--cached", "--exit-code", normalizedCandidate, "--"], worktree);
    run("candidate tree comparison (worktree)", "git", ["diff", "--exit-code", normalizedCandidate, "--"], worktree);
    run("clean dependency install", "npm", ["ci"], worktree);
    run("full tests", "npm", ["test"], worktree);
    run("read-only repository pilot", "npm", ["run", "test:repo-pilot"], worktree);
    run("typecheck", "npm", ["run", "typecheck"], worktree);
    run("production build", "npm", ["run", "build"], worktree, { NODE_ENV: "production" });
    run("full dependency audit", "npm", ["audit", "--audit-level=high"], worktree);
    run("production dependency audit", "npm", ["audit", "--omit=dev", "--audit-level=high"], worktree);
  } catch (error) {
    failure = String(error?.message ?? error);
  } finally {
    try {
      const result = spawnSync("git", ["worktree", "remove", "--force", worktree], { cwd: root, encoding: "utf8", env: safeEnv, timeout: 30000 });
      if (result.status !== 0) {
        commands.push({ name: "remove disposable worktree", exitCode: 1, outputTail: String(result.stderr ?? "").slice(-1000) });
        failure = failure ?? "Could not remove disposable worktree cleanly.";
      }
    } catch {
      failure = failure ?? "Could not remove disposable worktree cleanly.";
    }
    try {
      spawnSync("git", ["worktree", "prune"], { cwd: root, encoding: "utf8", env: safeEnv, timeout: 30000 });
    } catch {}
    try { rmSync(isolatedRoot, { recursive: true, force: true }); } catch {}
  }
  const evidence = {
    schemaVersion: 1,
    status: failure ? "failed" : "passed",
    failure,
    sourceSha: normalizedSource,
    candidateSha: normalizedCandidate,
    patchSha256,
    files,
    commands: commands.map(({ name, exitCode, outputTail }) => ({ name, exitCode, outputTail })),
    generatedAt: new Date().toISOString(),
    note: "Patch application and all retests ran in a detached disposable Git worktree. No GitHub writes, merge, deployment or production service calls are performed."
  };
  writeFileSync(evidencePath, JSON.stringify(evidence, null, 2) + "\n", { mode: 0o600 });
  return { evidence, output: evidencePath };
}

async function main(argv) {
  const args = new Map();
  for (let i = 2; i < argv.length; i += 2) {
    const key = argv[i];
    if (!key?.startsWith("--") || !argv[i + 1]) throw new Error("Arguments must be --name value pairs.");
    args.set(key, argv[i + 1]);
  }
  const result = await runPatchRetest({
    sourceSha: args.get("--source-sha"),
    candidateSha: args.get("--candidate-sha"),
    patchFile: args.get("--patch-file"),
    evidenceFile: args.get("--evidence-file")
  });
  process.stdout.write(JSON.stringify({ status: result.evidence.status, output: result.output, files: result.evidence.files, failure: result.evidence.failure }, null, 2) + "\n");
  if (result.evidence.status !== "passed") process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv).catch(error => {
    process.stderr.write(String(error?.message ?? error) + "\n");
    process.exitCode = 1;
  });
}
