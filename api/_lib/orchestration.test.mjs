import test from "node:test";
import assert from "node:assert/strict";
import { validatePlan, executePlan, authorizeTask, GeminiKeyRouter, mediaPipelineGates, canStartMediaPipeline, classifyFailure, runEdu3dPilot, createEdu3dPilotPlan, createRunRecord, resumeEdu3dPilot, runVerificationRepairLoop, sanitizeFailureMessage, validatePatchProposal, createPatchApprovalRecord, decidePatchProposal, evaluatePatchAutoApproval } from "./orchestration.ts";
const plan = (tasks, extra = {}) => ({ id: "run-demo", version: 1, goal: "Pilot orchestration", tasks, maxConcurrency: 2, tokenBudget: 100, allowLiveProviders: false, allowExternalEffects: false, ...extra });
const task = (id, dependsOn = [], worker = "mock") => ({ id, title: id, worker, dependsOn, input: {}, risk: "low", allowedPaths: ["src"] });

test("validates DAG dependencies and rejects cycles, unsafe paths and duplicate IDs", () => {
  assert.deepEqual(validatePlan(plan([task("a"), task("b", ["a"])])), []);
  assert.ok(validatePlan(plan([task("a", ["b"]), task("b", ["a"])] )).some(x => x.includes("cycle")));
  assert.ok(validatePlan(plan([task("a", ["missing"])] )).some(x => x.includes("missing task")));
  assert.ok(validatePlan(plan([task("a"), task("a")])).some(x => x.includes("duplicate")));
  assert.ok(validatePlan(plan([{ ...task("a"), allowedPaths: ["../secrets"] }])).some(x => x.includes("unsafe")));
});
test("runs independent workers concurrently and releases dependent tasks after success", async () => {
  const starts = []; let active = 0, peak = 0;
  const workers = { mock: async ({ task: current }) => { starts.push(current.id); active++; peak = Math.max(peak, active); await new Promise(resolve => setTimeout(resolve, 15)); active--; return { output: current.id, evidence: [{ kind: "test", ref: "unit", passed: true }], tokensUsed: 5 }; }};
  const result = await executePlan(plan([task("a"), task("b"), task("c", ["a", "b"])]), { workers, store: { async create() {}, async save() {} } });
  assert.equal(result.status, "succeeded"); assert.ok(peak > 1); assert.deepEqual(starts.sort(), ["a", "b", "c"]); assert.equal(result.tokenUsage, 15); assert.equal(result.tasks.c.status, "succeeded");
});
test("bounds concurrency and blocks descendants when a prerequisite fails", async () => {
  let active = 0, peak = 0;
  const workers = { mock: async ({ task: current }) => { active++; peak = Math.max(peak, active); await new Promise(resolve => setTimeout(resolve, 5)); active--; if (current.id === "bad") throw new Error("controlled failure"); return { output: current.id }; }};
  const result = await executePlan(plan([task("bad"), task("independent"), task("downstream", ["bad"])], { maxConcurrency: 1 }), { workers, store: { async create() {}, async save() {} } });
  assert.equal(peak, 1); assert.equal(result.tasks.downstream.status, "blocked"); assert.equal(result.status, "failed");
});
test("enforces retry ceiling, token budget, cancellation and worker registration", async () => {
  let calls = 0;
  const retry = await executePlan(plan([{ ...task("retry"), maxAttempts: 2 }]), { workers: { mock: async () => { calls++; throw new Error("transient"); } }, store: { async create() {}, async save() {} } });
  assert.equal(calls, 2); assert.equal(retry.tasks.retry.status, "failed");
  const overBudget = await executePlan(plan([task("expensive")], { tokenBudget: 2 }), { workers: { mock: async () => ({ output: {}, tokensUsed: 3 }) }, store: { async create() {}, async save() {} } });
  assert.equal(overBudget.status, "failed");
  const cancelled = await executePlan(plan([task("cancelled")]), { workers: { mock: async () => ({ output: true }) }, cancelled: () => true, store: { async create() {}, async save() {} } });
  assert.equal(cancelled.status, "cancelled");
  const missing = await executePlan(plan([task("missing", [], "not-registered")]), { workers: {}, store: { async create() {}, async save() {} } });
  assert.equal(missing.tasks.missing.status, "failed");
});
test("policy gates prevent live Gemini and external side effects by default", () => {
  const p = plan([task("live", [], "gemini-worker")]);
  assert.equal(authorizeTask(p.tasks[0], p).allowed, false);
  assert.equal(authorizeTask({ ...task("publish"), risk: "external" }, p).allowed, false);
  assert.equal(authorizeTask(task("mock"), p).allowed, true);
});
test("health-aware Gemini router rotates aliases, cools down quota failures and redacts keys", () => {
  const router = new GeminiKeyRouter([{ alias: "primary", key: "secret-one" }, { alias: "secondary", key: "secret-two" }], 1000);
  assert.equal(router.next(100).alias, "primary"); router.report("primary", { status: 429 }, 100);
  assert.equal(router.next(100).alias, "secondary"); assert.equal(router.next(500).alias, "secondary"); assert.equal(router.next(1200).alias, "primary");
  assert.equal(JSON.stringify(router.snapshot()).includes("secret-one"), false);
});
test("media workflow remains blocked until every approval gate passes", () => {
  const gates = mediaPipelineGates(); assert.equal(canStartMediaPipeline(gates), false);
  for (const gate of gates) gate.approved = true;
  assert.equal(canStartMediaPipeline(gates), true);
});

