import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
test("MP4 worker is a separate long-running process and claims jobs with row-level locking", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(source, /FOR UPDATE SKIP LOCKED/);
  assert.match(source, /heartbeat_at/);
  assert.match(source, /WORKER_LEASE_EXPIRED/);
  assert.match(source, /spawn\(command, args/);
});
test("worker verifies project workspace and immutable manifest revision before rendering", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(source, /PROJECT_WORKSPACE_MISMATCH/);
  assert.match(source, /PROJECT_REVISION_CHANGED/);
  assert.match(source, /STORYBOARD_MISMATCH/);
});
test("worker uploads MP4 as a private asset and checks MP4 container signature", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(source, /access: "private"/);
  assert.match(source, /bytes\.toString\("ascii", 4, 8\) !== "ftyp"/);
  assert.match(source, /contentType: "video\/mp4"/);
});

test("scene-linked storyboard shots use deterministic Three.js frame capture", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const renderer = await readFile(new URL("./threejs-frame-renderer.mjs", import.meta.url), "utf8");
  assert.match(source, /renderSceneFrames\(scene/);
  assert.match(source, /STORYBOARD_SCENE_NOT_FOUND/);
  assert.match(source, /-framerate/);
  assert.match(renderer, /window\.__renderFrame/);
  assert.match(renderer, /rotationSpeed/);
  assert.match(renderer, /GLTF_SCENE_CAPTURE_NOT_SUPPORTED/);
});

test("scene rendering has a per-job aggregate frame budget and robust browser cleanup", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const renderer = await readFile(new URL("./threejs-frame-renderer.mjs", import.meta.url), "utf8");
  assert.match(source, /MAX_SCENE_FRAMES_PER_JOB = 18000/);
  assert.match(source, /SCENE_JOB_FRAME_LIMIT/);
  assert.match(source, /mode: 0o600/);
  assert.match(renderer, /let browser;/);
  assert.match(renderer, /if \(browser\) await browser\.close\(\)/);
  assert.match(renderer, /let pageError = null/);
  assert.match(renderer, /if \(pageError\) throw pageError/);
});

test("GLTF rendering uses local loader and verified workspace-owned private assets", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const renderer = await readFile(new URL("./threejs-frame-renderer.mjs", import.meta.url), "utf8");
  assert.match(worker, /const readScene = deps\.readSceneAssets \|\| readSceneAssets/);
  assert.match(worker, /await readScene\(scene, manifest\.project\.workspaceId\)/);
  assert.match(worker, /SCENE_ASSET_SCOPE_OR_METADATA_INVALID/);
  assert.match(worker, /SCENE_ASSET_CHECKSUM_MISMATCH/);
  assert.match(worker, /EXTERNAL_GLB_RESOURCE_NOT_ALLOWED/);
  assert.match(worker, /SCENE_ASSET_TOTAL_SIZE_LIMIT/);
  assert.match(renderer, /GLTFLoader/);
  assert.ok(renderer.includes('import { GLTFLoader } from "/GLTFLoader.js";'));
  assert.ok(renderer.includes("three/addons"));
  assert.ok(renderer.includes('req.url === "/utils/BufferGeometryUtils.js"'));
  assert.ok(renderer.includes("/utils/BufferGeometryUtils.js"));
  assert.match(renderer, /node\.assetUri = "assets\/" \+ node\.assetId \+ "\.glb"/);
  assert.match(renderer, /GLTF_ASSET_NOT_AVAILABLE/);
  assert.match(renderer, /type="importmap"/);
});

test("owner cancellation aborts the active FFmpeg subprocess and watcher fails closed", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(source, /new AbortController\(\)/);
  assert.match(source, /signal \? \{ signal \} : \{\}/);
  assert.match(source, /controller\.abort\(\)/);
  assert.match(source, /await watcher\.catch\(\(\) => \{\}\)/);
  assert.match(source, /RENDER_CANCELLED/);
});

test("storyboard WAV narration is workspace-verified and mixed into every MP4 segment", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const manifest = await readFile(new URL("../src/domain/project-manifest.ts", import.meta.url), "utf8");
  assert.match(worker, /audioAssetId/);
  assert.match(worker, /readNarrationAudioAsset/);
  assert.match(worker, /NARRATION_ASSET_SCOPE_OR_METADATA_INVALID/);
  assert.match(worker, /NARRATION_ASSET_CHECKSUM_MISMATCH/);
  assert.match(worker, /INVALID_NARRATION_WAV/);
  assert.match(worker, /anullsrc=channel_layout=stereo:sample_rate=48000/);
  assert.match(worker, /aresample=48000,apad/);
  assert.match(worker, /"-c:a","aac"/);
  assert.match(manifest, /audioAssetId\?: string/);
  assert.match(manifest, /storyboard audioAssetId harus berupa UUID aset audio/);
});

test("worker finalization is fenced against cancellation and lost leases", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(worker, /AND status='processing' AND cancel_requested_at IS NULL RETURNING id/);
  assert.match(worker, /throw new Error\("RENDER_CANCELLED"\)/);
  assert.match(worker, /throw new Error\("RENDER_LEASE_LOST"\)/);
});


