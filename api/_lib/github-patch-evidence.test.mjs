import test from "node:test";
import assert from "node:assert/strict";
import { getGitHubVerifiedPatchEvidence } from "./github-patch-evidence.ts";

const sha = "a".repeat(40);
const patchContent = "diff --git a/docs/guide.md b/docs/guide.md\n--- a/docs/guide.md\n+++ b/docs/guide.md\n@@ -1 +1 @@\n-old\n+new\n";
const record = { candidateHead: sha, patchContent, proposal: { files: ["docs/guide.md"] } };
const config = { token: "test-token", repository: "owner/repo", expectedBranch: "feature/approval", fetcher: undefined };

function response(payload, ok = true) {
  return { ok, async json() { return payload; } };
}
function fixtureFetcher({ runs = [], jobs = [], files = [{ filename: "docs/guide.md", status: "modified", patch: "@@ -1 +1 @@\n-old\n+new" }], runOk = true, commitOk = true, jobsOk = true } = {}) {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url, init });
    if (calls.length === 1) return response({ workflow_runs: runs }, runOk);
    if (calls.length === 2) return response({ files }, commitOk);
    return response({ jobs }, jobsOk);
  };
  return { fetcher, calls };
}
const passingRun = {
  id: 101, run_number: 9, name: "Edu3D CI", head_sha: sha,
  head_branch: "feature/approval", status: "completed", conclusion: "success", event: "push"
};
const passingJobs = [
  { name: "validate", status: "completed", conclusion: "success", steps: [
    "Security scan gate", "Dependency security gate", "API helper tests", "Typecheck", "Build"
  ].map(name => ({ name, status: "completed", conclusion: "success" })) },
  { name: "browser-e2e", status: "completed", conclusion: "success", steps: [
    { name: "Browser smoke tests", status: "completed", conclusion: "success" }
  ] }
];

test("GitHub evidence verifier accepts only completed exact-head CI and required gates", async () => {
  const f = fixtureFetcher({ runs: [passingRun], jobs: passingJobs });
  const evidence = await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher });
  assert.deepEqual(evidence, { failureCategory: "unknown", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true });
  assert.equal(f.calls.length, 3);
  assert.match(f.calls[0].url, new RegExp(sha));
  assert.equal(f.calls[0].init.headers.Authorization, "Bearer test-token");
});

test("GitHub evidence verifier rejects stale SHA, wrong branch, wrong workflow, and failed checks", async () => {
  for (const altered of [
    { ...passingRun, head_sha: "b".repeat(40) },
    { ...passingRun, head_branch: "main" },
    { ...passingRun, name: "Other workflow" },
    { ...passingRun, conclusion: "failure" }
  ]) {
    const f = fixtureFetcher({ runs: [altered], jobs: passingJobs });
    assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher }), null);
  }
  const mismatch = fixtureFetcher({ runs: [passingRun], jobs: passingJobs, files: [{ filename: "docs/other.md", status: "modified", patch: "@@ -1 +1 @@\n-old\n+new" }] });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: mismatch.fetcher }), null);
  const hunkMismatch = fixtureFetcher({ runs: [passingRun], jobs: passingJobs, files: [{ filename: "docs/guide.md", status: "modified", patch: "@@ -1 +1 @@\n-old\n+changed" }] });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: hunkMismatch.fetcher }), null);
  const failedJobs = structuredClone(passingJobs);
  failedJobs[0].steps[0].conclusion = "failure";
  const f = fixtureFetcher({ runs: [passingRun], jobs: failedJobs });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher }), null);
});

test("GitHub evidence verifier fails closed for missing configuration, missing SHA, and API errors", async () => {
  assert.equal(await getGitHubVerifiedPatchEvidence({}, config), null);
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, token: "" }), null);
  const f = fixtureFetcher({ runs: [passingRun], runOk: false });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher }), null);
});

test("GitHub evidence verifier rejects missing or modified proposal hunks", async () => {
  const noPatch = { ...record, patchContent: "" };
  const f = fixtureFetcher({ runs: [passingRun], jobs: passingJobs });
  assert.equal(await getGitHubVerifiedPatchEvidence(noPatch, { ...config, fetcher: f.fetcher }), null);
  const tampered = { ...record, patchContent: patchContent.replace("+new", "+attacker-change") };
  const f2 = fixtureFetcher({ runs: [passingRun], jobs: passingJobs });
  assert.equal(await getGitHubVerifiedPatchEvidence(tampered, { ...config, fetcher: f2.fetcher }), null);
});
