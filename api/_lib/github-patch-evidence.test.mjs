import test from "node:test";
import assert from "node:assert/strict";
import { getGitHubVerifiedPatchEvidence } from "./github-patch-evidence.ts";

const sha = "a".repeat(40);
const originSha = "b".repeat(40);
const workflowId = 452024902;
const workflowPath = ".github/workflows/ci.yml";
const repositoryId = 1494583390;
const originRunId = 77;
const patchContent = "diff --git a/docs/guide.md b/docs/guide.md\n--- a/docs/guide.md\n+++ b/docs/guide.md\n@@ -1 +1 @@\n-old\n+new\n";
const record = { candidateHead: sha, originRunId, patchContent, proposal: { files: ["docs/guide.md"] } };
const config = { token: "test-token", repository: "owner/repo", repositoryId, workflowId, expectedBranch: "feature/approval", fetcher: undefined };

function response(payload, ok = true) {
  return { ok, async json() { return payload; } };
}
const workflow = { id: workflowId, path: ".github/workflows/ci.yml", state: "active" };
const candidateRun = {
  id: 101, workflow_id: workflowId, path: ".github/workflows/ci.yml", run_number: 9,
  name: "Edu3D CI", head_sha: sha, head_branch: "feature/approval",
  status: "completed", conclusion: "success", event: "push",
  repository: { id: repositoryId }, head_repository: { id: repositoryId }
};
const originRun = {
  id: originRunId, workflow_id: workflowId, path: ".github/workflows/ci.yml",
  name: "Edu3D CI", head_sha: originSha, head_branch: "feature/approval",
  status: "completed", conclusion: "failure", event: "push",
  repository: { id: repositoryId }, head_repository: { id: repositoryId }
};
const candidateJobs = [
  { run_id: 101, name: "patch-approval-policy", status: "completed", conclusion: "success", steps: [
    { name: "Patch approval policy and evidence tests", status: "completed", conclusion: "success" }
  ] },
  { run_id: 101, name: "validate", status: "completed", conclusion: "success", steps: [
    "Security scan gate", "Dependency security gate", "API helper tests", "Real repository orchestrator pilot", "Typecheck", "Build"
  ].map(name => ({ name, status: "completed", conclusion: "success" })) },
  { run_id: 101, name: "browser-e2e", status: "completed", conclusion: "success", steps: [
    { name: "Browser smoke tests", status: "completed", conclusion: "success" }
  ] }
];
const originJobs = [
  { run_id: originRunId, name: "validate", status: "completed", conclusion: "failure", steps: [
    { name: "Security scan gate", status: "completed", conclusion: "success" },
    { name: "Dependency security gate", status: "completed", conclusion: "success" },
    { name: "API helper tests", status: "completed", conclusion: "failure" },
    { name: "Typecheck", status: "completed", conclusion: "skipped" },
    { name: "Build", status: "completed", conclusion: "skipped" }
  ] },
  { run_id: originRunId, name: "patch-approval-policy", status: "completed", conclusion: "success", steps: [
    { name: "Patch approval policy and evidence tests", status: "completed", conclusion: "success" }
  ] },
  { run_id: originRunId, name: "browser-e2e", status: "completed", conclusion: "success", steps: [
    { name: "Browser smoke tests", status: "completed", conclusion: "success" }
  ] }
];

function fixtureFetcher({
  runs = [candidateRun], candidate = candidateRun, origin = originRun,
  candidateJobSet = candidateJobs, originJobSet = originJobs,
  files = [{ filename: "docs/guide.md", status: "modified", patch: "@@ -1 +1 @@\n-old\n+new" }],
  compareStatus = "ahead", workflowInfo = workflow, failAt = "",
  originWorkflowSha = "workflow-blob-sha", candidateWorkflowSha = "workflow-blob-sha"
} = {}) {
  const calls = [];
  const fetcher = async url => {
    calls.push(url);
    if (url.endsWith("/actions/workflows/" + workflowId)) return response(workflowInfo, failAt === "workflow" ? false : true);
    if (url.includes("/actions/runs?head_sha=")) return response({ workflow_runs: runs });
    if (url.endsWith("/actions/runs/101")) return response(candidate, failAt === "candidate" ? false : true);
    if (url.endsWith("/commits/" + sha)) return response({ files, parents: [{ sha: originSha }] }, failAt === "commit" ? false : true);
    if (url.endsWith("/actions/runs/101/jobs?per_page=100")) return response({ jobs: candidateJobSet }, failAt === "candidate-jobs" ? false : true);
    if (url.endsWith("/actions/runs/" + originRunId)) return response(origin, failAt === "origin" ? false : true);
    if (url.includes("/contents/" + workflowPath + "?ref=")) {
      const ref = url.split("?ref=")[1];
      return response({ path: workflowPath, sha: ref === originSha ? originWorkflowSha : candidateWorkflowSha });
    }
    if (url.includes("/compare/")) return response({ status: compareStatus }, failAt === "compare" ? false : true);
    if (url.endsWith("/actions/runs/" + originRunId + "/jobs?per_page=100")) return response({ jobs: originJobSet }, failAt === "origin-jobs" ? false : true);
    throw new Error("Unexpected GitHub API URL: " + url);
  };
  return { fetcher, calls };
}