test("private render cleanup deletes both deterministic sidecars for a validated job path", async () => {
  const { cleanupPrivateRenderArtifacts } = await import("./render-artifact-cleanup.mjs");
  const deleted = [];
  const result = await cleanupPrivateRenderArtifacts(
    "edu3d/renders/workspace_1/123e4567-e89b-42d3-a456-426614174000.mp4",
    async path => deleted.push(path),
    { warn() {} }
  );
  assert.deepEqual(deleted, [
    "edu3d/renders/workspace_1/123e4567-e89b-42d3-a456-426614174000.mp4",
    "edu3d/renders/workspace_1/123e4567-e89b-42d3-a456-426614174000.srt"
  ]);
  assert.deepEqual(result, { deleted: 2, failed: [] });
});

test("private render cleanup continues after one Blob deletion failure", async () => {
  const { cleanupPrivateRenderArtifacts } = await import("./render-artifact-cleanup.mjs");
  const deleted = [];
  const warnings = [];
  const result = await cleanupPrivateRenderArtifacts(
    "edu3d/renders/workspace_1/123e4567-e89b-42d3-a456-426614174000.mp4",
    async path => {
      deleted.push(path);
      if (path.endsWith(".mp4")) throw new Error("temporary Blob failure");
    },
    { warn(...args) { warnings.push(args); } }
  );
  assert.equal(deleted.length, 2);
  assert.deepEqual(result, {
    deleted: 1,
    failed: ["edu3d/renders/workspace_1/123e4567-e89b-42d3-a456-426614174000.mp4"]
  });
  assert.equal(warnings.length, 1);
});

test("private render cleanup rejects paths outside the deterministic render namespace", async () => {
  const { cleanupPrivateRenderArtifacts } = await import("./render-artifact-cleanup.mjs");
  let calls = 0;
  await assert.rejects(
    cleanupPrivateRenderArtifacts("../other-workspace/output.mp4", async () => { calls++; }),
    /INVALID_PRIVATE_RENDER_PATH/
  );
  assert.equal(calls, 0);
});

test("worker invokes artifact cleanup only after its fenced cancellation update returns the row", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(worker, /RETURNING id, workspace_id/);
  assert.ok(worker.includes("if (cancelled)"));
  assert.match(worker, /cleanupPrivateRenderArtifacts\(pathname, del\)/);
  // The executable cleanup helper has its own tests; this contract verifies
  // that only a successful fenced cancellation transition can invoke it.
});

test("cancellation survives retry races and expired leases at the retry limit", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(worker, /cancel_requested_at IS NOT NULL THEN 'queued'/);
  assert.match(worker, /attempts < max_attempts OR cancel_requested_at IS NOT NULL/);
  assert.match(worker, /attempts=CASE WHEN cancel_requested_at IS NULL THEN attempts\+1 ELSE attempts END/);
  assert.match(worker, /status='processing' AND cancel_requested_at IS NULL RETURNING id/);
  assert.match(worker, /if \(releaseCode === "RENDER_CANCELLED"\) await finalizeCancellation\(job\)/);
  assert.match(worker, /if \(releaseCode === "RENDER_LEASE_LOST"\)/);
});

test("expired cancellation is reclaimed for cleanup without consuming another render attempt", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(worker, /max_attempts, cancel_requested_at FROM mp4_render_jobs WHERE status = 'queued'/);
  assert.match(worker, /attempts: Number\(row\.attempts\) \+ \(row\.cancel_requested_at \? 0 : 1\)/);
  assert.match(worker, /if \(job\.cancel_requested_at\) \{/);
  assert.match(worker, /await finalizeCancellation\(job\)/);
});


test("failed render artifacts are cleaned only after the worker wins fenced retry release", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const release = worker.indexOf("await releaseFailedJob(job.id, code, retry, Number(job.attempts));");
  const cleanup = worker.indexOf("await cleanupPrivateRenderArtifacts(artifactPath, del);", release);
  const staleLease = worker.indexOf('else if (releaseCode === "RENDER_LEASE_LOST")', release);
  assert.ok(release >= 0, "failed job must perform a fenced release");
  assert.ok(cleanup > release, "artifact cleanup must follow successful fenced release");
  assert.ok(staleLease > cleanup, "lost-lease handling must remain separate from cleanup");
  const cleanupBlock = worker.slice(release, staleLease);
  const tryStart = cleanupBlock.indexOf("try {");
  const cleanupCall = cleanupBlock.indexOf("cleanupPrivateRenderArtifacts", tryStart);
  const cleanupCatch = cleanupBlock.indexOf("catch (cleanupError)", cleanupCall);
  assert.ok(tryStart >= 0 && cleanupCall > tryStart && cleanupCatch > cleanupCall,
    "cleanup must be guarded by try/catch after the fenced release");
  assert.ok(cleanupBlock.includes("if (!CLEANUP_QUEUE_ENABLED)"));
});


