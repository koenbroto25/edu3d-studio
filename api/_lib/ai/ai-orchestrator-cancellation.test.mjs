import { test } from "node:test";
import assert from "node:assert/strict";
import { AiOrchestrator } from "./ai-orchestrator.ts";
import { UsageLedger } from "./usage-accounting.ts";

test("orchestrator passes cancellation to the provider adapter and does not retry an aborted request", async () => {
  const controller = new AbortController();
  let calls = 0;
  let resolveProviderStarted;
  const providerStarted = new Promise(resolve => { resolveProviderStarted = resolve; });
  const orchestrator = new AiOrchestrator(new UsageLedger());
  const resultPromise = orchestrator.runTask({
    taskId: "brief.classify",
    input: { title: "Cancel", brief: "Cancellation acceptance.", language: "id" },
    projectId: "cancel-test-project",
    signal: controller.signal,
    geminiAdapter: async ({ signal }) => {
      calls += 1;
      assert.equal(signal, controller.signal);
      resolveProviderStarted();
      return await new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
      });
    }
  });
  await providerStarted;
  controller.abort();
  const result = await resultPromise;
  assert.equal(result.ok, false);
  assert.equal(result.error?.code, "cancelled");
  assert.equal(calls, 1, "an aborted provider call must not consume retries");
});