test("scheduler blocks high-risk and external workers before dispatch", async () => {
  let calls = 0;
  const risky = { ...task("live-provider", [], "gemini-worker"), risk: "high" };
  const publish = { ...task("publish", [], "publisher"), risk: "external" };
  const result = await executePlan(plan([risky, publish]), {
    workers: { "gemini-worker": async () => { calls++; return { output: "unexpected" }; }, publisher: async () => { calls++; return { output: "unexpected" }; } },
    store: { async create() {}, async save() {} }
  });
  assert.equal(calls, 0);
  assert.equal(result.tasks["live-provider"].status, "blocked");
  assert.equal(result.tasks.publish.status, "blocked");
  assert.equal(result.status, "failed");
});

test("classifies CI failures into bounded specialist routing categories", () => {
  assert.equal(classifyFailure("Playwright assertion failed"), "test");
  assert.equal(classifyFailure("tsc type error"), "typecheck");
  assert.equal(classifyFailure("npm audit high vulnerability"), "dependency");
  assert.equal(classifyFailure("429 RESOURCE_EXHAUSTED quota"), "provider-quota");
  assert.equal(classifyFailure("secret leaked in output"), "security");
  assert.equal(classifyFailure("unmapped failure"), "unknown");
});
test("executes the six-lane Edu3D backlog pilot in mock-only mode with evidence", async () => {
  const checkpoints = [];
  const result = await runEdu3dPilot({ async create(record) { checkpoints.push(record.status); }, async save(record) { checkpoints.push(record.status); } });
  assert.equal(result.status, "succeeded");
  assert.equal(Object.keys(result.tasks).length, 6);
  assert.ok(Object.values(result.tasks).every(item => item.status === "succeeded" && item.evidence.length === 1 && item.evidence[0].passed));
  assert.equal(result.tokenUsage, 0);
  assert.equal(checkpoints[0], "queued");
  assert.ok(checkpoints.includes("running"));
});