test("GitHub evidence derives test category from an exact trusted failed push run and passing candidate", async () => {
  const f = fixtureFetcher();
  const evidence = await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher });
  assert.deepEqual(evidence, { failureCategory: "test", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true });
  assert.equal(f.calls.length, 10);
  assert.match(f.calls[1], new RegExp(sha));
  assert.match(f.calls[8], new RegExp(originSha + "\\.\\.\\." + sha));
});

test("GitHub evidence derives typecheck only from the exact trusted Typecheck step", async () => {
  const typecheckJobs = structuredClone(originJobs);
  typecheckJobs[0].steps[2].conclusion = "success";
  typecheckJobs[0].steps[3].conclusion = "failure";
  const f = fixtureFetcher({ originJobSet: typecheckJobs });
  const evidence = await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher });
  assert.equal(evidence.failureCategory, "typecheck");
});

test("GitHub evidence rejects stale candidate SHA, branch, workflow, repository and failed candidate gates", async () => {
  const alterations = [
    { ...candidateRun, head_sha: "c".repeat(40) },
    { ...candidateRun, head_branch: "main" },
    { ...candidateRun, workflow_id: workflowId + 1 },
    { ...candidateRun, repository: { id: repositoryId + 1 } },
    { ...candidateRun, head_repository: { id: repositoryId + 1 } },
    { ...candidateRun, conclusion: "failure" }
  ];
  for (const altered of alterations) {
    const f = fixtureFetcher({ candidate: altered });
    assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher }), null);
  }
  const failedJobs = structuredClone(candidateJobs);
  failedJobs[0].steps[0].conclusion = "failure";
  const f = fixtureFetcher({ candidateJobSet: failedJobs });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher }), null);
});

test("GitHub evidence rejects proposal file and hunk mismatches", async () => {
  const mismatch = fixtureFetcher({ files: [{ filename: "docs/other.md", status: "modified", patch: "@@ -1 +1 @@\n-old\n+new" }] });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: mismatch.fetcher }), null);
  const hunkMismatch = fixtureFetcher({ files: [{ filename: "docs/guide.md", status: "modified", patch: "@@ -1 +1 @@\n-old\n+changed" }] });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: hunkMismatch.fetcher }), null);
  const noPatch = fixtureFetcher({ files: [{ filename: "docs/guide.md", status: "modified" }] });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: noPatch.fetcher }), null);
});

test("untrusted, stale, non-ancestor or ambiguous originating runs remain unknown", async () => {
  const invalidOrigins = [
    { ...originRun, head_branch: "main" },
    { ...originRun, workflow_id: workflowId + 1 },
    { ...originRun, event: "pull_request" },
    { ...originRun, conclusion: "success" },
    { ...originRun, repository: { id: repositoryId + 1 } },
    { ...originRun, head_repository: { id: repositoryId + 1 } }
  ];
  for (const origin of invalidOrigins) {
    const f = fixtureFetcher({ origin });
    const evidence = await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: f.fetcher });
    assert.equal(evidence.failureCategory, "unknown");
  }
  const behind = fixtureFetcher({ compareStatus: "behind" });
  assert.equal((await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: behind.fetcher })).failureCategory, "unknown");
  const multiple = structuredClone(originJobs);
  multiple[0].steps[3].conclusion = "failure";
  assert.equal((await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: fixtureFetcher({ originJobSet: multiple }).fetcher })).failureCategory, "unknown");
  const unknownStep = structuredClone(originJobs);
  unknownStep[0].steps[2].name = "Install dependencies";
  assert.equal((await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: fixtureFetcher({ originJobSet: unknownStep }).fetcher })).failureCategory, "unknown");
  const missingOrigin = { ...record, originRunId: undefined };
  assert.equal((await getGitHubVerifiedPatchEvidence(missingOrigin, { ...config, fetcher: fixtureFetcher().fetcher })).failureCategory, "unknown");
});

test("GitHub evidence fails closed for missing configuration, missing SHA and API errors", async () => {
  assert.equal(await getGitHubVerifiedPatchEvidence({}, config), null);
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, token: "" }), null);
  const failed = fixtureFetcher({ failAt: "workflow" });
  assert.equal(await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: failed.fetcher }), null);
});

test("GitHub evidence refuses an unrelated historical failure run", async () => {
  const f = fixtureFetcher();
  const fetcher = async url => {
    const result = await f.fetcher(url);
    if (url.endsWith("/commits/" + sha)) return response({ files: [{ filename: "docs/guide.md", status: "modified", patch: "@@ -1 +1 @@\n-old\n+new" }], parents: [{ sha: "c".repeat(40) }] });
    return result;
  };
  const evidence = await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher });
  assert.equal(evidence.failureCategory, "unknown");
});

test("GitHub evidence returns unknown when the origin workflow changed before the candidate", async () => {
  const changedWorkflow = fixtureFetcher({ candidateWorkflowSha: "candidate-workflow-blob-sha" });
  const evidence = await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: changedWorkflow.fetcher });
  assert.equal(evidence.failureCategory, "unknown");
});

test("GitHub evidence returns unknown when the originating run omits a required job", async () => {
  const incompleteJobs = fixtureFetcher({ originJobSet: originJobs.filter(job => job.name !== "patch-approval-policy") });
  const evidence = await getGitHubVerifiedPatchEvidence(record, { ...config, fetcher: incompleteJobs.fetcher });
  assert.equal(evidence.failureCategory, "unknown");
});
