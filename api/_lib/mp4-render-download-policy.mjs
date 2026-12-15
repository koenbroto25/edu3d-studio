const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const MAX_MP4_OUTPUT_BYTES = 1024 * 1024 * 1024;
export function expectedRenderPath(workspaceId, jobId) {
  if (typeof workspaceId !== "string" || !workspaceId.trim() || !UUID.test(jobId || "")) return null;
  const safeWorkspace = workspaceId.replace(/[^a-zA-Z0-9_-]/g, "_");
  if (!safeWorkspace || safeWorkspace.length > 128) return null;
  return "edu3d/renders/" + safeWorkspace + "/" + jobId + ".mp4";
}
export function validateMp4DownloadRecord(row, workspaceId, jobId) {
  const expected = expectedRenderPath(workspaceId, jobId);
  if (!expected || !row || row.status !== "succeeded" || row.output_path !== expected) return null;
  const bytes = Number(row.output_bytes);
  if (!Number.isSafeInteger(bytes) || bytes < 1024 || bytes > MAX_MP4_OUTPUT_BYTES) return null;
  return expected;
}
export function validateSrtDownloadRecord(row, workspaceId, jobId) {
  const expected = expectedRenderPath(workspaceId, jobId);
  if (!expected || !row || row.status !== "succeeded" || row.output_path !== expected) return null;
  return expected.replace(/\.mp4$/, ".srt");
}