test("resumes interrupted pilot from persisted checkpoint without repeating succeeded tasks", async () => {
  const plan = createEdu3dPilotPlan("resume-pilot-01");
  const record = createRunRecord(plan, "2026-12-17T00:00:00.000Z");
  record.ownerId = "user:owner";
  record.workspaceId = "workspace:test";
  record.status = "running";
  record.tasks["lane-a-manifest"] = {
    taskId: "lane-a-manifest", status: "succeeded", attempts: 1,
    output: { preserved: true }, evidence: [{ kind: "test", ref: "prior/lane-a", passed: true }]
  };
  record.tasks["lane-b-academic"].status = "running";
  record.tasks["lane-b-academic"].attempts = 1;
  record.tasks["lane-b-academic"].error = "process terminated";
  const saves = [];
  const store = {
    async create() { throw new Error("resume must not create a second run"); },
    async save(value) { saves.push(structuredClone(value)); }
  };
  const resumed = await resumeEdu3dPilot(record, store);
  assert.equal(resumed.status, "succeeded");
  assert.equal(resumed.runId, "resume-pilot-01");
  assert.deepEqual(resumed.tasks["lane-a-manifest"].output, { preserved: true });
  assert.equal(resumed.tasks["lane-a-manifest"].attempts, 1);
  assert.equal(resumed.tasks["lane-b-academic"].status, "succeeded");
  assert.ok(resumed.events.some(item => item.type === "run.resumed"));
  assert.equal(saves.length > 0, true);
});
test("refuses to resume succeeded or non-pilot persisted plans", async () => {
  const plan = createEdu3dPilotPlan("already-done");
  const record = createRunRecord(plan);
  record.status = "succeeded";
  const store = { async create() {}, async save() {} };
  await assert.rejects(() => resumeEdu3dPilot(record, store), /cannot be resumed/);
  const tampered = createRunRecord(plan);
  tampered.plan.allowExternalEffects = true;
  await assert.rejects(() => resumeEdu3dPilot(tampered, store), /fixed mock-only/);
});

test("verification repair loop retries bounded test failures and retests exact patch", async () => {
  let verifies = 0, repairs = 0;
  const result = await runVerificationRepairLoop({
    maxRepairs: 2,
    async verify() {
      verifies++;
      return verifies < 2
        ? { passed: false, message: "Playwright assertion failed", evidence: [{ kind: "test", ref: "ci/fail", passed: false }] }
        : { passed: true, evidence: [{ kind: "test", ref: "ci/retest", passed: true }] };
    },
    async repair(input) {
      repairs++;
      assert.equal(input.category, "test");
      return { patchRef: "patch/repair-" + input.attempt, evidence: [{ kind: "review", ref: "repair-review", passed: true }] };
    }
  });
  assert.equal(result.passed, true);
  assert.equal(result.attempts, 1);
  assert.equal(verifies, 2);
  assert.equal(repairs, 1);
  assert.deepEqual(result.patchRefs, ["patch/repair-1"]);
});
test("verification repair loop refuses security and dependency auto-repair", async () => {
  let repairs = 0;
  const result = await runVerificationRepairLoop({
    maxRepairs: 2,
    async verify() { return { passed: false, message: "Secret credential leaked in CI output" }; },
    async repair() { repairs++; return { patchRef: "unexpected" }; }
  });
  assert.equal(result.passed, false);
  assert.equal(result.category, "security");
  assert.equal(repairs, 0);
  assert.match(result.stoppedReason, /human\/provider approval/);
});
test("verification repair loop enforces a strict repair ceiling", async () => {
  let verifies = 0, repairs = 0;
  const result = await runVerificationRepairLoop({
    maxRepairs: 1,
    async verify() { verifies++; return { passed: false, message: "TypeScript typecheck failed" }; },
    async repair() { repairs++; return { patchRef: "patch/type-fix" }; }
  });
  assert.equal(result.passed, false);
  assert.equal(result.attempts, 1);
  assert.equal(verifies, 2);
  assert.equal(repairs, 1);
  assert.equal(result.stoppedReason, "repair limit reached");
});

test("failure messages are redacted before specialist repair routing", () => {
  const safe = sanitizeFailureMessage("Bearer ghp_abcdefghijklmnopqrstuvwxyz123456 GOOGLE_KEY=AIza0123456789abcdefghijklmnop");
  assert.equal(safe.includes("ghp_abcdefghijklmnopqrstuvwxyz123456"), false);
  assert.equal(safe.includes("AIza0123456789abcdefghijklmnop"), false);
  assert.match(safe, /REDACTED/);
});


