import { createHash, randomUUID } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { Pool as NeonPool } from "@neondatabase/serverless";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { del as blobDel, get as blobGet, put as blobPut } from "@vercel/blob";
import { renderSceneFrames } from "./threejs-frame-renderer.mjs";
import { renderBlenderSceneFrames } from "./blender-frame-renderer.mjs";
import { buildSrtFromShots } from "./srt-builder.mjs";
import { cleanupPrivateRenderArtifacts } from "./render-artifact-cleanup.mjs";

let Pool = NeonPool;
if (process.env.NODE_ENV === "test" && process.env.MP4_WORKER_TEST_DRIVER === "pg") {
  const { Pool: PostgresPool } = await import("pg");
  Pool = PostgresPool;
}
function createTestFileBlobStorage(root) {
  function resolve(path) {
    if (typeof path !== "string" || !path.startsWith("edu3d/")
      || path.split("/").some(part => !part || part === "." || part === "..")) {
      throw new Error("TEST_BLOB_PATH_INVALID");
    }
    return join(root, ...path.split("/"));
  }
  async function bytes(path) {
    try { return await readFile(resolve(path)); }
    catch (error) { if (error?.code === "ENOENT") return null; throw error; }
  }
  return {
    async get(path) {
      const value = await bytes(path);
      return value ? { statusCode: 200, stream: new Response(value).body } : null;
    },
    async head(path) {
      const value = await bytes(path);
      return value ? { etag: createHash("sha256").update(value).digest("hex") } : null;
    },
    async put(path, body, options) {
      const filename = resolve(path);
      const current = await bytes(path);
      const etag = current ? createHash("sha256").update(current).digest("hex") : null;
      if (options.ifMatch && etag !== options.ifMatch) {
        const error = new Error("precondition failed"); error.name = "PreconditionFailed"; throw error;
      }
      if (!options.allowOverwrite && current) {
        const error = new Error("precondition failed"); error.name = "PreconditionFailed"; throw error;
      }
      await mkdir(dirname(filename), { recursive: true, mode: 0o700 });
      await writeFile(filename, Buffer.from(body), { mode: 0o600 });
      return { pathname: path };
    },
    async del(path) {
      await rm(resolve(path), { force: true });
    }
  };
}
const testBlobStorage = process.env.NODE_ENV === "test" && process.env.MP4_WORKER_TEST_BLOB_DIR
  ? createTestFileBlobStorage(process.env.MP4_WORKER_TEST_BLOB_DIR) : null;
const get = testBlobStorage?.get ?? blobGet;
const put = testBlobStorage?.put ?? blobPut;
const del = testBlobStorage?.del ?? blobDel;

const DATABASE_URL = process.env.DATABASE_URL;
const BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
const FFMPEG_PATH = process.env.FFMPEG_PATH || "ffmpeg";
const WORKER_ID = process.env.WORKER_ID || "mp4-" + randomUUID();
const POLL_MS = Math.max(1000, Number(process.env.MP4_WORKER_POLL_MS || 4000));
const LEASE_SECONDS = Math.max(30, Number(process.env.MP4_WORKER_LEASE_SECONDS || 180));
const CLEANUP_QUEUE_ENABLED = process.env.EDU3D_MP4_CLEANUP_QUEUE_ENABLED === "true";
const MAX_OUTPUT_BYTES = 1024 * 1024 * 1024;
const MAX_SCENE_FRAMES_PER_JOB = 18000;
if (!DATABASE_URL || !BLOB_READ_WRITE_TOKEN) throw new Error("DATABASE_URL and BLOB_READ_WRITE_TOKEN are required.");

const pool = new Pool({ connectionString: DATABASE_URL, max: 2 });
let stopping = false;
const shutdownController = new AbortController();
function requestShutdown(signal) {
  if (stopping) return;
  stopping = true;
  shutdownController.abort(new Error("WORKER_SHUTTING_DOWN:" + signal));
}
process.on("SIGTERM", () => requestShutdown("SIGTERM"));
process.on("SIGINT", () => requestShutdown("SIGINT"));

