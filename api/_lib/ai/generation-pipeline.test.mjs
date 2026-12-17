import { test } from "node:test"
import assert from "node:assert/strict"
import { GenerationPipeline } from "./generation-pipeline.ts"
import { AiOrchestrator } from "./ai-orchestrator.ts"
import { UsageLedger } from "./usage-accounting.ts"
import { validateProjectManifest } from "../../../src/domain/project-manifest.ts"

const PAGES_PAYLOAD = JSON.stringify({ pages: [{ title: "Hi", path: "/", sections: [{ type: "hero", title: "Hi", body: "World" }] }] })
const CLASSIFY_PAYLOAD = JSON.stringify({ kind: "website", confidence: 0.9, rationale: "ok" })
const REVIEW_PASS_PAYLOAD = JSON.stringify({ verdict: "pass", findings: [], overallScore: 90 })

function mockAdapter(payloadMap = {}) {
  const adapter = async (req) => {
    let bodyText = ""
    try { const parsed = JSON.parse(req.init.body || "{}"); bodyText = (parsed.contents || []).flatMap(c => (c.parts || []).map(p => p.text || "")).join(" ") + " " + ((parsed.systemInstruction || {}).parts || []).map(p => p.text || "").join(" ") } catch {}
    if (bodyText.includes("Classify the user brief")) return { ok: true, status: 200, finishReason: "STOP", body: { candidates: [{ content: { parts: [{ text: payloadMap.classify ?? CLASSIFY_PAYLOAD }] } }] } }
    if (bodyText.includes("Create a structured learning artifact")) return { ok: true, status: 200, finishReason: "STOP", body: { candidates: [{ content: { parts: [{ text: payloadMap.lesson ?? JSON.stringify({ subject: "Science", grade: "Grade 7", curriculum: "", language: "en", objectives: ["Understand matter."], lessons: [{ title: "Matter", content: "Matter occupies space.", objectives: [], activities: [] }], assessment: [] }) }] } }] } }
    if (bodyText.includes("Create a structured HTML page outline")) return { ok: true, status: 200, finishReason: "STOP", body: { candidates: [{ content: { parts: [{ text: payloadMap.plan ?? PAGES_PAYLOAD }] } }] } }
    if (bodyText.includes("Design a Three.js scene")) return { ok: true, status: 200, finishReason: "STOP", body: { candidates: [{ content: { parts: [{ text: payloadMap.scene ?? JSON.stringify({ id: "scene-1", title: "Scene", background: "#000", camera: { fov: 60, position: [0, 5, 10] }, nodes: [{ id: "n1", type: "box" }] }) }] } }] } }
    if (bodyText.includes("Review the supplied content")) return { ok: true, status: 200, finishReason: "STOP", body: { candidates: [{ content: { parts: [{ text: payloadMap.review ?? REVIEW_PASS_PAYLOAD }] } }] } }
    return { ok: false, status: 404, finishReason: null, body: {} }
  }
  return adapter
}

test("pipeline: end-to-end run produces trace ID, manifest, and all 4 stages", async () => {
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = mockAdapter({})
  const originalRunTask = orch.runTask.bind(orch)
  orch.runTask = (opts) => originalRunTask({ ...opts, geminiAdapter: adapter })
  const pipeline = new GenerationPipeline(orch)
  const result = await pipeline.run({ title: "Test Project", brief: "A website about matter.", language: "en" }, { projectId: "p" })
  assert.equal(result.ok, true, JSON.stringify(result)); assert.ok(result.traceId); assert.equal(result.stages.length, 4)
  assert.ok(result.classify); assert.ok(result.plan); assert.ok(result.scene); assert.ok(result.review); assert.ok(result.manifest)
  assert.equal(result.manifest.project.title, "Test Project")
  assert.equal(result.manifest.project.id, "p", "generated manifest must preserve the queue/project identity")
  assert.equal(result.manifest.project.kind, "website")
  assert.equal(result.manifest.content.pages[0].id, "page-1")
  assert.deepEqual(validateProjectManifest(result.manifest), [])
})

test("pipeline: request trace is a deterministic SHA-256 digest, not the raw idempotency key", async () => {
  const key = "same-request-key-123456"
  const brief = { title: "Trace", brief: "A trace test.", language: "en" }
  const previous = { plan: { pages: [{ title: "Trace", path: "/", sections: [{ type: "hero", title: "Trace" }] }] } }
  const first = await new GenerationPipeline(new AiOrchestrator(new UsageLedger())).run(brief, {
    projectId: "p", idempotencyKey: key, regenerate: [], previous
  })
  const second = await new GenerationPipeline(new AiOrchestrator(new UsageLedger())).run(brief, {
    projectId: "p", idempotencyKey: key, regenerate: [], previous
  })
  assert.equal(first.traceId, second.traceId)
  assert.match(first.traceId, /^pipe-[a-f0-9]{64}$/)
  assert.equal(first.traceId.includes(key), false)
})

