declare const process: { env: Record<string, string | undefined> };
import type { PatchApprovalRecord, PatchAutoApprovalContext } from "./orchestration.js";

export interface GitHubEvidenceConfig {
  token: string;
  repository: string;
  repositoryId: number;
  workflowId: number;
  expectedBranch: string;
  fetcher?: typeof fetch;
}
type JsonObject = Record<string, unknown>;
const object = (value: unknown): JsonObject => value && typeof value === "object" ? value as JsonObject : {};
const successful = (value: unknown) => value === "success";
const hunkSections = (patch: string): string[] => {
  const lines = patch.replace(/\r\n/g, "\n").split("\n");
  const hunks: string[] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (line.startsWith("@@ ")) {
      if (current) hunks.push(current.join("\n"));
      current = [line];
      continue;
    }
    if (current && (line.startsWith(" ") || line.startsWith("+") || line.startsWith("-") || line.startsWith("\\"))) current.push(line);
    else if (current) {
      hunks.push(current.join("\n"));
      current = null;
    }
  }
  if (current) hunks.push(current.join("\n"));
  return hunks;
};
const requiredSteps: Record<string, string[]> = {
  validate: ["Security scan gate", "Dependency security gate", "API helper tests", "Real repository orchestrator pilot", "Typecheck", "Build"],
  "patch-approval-policy": ["Patch approval policy and evidence tests"],
  "browser-e2e": ["Browser smoke tests"]
};
const workflowPath = ".github/workflows/ci.yml";
const failureStepCategories: Record<string, PatchAutoApprovalContext["failureCategory"]> = {
  "API helper tests": "test",
  "Real repository orchestrator pilot": "test",
  "Browser smoke tests": "test",
  Typecheck: "typecheck",
  "Security scan gate": "security",
  "Dependency security gate": "dependency"
};
const shaPattern = /^[a-f0-9]{40}$/i;

function deriveTrustedFailureCategory(jobs: JsonObject[], runId: number): PatchAutoApprovalContext["failureCategory"] {
  const failed: Array<PatchAutoApprovalContext["failureCategory"]> = [];
  const expectedJobs = Object.keys(requiredSteps);
  if (jobs.length !== expectedJobs.length
    || expectedJobs.some(name => jobs.filter(job => job.run_id === runId && job.name === name).length !== 1)) return "unknown";
  for (const job of jobs) {
    if (job.run_id !== runId || job.status !== "completed") return "unknown";
    if (job.conclusion === "success" || job.conclusion === "skipped") continue;
    if (job.conclusion !== "failure" || !Array.isArray(job.steps)) return "unknown";
    const steps = job.steps.map(object).filter(step => step.status === "completed" && step.conclusion === "failure");
    if (steps.length !== 1) return "unknown";
    const category = failureStepCategories[String(steps[0].name ?? "")];
    if (!category) return "unknown";
    failed.push(category);
  }
  return failed.length === 1 ? failed[0] : "unknown";
}

