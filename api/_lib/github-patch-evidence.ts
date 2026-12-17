declare const process: { env: Record<string, string | undefined> };
import type { PatchApprovalRecord, PatchAutoApprovalContext } from "./orchestration.js";

export interface GitHubEvidenceConfig {
  token: string;
  repository: string;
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
    if (current && (line.startsWith(" ") || line.startsWith("+") || line.startsWith("-") || line.startsWith("\\\\"))) current.push(line);
    else if (current) {
      hunks.push(current.join("\n"));
      current = null;
    }
  }
  if (current) hunks.push(current.join("\n"));
  return hunks;
};
const requiredSteps: Record<string, string[]> = {
  validate: ["Security scan gate", "Dependency security gate", "API helper tests", "Typecheck", "Build"],
  "browser-e2e": ["Browser smoke tests"]
};

/** Evidence comes directly from GitHub Actions for the exact candidate SHA. */
export async function getGitHubVerifiedPatchEvidence(
  record: PatchApprovalRecord,
  config: GitHubEvidenceConfig
): Promise<PatchAutoApprovalContext | null> {
  const sha = record.candidateHead;
  if (!sha || !/^[a-f0-9]{40}$/i.test(sha) || !config.token || !config.expectedBranch
    || !/^[^/]+\/[^/]+$/.test(config.repository)) return null;
  const request = config.fetcher ?? fetch;
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: "Bearer " + config.token,
    "X-GitHub-Api-Version": "2022-11-28"
  };
  const base = "https://api.github.com/repos/" + config.repository;
  const runsResponse = await request(base + "/actions/runs?head_sha=" + sha + "&per_page=50", { headers });
  if (!runsResponse.ok) return null;
  const runsPayload = object(await runsResponse.json());
  const runs = Array.isArray(runsPayload.workflow_runs) ? runsPayload.workflow_runs : [];
  const matching = runs.filter(value => {
    const run = object(value);
    return run.head_sha === sha && run.head_branch === config.expectedBranch
      && run.name === "Edu3D CI" && run.status === "completed" && run.conclusion === "success"
      && ["push", "pull_request"].includes(String(run.event));
  });
  if (!matching.length) return null;
  matching.sort((a, b) => Number(object(b).run_number ?? 0) - Number(object(a).run_number ?? 0));
  const runId = Number(object(matching[0]).id);
  if (!Number.isSafeInteger(runId) || runId <= 0) return null;
  const commitResponse = await request(base + "/commits/" + sha, { headers });
  if (!commitResponse.ok) return null;
  const commitPayload = object(await commitResponse.json());
  const changedFiles = Array.isArray(commitPayload.files) ? commitPayload.files.map(object) : [];
  const expectedFiles = [...record.proposal.files].sort();
  const actualFiles = changedFiles.map(file => String(file.filename ?? "")).sort();
  if (!expectedFiles.length || expectedFiles.length !== actualFiles.length
    || expectedFiles.some((path, index) => path !== actualFiles[index])
    || changedFiles.some(file => file.status !== "modified")) return null;

  // A path-only match is insufficient: require every stored proposal hunk to
  // be identical to GitHub's hunk data for this exact commit and file.
  if (typeof record.patchContent !== "string" || !record.patchContent) return null;
  const proposalSections = new Map<string, string[]>();
  const proposalBlocks = record.patchContent.split(/(?=^diff --git )/m);
  for (const block of proposalBlocks) {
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
    const githubPatch = typeof file.patch === "string" ? file.patch : "";
    const proposedHunks = proposalSections.get(path);
    const githubHunks = hunkSections(githubPatch);
    if (!proposedHunks || !githubHunks.length
      || proposedHunks.length !== githubHunks.length
      || proposedHunks.some((hunk, index) => hunk !== githubHunks[index])) return null;
  }

  const jobsResponse = await request(base + "/actions/runs/" + runId + "/jobs?per_page=100", { headers });
  if (!jobsResponse.ok) return null;
  const jobsPayload = object(await jobsResponse.json());
  const jobs = Array.isArray(jobsPayload.jobs) ? jobsPayload.jobs.map(object) : [];
  for (const [jobName, stepNames] of Object.entries(requiredSteps)) {
    const job = jobs.find(item => item.name === jobName && item.status === "completed" && successful(item.conclusion));
    if (!job || !Array.isArray(job.steps)) return null;
    const steps = job.steps.map(object);
    for (const stepName of stepNames) {
      const step = steps.find(item => item.name === stepName);
      if (!step || step.status !== "completed" || !successful(step.conclusion)) return null;
    }
  }
  // CI success cannot identify the reason a proposal exists. Until a trusted
  // failure-triage artifact is wired in, classify as unknown and fail closed.
  return { failureCategory: "unknown", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
}

export const productionGitHubEvidenceProvider = (record: PatchApprovalRecord) =>
  getGitHubVerifiedPatchEvidence(record, {
    token: process.env.GITHUB_ACTIONS_READ_TOKEN ?? "",
    repository: process.env.EDU3D_GITHUB_REPOSITORY ?? "koenbroto25/edu3d-studio",
    expectedBranch: process.env.EDU3D_PATCH_APPROVAL_BRANCH ?? ""
  });