function run(command, args, signal) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"], ...(signal ? { signal } : {}) });
    let stderr = "";
    child.stderr.on("data", chunk => { stderr = (stderr + chunk.toString()).slice(-12000); });
    child.once("error", error => reject(signal?.aborted ? new Error("RENDER_CANCELLED") : error));
    child.once("close", code => {
      if (signal?.aborted) reject(new Error("RENDER_CANCELLED"));
      else if (code === 0) resolve();
      else reject(new Error("FFMPEG_EXIT_" + code + ": " + stderr.slice(-3000)));
    });
  });
}
function canonicalJson(value) {
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + canonicalJson(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}
function safeText(value) {
  return String(value || "").replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, 1200);
}
function validateRequest(value) {
  if (!value || typeof value !== "object" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.projectId || "")) throw new Error("INVALID_RENDER_REQUEST");
  const output = value.output || {};
  const width = Number(output.width), height = Number(output.height), fps = Number(output.fps);
  if (!((width === 1280 && height === 720) || (width === 1920 && height === 1080)) || ![24, 25, 30, 60].includes(fps)) throw new Error("INVALID_OUTPUT_PROFILE");
  if (!Array.isArray(value.shots) || value.shots.length < 1 || value.shots.length > 100) throw new Error("INVALID_STORYBOARD");
  const shots = value.shots.map(shot => {
    const durationMs = Number(shot.durationMs);
    if (!Number.isFinite(durationMs) || durationMs < 1000 || durationMs > 120000) throw new Error("INVALID_SHOT_DURATION");
    return {
      title: safeText(shot.title), narration: safeText(shot.narration), durationMs,
      ...(typeof shot.sceneId === "string" && shot.sceneId.length <= 128 ? { sceneId: shot.sceneId } : {}),
      ...(typeof shot.audioAssetId === "string" && /^[0-9a-f-]{36}$/i.test(shot.audioAssetId) ? { audioAssetId: shot.audioAssetId } : {})
    };
  });
  if (shots.reduce((sum, shot) => sum + shot.durationMs, 0) > 15 * 60 * 1000) throw new Error("RENDER_DURATION_LIMIT");
  if (!Number.isSafeInteger(Number(value.manifestRevision)) || Number(value.manifestRevision) < 1) throw new Error("INVALID_MANIFEST_REVISION");
  return { projectId: value.projectId, manifestRevision: Number(value.manifestRevision), output: { width, height, fps }, shots };
}
async function renderMp4(request, manifest, outputPath, workdir, progress, signal, deps = {}) {
  // Injected readers for isolated acceptance tests; default to the Blob-backed implementations.
  const readAudio = deps.readNarrationAudioAsset || readNarrationAudioAsset;
  const readScene = deps.readSceneAssets || readSceneAssets;
  const { width, height, fps } = request.output;
  const segmentPaths = [];
  let totalSceneFrames = 0;
  const font = process.env.MP4_FONT_FILE || "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
  for (let index = 0; index < request.shots.length; index++) {
    const shot = request.shots[index];
    const seconds = (shot.durationMs / 1000).toFixed(3);
    const textPath = join(workdir, "shot-" + index + ".txt");
    const audioPath = join(workdir, "shot-" + index + ".wav");
    const segmentPath = join(workdir, "segment-" + String(index).padStart(4, "0") + ".mp4");
    const audioBytes = shot.audioAssetId ? await readAudio(shot.audioAssetId, manifest.project.workspaceId) : null;
    if (audioBytes) await writeFile(audioPath, audioBytes, { mode: 0o600 });
    if (shot.sceneId) {
      totalSceneFrames += Math.ceil(shot.durationMs * fps / 1000);
      if (totalSceneFrames > MAX_SCENE_FRAMES_PER_JOB) throw new Error("SCENE_JOB_FRAME_LIMIT");
      const scene = manifest.threejs?.scenes?.find(item => item.id === shot.sceneId);
      if (!manifest.threejs?.enabled || !scene) throw new Error("STORYBOARD_SCENE_NOT_FOUND");
      const frameDir = join(workdir, "frames-" + index);
      await mkdir(frameDir, { recursive: true, mode: 0o700 });
      const sceneAssets = await readScene(scene, manifest.project.workspaceId);
      const renderer = scene.renderer || "threejs";
      let framePattern = "frame-%06d.png";
      if (renderer === "blender") {
        await renderBlenderSceneFrames(scene, {
          width, height, fps, durationMs: shot.durationMs, outputDir: frameDir, signal,
          progress: async value => progress(Math.round(((index + value / 100) / request.shots.length) * 85))
        });
        framePattern = "frame-%04d.png";
      } else {
        await renderSceneFrames(scene, {
          width, height, fps, durationMs: shot.durationMs, outputDir: frameDir, assets: sceneAssets, signal,
          progress: async value => progress(Math.round(((index + value / 100) / request.shots.length) * 85))
        });
      }
      const audioInput = audioBytes ? ["-i", audioPath] : ["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"];
      await run(FFMPEG_PATH, ["-hide_banner","-loglevel","error","-y","-framerate",String(fps),"-i",join(frameDir,framePattern),...audioInput,"-map","0:v:0","-map","1:a:0","-af","aresample=48000,apad","-t",seconds,"-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",segmentPath], signal);
    } else {
      await writeFile(textPath, shot.title + (shot.narration ? "\n\n" + shot.narration : ""), { mode: 0o600 });
      const filter = "drawtext=fontfile=" + font + ":textfile=" + textPath + ":fontcolor=white:fontsize=" + Math.max(28, Math.round(width / 32)) + ":line_spacing=16:x=(w-text_w)/2:y=(h-text_h)/2:box=1:boxcolor=black@0.42:boxborderw=32";
      const audioInput = audioBytes ? ["-i", audioPath] : ["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"];
      await run(FFMPEG_PATH, ["-hide_banner","-loglevel","error","-y","-f","lavfi","-i","color=c=#101827:s="+width+"x"+height+":r="+fps+":d="+seconds,...audioInput,"-vf",filter,"-map","0:v:0","-map","1:a:0","-af","aresample=48000,apad","-t",seconds,"-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",segmentPath], signal);
    }
    segmentPaths.push(segmentPath);
    await progress(Math.round(((index + 1) / request.shots.length) * 85));
  }
  const concatPath = join(workdir, "concat.txt");
  await writeFile(concatPath, segmentPaths.map(path => "file '" + path.replace(/'/g, "'\\''") + "'").join("\n") + "\n", { mode: 0o600 });
  await run(FFMPEG_PATH, ["-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",concatPath,"-c","copy","-movflags","+faststart",outputPath], signal);
  const bytes = await readFile(outputPath);
  if (bytes.byteLength < 1024 || bytes.byteLength > MAX_OUTPUT_BYTES || bytes.toString("ascii", 4, 8) !== "ftyp") throw new Error("INVALID_RENDER_OUTPUT");
  return bytes;
}
async function claimJob() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const stale = await client.query(
      "UPDATE mp4_render_jobs SET status = CASE WHEN cancel_requested_at IS NOT NULL THEN 'queued' WHEN attempts >= max_attempts THEN 'failed' ELSE 'queued' END, locked_by = NULL, locked_at = NULL, heartbeat_at = NULL, available_at = CASE WHEN cancel_requested_at IS NOT NULL THEN now() ELSE now() + interval '10 seconds' END, error_code = CASE WHEN cancel_requested_at IS NOT NULL THEN 'CANCEL_PENDING_AFTER_LEASE_EXPIRY' ELSE 'WORKER_LEASE_EXPIRED' END, updated_at = now() WHERE status = 'processing' AND heartbeat_at < now() - ($1 * interval '1 second') RETURNING id, workspace_id, cancel_requested_at",
      [LEASE_SECONDS]
    );
    if (CLEANUP_QUEUE_ENABLED) {
      for (const staleJob of stale.rows) {
        if (staleJob.cancel_requested_at) continue;
        await enqueueArtifactCleanup(client, staleJob);
        await client.query("UPDATE mp4_render_artifact_cleanup SET available_at=now()+($2 * interval '1 second') WHERE job_id=$1 AND status='pending'", [staleJob.id, LEASE_SECONDS]);
      }
    }
    const claimSql = CLEANUP_QUEUE_ENABLED
      ? "SELECT id, workspace_id, project_id, manifest_revision, request, attempts, max_attempts, cancel_requested_at FROM mp4_render_jobs WHERE status = 'queued' AND available_at <= now() AND (attempts < max_attempts OR cancel_requested_at IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM mp4_render_artifact_cleanup c WHERE c.job_id=mp4_render_jobs.id AND c.status <> 'completed') ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED"
      : "SELECT id, workspace_id, project_id, manifest_revision, request, attempts, max_attempts, cancel_requested_at FROM mp4_render_jobs WHERE status = 'queued' AND available_at <= now() AND (attempts < max_attempts OR cancel_requested_at IS NOT NULL) ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED";
    const selected = await client.query(claimSql);
    if (!selected.rows.length) { await client.query("COMMIT"); return null; }
    const row = selected.rows[0];
    await client.query(
      "UPDATE mp4_render_jobs SET status='processing', attempts=CASE WHEN cancel_requested_at IS NULL THEN attempts+1 ELSE attempts END, locked_by=$2, locked_at=now(), heartbeat_at=now(), updated_at=now() WHERE id=$1",
      [row.id, WORKER_ID]
    );
    await client.query("COMMIT");
    return { ...row, attempts: Number(row.attempts) + (row.cancel_requested_at ? 0 : 1) };
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}
async function updateJob(id, fields) {
  const allowed = ["progress","status","output_path","output_bytes","error_code","finished_at"];
  const entries = Object.entries(fields).filter(([key]) => allowed.includes(key));
  if (!entries.length) return;
  const sets = entries.map(([key], index) => key + "=$" + (index + 2));
  sets.push("updated_at=now()");
  const result = await pool.query(
    "UPDATE mp4_render_jobs SET " + sets.join(",") +
      " WHERE id=$1 AND locked_by=$" + (entries.length + 2) +
      " AND status='processing' AND cancel_requested_at IS NULL RETURNING id",
    [id, ...entries.map(([,value]) => value), WORKER_ID]
  );
  if (!result.rows.length) {
    const state = await pool.query(
      "SELECT status, cancel_requested_at FROM mp4_render_jobs WHERE id=$1 AND locked_by=$2",
      [id, WORKER_ID]
    );
    if (state.rows[0]?.cancel_requested_at || state.rows[0]?.status === "cancelled") {
      throw new Error("RENDER_CANCELLED");
    }
    throw new Error("RENDER_LEASE_LOST");
  }
}
async function heartbeat(id, progress) {
  const result = await pool.query(
    "UPDATE mp4_render_jobs SET progress=$3, heartbeat_at=now(), updated_at=now() WHERE id=$1 AND locked_by=$2 AND status='processing' AND cancel_requested_at IS NULL RETURNING id",
    [id, WORKER_ID, progress]
  );
  if (!result.rows.length) {
    const state = await pool.query("SELECT status, cancel_requested_at FROM mp4_render_jobs WHERE id=$1 AND locked_by=$2", [id, WORKER_ID]);
    if (state.rows[0]?.cancel_requested_at || state.rows[0]?.status === "cancelled") throw new Error("RENDER_CANCELLED");
    throw new Error("RENDER_LEASE_LOST");
  }
}
function validateGlb(bytes, assetId) {
  if (bytes.byteLength < 20 || bytes.toString("ascii", 0, 4) !== "glTF"
    || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.byteLength) {
    throw new Error("INVALID_GLB_CONTAINER:" + assetId);
  }
  const jsonLength = bytes.readUInt32LE(12);
  const jsonType = bytes.readUInt32LE(16);
  if (jsonType !== 0x4e4f534a || jsonLength < 2 || 20 + jsonLength > bytes.byteLength) {
    throw new Error("INVALID_GLB_JSON_CHUNK:" + assetId);
  }
  let document;
  try { document = JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength).trim()); }
  catch { throw new Error("INVALID_GLB_METADATA:" + assetId); }
  if (!document || document.asset?.version !== "2.0") throw new Error("INVALID_GLB_VERSION:" + assetId);
  for (const key of ["buffers", "images"]) {
    if (Array.isArray(document[key]) && document[key].some(item => item && typeof item.uri === "string")) {
      throw new Error("EXTERNAL_GLB_RESOURCE_NOT_ALLOWED:" + assetId);
    }
  }
}
async function readNarrationAudioAsset(id, workspaceId) {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) throw new Error("INVALID_AUDIO_ASSET_REFERENCE");
  const prefix = "edu3d/assets/" + id + "/";
  const manifestResult = await get(prefix + "manifest.json", { access: "private", useCache: false });
  if (!manifestResult || manifestResult.statusCode !== 200) throw new Error("NARRATION_ASSET_NOT_FOUND");
  const record = JSON.parse(await new Response(manifestResult.stream).text());
  if (!record || record.id !== id || record.manifestPath !== prefix + "manifest.json"
    || typeof record.filename !== "string" || !/^[a-zA-Z0-9._-]{1,100}$/.test(record.filename)
    || record.pathname !== prefix + record.filename || record.contentType !== "audio/wav"
    || record.metadata?.workspaceId !== workspaceId || !Number.isSafeInteger(record.sizeBytes)
    || record.sizeBytes < 44 || record.sizeBytes > 15 * 1024 * 1024
    || typeof record.sha256 !== "string" || !/^[0-9a-f]{64}$/i.test(record.sha256)) {
    throw new Error("NARRATION_ASSET_SCOPE_OR_METADATA_INVALID");
  }
  const blob = await get(record.pathname, { access: "private", useCache: false });
  if (!blob || blob.statusCode !== 200) throw new Error("NARRATION_ASSET_BYTES_NOT_FOUND");
  const bytes = Buffer.from(await new Response(blob.stream).arrayBuffer());
  if (bytes.byteLength !== record.sizeBytes || createHash("sha256").update(bytes).digest("hex") !== record.sha256.toLowerCase()) {
    throw new Error("NARRATION_ASSET_CHECKSUM_MISMATCH");
  }
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE"
    || bytes.readUInt32LE(4) !== bytes.byteLength - 8) throw new Error("INVALID_NARRATION_WAV");
  return bytes;
}
async function readSceneAssets(scene, workspaceId) {
  const ids = [...new Set(scene.nodes.filter(node => node.type === "gltf-model").map(node => node.assetId))];
  const assets = Object.create(null);
  let totalBytes = 0;
  for (const id of ids) {
    if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id) || !scene.assetIds.includes(id)) {
      throw new Error("INVALID_SCENE_ASSET_REFERENCE");
    }
    const prefix = "edu3d/assets/" + id + "/";
    const manifestResult = await get(prefix + "manifest.json", { access: "private", useCache: false });
    if (!manifestResult || manifestResult.statusCode !== 200) throw new Error("SCENE_ASSET_NOT_FOUND");
    const record = JSON.parse(await new Response(manifestResult.stream).text());
    if (!record || record.id !== id || record.manifestPath !== prefix + "manifest.json"
      || typeof record.filename !== "string" || !/^[a-zA-Z0-9._-]{1,100}$/.test(record.filename)
      || record.pathname !== prefix + record.filename || record.contentType !== "model/gltf-binary"
      || record.metadata?.workspaceId !== workspaceId || !Number.isSafeInteger(record.sizeBytes)
      || record.sizeBytes < 20 || record.sizeBytes > 25 * 1024 * 1024
      || typeof record.sha256 !== "string" || !/^[0-9a-f]{64}$/i.test(record.sha256)) {
      throw new Error("SCENE_ASSET_SCOPE_OR_METADATA_INVALID");
    }
    const blob = await get(record.pathname, { access: "private", useCache: false });
    if (!blob || blob.statusCode !== 200) throw new Error("SCENE_ASSET_BYTES_NOT_FOUND");
    const bytes = Buffer.from(await new Response(blob.stream).arrayBuffer());
    if (bytes.byteLength !== record.sizeBytes || createHash("sha256").update(bytes).digest("hex") !== record.sha256.toLowerCase()) {
      throw new Error("SCENE_ASSET_CHECKSUM_MISMATCH");
    }
    validateGlb(bytes, id);
    totalBytes += bytes.byteLength;
    if (totalBytes > 45 * 1024 * 1024) throw new Error("SCENE_ASSET_TOTAL_SIZE_LIMIT");
    assets[id] = bytes;
  }
  return assets;
}
async function readProject(projectId) {
  const path = "edu3d/projects/" + projectId + "/current.json";
  const result = await get(path, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) throw new Error("PROJECT_NOT_FOUND");
  return JSON.parse(await new Response(result.stream).text());
}

