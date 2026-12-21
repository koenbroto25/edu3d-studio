const REQUIRED_JOBS = ["validate", "browser-e2e", "video-render"];
const REQUIRED_LANES = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const ACCEPTED_LANE_STATES = new Set(["AUTOMATED-PASS", "SIMULATED-PASS"]);
function isSha(value) { return typeof value === "string" && /^[a-f0-9]{40}$/i.test(value); }
export function buildReleaseReadinessScorecard(input) {
  const errors = []; const headSha = input?.headSha;
  if (!isSha(headSha)) errors.push("headSha must be a full 40-character commit SHA.");
  const ci = input?.ci;
  if (!ci || ci.headSha !== headSha) errors.push("CI evidence must identify the exact scorecard head SHA.");
  for (const job of REQUIRED_JOBS) if (ci?.jobs?.[job] !== "success") errors.push(`Required CI job ${job} is not successful.`);
  const lanes = input?.lanes && typeof input.lanes === "object" ? input.lanes : {};
  for (const lane of REQUIRED_LANES) {
    const evidence = lanes[lane];
    if (!evidence || !ACCEPTED_LANE_STATES.has(evidence.status)) { errors.push(`${lane} is not closed with an accepted automated evidence state.`); continue; }
    if (evidence.headSha !== headSha) errors.push(`${lane} evidence is not tied to the exact scorecard SHA.`);
    if (typeof evidence.evidenceRef !== "string" || !evidence.evidenceRef.trim()) errors.push(`${lane} is missing an immutable evidence reference.`);
  }
  const defects = input?.criticalHighDefects;
  if (!Number.isInteger(defects) || defects < 0) errors.push("criticalHighDefects must be a non-negative integer.");
  else if (defects > 0) errors.push("Unresolved critical/high defects remain.");
  return Object.freeze({ result: errors.length ? "NOT-READY" : "TECHNICAL-READY", headSha: isSha(headSha) ? headSha : null, requiredJobs: [...REQUIRED_JOBS], requiredLanes: [...REQUIRED_LANES], unresolvedCount: errors.length, errors });
}
