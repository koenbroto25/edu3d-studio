import { test } from "node:test"
import assert from "node:assert/strict"
import { validateProductionSpec, validateArtifactManifest, getEngine, listEngines, ENGINE_REGISTRY } from "./production-spec.ts"
import { MotionGraphicsEngine } from "./motion-graphics-engine.ts"
import { ThreejsEngine } from "./threejs-engine.ts"
import { BlenderWorkerEngine } from "./blender-worker-engine.ts"
import { HybridEngine } from "./hybrid-engine.ts"

function buildBaseSpec(overrides = {}) {
  return {
    id: "spec-1", engineId: "motion-graphics", projectId: "proj-1", workspaceId: "ws-1",
    title: "Test", learningObjective: "Understand matter.", variationSeed: 42,
    assets: [{ id: "asset-1", kind: "image", mimeType: "image/png", maxBytes: 1048576, workspaceOwned: true, required: true }],
    renderSettings: { width: 1280, height: 720, framesPerSecond: 30, durationMs: 3000, format: "mp4", codec: "h264", pixelFormat: "yuv420p", audioSampleRateHz: 48000, audioChannels: 2 },
    timeline: { totalDurationMs: 3000, clips: [{ id: "clip-1", startMs: 0, durationMs: 3000, trackIndex: 0, sourceRef: "asset-1" }] },
    scene: { background: "#000", nodes: [{ id: "node-1", type: "text", name: "Title", position: [50, 50, 0], properties: { text: "Hello", fontSize: 32 } }], cameras: [{ id: "cam-1", type: "perspective", fov: 60, position: [0, 0, 10], lookAt: [0, 0, 0], near: 0.1, far: 100 }], activeCameraId: "cam-1" },
    createdAt: new Date().toISOString(), specVersion: 1, ...overrides
  }
}

test("PE-0: engine registry lists 4 engines", () => {
  const engines = listEngines(); const ids = engines.map(e => e.id)
  assert.ok(ids.includes("motion-graphics")); assert.ok(ids.includes("threejs")); assert.ok(ids.includes("blender")); assert.ok(ids.includes("hybrid"))
})

test("PE-0: validateProductionSpec passes a valid spec", () => {
  const result = validateProductionSpec(buildBaseSpec())
  assert.equal(result.ok, true, result.errors.map(e => e.message).join("; "))
})

test("PE-0: validateProductionSpec catches missing required fields", () => {
  const result = validateProductionSpec(buildBaseSpec({ id: "" }))
  assert.equal(result.ok, false); assert.ok(result.errors.some(e => e.code === "missing-field"))
})

test("PE-0: validateProductionSpec catches duration mismatch", () => {
  const result = validateProductionSpec(buildBaseSpec({ renderSettings: { ...buildBaseSpec().renderSettings, durationMs: 5000 } }))
  assert.equal(result.ok, false); assert.ok(result.errors.some(e => e.code === "duration-mismatch"))
})

test("PE-0: validateArtifactManifest catches missing required artifact kind", () => {
  const manifest = { specId: "s1", engineId: "motion-graphics", artifacts: [{ id: "a1", kind: "png", mimeType: "image/png", sizeBytes: 1000, sha256: "a".repeat(64), blobPath: "/ws/out.png", sourceRef: "s1" }], requiredArtifactKinds: ["mp4"], finalizedAt: new Date().toISOString() }
  const result = validateArtifactManifest(manifest)
  assert.equal(result.ok, false); assert.ok(result.errors.some(e => e.code === "asset-missing"))
})

test("PE-1: motion graphics renders valid spec with MP4 + SRT", () => {
  const engine = new MotionGraphicsEngine()
  const result = engine.render(buildBaseSpec())
  assert.equal(result.ok, true)
  const kinds = result.manifest.artifacts.map(a => a.kind)
  assert.ok(kinds.includes("mp4")); assert.ok(kinds.includes("srt"))
  assert.ok(result.framePlan.length > 0)
})

test("PE-1: motion graphics produces one frame per (durationMs / fps)", () => {
  const engine = new MotionGraphicsEngine()
  const result = engine.render(buildBaseSpec())
  assert.equal(result.framePlan.length, 90)
})

test("PE-1: motion graphics rejects spec with wrong engineId", () => {
  const engine = new MotionGraphicsEngine()
  const result = engine.render(buildBaseSpec({ engineId: "threejs" }))
  assert.equal(result.ok, false); assert.ok(result.errors.some(e => e.code === "engine-mismatch"))
})

test("PE-2: threejs produces interactive HTML when format=html", () => {
  const engine = new ThreejsEngine()
  const spec = buildBaseSpec({ engineId: "threejs", renderSettings: { ...buildBaseSpec().renderSettings, format: "html", codec: "none", pixelFormat: "rgba" }, scene: { ...buildBaseSpec().scene, nodes: [{ id: "n1", type: "mesh", name: "Cube" }] } })
  const result = engine.render(spec)
  assert.equal(result.ok, true); assert.ok(result.html); assert.ok(result.manifest.artifacts.some(a => a.kind === "html"))
})