async function enqueueArtifactCleanup(client, job) {
  const workspace = String(job.workspace_id).replace(/[^a-zA-Z0-9_-]/g, "_");
  const pathname = "edu3d/renders/" + workspace + "/" + job.id + ".mp4";
  await client.query(
    "INSERT INTO mp4_render_artifact_cleanup (job_id, workspace_id, mp4_path, srt_path) VALUES ($1,$2,$3,$4) ON CONFLICT (job_id) DO UPDATE SET status='pending', attempts=0, available_at=now(), locked_by=NULL, locked_at=NULL, last_error=NULL, completed_at=NULL, updated_at=now() ",
    [job.id, job.workspace_id, pathname, pathname.replace(/\.mp4$/, ".srt")]
  );
}
async function releaseFailedJob(id, code, retry, attempts) {
  const delaySeconds = Math.min(60, 5 * (2 ** Math.max(0, attempts - 1)));
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const released = await client.query(
      "UPDATE mp4_render_jobs SET status=$3, error_code=$4, available_at=CASE WHEN $3='queued' THEN now()+($5 * interval '1 second') ELSE available_at END, locked_by=NULL, locked_at=NULL, heartbeat_at=NULL, finished_at=CASE WHEN $3='failed' THEN now() ELSE NULL END, updated_at=now() WHERE id=$1 AND locked_by=$2 AND status='processing' AND cancel_requested_at IS NULL RETURNING id, workspace_id",
      [id, WORKER_ID, retry ? "queued" : "failed", code, delaySeconds]
    );
    if (!released.rows.length) {
      const state = await client.query("SELECT status, cancel_requested_at FROM mp4_render_jobs WHERE id=$1 AND locked_by=$2", [id, WORKER_ID]);
      await client.query("ROLLBACK");
      if (state.rows[0]?.cancel_requested_at || state.rows[0]?.status === "cancelled") throw new Error("RENDER_CANCELLED");
      throw new Error("RENDER_LEASE_LOST");
    }
    if (CLEANUP_QUEUE_ENABLED) await enqueueArtifactCleanup(client, released.rows[0]);
    await client.query("COMMIT");
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch {}
    throw error;
  } finally { client.release(); }
}
async function claimArtifactCleanup() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "UPDATE mp4_render_artifact_cleanup SET status=CASE WHEN attempts>=max_attempts THEN 'failed' ELSE 'pending' END, locked_by=NULL, locked_at=NULL, available_at=now(), updated_at=now(), last_error=COALESCE(last_error,'CLEANUP_LEASE_EXPIRED') WHERE status='processing' AND locked_at < now()-($1 * interval '1 second')",
      [LEASE_SECONDS]
    );
    const claimed = await client.query(
      "WITH candidate AS (SELECT id FROM mp4_render_artifact_cleanup WHERE status='pending' AND available_at<=now() AND attempts<max_attempts ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED) UPDATE mp4_render_artifact_cleanup q SET status='processing', attempts=q.attempts+1, locked_by=$1, locked_at=now(), updated_at=now() FROM candidate c WHERE q.id=c.id RETURNING q.*",
      [WORKER_ID]
    );
    await client.query("COMMIT");
    return claimed.rows[0] || null;
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch {}
    throw error;
  } finally { client.release(); }
}
async function processArtifactCleanup(task) {
  try {
    const result = await cleanupPrivateRenderArtifacts(task.mp4_path, del);
    if (result.failed.length) throw new Error("BLOB_DELETE_FAILED:" + result.failed.join(","));
    const done = await pool.query(
      "UPDATE mp4_render_artifact_cleanup SET status='completed', locked_by=NULL, locked_at=NULL, last_error=NULL, completed_at=now(), updated_at=now() WHERE id=$1 AND status='processing' AND locked_by=$2 RETURNING id",
      [task.id, WORKER_ID]
    );
    if (!done.rows.length) console.warn("cleanup completion lost lease:", task.id);
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 500) : "CLEANUP_FAILED";
    const delay = Math.min(3600, 5 * (2 ** Math.max(0, Number(task.attempts) - 1)));
    const failed = await pool.query(
      "UPDATE mp4_render_artifact_cleanup SET status=CASE WHEN attempts>=max_attempts THEN 'failed' ELSE 'pending' END, available_at=now()+($3 * interval '1 second'), locked_by=NULL, locked_at=NULL, last_error=$4, updated_at=now() WHERE id=$1 AND status='processing' AND locked_by=$2 RETURNING status, attempts",
      [task.id, WORKER_ID, delay, message]
    );
    if (failed.rows[0]?.status === "failed") console.error("render artifact cleanup exhausted retries:", task.id, failed.rows[0].attempts, message);
    else if (failed.rows.length) console.warn("render artifact cleanup scheduled for retry:", task.id, message);
  }
}

