export const REQUIRED_JOBS = ["validate", "browser-e2e", "video-render"];
export const REQUIRED_LANES = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const ACCEPTED_LANE_STATES = new Set(["AUTOMATED-PASS", "SIMULATED-PASS"]);
function isSha(value) { return typeof value === "string" && /^[a-f0-9]{40}$/i.test(value); }
function isEvidenceDigest(value) { return typeof value === "string" && /^[a-f0-9]{64}$/i.test(value); }
function isEvidenceRef(value) {
  if (typeof value !== "string" || value !== value.trim()) return false;
  try { const url = new URL(value); return url.protocol === "https:" && Boolean(url.hostname); }
  catch { return false; }
}
function isSafeEvidencePath(value) {
  return typeof value === "string" && value.trim().length > 0
    && !value.includes("\0") && !value.startsWith("/")
    && !/^[a-zA-Z]:[\\/]/.test(value)
    && !value.split(/[\\/]/).includes("..");
}
function validateEvidence(entry, label, errors) {
  if (!entry || !isEvidenceRef(entry.evidenceRef)) errors.push(`${label} is missing an HTTPS evidence reference.`);
  if (!entry || !isSafeEvidencePath(entry.evidencePath)) errors.push(`${label} must provide a safe relative evidencePath.`);
  if (!entry || !isEvidenceDigest(entry.evidenceDigest)) errors.push(`${label} is missing a SHA-256 evidence digest.`);
}
export function buildReleaseReadinessScorecard(input) {
  const errors = []; const headSha = input?.headSha;
  if (!isSha(headSha)) errors.push("headSha must be a full 40-character commit SHA.");
  const ci = input?.ci;
  if (!ci || ci.headSha !== headSha) errors.push("CI evidence must identify the exact scorecard head SHA.");
  for (const job of REQUIRED_JOBS) if (ci?.jobs?.[job] !== "success") errors.push(`Required CI job ${job} is not successful.`);
  validateEvidence(ci, "CI", errors);
  const lanes = input?.lanes && typeof input.lanes === "object" ? input.lanes : {};
  for (const lane of REQUIRED_LANES) {
    const evidence = lanes[lane];
    if (!evidence || !ACCEPTED_LANE_STATES.has(evidence.status)) { errors.push(`${lane} is not closed with an accepted automated evidence state.`); continue; }
    if (evidence.headSha !== headSha) errors.push(`${lane} evidence is not tied to the exact scorecard SHA.`);
    validateEvidence(evidence, lane, errors);
  }
  const defects = input?.criticalHighDefects;
  if (!Number.isInteger(defects) || defects < 0) errors.push("criticalHighDefects must be a non-negative integer.");
  else if (defects > 0) errors.push("Unresolved critical/high defects remain.");
  return Object.freeze({ result: errors.length ? "NOT-READY" : "STRUCTURE-VALID", headSha: isSha(headSha) ? headSha : null, requiredJobs: [...REQUIRED_JOBS], requiredLanes: [...REQUIRED_LANES], unresolvedCount: errors.length, errors });
}