test("PE-2: threejs detects scene graph cycles", () => {
  const engine = new ThreejsEngine()
  const spec = buildBaseSpec({ engineId: "threejs", renderSettings: { ...buildBaseSpec().renderSettings, format: "html", codec: "none", pixelFormat: "rgba" }, scene: { ...buildBaseSpec().scene, nodes: [{ id: "a", type: "group", name: "A", parentId: "b" }, { id: "b", type: "group", name: "B", parentId: "a" }] } })
  const result = engine.render(spec)
  assert.equal(result.ok, false); assert.ok(result.sceneValidation.cycles.length > 0)
})

test("PE-2: threejs interactive HTML escapes user content (XSS prevention)", () => {
  const engine = new ThreejsEngine()
  const spec = buildBaseSpec({ engineId: "threejs", title: "<script>alert(1)</script>", learningObjective: "<img src=x onerror=alert(1)>", renderSettings: { ...buildBaseSpec().renderSettings, format: "html", codec: "none", pixelFormat: "rgba" }, scene: { ...buildBaseSpec().scene, nodes: [{ id: "n1", type: "mesh", name: "Cube" }] } })
  const result = engine.render(spec)
  assert.equal(result.ok, true); assert.ok(!result.html.includes("<script>alert(1)</script>"))
})

test("PE-3: blender worker submit/claim/succeed lifecycle", () => {
  const worker = new BlenderWorkerEngine()
  const spec = buildBaseSpec({ engineId: "blender" })
  const job = worker.submit(spec); assert.equal(job.status, "queued")
  const claimed = worker.claim(); assert.ok(claimed); assert.equal(claimed.status, "claimed")
  worker.heartbeat(claimed.id, 50)
  assert.equal(worker.getJob(claimed.id).status, "rendering")
  const manifest = worker.buildManifest(spec)
  const succeeded = worker.succeed(claimed.id, manifest)
  assert.equal(succeeded.status, "succeeded")
})

test("PE-3: blender worker fails when required artifact kind is missing", () => {
  const worker = new BlenderWorkerEngine()
  worker.submit(buildBaseSpec({ engineId: "blender" }))
  const claimed = worker.claim()
  const badManifest = { specId: "s", engineId: "blender", artifacts: [], requiredArtifactKinds: ["mp4"], finalizedAt: new Date().toISOString() }
  const result = worker.succeed(claimed.id, badManifest)
  assert.equal(result.status, "failed")
})

test("PE-3: blender worker cancellation", () => {
  const worker = new BlenderWorkerEngine()
  worker.submit(buildBaseSpec({ engineId: "blender" }))
  const claimed = worker.claim()
  const cancelled = worker.cancel(claimed.id)
  assert.equal(cancelled.status, "cancelled")
})

test("PE-3: blender worker workspace isolation", () => {
  const worker = new BlenderWorkerEngine()
  worker.submit(buildBaseSpec({ engineId: "blender", workspaceId: "ws-a" }))
  worker.submit(buildBaseSpec({ engineId: "blender", workspaceId: "ws-b", id: "spec-2" }))
  assert.equal(worker.listByWorkspace("ws-a").length, 1)
  assert.equal(worker.listByWorkspace("ws-b").length, 1)
})

test("PE-3: blender worker never exposes script execution API", () => {
  const worker = new BlenderWorkerEngine()
  const proto = Object.getPrototypeOf(worker)
  const methods = Object.getOwnPropertyNames(proto)
  for (const name of methods) assert.ok(!/execute|eval|runScript|exec/i.test(name), `${name} looks like a script-execution API`)
})

test("PE-4: hybrid engine routes text+shapes to motion-graphics", () => {
  const engine = new HybridEngine()
  const spec = buildBaseSpec({ engineId: "hybrid", scene: { ...buildBaseSpec().scene, nodes: [{ id: "t1", type: "text", name: "T", properties: { text: "Hi" } }, { id: "s1", type: "shape", name: "S", properties: {} }] } })
  const result = engine.render(spec)
  assert.equal(result.ok, true)
  assert.ok(result.subresults.some(s => s.engineId === "motion-graphics" && s.ok))
})

test("PE-4: hybrid engine routes 3D+html to threejs", () => {
  const engine = new HybridEngine()
  const spec = buildBaseSpec({ engineId: "hybrid", renderSettings: { ...buildBaseSpec().renderSettings, format: "html", codec: "none", pixelFormat: "rgba" }, scene: { ...buildBaseSpec().scene, nodes: [{ id: "m1", type: "mesh", name: "Cube" }] } })
  const result = engine.render(spec)
  assert.equal(result.ok, true)
  assert.ok(result.subresults.some(s => s.engineId === "threejs" && s.ok))
})

test("PE-4: hybrid engine routes 3D+mp4 to blender", () => {
  const engine = new HybridEngine()
  const spec = buildBaseSpec({ engineId: "hybrid", renderSettings: { ...buildBaseSpec().renderSettings, format: "mp4" }, scene: { ...buildBaseSpec().scene, nodes: [{ id: "m1", type: "mesh", name: "Cube" }] } })
  const result = engine.render(spec)
  assert.equal(result.ok, true)
  assert.ok(result.subresults.some(s => s.engineId === "blender" && s.ok))
})

test("PE-4: hybrid engine fails when spec validation fails", () => {
  const engine = new HybridEngine()
  const spec = buildBaseSpec({ engineId: "hybrid", scene: { ...buildBaseSpec().scene, cameras: [], activeCameraId: "" } })
  const result = engine.render(spec)
  assert.equal(result.ok, false)
})