async function processJob(job) {
  const request = validateRequest(job.request);
  if (request.projectId !== job.project_id || request.manifestRevision !== Number(job.manifest_revision)) throw new Error("JOB_SCOPE_MISMATCH");
  const manifest = await readProject(job.project_id);
  if (manifest?.project?.id !== job.project_id || manifest?.project?.workspaceId !== job.workspace_id) throw new Error("PROJECT_WORKSPACE_MISMATCH");
  if (Number(manifest.revision) !== Number(job.manifest_revision)) throw new Error("PROJECT_REVISION_CHANGED");
  if (canonicalJson(manifest.storyboard?.shots) !== canonicalJson(job.request.shots)) throw new Error("STORYBOARD_MISMATCH");
  const workdir = await mkdtemp(join(tmpdir(), "edu3d-mp4-"));
  const controller = new AbortController();
  const abortOnShutdown = () => controller.abort(new Error("WORKER_SHUTTING_DOWN"));
  if (shutdownController.signal.aborted) abortOnShutdown();
  else shutdownController.signal.addEventListener("abort", abortOnShutdown, { once: true });
  let watcherStopped = false;
  const watcher = (async () => {
    while (!watcherStopped) {
      try {
        const state = await pool.query(
          "SELECT cancel_requested_at, status FROM mp4_render_jobs WHERE id=$1 AND locked_by=$2",
          [job.id, WORKER_ID]
        );
        if (!state.rows.length || state.rows[0].cancel_requested_at || state.rows[0].status !== "processing") {
          controller.abort();
          return;
        }
      } catch {
        controller.abort();
        return;
      }
      await sleep(1500);
    }
  })();
  try {
    const outputPath = join(workdir, "render.mp4");
    const bytes = await renderMp4(request, manifest, outputPath, workdir, value => heartbeat(job.id, value), controller.signal);
    if (shutdownController.signal.aborted) throw new Error("WORKER_SHUTTING_DOWN");
    if (controller.signal.aborted) throw new Error("RENDER_CANCELLED");
    const cancellation = await pool.query(
      "SELECT cancel_requested_at FROM mp4_render_jobs WHERE id=$1 AND locked_by=$2 AND status='processing'",
      [job.id, WORKER_ID]
    );
    if (!cancellation.rows.length || cancellation.rows[0].cancel_requested_at) throw new Error("RENDER_CANCELLED");
    const pathname = "edu3d/renders/" + job.workspace_id.replace(/[^a-zA-Z0-9_-]/g, "_") + "/" + job.id + ".mp4";
    await put(pathname, bytes, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "video/mp4", cacheControlMaxAge: 60 });
    // SRT is part of the accepted render artifact contract. Do not mark the
    // job succeeded unless the private subtitle sidecar was also persisted.
    const srtText = buildSrtFromShots(request.shots);
    await put(pathname.replace(/\.mp4$/, ".srt"), Buffer.from(srtText, "utf8"), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/x-subrip", cacheControlMaxAge: 60 });
    if (shutdownController.signal.aborted) throw new Error("WORKER_SHUTTING_DOWN");
    await updateJob(job.id, { status: "succeeded", progress: 100, output_path: pathname, output_bytes: bytes.byteLength, error_code: null, finished_at: new Date().toISOString() });
  } finally {
    watcherStopped = true;
    await watcher.catch(() => {});
    shutdownController.signal.removeEventListener("abort", abortOnShutdown);
    await rm(workdir, { recursive: true, force: true });
  }
}
async function finalizeCancellation(job) {
  const client = await pool.connect();
  let cancelled;
  try {
    await client.query("BEGIN");
    const result = await client.query(
      "UPDATE mp4_render_jobs SET status='cancelled', error_code='CANCELLED_BY_OWNER', finished_at=now(), locked_by=NULL, locked_at=NULL, heartbeat_at=NULL, updated_at=now() WHERE id=$1 AND locked_by=$2 AND status='processing' AND cancel_requested_at IS NOT NULL RETURNING id, workspace_id",
      [job.id, WORKER_ID]
    );
    cancelled = result.rows[0];
    if (cancelled && CLEANUP_QUEUE_ENABLED) await enqueueArtifactCleanup(client, cancelled);
    await client.query("COMMIT");
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch {}
    throw error;
  } finally { client.release(); }
  if (cancelled) {
    if (!CLEANUP_QUEUE_ENABLED) {
      const pathname = "edu3d/renders/" + job.workspace_id.replace(/[^a-zA-Z0-9_-]/g, "_") + "/" + job.id + ".mp4";
      await cleanupPrivateRenderArtifacts(pathname, del);
    }
    console.log("render job cancelled:", job.id);
    return;
  }
  console.warn("render cancellation no longer owned by worker:", job.id);
}

