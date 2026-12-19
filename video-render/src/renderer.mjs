import { createHash } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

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
  const composition = await selectComposition({
    serveUrl,
    id: "Edu3DVideo",
    inputProps,
  });

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: absoluteOutput,
    inputProps,
    concurrency: 2,
    logLevel: "error",
  });

  const bytes = await readFile(absoluteOutput);
  const checksum = createHash("sha256").update(bytes).digest("hex");
  return {
    artifactUri: `file://${absoluteOutput}`,
    checksum: `sha256:${checksum}`,
    contentType: "video/mp4",
    durationMs: Math.round((composition.durationInFrames / composition.fps) * 1000),
    sizeBytes: bytes.byteLength,
  };
}
