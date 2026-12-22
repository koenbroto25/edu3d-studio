import test from "node:test";
import assert from "node:assert/strict";
import { buildReleaseReadinessScorecard, REQUIRED_LANE_STATES } from "./release-readiness-scorecard.mjs";
const headSha = "a".repeat(40);
const digest = "d".repeat(64);
const fixture = () => ({
  headSha,
  ci: { headSha, jobs: { validate: "success", "browser-e2e": "success", "video-render": "success" }, evidenceRef: "https://github.com/koenbroto25/edu3d-studio/actions/runs/1", evidencePath: "ci-evidence.json", evidenceDigest: digest },
  lanes: Object.fromEntries(["W1","W2","W3","W4","W5","W6","W7","W8"].map(lane => [lane, { status: REQUIRED_LANE_STATES[lane], headSha, evidenceRef: `https://github.com/koenbroto25/edu3d-studio/actions/runs/1#${lane}`, evidencePath: `${lane}-evidence.json`, evidenceDigest: digest }])),
  criticalHighDefects: 0
});
test("validates exact-head CI, W1-W8 evidence structure, safe artifact paths and zero critical/high defects", () => { const result = buildReleaseReadinessScorecard(fixture()); assert.equal(result.result, "STRUCTURE-VALID"); assert.equal(result.unresolvedCount, 0); });
test("rejects CI from another SHA", () => { const input = fixture(); input.ci.headSha = "b".repeat(40); const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.includes("exact scorecard head SHA"))); });
test("rejects generic automated status for W1 and simulated-only status for W8", () => {
  const input = fixture();
  input.lanes.W1.status = "ACADEMIC-ITEM-REVIEW-PASS";
  input.lanes.W8.status = "SIMULATED-PASS";
  const result = buildReleaseReadinessScorecard(input);
  assert.equal(result.result, "NOT-READY");
  assert.ok(result.errors.some(x => x.includes("W1") && x.includes("AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS")));
  assert.ok(result.errors.some(x => x.includes("W8") && x.includes("BOUNDED-ORCHESTRATION-PASS")));
});
test("rejects missing lane evidence and critical/high defects", () => { const input = fixture(); delete input.lanes.W8; input.criticalHighDefects = 1; const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.startsWith("W8"))); assert.ok(result.errors.some(x => x.includes("critical/high"))); });
test("allows simulated lane evidence only with exact SHA and HTTPS reference", () => { const input = fixture(); input.lanes.W7.status = "SIMULATED-PASS"; input.lanes.W7.headSha = "c".repeat(40); const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.includes("W7 evidence"))); });
test("rejects lane evidence without a SHA-256 digest", () => { const input = fixture(); delete input.lanes.W4.evidenceDigest; const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.includes("W4") && x.includes("SHA-256"))); });
test("rejects non-HTTPS references and unsafe evidence paths", () => { const input = fixture(); input.ci.evidenceRef = "ci://main/run/1"; input.lanes.W2.evidencePath = "../outside.json"; const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.startsWith("CI"))); assert.ok(result.errors.some(x => x.includes("W2") && x.includes("safe relative evidencePath"))); });
