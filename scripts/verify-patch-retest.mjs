#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SHA = /^[a-f0-9]{40}$/i;
const MAX_PATCH_BYTES = 256 * 1024;
export const isAllowedPath = path =>
  /^docs\/[A-Za-z0-9._/-]+\.md$/.test(path)
  || /^(?:api|src|scripts)\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.test\.(?:mjs|js|ts|tsx)$/.test(path);

export function parsePatchPaths(patch) {
  if (typeof patch !== "string" || !patch.length) throw new Error("Patch content is required.");
  if (Buffer.byteLength(patch, "utf8") > MAX_PATCH_BYTES) throw new Error("Patch exceeds the 256 KiB safety limit.");
  if (/^(?:GIT binary patch|Binary files )/m.test(patch)) throw new Error("Binary patches are not eligible for isolated auto-approval.");
  const paths = [];
  for (const line of patch.split(/\r?\n/)) {
    if (!line.startsWith("diff --git ")) continue;
    const match = line.match(/^diff --git a\/([^\s]+) b\/([^\s]+)$/);
    if (!match) throw new Error("Quoted or ambiguous Git diff paths are not allowed.");
    const [, oldPath, newPath] = match;
    if (oldPath !== newPath) throw new Error("Renames and path changes are not allowed.");
    if (oldPath.startsWith("/") || oldPath.includes("\\") || oldPath.split("/").some(part => part === "." || part === "..")) {
      throw new Error("Absolute, backslash or traversal paths are not allowed.");
    }
    if (!isAllowedPath(oldPath)) throw new Error("Path is outside the docs/test-only allowlist: " + oldPath);
    if (paths.includes(oldPath)) throw new Error("Duplicate diff sections are not allowed: " + oldPath);
    paths.push(oldPath);
  }
  if (!paths.length) throw new Error("Patch contains no supported file sections.");
  return paths.sort();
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
  const head = git(["rev-parse", "HEAD"], root);
  if (head !== normalizedSource) throw new Error("Checkout HEAD must equal the exact source commit.");
  if (git(["status", "--porcelain"], root)) throw new Error("Checkout must be clean before applying the patch.");
  if (git(["rev-parse", normalizedCandidate + "^1"], root) !== normalizedSource) throw new Error("Candidate must be a direct child of the exact source commit.");
  const tracked = git(["ls-files", "--cached", "--others", "--exclude-standard"], root).split("\n").filter(Boolean);
  const rootEnvFiles = readdirSync(root).filter(name => /^\.env(?:\.|$)/.test(name) && !/^\.env\.(?:example|sample)$/.test(name));
  assertNoSensitiveRuntime(process.env, [...tracked, ...rootEnvFiles]);
  const resolvedPatchFile = resolve(patchFile);
  const patch = readFileSync(resolvedPatchFile, "utf8");
  const files = parsePatchPaths(patch);
  const candidateFiles = git(["diff", "--no-renames", "--name-only", normalizedSource, normalizedCandidate], root).split("\n").filter(Boolean).sort();
  if (JSON.stringify(files) !== JSON.stringify(candidateFiles)) throw new Error("Patch paths do not exactly match the candidate commit file set.");
  const patchSha256 = createHash("sha256").update(patch).digest("hex");
  const commands = [];
  let failure = null;
  const run = (name, cmd, args) => {
    const result = command(name, cmd, args, root);
    commands.push({ name: result.name, exitCode: result.exitCode, outputTail: result.outputTail.slice(-4000) });
    if (result.exitCode !== 0) { failure = name + " failed with exit code " + result.exitCode; throw new Error(failure); }
  };
  try {
    run("git apply --check", "git", ["apply", "--check", resolvedPatchFile]);
    run("git apply --index", "git", ["apply", "--index", resolvedPatchFile]);
    run("candidate tree comparison (index)", "git", ["diff", "--cached", "--exit-code", normalizedCandidate, "--"]);
    run("candidate tree comparison (worktree)", "git", ["diff", "--exit-code", normalizedCandidate, "--"]);
    run("clean dependency install", "npm", ["ci"]);
    run("full tests", "npm", ["test"]);
    run("read-only repository pilot", "npm", ["run", "test:repo-pilot"]);
    run("typecheck", "npm", ["run", "typecheck"]);
    run("production build", "npm", ["run", "build"]);
    run("full dependency audit", "npm", ["audit", "--audit-level=high"]);
    run("production dependency audit", "npm", ["audit", "--omit=dev", "--audit-level=high"]);
  } catch (error) {
    failure = failure ?? String(error?.message ?? error);
  }
  const evidence = {
    schemaVersion: 1,
    status: failure ? "failed" : "passed",
    failure,
    sourceSha: normalizedSource,
    candidateSha: normalizedCandidate,
    patchSha256,
    files,
    commands: commands.map(({ name, exitCode }) => ({ name, exitCode })),
    generatedAt: new Date().toISOString(),
    note: "No GitHub writes, merge, deployment or production service calls are performed by this runner."
  };
  const output = evidenceFile ? resolve(evidenceFile) : resolve(tmpdir(), "edu3d-patch-retest-" + candidateSha + ".json");
  writeFileSync(output, JSON.stringify(evidence, null, 2) + "\n", { mode: 0o600 });
  return { evidence, output };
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
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv).catch(error => {
    process.stderr.write(String(error?.message ?? error) + "\n");
    process.exitCode = 1;
  });
}