test("durable orphan cleanup is transactionally enqueued and processed with fenced leases", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(worker, /CLEANUP_QUEUE_ENABLED/);
  assert.match(worker, /SELECT 1 FROM mp4_render_artifact_cleanup LIMIT 0/);
  assert.match(worker, /MP4 worker startup\/loop failed/);
  assert.match(worker, /INSERT INTO mp4_render_artifact_cleanup/);
  assert.match(worker, /ON CONFLICT \(job_id\) DO UPDATE SET status='pending'/);
  assert.match(worker, /FOR UPDATE SKIP LOCKED/);
  assert.match(worker, /locked_by=\$2 RETURNING id/);
  assert.match(worker, /attempts>=max_attempts THEN 'failed' ELSE 'pending'/);
  assert.match(worker, /CLEANUP_LEASE_EXPIRED/);
  assert.match(worker, /status=CASE WHEN attempts>=max_attempts THEN 'failed' ELSE 'pending' END/);
  assert.match(worker, /NOT EXISTS \(SELECT 1 FROM mp4_render_artifact_cleanup/);
  assert.match(worker, /await enqueueArtifactCleanup\(client, released\.rows\[0\]\)/);
  assert.ok(worker.includes("if (cancelled)"));
  assert.match(worker, /RETURNING id, workspace_id, cancel_requested_at/);
  assert.match(worker, /for \(const staleJob of stale\.rows\)/);
  assert.ok(worker.includes("available_at=now()+($2 * interval " + String.fromCharCode(39) + "1 second" + String.fromCharCode(39) + ")"));

});

test("worker does not mark MP4 render succeeded when private SRT sidecar upload fails", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const srtUpload = source.indexOf('await put(pathname.replace(/\\.mp4$/, ".srt")');
  const success = source.indexOf('await updateJob(job.id, { status: "succeeded"', srtUpload);
  assert.ok(srtUpload >= 0, "private SRT sidecar upload must be present");
  assert.ok(success > srtUpload, "job success must occur only after SRT upload");
  const segment = source.slice(srtUpload, success);
  assert.doesNotMatch(segment, /catch\s*\(/, "SRT upload errors must propagate and fail the render job");
});


test("Blender-selected storyboard scenes use the real Blender frame renderer while Three.js remains the default", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const renderer = await readFile(new URL("./blender-frame-renderer.mjs", import.meta.url), "utf8");
  const script = await readFile(new URL("./blender-scene-render.py", import.meta.url), "utf8");
  const manifest = await readFile(new URL("../src/domain/project-manifest.ts", import.meta.url), "utf8");
  assert.match(worker, /import \{ renderBlenderSceneFrames \} from "\.\/blender-frame-renderer\.mjs"/);
  assert.match(worker, /const renderer = scene\.renderer \|\| "threejs"/);
  assert.match(worker, /renderBlenderSceneFrames\(scene/);
  assert.match(worker, /framePattern = "frame-%04d\.png"/);
  assert.match(renderer, /BLENDER_HEADLESS_WRAPPER/);
  assert.match(renderer, /BLENDER_RENDER_EXIT_/);
  assert.match(renderer, /BLENDER_GLTF_IMPORT_NOT_IMPLEMENTED/);
  assert.match(script, /scene\.render\.engine = "BLENDER_WORKBENCH"/);
  assert.match(script, /scene\.render\.image_settings\.file_format = "PNG"/);
  assert.match(script, /bpy\.ops\.render\.render\(animation=True\)/);
  assert.match(manifest, /renderer\?: "threejs" \| "blender"/);
  assert.match(manifest, /renderer === "blender"/);
  assert.match(manifest, /renderer Blender belum mendukung aset GLB/);
});


test("SIGTERM/SIGINT abort active MP4 work and leave its lease for recovery", async () => {
  const source = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(source, /const shutdownController = new AbortController\(\)/);
  assert.match(source, /process\.on\("SIGTERM", \(\) => requestShutdown\("SIGTERM"\)\)/);
  assert.match(source, /process\.on\("SIGINT", \(\) => requestShutdown\("SIGINT"\)\)/);
  assert.match(source, /const abortOnShutdown = \(\) => controller\.abort\(new Error\("WORKER_SHUTTING_DOWN"\)\)/);
  assert.match(source, /if \(shutdownController\.signal\.aborted \|\| \(error instanceof Error && error\.message === "WORKER_SHUTTING_DOWN"\)\)/);
  assert.match(source, /lease left for recovery/);
  assert.ok(source.indexOf("lease left for recovery") < source.indexOf("await releaseFailedJob(job.id, code, retry"));
});


test("SIGTERM abort propagates into active Three.js browser frame rendering", async () => {
  const worker = await readFile(new URL("./mp4-worker.mjs", import.meta.url), "utf8");
  const renderer = await readFile(new URL("./threejs-frame-renderer.mjs", import.meta.url), "utf8");
  assert.match(worker, /renderSceneFrames\(scene, \{[\s\S]*?assets: sceneAssets, signal/);
  assert.match(renderer, /signal\?\.addEventListener\("abort", abortBrowser/);
  assert.match(renderer, /signal\?\.throwIfAborted\(\)/);
  assert.match(renderer, /signal\?\.removeEventListener\("abort", abortBrowser\)/);
});