test("pipeline: cancelled before start returns cancelled=true", async () => {
  const orch = new AiOrchestrator()
  const ctrl = new AbortController(); ctrl.abort()
  const pipeline = new GenerationPipeline(orch)
  const result = await pipeline.run({ title: "Cancel", brief: "B", language: "en" }, { projectId: "p", signal: ctrl.signal })
  assert.equal(result.ok, false); assert.equal(result.cancelled, true)
})

test("pipeline: failed classify stage fails the pipeline", async () => {
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = mockAdapter({ classify: "not-json" })
  const originalRunTask = orch.runTask.bind(orch)
  orch.runTask = (opts) => originalRunTask({ ...opts, geminiAdapter: adapter })
  const pipeline = new GenerationPipeline(orch)
  const result = await pipeline.run({ title: "Fail", brief: "B", language: "en" }, { projectId: "p" })
  assert.equal(result.ok, false); assert.equal(result.stages.length, 1)
})

test("pipeline: content.review verdict fail fails the pipeline", async () => {
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = mockAdapter({ review: JSON.stringify({ verdict: "fail", findings: [{ severity: "high", category: "safety", message: "unsafe" }], overallScore: 20 }) })
  const originalRunTask = orch.runTask.bind(orch)
  orch.runTask = (opts) => originalRunTask({ ...opts, geminiAdapter: adapter })
  const pipeline = new GenerationPipeline(orch)
  const result = await pipeline.run({ title: "QA Fail", brief: "B", language: "en" }, { projectId: "p" })
  assert.equal(result.ok, false); assert.equal(result.stages.length, 4)
})

test("pipeline: cached failed review remains rejected when no stages need regeneration", async () => {
  const previous = {
    classify: { kind: "website", confidence: 0.9, rationale: "ok" },
    plan: { pages: [{ title: "Unsafe", path: "/", sections: [{ type: "hero", title: "Unsafe" }] }] },
    scene: { id: "scene-1", title: "Scene", background: "#000", camera: { fov: 60, position: [0, 5, 10] }, nodes: [{ id: "n1", type: "box" }] },
    review: { verdict: "fail", findings: [{ severity: "high", category: "safety", message: "unsafe" }], overallScore: 20 }
  };
  const result = await new GenerationPipeline(new AiOrchestrator(new UsageLedger())).run(
    { title: "Cached rejection", brief: "B", language: "en" },
    { projectId: "p", regenerate: [], previous }
  );
  assert.equal(result.ok, false);
  assert.deepEqual(result.stages, []);
  assert.equal(result.review.verdict, "fail");
  assert.equal(result.manifest, undefined);
});

test("pipeline: partial regeneration only re-runs listed stages", async () => {
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = mockAdapter({})
  const originalRunTask = orch.runTask.bind(orch)
  orch.runTask = (opts) => originalRunTask({ ...opts, geminiAdapter: adapter })
  const pipeline = new GenerationPipeline(orch)
  const r1 = await pipeline.run({ title: "Partial", brief: "B", language: "en" }, { projectId: "p" })
  assert.equal(r1.stages.length, 4)
  const r2 = await pipeline.run({ title: "Partial", brief: "B", language: "en" }, { projectId: "p", regenerate: ["scene"], currentRevision: r1.revision, previous: { classify: r1.classify, plan: r1.plan, scene: r1.scene, review: r1.review } })
  assert.equal(r2.stages.length, 2); assert.deepEqual(r2.stages.map(stage => stage.stage), ["scene", "review"])
  assert.equal(r2.revision, r1.revision + 1)
  assert.deepEqual(r2.plan, r1.plan)
  assert.ok(r2.manifest, JSON.stringify(r2))
  assert.equal(r2.manifest.project.title, "Partial")
  assert.equal(r2.manifest.threejs.enabled, true)
  assert.equal(r2.manifest.threejs.scenes[0].id, "scene-1")
  assert.deepEqual(validateProjectManifest(r2.manifest), [])
})

test("pipeline: failed scene stage stops before review and does not return a successful manifest", async () => {
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = mockAdapter({ scene: "not-json" })
  const originalRunTask = orch.runTask.bind(orch)
  orch.runTask = (opts) => originalRunTask({ ...opts, geminiAdapter: adapter })
  const pipeline = new GenerationPipeline(orch)
  const result = await pipeline.run({ title: "Scene Fail", brief: "B", language: "en" }, { projectId: "p" })
  assert.equal(result.ok, false)
  assert.deepEqual(result.stages.map(stage => stage.stage), ["classify", "plan", "scene"])
  assert.equal(result.manifest, undefined)
})