async function loop() {
  console.log("Edu3D MP4 worker online:", WORKER_ID);
  while (!stopping) {
    if (CLEANUP_QUEUE_ENABLED) {
      try {
        const cleanupTask = await claimArtifactCleanup();
        if (cleanupTask) { await processArtifactCleanup(cleanupTask); continue; }
      } catch (error) { console.error("artifact cleanup queue failed:", error instanceof Error ? error.message : "unknown"); await sleep(POLL_MS); continue; }
    }
    let job;
    try { job = await claimJob(); }
    catch (error) { console.error("queue claim failed:", error instanceof Error ? error.message : "unknown"); await sleep(POLL_MS); continue; }
    if (!job) { await sleep(POLL_MS); continue; }
    if (job.cancel_requested_at) {
      await finalizeCancellation(job);
      continue;
    }
    try { await processJob(job); }
    catch (error) {
      if (shutdownController.signal.aborted || (error instanceof Error && error.message === "WORKER_SHUTTING_DOWN")) {
        console.log("render job interrupted for worker shutdown; lease left for recovery:", job.id);
        continue;
      }
      const code = error instanceof Error ? error.message.slice(0, 120) : "RENDER_FAILED";
      if (code === "RENDER_CANCELLED") {
        await finalizeCancellation(job);
      } else {
        const retry = Number(job.attempts) < Number(job.max_attempts || 3);
        try {
          // The fenced release proves this worker still owned the failed attempt.
          // Only after that transition succeeds may it remove deterministic artifacts;
          // a stale worker must never delete files written by a newer lease owner.
          await releaseFailedJob(job.id, code, retry, Number(job.attempts));
          if (!CLEANUP_QUEUE_ENABLED) {
            const artifactPath = "edu3d/renders/" + job.workspace_id.replace(/[^a-zA-Z0-9_-]/g, "_") + "/" + job.id + ".mp4";
            try { await cleanupPrivateRenderArtifacts(artifactPath, del); }
            catch (cleanupError) { console.warn("render retry artifact cleanup failed:", job.id, cleanupError instanceof Error ? cleanupError.message : "unknown"); }
          }
          console.error("render job failed:", job.id, code);
        } catch (releaseError) {
          const releaseCode = releaseError instanceof Error ? releaseError.message : "";
          if (releaseCode === "RENDER_CANCELLED") await finalizeCancellation(job);
          else if (releaseCode === "RENDER_LEASE_LOST") console.warn("render failure belongs to a stale worker:", job.id);
          else throw releaseError;
        }
      }
    }
  }
  await pool.end();
}
async function startWorker() {
  if (CLEANUP_QUEUE_ENABLED) {
    // Fail at startup rather than silently running with a missing cleanup migration.
    await pool.query("SELECT 1 FROM mp4_render_artifact_cleanup LIMIT 0");
  }
  await loop();
}
if (process.env.EDU3D_MP4_WORKER_DISABLED === "true") {
  // Test/acceptance mode: import the render pipeline without starting the queue loop.
  console.log("Edu3D MP4 worker standby (queue loop disabled by EDU3D_MP4_WORKER_DISABLED).");
} else {
  startWorker().catch(error => { console.error("MP4 worker startup/loop failed:", error); process.exitCode = 1; });
}
export { renderMp4, validateRequest, enqueueArtifactCleanup, claimArtifactCleanup, processArtifactCleanup };
