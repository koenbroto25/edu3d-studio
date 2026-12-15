const RENDER_PATH = /^edu3d\/renders\/[a-zA-Z0-9_-]{1,128}\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.mp4$/i;

/**
 * Delete the deterministic private MP4 and SRT sidecars for a terminally
 * cancelled job. Caller must first win the database's fenced cancellation
 * transition; this helper deliberately does not make ownership decisions.
 */
export async function cleanupPrivateRenderArtifacts(pathname, deleteBlob, logger = console) {
  if (typeof pathname !== "string" || !RENDER_PATH.test(pathname)) {
    throw new Error("INVALID_PRIVATE_RENDER_PATH");
  }
  if (typeof deleteBlob !== "function") throw new Error("BLOB_DELETE_NOT_CONFIGURED");
  const artifacts = [pathname, pathname.replace(/\.mp4$/, ".srt")];
  const failures = [];
  for (const artifact of artifacts) {
    try {
      await deleteBlob(artifact);
    } catch (error) {
      failures.push(artifact);
      logger.warn("cancelled render artifact cleanup failed:", artifact,
        error instanceof Error ? error.message : "unknown");
    }
  }
  return { deleted: artifacts.length - failures.length, failed: failures };
}