/** Evidence comes from authoritative GitHub run/job metadata, not PR-authored artifact claims. */
export async function getGitHubVerifiedPatchEvidence(
  record: PatchApprovalRecord,
  config: GitHubEvidenceConfig
): Promise<PatchAutoApprovalContext | null> {
  const sha = record.candidateHead;
  if (!sha || !shaPattern.test(sha) || !config.token || !config.expectedBranch
    || !/^[^/]+\/[^/]+$/.test(config.repository)
    || !Number.isSafeInteger(config.repositoryId) || config.repositoryId <= 0
    || !Number.isSafeInteger(config.workflowId) || config.workflowId <= 0) return null;
  const request = config.fetcher ?? fetch;
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: "Bearer " + config.token,
    "X-GitHub-Api-Version": "2022-11-28"
  };
  const base = "https://api.github.com/repos/" + config.repository;
  const getJson = async (url: string): Promise<JsonObject | null> => {
    const response = await request(url, { headers });
    if (!response.ok) return null;
    return object(await response.json());
  };

  // Verify the workflow identity and canonical path independently of the run.
  const workflow = await getJson(base + "/actions/workflows/" + config.workflowId);
  if (!workflow || Number(workflow.id) !== config.workflowId || workflow.path !== workflowPath || workflow.state !== "active") return null;

  const runsPayload = await getJson(base + "/actions/runs?head_sha=" + sha + "&per_page=50");
  if (!runsPayload) return null;
  const runs = Array.isArray(runsPayload.workflow_runs) ? runsPayload.workflow_runs.map(object) : [];
  const matching = runs.filter(run =>
    run.head_sha === sha && run.head_branch === config.expectedBranch
    && run.name === "Edu3D CI" && Number(run.workflow_id) === config.workflowId
    && run.status === "completed" && run.conclusion === "success"
    && ["push", "pull_request"].includes(String(run.event))
  );
  if (!matching.length) return null;
  matching.sort((a, b) => Number(b.run_number ?? 0) - Number(a.run_number ?? 0));
  const runId = Number(matching[0].id);
  if (!Number.isSafeInteger(runId) || runId <= 0) return null;
  const candidateRun = await getJson(base + "/actions/runs/" + runId);
  if (!candidateRun || Number(candidateRun.id) !== runId
    || Number(candidateRun.workflow_id) !== config.workflowId
    || candidateRun.name !== "Edu3D CI" || candidateRun.path !== workflowPath
    || candidateRun.head_sha !== sha || candidateRun.head_branch !== config.expectedBranch
    || candidateRun.status !== "completed" || candidateRun.conclusion !== "success"
    || !["push", "pull_request"].includes(String(candidateRun.event))
    || Number(object(candidateRun.repository).id) !== config.repositoryId
    || Number(object(candidateRun.head_repository).id) !== config.repositoryId) return null;

  const commitPayload = await getJson(base + "/commits/" + sha);
  if (!commitPayload) return null;
  const changedFiles = Array.isArray(commitPayload.files) ? commitPayload.files.map(object) : [];
  const expectedFiles = [...record.proposal.files].sort();
  const actualFiles = changedFiles.map(file => String(file.filename ?? "")).sort();
  if (!expectedFiles.length || expectedFiles.length !== actualFiles.length
    || expectedFiles.some((path, index) => path !== actualFiles[index])
    || changedFiles.some(file => file.status !== "modified")) return null;

  // Require exact stored proposal hunks to match GitHub's per-file patch.
  if (typeof record.patchContent !== "string" || !record.patchContent) return null;
  const proposalSections = new Map<string, string[]>();
  for (const block of record.patchContent.split(/(?=^diff --git )/m)) {
    const header = block.match(/^diff --git a\/(.+) b\/([^\n]+)$/m);
    const oldPath = block.match(/^--- a\/(.+)$/m)?.[1];
    const newPath = block.match(/^\+\+\+ b\/(.+)$/m)?.[1];
    if (!header || !oldPath || !newPath || oldPath !== newPath || header[1] !== newPath) return null;
    const hunks = hunkSections(block);
    if (!hunks.length || proposalSections.has(newPath)) return null;
    proposalSections.set(newPath, hunks);
  }
  if (proposalSections.size !== changedFiles.length) return null;
  for (const file of changedFiles) {
    const path = String(file.filename ?? "");
    const proposedHunks = proposalSections.get(path);
    const githubHunks = hunkSections(typeof file.patch === "string" ? file.patch : "");
    if (!proposedHunks || !githubHunks.length || proposedHunks.length !== githubHunks.length
      || proposedHunks.some((hunk, index) => hunk !== githubHunks[index])) return null;
  }

  const jobsPayload = await getJson(base + "/actions/runs/" + runId + "/jobs?per_page=100");
  const jobs = Array.isArray(jobsPayload?.jobs) ? jobsPayload.jobs.map(object) : [];
  for (const [jobName, stepNames] of Object.entries(requiredSteps)) {
    const job = jobs.find(item => item.run_id === runId && item.name === jobName
      && item.status === "completed" && successful(item.conclusion));
    if (!job || !Array.isArray(job.steps)) return null;
    const steps = job.steps.map(object);
    for (const stepName of stepNames) {
      const step = steps.find(item => item.name === stepName);
      if (!step || step.status !== "completed" || !successful(step.conclusion)) return null;
    }
  }

  // A trusted origin run must be a failed push on this same branch/workflow,
  // and it must be an ancestor of the exact passing candidate commit.
  const originRunId = record.originRunId;
  if (!Number.isSafeInteger(originRunId) || Number(originRunId) <= 0) {
    return { failureCategory: "unknown", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  }
  const origin = await getJson(base + "/actions/runs/" + originRunId);
  if (!origin || Number(origin.id) !== originRunId || Number(origin.workflow_id) !== config.workflowId
    || origin.name !== "Edu3D CI" || origin.path !== workflowPath
    || origin.head_branch !== config.expectedBranch || origin.event !== "push"
    || origin.status !== "completed" || origin.conclusion !== "failure"
    || Number(object(origin.repository).id) !== config.repositoryId
    || Number(object(origin.head_repository).id) !== config.repositoryId
    || typeof origin.head_sha !== "string" || !shaPattern.test(origin.head_sha)) {
    return { failureCategory: "unknown", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  }
  const parents = Array.isArray(commitPayload.parents) ? commitPayload.parents.map(object) : [];
  // The originating failed run must be for the direct parent of this patch
  // commit; this prevents attaching an unrelated historical failure to a
  // candidate merely because both belong to the same branch.
  if (String(parents[0]?.sha ?? "") !== origin.head_sha) {
    return { failureCategory: "unknown", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  }
  // The originating run and passing candidate must have executed the same
  // workflow definition. This blocks a candidate from inheriting trust from
  // a parent commit that changed the CI workflow itself.
  const [originWorkflowFile, candidateWorkflowFile] = await Promise.all([
    getJson(base + "/contents/" + workflowPath + "?ref=" + origin.head_sha),
    getJson(base + "/contents/" + workflowPath + "?ref=" + sha)
  ]);
  if (!originWorkflowFile || !candidateWorkflowFile
    || originWorkflowFile.path !== workflowPath || candidateWorkflowFile.path !== workflowPath
    || typeof originWorkflowFile.sha !== "string" || !originWorkflowFile.sha
    || originWorkflowFile.sha !== candidateWorkflowFile.sha) {
    return { failureCategory: "unknown", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  }
  const compare = await getJson(base + "/compare/" + origin.head_sha + "..." + sha);
  if (!compare || compare.status !== "ahead") {
    return { failureCategory: "unknown", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  }
  const originJobsPayload = await getJson(base + "/actions/runs/" + originRunId + "/jobs?per_page=100");
  const originJobs = Array.isArray(originJobsPayload?.jobs) ? originJobsPayload.jobs.map(object) : [];
  const failureCategory = deriveTrustedFailureCategory(originJobs, originRunId);
  return { failureCategory, ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
}

export const productionGitHubEvidenceProvider = (record: PatchApprovalRecord) =>
  getGitHubVerifiedPatchEvidence(record, {
    token: process.env.GITHUB_ACTIONS_READ_TOKEN ?? "",
    repository: process.env.EDU3D_GITHUB_REPOSITORY ?? "koenbroto25/edu3d-studio",
    repositoryId: Number(process.env.EDU3D_GITHUB_REPOSITORY_ID ?? "1494583390"),
    workflowId: Number(process.env.EDU3D_GITHUB_WORKFLOW_ID ?? "452024902"),
    expectedBranch: process.env.EDU3D_PATCH_APPROVAL_BRANCH ?? ""
  });
