import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, readFile, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => { stderr += chunk; if (stderr.length > 12000) stderr = stderr.slice(-12000); });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolve() : reject(new Error(`FFmpeg mux gagal (exit ${code}): ${stderr.slice(-3000)}`)));
  });
}

async function removeIfPresent(file) {
  try { await unlink(file); } catch (error) { if (error?.code !== "ENOENT") throw error; }
}

export async function renderVideoRequest(request, outputLocation) {
  if (!request || typeof request.projectId !== "string" || !request.projectId.trim()) {
    throw new TypeError("projectId is required");
  }
  if (!Number.isInteger(request.manifestRevision) || request.manifestRevision < 1) {
    throw new TypeError("manifestRevision must be a positive integer");
  }
  if (!Array.isArray(request.scenes) || request.scenes.length === 0) {
    throw new TypeError("At least one mapped video scene is required");
  }

  const absoluteOutput = path.resolve(outputLocation);
  await mkdir(path.dirname(absoluteOutput), { recursive: true });
  const entryPoint = path.resolve("src/index.tsx");
  const serveUrl = await bundle({ entryPoint });
  const inputProps = { scenes: request.scenes };
  const composition = await selectComposition({ serveUrl, id: "Edu3DVideo", inputProps });
  const durationMs = Math.round((composition.durationInFrames / composition.fps) * 1000);
  const videoOnlyOutput = request.audioTrackPath ? absoluteOutput.replace(/\.mp4$/i, ".video-only.mp4") : absoluteOutput;
  await removeIfPresent(videoOnlyOutput);

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: videoOnlyOutput,
    inputProps,
    concurrency: 2,
    logLevel: "error",
  });

  if (request.audioTrackPath) {
    const audioPath = path.resolve(request.audioTrackPath);
    const audioStat = await stat(audioPath);
    if (!audioStat.isFile() || audioStat.size < 44) throw new Error("Audio track WAV tidak tersedia atau kosong.");
    const muxOutput = absoluteOutput.replace(/\.mp4$/i, ".mux.mp4");
    await removeIfPresent(muxOutput);
    try {
      await runFfmpeg([
        "-y", "-i", videoOnlyOutput, "-i", audioPath,
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
        "-t", (durationMs / 1000).toFixed(3),
        "-movflags", "+faststart", muxOutput,
      ]);
      await rename(muxOutput, absoluteOutput);
    } catch (error) {
      await removeIfPresent(muxOutput);
      throw error;
    } finally {
      await removeIfPresent(videoOnlyOutput);
    }
  }

  const bytes = await readFile(absoluteOutput);
  const checksum = createHash("sha256").update(bytes).digest("hex");
  return {
    artifactUri: `file://${absoluteOutput}`,
    checksum: `sha256:${checksum}`,
    contentType: "video/mp4",
    durationMs,
    sizeBytes: bytes.byteLength,
    audioMuxed: Boolean(request.audioTrackPath),
  };
}
