import { test } from "node:test"
import assert from "node:assert/strict"
import { TASK_REGISTRY, getTask, assertTask, listTasks, validateTaskRegistryCrossReferences } from "./task-registry.ts"
import { MODEL_REGISTRY, getModel, isRegistered, isPaid, resolveModel, markVerified, markDeprecated, assertRegistryIntegrity } from "./model-registry.ts"
import { PROMPT_REGISTRY, getPrompt, listPrompts, renderPrompt, assertPromptRegistryIntegrity } from "./prompt-registry.ts"
import { validateOutput, sanitizeOutput } from "./output-validator.ts"
import { UsageLedger, estimateCostMicros } from "./usage-accounting.ts"
import { AiOrchestrator, randomUUID } from "./ai-orchestrator.ts"
import { randomUUID as uuid } from "node:crypto"

// ---- AI-P0: Task Registry ----
test("task registry: every task has stable id", () => {
  const ids = listTasks().map(t => t.id)
  for (const expected of ["lesson.generate", "lesson.rewrite", "brief.classify", "storyboard.generate", "scene.generate", "html.structure.generate", "assessment.generate", "subtitle.generate", "translation.generate", "video.shotplan.generate", "content.review"]) assert.ok(ids.includes(expected))
})

test("task registry: every task references registered models", () => {
  const result = validateTaskRegistryCrossReferences({ isRegistered, isPaid })
  assert.equal(result.ok, true, result.violations.join("; "))
})

test("task registry: assertTask throws on unknown id", () => {
  assert.throws(() => assertTask("does.not.exist"), /Unknown AI task/)
})

// ---- AI-P1: Model Registry ----
test("model registry: default candidate is gemini-3.5-flash-lite and is free", () => {
  const model = getModel("gemini-3.5-flash-lite")
  assert.ok(model); assert.equal(model.paid, false); assert.equal(model.verificationStatus, "candidate")
})

test("model registry: unverified default candidate falls back to verified free model", () => {
  const resolution = resolveModel("lesson.generate")
  assert.equal(resolution.ok, true)
  assert.equal(resolution.model?.id, "gemini-2.5-flash")
  assert.equal(resolution.path, "fallback")
  assert.equal(resolution.model?.verificationStatus, "verified")
})

test("model registry: brief classification has a verified free fallback", () => {
  const resolution = resolveModel("brief.classify")
  assert.equal(resolution.ok, true)
  assert.equal(resolution.path, "fallback")
  assert.equal(resolution.model?.id, "gemini-2.5-flash")
})

test("model registry: review, subtitle, and translation tasks use verified free fallback", () => {
  for (const taskId of ["content.review", "subtitle.generate", "translation.generate"]) {
    const resolution = resolveModel(taskId)
    assert.equal(resolution.ok, true, taskId)
    assert.equal(resolution.path, "fallback", taskId)
    assert.equal(resolution.model?.id, "gemini-2.5-flash", taskId)
  }
})

test("model registry: explicit selection rejects an unverified candidate", () => {
  const resolution = resolveModel("lesson.generate", { requestedModel: "gemini-3.5-flash-lite" })
  assert.equal(resolution.ok, false)
  assert.match(resolution.reason ?? "", /live verification/)
})

test("model registry: candidate is available only after live verification", () => {
  const original = MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus
  const originalNote = MODEL_REGISTRY["gemini-3.5-flash-lite"].note
  try {
    markVerified("gemini-3.5-flash-lite", "2026-12-16T00:00:00.000Z")
    const resolution = resolveModel("lesson.generate", { requestedModel: "gemini-3.5-flash-lite" })
    assert.equal(resolution.ok, true)
    assert.equal(resolution.model?.verificationStatus, "verified")
  } finally {
    MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus = original
    MODEL_REGISTRY["gemini-3.5-flash-lite"].note = originalNote
  }
})

test("model registry: paid model requires explicit opt-in", () => {
  const resolution = resolveModel("lesson.generate", { requestedModel: "gemini-2.5-pro" })
  assert.equal(resolution.ok, false)
  assert.match(resolution.reason ?? "", /(paid|not allowed)/i)
})

test("model registry: never silently falls back to paid model when default is unavailable", () => {
  const origLite = MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus
  const origFlash = MODEL_REGISTRY["gemini-2.5-flash"].verificationStatus
  markDeprecated("gemini-3.5-flash-lite"); markDeprecated("gemini-2.5-flash")
  try {
    const resolution = resolveModel("lesson.generate")
    assert.equal(resolution.ok, false, "should refuse rather than silently pick a paid model")
    assert.match(resolution.reason ?? "", /unavailable|fallback/)
  } finally {
    MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus = origLite
    MODEL_REGISTRY["gemini-2.5-flash"].verificationStatus = origFlash
  }
})

test("model registry: registry integrity holds", () => {
  const result = assertRegistryIntegrity()
  assert.equal(result.ok, true)
})

// ---- AI-P2: Prompt Registry ----
test("prompt registry: every prompt has stable id matching key", () => {
  for (const [key, prompt] of Object.entries(PROMPT_REGISTRY)) {
    assert.equal(key, prompt.id); assert.ok(prompt.version >= 1); assert.ok(prompt.taskOwnership)
  }
})

test("prompt registry: renderPrompt produces system+user with variables", () => {
  const rendered = renderPrompt("lesson.generate.v1", 1, { subject: "Science", grade: "Grade 7", language: "en", sourceText: "Matter has mass." })
  assert.ok(rendered.system.length > 50); assert.ok(rendered.user.includes("Science"))
})

