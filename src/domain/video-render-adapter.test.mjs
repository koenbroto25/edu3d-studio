import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest } from "./project-manifest.ts"
import { createVideoRenderService, RemotionRenderAdapter } from "./video-render-adapter.ts"

function manifestFixture() {
  const manifest = createProjectManifest({ title: "Adapter test", brief: "Test adapter swap", kind: "learning", outputs: ["video"] })
  manifest.videoProduction = {
    scenes: [{ id: "scene-1", title: "Scene", elements: [{ id: "text-1", kind: "text-block", text: "Angka 3286" }] }],
    timeline: [{ sequenceIndex: 0, startMs: 0, durationMs: 1000, cueId: "cue-1", sceneId: "scene-1" }]
  }
  return manifest
}

test("Remotion adapter delegates only through the renderer port", async () => {
  const calls = []
  const adapter = new RemotionRenderAdapter({
    async renderMedia(request) {
      calls.push(request)
      return { artifactUri: "private://render/test.mp4", checksum: "sha256:test", contentType: "video/mp4", durationMs: 1000 }
    }
  })
  const manifest = manifestFixture()
  const result = await createVideoRenderService(adapter).renderManifest(manifest)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].projectId, manifest.project.id)
  assert.equal(calls[0].manifestRevision, manifest.revision)
  assert.equal(calls[0].scenes[0].projectId, manifest.project.id)
  assert.equal(calls[0].scenes[0].manifestRevision, manifest.revision)
  assert.equal(calls[0].scenes[0].elements[0].text, "Angka 3286")
  assert.equal(result.contentType, "video/mp4")
})

test("call sites can swap a fake adapter without changing the render service", async () => {
  let invoked = false
  const fakeAdapter = {
    async render(request) {
      invoked = true
      assert.equal(request.projectId.length > 0, true)
      assert.equal(request.scenes[0].cueId, "cue-1")
      return { artifactUri: "memory://render.mp4", checksum: "fake-checksum", contentType: "video/mp4", durationMs: 1000 }
    }
  }
  const result = await createVideoRenderService(fakeAdapter).renderManifest(manifestFixture())
  assert.equal(invoked, true)
  assert.equal(result.checksum, "fake-checksum")
})

test("rejects malformed renderer artifacts and unbound render requests",async()=>{
 const invalid=[{artifactUri:"",checksum:"sha256:x",contentType:"video/mp4",durationMs:1000},{artifactUri:"private://render.mp4",checksum:"",contentType:"video/mp4",durationMs:1000},{artifactUri:"private://render.mp4",checksum:"sha256:x",contentType:"video/webm",durationMs:1000},{artifactUri:"private://render.mp4",checksum:"sha256:x",contentType:"video/mp4",durationMs:0}];
 for(const result of invalid){const adapter=new RemotionRenderAdapter({async renderMedia(){return result;}});await assert.rejects(()=>adapter.render({projectId:"p",manifestRevision:1,scenes:[{cueId:"cue"}]}));}
 let called=false;const adapter=new RemotionRenderAdapter({async renderMedia(){called=true;return{artifactUri:"private://x.mp4",checksum:"sha256:x",contentType:"video/mp4",durationMs:1};}});
 await assert.rejects(()=>adapter.render({projectId:"",manifestRevision:1,scenes:[{cueId:"cue"}]}));assert.equal(called,false);
});
