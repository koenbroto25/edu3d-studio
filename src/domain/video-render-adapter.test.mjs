import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest } from "./project-manifest.ts"
import { createVideoRenderService, RemotionRenderAdapter } from "./video-render-adapter.ts"

const checksum = "sha256:" + "a".repeat(64)

function manifestFixture() {
  const manifest = createProjectManifest({ title: "Adapter test", brief: "Test adapter swap", kind: "learning", outputs: ["video"] })
  manifest.videoProduction = {
    scenes: [{ id: "scene-1", title: "Scene", elements: [{ id: "text-1", kind: "text-block", text: "Angka 3286" }] }],
    timeline: [{ sequenceIndex: 0, startMs: 0, durationMs: 1000, cueId: "cue-1", sceneId: "scene-1" }]
  }
  return manifest
}

function artifactFor(request, overrides = {}) {
  return {
    projectId: request.projectId,
    manifestRevision: request.manifestRevision,
    idempotencyKey: request.idempotencyKey,
    artifactUri: "private://render/test.mp4",
    checksum,
    contentType: "video/mp4",
    durationMs: 1000,
    ...overrides
  }
}

test("Remotion adapter delegates through the renderer port with immutable revision identity", async () => {
  const calls = []
  const adapter = new RemotionRenderAdapter({
    async renderMedia(request) {
      calls.push(request)
      return artifactFor(request)
    }
  })
  const manifest = manifestFixture()
  const result = await createVideoRenderService(adapter).renderManifest(manifest)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].projectId, manifest.project.id)
  assert.equal(calls[0].manifestRevision, manifest.revision)
  assert.equal(calls[0].idempotencyKey, manifest.project.id + ":revision:" + manifest.revision)
  assert.equal(calls[0].scenes[0].projectId, manifest.project.id)
  assert.equal(calls[0].scenes[0].manifestRevision, manifest.revision)
  assert.equal(calls[0].scenes[0].elements[0].text, "Angka 3286")
  assert.equal(result.contentType, "video/mp4")
  assert.equal(result.checksum, checksum)
})

test("call sites can swap a fake adapter without changing the render service", async () => {
  let invoked = false
  const fakeAdapter = {
    async render(request) {
      invoked = true
      assert.equal(request.projectId.length > 0, true)
      assert.equal(request.scenes[0].cueId, "cue-1")
      return artifactFor(request, { artifactUri: "https://media.example.test/render.mp4" })
    }
  }
  const result = await createVideoRenderService(fakeAdapter).renderManifest(manifestFixture())
  assert.equal(invoked, true)
  assert.equal(result.checksum, checksum)
})

test("rejects malformed, public-insecure or revision-mismatched render artifacts", async () => {
  const manifest = manifestFixture()
  const request = {
    projectId: manifest.project.id,
    manifestRevision: manifest.revision,
    idempotencyKey: manifest.project.id + ":revision:" + manifest.revision,
    scenes: [{ projectId: manifest.project.id, manifestRevision: manifest.revision, cueId: "cue-1", sequenceIndex: 0, startMs: 0, durationMs: 1000, sceneId: "scene-1", sceneTitle: "Scene", elements: [] }]
  }
  const invalid = [
    { artifactUri: "", checksum, contentType: "video/mp4", durationMs: 1000 },
    { artifactUri: "javascript:alert(1)", checksum, contentType: "video/mp4", durationMs: 1000 },
    { artifactUri: "https://", checksum, contentType: "video/mp4", durationMs: 1000 },
    { artifactUri: "https://user:secret@media.example.test/render.mp4", checksum, contentType: "video/mp4", durationMs: 1000 },
    { artifactUri: "https://media.example.test/render.mp4#preview", checksum, contentType: "video/mp4", durationMs: 1000 },
    { artifactUri: "https://media.example.test/render.webm", checksum, contentType: "video/mp4", durationMs: 1000 },
    { artifactUri: "private://render.mp4", checksum: "sha256:test", contentType: "video/mp4", durationMs: 1000 },
    { artifactUri: "private://render.mp4", checksum, contentType: "video/webm", durationMs: 1000 },
    { artifactUri: "private://render.mp4", checksum, contentType: "video/mp4", durationMs: 0 },
    { artifactUri: "private://render.mp4", checksum, contentType: "video/mp4", durationMs: 1000, manifestRevision: request.manifestRevision + 1 },
    { artifactUri: "private://render.mp4", checksum, contentType: "video/mp4", durationMs: 1000, projectId: "other-project" }
  ]
  for (const override of invalid) {
    const adapter = new RemotionRenderAdapter({ async renderMedia(input) { return artifactFor(input, override) } })
    await assert.rejects(() => adapter.render(request))
  }
})

test("rejects duplicate cues, duplicate sequence indexes and mismatched scene revision before rendering", async () => {
  let called = false
  const adapter = new RemotionRenderAdapter({ async renderMedia(request) { called = true; return artifactFor(request) } })
  const base = { projectId: "project-a", manifestRevision: 2, idempotencyKey: "project-a:revision:2", scenes: [
    { projectId: "project-a", manifestRevision: 2, cueId: "cue-a", sequenceIndex: 0, startMs: 0, durationMs: 1000, sceneId: "scene-a", sceneTitle: "A", elements: [] }
  ] }
  await assert.rejects(() => adapter.render({ ...base, scenes: [...base.scenes, { ...base.scenes[0], sequenceIndex: 1 }] }))
  await assert.rejects(() => adapter.render({ ...base, scenes: [{ ...base.scenes[0], manifestRevision: 1 }] }))
  await assert.rejects(() => adapter.render({ ...base, idempotencyKey: "wrong-key" }))
  assert.equal(called, false)
})