test("prompt registry: renderPrompt tolerates missing optional variables", () => {
  const rendered = renderPrompt("lesson.generate.v1", 1, { subject: "Science" })
  assert.ok(rendered.system.length > 0)
})

// ---- AI-P3: Structured Output Validation ----
const sampleSchema = { kind: "object", strict: true, properties: { name: { kind: "string", required: true, maxLength: 60 }, count: { kind: "integer", required: true, min: 0, max: 100 } } }

test("output validator: valid payload passes", () => {
  const result = validateOutput('{"name":"hello","count":3}', sampleSchema)
  assert.equal(result.success, true)
})

test("output validator: malformed JSON is classified", () => {
  const result = validateOutput('{"name":}', sampleSchema)
  assert.equal(result.success, false); assert.equal(result.errors[0].code, "malformed")
})

test("output validator: empty response is classified", () => {
  const result = validateOutput("", sampleSchema)
  assert.equal(result.success, false); assert.equal(result.errors[0].code, "empty")
})

test("output validator: unexpected fields rejected when strict", () => {
  const result = validateOutput('{"name":"hello","count":3,"extra":"drop"}', sampleSchema)
  assert.equal(result.success, false); assert.equal(result.errors[0].code, "unexpected-fields")
})

test("output validator: markdown fences stripped before parsing", () => {
  const result = validateOutput('```json\n{"name":"hi","count":1}\n```', sampleSchema)
  assert.equal(result.success, true)
})

test("output validator: sanitizeOutput drops unexpected fields in strict mode", () => {
  const sanitized = sanitizeOutput({ name: "hi", count: 1, extra: "x" }, sampleSchema)
  assert.deepEqual(sanitized, { name: "hi", count: 1 })
})

// ---- AI-P4: Usage & Quota Accounting ----
test("usage ledger: record and project rollup", () => {
  const ledger = new UsageLedger()
  ledger.record({ traceId: uuid(), taskId: "lesson.generate", projectId: "proj-a", model: "m", promptId: "p", promptVersion: 1, timestamp: Date.now(), inputTokens: 100, outputTokens: 200, latencyMs: 500, retryCount: 0, providerStatus: "success", estimatedCostMicros: 0, finishReason: "STOP", cached: false })
  const rollup = ledger.projectRollup("proj-a")
  assert.equal(rollup.records, 1); assert.equal(rollup.successCount, 1)
})

test("usage ledger: idempotency deduplicates within TTL", () => {
  const ledger = new UsageLedger()
  ledger.idempotencyPut("key-1", { result: "ok" }, "trace-1", 60000)
  const hit = ledger.idempotencyGet("key-1")
  assert.ok(hit); assert.deepEqual(hit.value, { result: "ok" })
})

test("usage ledger: circuit breaker opens after 5 consecutive failures", () => {
  const ledger = new UsageLedger()
  for (let i = 0; i < 5; i++) ledger.record({ traceId: uuid(), taskId: "lesson.generate", projectId: "p", model: "m", promptId: "p", promptVersion: 1, timestamp: Date.now(), inputTokens: 0, outputTokens: 0, latencyMs: 100, retryCount: 0, providerStatus: "transient", estimatedCostMicros: 0, finishReason: null, cached: false })
  assert.equal(ledger.circuitState("lesson.generate"), "open")
})

test("usage ledger: cost estimate is 0 for free models", () => {
  assert.equal(estimateCostMicros("gemini-3.5-flash-lite", 1000, 1000), 0)
})

// ---- Orchestrator ----
const PAGES_JSON = JSON.stringify({ pages: [{ title: "Hi", path: "/", sections: [{ type: "hero", title: "Hi", body: "World" }] }] })
test("orchestrator: successful structured generation returns ok", async () => {
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = async () => ({ ok: true, status: 200, finishReason: "STOP", body: { candidates: [{ content: { parts: [{ text: PAGES_JSON }] } }] } })
  const result = await orch.runTask({ taskId: "html.structure.generate", input: { title: "Test", brief: "Brief", language: "en" }, projectId: "proj-a", geminiAdapter: adapter })
  assert.equal(result.ok, true); assert.equal(result.cached, false); assert.equal(result.model, "gemini-2.5-flash")
})

test("orchestrator: unknown task returns structured failure", async () => {
  const orch = new AiOrchestrator()
  const result = await orch.runTask({ taskId: "no.such.task", input: {}, projectId: "p", geminiAdapter: async () => { throw new Error("nope") } })
  assert.equal(result.ok, false); assert.equal(result.error.code, "unknown-task")
})

test("orchestrator: never silently falls back to paid model", async () => {
  const origLite = MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus
  const origFlash = MODEL_REGISTRY["gemini-2.5-flash"].verificationStatus
  markDeprecated("gemini-3.5-flash-lite"); markDeprecated("gemini-2.5-flash")
  try {
    const orch = new AiOrchestrator()
    const result = await orch.runTask({ taskId: "lesson.generate", input: { subject: "S", grade: "G", language: "en", sourceText: "x" }, projectId: "p", geminiAdapter: async () => { throw new Error("should not be called") } })
    assert.equal(result.ok, false); assert.equal(result.error.code, "model-unavailable")
  } finally {
    MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus = origLite
    MODEL_REGISTRY["gemini-2.5-flash"].verificationStatus = origFlash
  }
})

test("orchestrator: failed result is never marked success", async () => {
  const orch = new AiOrchestrator()
  const result = await orch.runTask({ taskId: "html.structure.generate", input: { title: "X", brief: "B", language: "en" }, projectId: "p", geminiAdapter: async () => ({ ok: false, status: 400, finishReason: null, body: {} }) })
  assert.equal(result.ok, false); assert.equal(result.value, undefined)
})