test("patch proposal validator accepts bounded allowlisted text diffs without applying them", () => {
  const proposal = validatePatchProposal({
    proposalId: "test-fix-001",
    allowedPaths: ["api/_lib"],
    patch: "*** Begin Patch\n--- a/api/_lib/example.ts\n+++ b/api/_lib/example.ts\n@@\n-old\n+new\n"
  });
  assert.equal(proposal.patchRef, "patch-proposal/test-fix-001");
  assert.deepEqual(proposal.files, ["api/_lib/example.ts"]);
  assert.ok(proposal.patchBytes > 0);
});
test("patch proposal validator rejects traversal, unapproved paths, binary and secret-bearing patches", () => {
  const base = { proposalId: "test-fix-002", allowedPaths: ["api/_lib"] };
  assert.throws(() => validatePatchProposal({ ...base, patch: "--- a/api/_lib/x.ts\n+++ b/../../outside.ts\n+bad" }), /unsafe|allowlist/i);
  assert.throws(() => validatePatchProposal({ ...base, patch: "--- a/src/x.ts\n+++ b/src/x.ts\n+bad" }), /allowlist/i);
  assert.throws(() => validatePatchProposal({ ...base, patch: "GIT binary patch\n" }), /Binary/i);
  assert.throws(() => validatePatchProposal({ ...base, patch: "--- a/api/_lib/x.ts\n+++ b/api/_lib/x.ts\n+password=supersecret" }), /secret/i);
});
test("patch proposal validator enforces size, file-count and duplicate-file limits", () => {
  const base = { proposalId: "test-fix-003", allowedPaths: ["api/_lib"] };
  assert.throws(() => validatePatchProposal({ ...base, patch: "x".repeat(65 * 1024) }), /64 KiB/i);
  const many = Array.from({ length: 11 }, (_, i) => `--- a/api/_lib/${i}.ts\n+++ b/api/_lib/${i}.ts\n+x\n`).join("");
  assert.throws(() => validatePatchProposal({ ...base, patch: many }), /between one and ten/i);
  const duplicate = "--- a/api/_lib/x.ts\n+++ b/api/_lib/x.ts\n+x\n--- a/api/_lib/x.ts\n+++ b/api/_lib/x.ts\n+y";
  assert.throws(() => validatePatchProposal({ ...base, patch: duplicate }), /unique/i);
});

test("patch proposal validator rejects rename, file creation and deletion operations", () => {
  const base = { proposalId: "test-fix-004", allowedPaths: ["api/_lib"] };
  assert.throws(() => validatePatchProposal({ ...base, patch: "--- a/api/_lib/a.ts\n+++ b/api/_lib/b.ts\n+x" }), /rename\/create\/delete/i);
  assert.throws(() => validatePatchProposal({ ...base, patch: "--- /dev/null\n+++ b/api/_lib/new.ts\n+x" }), /existing files/i);
  assert.throws(() => validatePatchProposal({ ...base, patch: "--- a/api/_lib/old.ts\n+++ /dev/null\n-x" }), /existing files/i);
});


test("patch approval requires a different reviewer and records a single decision", () => {
  const proposal = validatePatchProposal({
    proposalId: "approval-case-01", allowedPaths: ["api/_lib"],
    patch: "--- a/api/_lib/a.ts\n+++ b/api/_lib/a.ts\n-old\n+new\n"
  });
  const pending = createPatchApprovalRecord(proposal, "admin-a", "2026-12-17T00:00:00.000Z");
  assert.equal(pending.status, "pending");
  assert.throws(() => decidePatchProposal(pending, "admin-a", "approved", "2026-12-17T00:01:00.000Z"), /different authenticated reviewer/i);
  const approved = decidePatchProposal(pending, "admin-b", "approved", "2026-12-17T00:02:00.000Z", "Reviewed in sandbox plan.");
  assert.equal(approved.status, "approved");
  assert.equal(approved.decision?.reviewerId, "admin-b");
  assert.throws(() => decidePatchProposal(approved, "admin-c", "rejected", "2026-12-17T00:03:00.000Z"), /already been decided/i);
  assert.equal(pending.status, "pending");
});
test("patch approval rejects expired records, invalid TTL and oversized notes", () => {
  const proposal = { proposalId: "approval-case-02", patchRef: "patch-proposal/approval-case-02", files: ["api/_lib/a.ts"], patchBytes: 30 };
  assert.throws(() => createPatchApprovalRecord(proposal, "admin-a", "2026-12-17T00:00:00.000Z", 1), /metadata is invalid/i);
  const pending = createPatchApprovalRecord(proposal, "admin-a", "2026-12-17T00:00:00.000Z", 60_000);
  assert.throws(() => decidePatchProposal(pending, "admin-b", "approved", "2026-12-17T00:02:00.000Z"), /expired/i);
  assert.throws(() => decidePatchProposal(pending, "admin-b", "approved", "2026-12-17T00:00:30.000Z", "x".repeat(501)), /500 characters/i);
});