test("pipeline: learning plan becomes a valid learning ProjectManifest", async () => {
  const lesson = JSON.stringify({
    subject: "Science", grade: "Grade 7", curriculum: "", language: "en",
    objectives: ["Understand matter."],
    lessons: [{ title: "Matter", content: "Matter occupies space.", objectives: [], activities: [] }],
    assessment: []
  })
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = mockAdapter({ lesson: lesson })
  const originalRunTask = orch.runTask.bind(orch)
  orch.runTask = (opts) => originalRunTask({ ...opts, geminiAdapter: adapter })
  const pipeline = new GenerationPipeline(orch)
  const result = await pipeline.run({ title: "Matter", brief: "Teach matter.", language: "en", forceKind: "learning" }, { projectId: "p", regenerate: ["plan"] })
  assert.equal(result.ok, true, JSON.stringify(result))
  assert.equal(result.manifest.project.kind, "learning")
  assert.equal(result.manifest.learning.subject, "Science")
  assert.deepEqual(validateProjectManifest(result.manifest), [])
})

test("pipeline: failed result is never marked success", async () => {
  const ledger = new UsageLedger()
  const orch = new AiOrchestrator(ledger)
  const adapter = mockAdapter({ plan: "not-json" })
  const originalRunTask = orch.runTask.bind(orch)
  orch.runTask = (opts) => originalRunTask({ ...opts, geminiAdapter: adapter })
  const pipeline = new GenerationPipeline(orch)
  const result = await pipeline.run({ title: "Plan Fail", brief: "B", language: "en" }, { projectId: "p" })
  assert.equal(result.ok, false); assert.equal(result.manifest, undefined)
})


test("pipeline resumes from persisted stage values with a fresh orchestrator instance", async () => {
  const adapter = mockAdapter({});
  const firstOrchestrator = new AiOrchestrator(new UsageLedger());
  const firstRunTask = firstOrchestrator.runTask.bind(firstOrchestrator);
  firstOrchestrator.runTask = (opts) => firstRunTask({ ...opts, geminiAdapter: adapter });
  const first = await new GenerationPipeline(firstOrchestrator).run(
    { title: "Restart-safe", brief: "A restart-safe project.", language: "en" },
    { projectId: "p", regenerate: ["classify", "plan"] }
  );
  assert.equal(first.ok, true, JSON.stringify(first));
  assert.ok(first.classify);
  assert.ok(first.plan);

  // A new orchestrator has an empty in-memory UsageLedger, as after a worker restart.
  const restartedOrchestrator = new AiOrchestrator(new UsageLedger());
  const restartedRunTask = restartedOrchestrator.runTask.bind(restartedOrchestrator);
  restartedOrchestrator.runTask = (opts) => restartedRunTask({ ...opts, geminiAdapter: adapter });
  const persistedStages = [];
  const resumed = await new GenerationPipeline(restartedOrchestrator).run(
    { title: "Restart-safe", brief: "A restart-safe project.", language: "en" },
    {
      projectId: "p",
      idempotencyKey: "restart-resume-key-123",
      regenerate: ["scene"],
      previous: { classify: first.classify, plan: first.plan },
      onStageComplete: async checkpoint => persistedStages.push(checkpoint)
    }
  );

  assert.deepEqual(persistedStages.map(item => item.stage), ["scene", "review"]);
  assert.ok(persistedStages.every(item => item.value !== undefined && item.model));
  assert.equal(resumed.ok, true, JSON.stringify(resumed));
  assert.deepEqual(resumed.stages.map(item => item.stage), ["scene", "review"]);
  assert.deepEqual(resumed.classify, first.classify);
  assert.deepEqual(resumed.plan, first.plan);
  assert.ok(resumed.scene);
  assert.ok(resumed.review);
  assert.ok(resumed.manifest);
  assert.deepEqual(validateProjectManifest(resumed.manifest), []);
});


test("pipeline propagates AbortSignal to every provider task and reports cancellation", async () => {
  const controller = new AbortController();
  const seen = [];
  const orchestrator = {
    async runTask(options) {
      seen.push(options.signal);
      controller.abort(new Error("test cancellation"));
      return { traceId: "trace", ok: false, taskId: options.taskId, model: "test", error: { code: "cancelled", message: "aborted" }, cached: false, latencyMs: 1, retryCount: 0, finishReason: null };
    }
  };
  const result = await new GenerationPipeline(orchestrator).run(
    { title: "Abort propagation", brief: "Test abort propagation.", language: "en" },
    { projectId: "abort-test", signal: controller.signal }
  );
  assert.equal(seen.length, 1, "pipeline stops after the first cancelled stage");
  assert.equal(seen[0], controller.signal, "the exact worker signal reaches the provider orchestrator");
  assert.equal(result.cancelled, true);
  assert.equal(result.ok, false);
  assert.equal(result.manifest, undefined);
});
