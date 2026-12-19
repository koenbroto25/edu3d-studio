import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { RemotionRenderAdapter } from "../src/remotion-render-adapter.mjs";

test("Node Remotion adapter delegates the request and creates a local MP4 target", async () => {
  const calls = [];
  const adapter = new RemotionRenderAdapter({
    outputDirectory: "artifacts/renders",
    render: async (request, outputLocation) => {
      calls.push({ request, outputLocation });
      return { artifactUri: `file://${outputLocation}`, checksum: "sha256:test", contentType: "video/mp4", durationMs: 15000, sizeBytes: 1234 };
    },
  });
  const request = { projectId: "project/with unsafe chars", manifestRevision: 3, scenes: [{ cueId: "cue-1" }] };
  const result = await adapter.render(request);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].request, request);
  assert.match(path.basename(calls[0].outputLocation), /^project_with_unsafe_chars-r3-.+\.mp4$/);
  assert.equal(path.isAbsolute(calls[0].outputLocation), true);
  assert.equal(result.contentType, "video/mp4");
});

test("Node Remotion adapter accepts an explicit output path for controlled acceptance renders", async () => {
  let output;
  const adapter = new RemotionRenderAdapter({
    render: async (_request, location) => { output = location; return { contentType: "video/mp4" }; },
  });
  await adapter.render({ projectId: "p1", manifestRevision: 1, scenes: [{}] }, { outputLocation: "artifacts/acceptance.mp4" });
  assert.equal(output, path.resolve("artifacts/acceptance.mp4"));
});

test("Node Remotion adapter rejects malformed render identity before rendering", async () => {
  const adapter = new RemotionRenderAdapter({ render: async () => { throw new Error("must not render"); } });
  await assert.rejects(() => adapter.render({ projectId: "", manifestRevision: 1, scenes: [] }), /projectId/);
  await assert.rejects(() => adapter.render({ projectId: "p1", manifestRevision: 0, scenes: [] }), /manifestRevision/);
});
