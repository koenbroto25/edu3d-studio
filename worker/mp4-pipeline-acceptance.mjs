import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.DATABASE_URL ||= "postgresql://ci:ci@127.0.0.1:5432/ci";
process.env.BLOB_READ_WRITE_TOKEN ||= "ci-placeholder";
process.env.EDU3D_MP4_WORKER_DISABLED = "true";
const { renderMp4 } = await import("./mp4-worker.mjs");

function probe(path) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffprobe", ["-v","error","-show_entries","stream=codec_type,codec_name,width,height","-show_entries","format=duration","-of","json",path]);
    let stdout = "", stderr = "";
    child.stdout.on("data", chunk => stdout += chunk);
    child.stderr.on("data", chunk => stderr += chunk);
    child.once("error", reject);
    child.once("close", code => code === 0 ? resolve(JSON.parse(stdout)) : reject(new Error(stderr || "ffprobe failed")));
  });
}

const workdir = await mkdtemp(join(tmpdir(), "edu3d-mp4-pipeline-"));
try {
  const outputPath = join(workdir, "acceptance.mp4");
  const request = {
    projectId: "00000000-0000-4000-8000-000000000001",
    manifestRevision: 1,
    output: { width: 1280, height: 720, fps: 24 },
    shots: [
      { title: "Opening scene", narration: "First narration segment", durationMs: 1200, sceneId: "00000000-0000-4000-8000-000000000003" },
      { title: "Second scene", narration: "Second narration segment", durationMs: 1300, sceneId: "00000000-0000-4000-8000-000000000003" }
    ]
  };
  // Blender has its own real-render acceptance workflow. Keep this multi-shot
  // end-to-end pipeline test on Three.js so it validates queue-to-MP4 behavior
  // without starting the Blender process repeatedly in the same container.
  const scene = {
    id: "00000000-0000-4000-8000-000000000003",
    renderer: "threejs",
    background: "#101827",
    camera: { position: [4, -6, 3], fov: 45 },
    nodes: [
      { id: "subject", name: "AcceptanceSubject", type: "box", width: 1.4, height: 1.4, depth: 1.4, color: "#38bdf8", rotationSpeed: [0.1, 0.6, 0.2] },
      { id: "floor", name: "AcceptanceFloor", type: "plane", width: 8, height: 8, position: [0, 0, -1], color: "#334155" }
    ],
    assetIds: []
  };
  const manifest = {
    project: { workspaceId: "00000000-0000-4000-8000-000000000002" },
    threejs: { enabled: true, scenes: [scene] }
  };
  const bytes = await renderMp4(request, manifest, outputPath, workdir, async () => {}, new AbortController().signal);
  assert.ok(bytes.byteLength > 1024);
  assert.equal(bytes.toString("ascii", 4, 8), "ftyp");
  assert.equal((await stat(outputPath)).size, bytes.byteLength);
  const metadata = await probe(outputPath);
  const video = metadata.streams.find(stream => stream.codec_type === "video");
  const audio = metadata.streams.find(stream => stream.codec_type === "audio");
  assert.equal(video?.codec_name, "h264");
  assert.equal(video?.width, 1280);
  assert.equal(video?.height, 720);
  assert.equal(audio?.codec_name, "aac");
  assert.ok(Number(metadata.format?.duration) >= 2.4 && Number(metadata.format?.duration) <= 2.7);
  console.log("MP4 multi-shot pipeline PASS: H.264/AAC, 1280x720, duration " + metadata.format.duration + "s");
} finally {
  await rm(workdir, { recursive: true, force: true });
}
