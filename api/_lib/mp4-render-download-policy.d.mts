export const MAX_MP4_OUTPUT_BYTES: number;
export function expectedRenderPath(workspaceId: string, jobId: string): string | null;
export function validateMp4DownloadRecord(
  row: { status?: unknown; output_path?: unknown; output_bytes?: unknown } | null | undefined,
  workspaceId: string,
  jobId: string
): string | null;
export function validateSrtDownloadRecord(
  row: { status?: unknown; output_path?: unknown } | null | undefined,
  workspaceId: string,
  jobId: string
): string | null;
