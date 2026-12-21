import test from "node:test";
import assert from "node:assert/strict";
import { buildReleaseReadinessScorecard } from "./release-readiness-scorecard.mjs";
const headSha = "a".repeat(40);
const fixture = () => ({ headSha, ci: { headSha, jobs: { validate: "success", "browser-e2e": "success", "video-render": "success" } }, lanes: Object.fromEntries(["W1","W2","W3","W4","W5","W6","W7","W8"].map(lane => [lane, { status: "AUTOMATED-PASS", headSha, evidenceRef: `ci://${lane}/evidence` }])), criticalHighDefects: 0 });
test("requires exact-head CI, W1-W8 evidence and zero critical/high defects", () => { const result = buildReleaseReadinessScorecard(fixture()); assert.equal(result.result, "TECHNICAL-READY"); assert.equal(result.unresolvedCount, 0); });
test("rejects CI from another SHA", () => { const input = fixture(); input.ci.headSha = "b".repeat(40); const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.includes("exact scorecard head SHA"))); });
test("rejects missing lane evidence and critical/high defects", () => { const input = fixture(); delete input.lanes.W8; input.criticalHighDefects = 1; const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.startsWith("W8"))); assert.ok(result.errors.some(x => x.includes("critical/high"))); });
test("allows an explicitly simulated lane but still requires exact SHA", () => { const input = fixture(); input.lanes.W7.status = "SIMULATED-PASS"; input.lanes.W7.headSha = "c".repeat(40); const result = buildReleaseReadinessScorecard(input); assert.equal(result.result, "NOT-READY"); assert.ok(result.errors.some(x => x.includes("W7 evidence"))); });
