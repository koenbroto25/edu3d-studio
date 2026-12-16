import test from "node:test";
import assert from "node:assert/strict";
import { planRunWithGemini } from "./orchestration-planner.ts";

const task = { id: "inspect", title: "Inspect source", worker: "mock-audit", dependsOn: [], input: {}, risk: "low", allowedPaths: ["src/"], maxAttempts: 1, timeoutMs: 10000 };
const provider = value => ({ async generate() { return { model: "mock-gemini", provider: "mock", tokensUsed: 12, text: JSON.stringify(value) }; } });

test("Gemini planner output is schema-validated and permissions are clamped by server policy", async () => {
  const result = await planRunWithGemini(provider({ id: "planned-run", version: 1, goal: "Audit the repository", tasks: [task], maxConcurrency: 99, tokenBudget: 9999, allowLiveProviders: true, allowExternalEffects: true }), "Audit the repository", {
    model: "mock-gemini", tokenBudget: 50, allowedWorkers: ["mock-audit"], maxConcurrency: 3
  });
  assert.equal(result.plan.maxConcurrency, 3);
  assert.equal(result.plan.tokenBudget, 50);
  assert.equal(result.plan.allowLiveProviders, false);
  assert.equal(result.plan.allowExternalEffects, false);
  assert.equal(result.planningTokens, 12);
});
test("planner rejects malformed JSON, unknown workers and cyclic DAGs", async () => {
  await assert.rejects(() => planRunWithGemini({ async generate() { return { model: "mock", provider: "mock", tokensUsed: 0, text: "not json" }; } }, "goal", { model: "mock", tokenBudget: 10, allowedWorkers: ["mock-audit"] }), /invalid JSON/);
  await assert.rejects(() => planRunWithGemini(provider({ id: "bad-plan", version: 1, goal: "goal", tasks: [{ ...task, worker: "shell" }], maxConcurrency: 1 }), "goal", { model: "mock", tokenBudget: 10, allowedWorkers: ["mock-audit"] }), /outside the allowlist/);
  await assert.rejects(() => planRunWithGemini(provider({ id: "cycle-plan", version: 1, goal: "goal", tasks: [{ ...task, id: "task-a", dependsOn: ["task-b"] }, { ...task, id: "task-b", dependsOn: ["task-a"] }], maxConcurrency: 2 }), "goal", { model: "mock", tokenBudget: 10, allowedWorkers: ["mock-audit"] }), /invalid DAG/);
});

test("planner defaults concurrency safely and rejects secret-like task inputs", async () => {
  const defaulted = await planRunWithGemini(provider({ id: "default-run", version: 1, goal: "goal", tasks: [task] }), "goal", {
    model: "mock", tokenBudget: 10, allowedWorkers: ["mock-audit"]
  });
  assert.equal(defaulted.plan.maxConcurrency, 2);
  await assert.rejects(() => planRunWithGemini(provider({
    id: "leaky-run", version: 1, goal: "goal",
    tasks: [{ ...task, input: { apiKey: "should-not-be-here" } }]
  }), "goal", { model: "mock", tokenBudget: 10, allowedWorkers: ["mock-audit"] }), /secret-like fields/);
});
