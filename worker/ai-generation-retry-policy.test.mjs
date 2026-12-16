import test from "node:test";
import assert from "node:assert/strict";
import { isRetryableAiFailure } from "./ai-generation-retry-policy.mjs";

test("retries explicitly transient provider failures", () => {
  for (const code of ["transient", "provider-error", "quota"]) {
    assert.equal(isRetryableAiFailure(code), true, code);
  }
});

test("retries known transient transport and database failures", () => {
  for (const code of ["ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "UND_ERR_SOCKET", "40001", "40P01", "53300", "57P01", "08006"]) {
    assert.equal(isRetryableAiFailure(code), true, code);
  }
});

test("does not retry permanent, unknown, validation, or authorization failures", () => {
  for (const code of ["auth", "client-error", "unknown-task", "circuit-open", "quota-exhausted", "model-unavailable", "prompt-error", "input-oversize", "validation", "invalid-json", "AI_CHECKPOINT_TASK_UNKNOWN", "AI_WORKER_ERROR", "CANCELLED_BY_OWNER", ""]) {
    assert.equal(isRetryableAiFailure(code), false, code);
  }
});

test("accepts Error objects without retrying unknown exceptions", () => {
  assert.equal(isRetryableAiFailure(Object.assign(new Error("socket reset"), { code: "ECONNRESET" })), true);
  assert.equal(isRetryableAiFailure(new Error("unexpected programming error")), false);
});