test("automatic patch approval accepts only tiny test/documentation patches after all exact-head checks", () => {
  const proposal = { proposalId: "auto-policy-001", patchRef: "patch-proposal/auto-policy-001", files: ["tests/orchestration.test.mjs", "docs/ROADMAP.md"], patchBytes: 1200 };
  const pending = createPatchApprovalRecord(proposal, "worker:repair", "2026-12-17T00:00:00.000Z");
  const result = evaluatePatchAutoApproval(pending, {
    failureCategory: "test", ciPassed: true, securityScanPassed: true,
    dependencyAuditPassed: true, exactHeadVerified: true
  }, "2026-12-17T00:01:00.000Z");
  assert.equal(result.status, "auto-approved", result.reason);
  assert.equal(result.record.status, "approved");
  assert.equal(result.record.decision?.reviewerId, "system:auto-policy:v1");
  assert.match(result.reason, /separately gated/i);
  assert.equal(pending.status, "pending");
});
test("automatic patch approval fails closed for application, auth, security, config and oversized changes", () => {
  const context = { failureCategory: "test", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  for (const path of ["src/app.ts", "api/auth/session.ts", "api/_lib/security.ts", ".github/workflows/ci.yml", "package.json"]) {
    const record = createPatchApprovalRecord({ proposalId: "auto-deny-" + Math.random().toString(36).slice(2, 10), patchRef: "patch", files: [path], patchBytes: 100 }, "worker");
    assert.equal(evaluatePatchAutoApproval(record, context).status, "manual-review", path);
  }
  const oversized = createPatchApprovalRecord({ proposalId: "auto-too-large", patchRef: "patch", files: ["tests/a.test.ts"], patchBytes: 17 * 1024 }, "worker");
  assert.equal(evaluatePatchAutoApproval(oversized, context).status, "manual-review");
});
test("automatic patch approval requires every independent verification signal", () => {
  const proposal = { proposalId: "auto-gates-001", patchRef: "patch", files: ["tests/a.test.ts"], patchBytes: 100 };
  const pending = createPatchApprovalRecord(proposal, "worker", "2026-12-17T00:00:00.000Z");
  const good = { failureCategory: "test", ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  for (const key of ["ciPassed", "securityScanPassed", "dependencyAuditPassed", "exactHeadVerified"]) {
    assert.equal(evaluatePatchAutoApproval(pending, { ...good, [key]: false }).status, "manual-review", key);
  }
  const expired = createPatchApprovalRecord(proposal, "worker", "2026-12-17T00:00:00.000Z", 60_000);
  assert.equal(evaluatePatchAutoApproval(expired, good, "2026-12-17T00:02:00.000Z").status, "rejected");
});


test("automatic patch approval fails closed for unsafe or untrusted failure categories", () => {
  const proposal = { proposalId: "auto-risk-001", patchRef: "patch-proposal/auto-risk-001", files: ["tests/orchestration.test.mjs"], patchBytes: 900 };
  const pending = createPatchApprovalRecord(proposal, "worker:risk", "2026-12-17T00:00:00.000Z");
  const common = { ciPassed: true, securityScanPassed: true, dependencyAuditPassed: true, exactHeadVerified: true };
  for (const failureCategory of ["dependency", "security", "timeout", "provider-quota", "provider", "unknown"]) {
    const result = evaluatePatchAutoApproval(pending, { ...common, failureCategory }, "2026-12-17T00:01:00.000Z");
    assert.equal(result.status, "manual-review", failureCategory);
    assert.equal(result.record.status, "pending", failureCategory);
  }
});
