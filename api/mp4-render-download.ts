import { get } from "@vercel/blob";
import { neon } from "@neondatabase/serverless";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam } from "./_lib/http.js";
import { resolvePrincipal } from "./_lib/authorization.js";
import { MAX_MP4_OUTPUT_BYTES, validateMp4DownloadRecord } from "./_lib/mp4-render-download-policy.mjs";
declare const process: { env: Record<string, string | undefined> };
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const id = queryParam(req, "id");
  if (!ID.test(id)) return jsonError(res, 400, "Job ID tidak valid.");
  const databaseUrl = process.env.DATABASE_URL ?? process.env.NEON_DATABASE_URL ?? "";
  if (!databaseUrl) return jsonError(res, 503, "Database render belum dikonfigurasi.");
  try {
    const sql = neon(databaseUrl);
    const rows = await sql`
      SELECT output_path, output_bytes, status FROM mp4_render_jobs
      WHERE id = ${id}::uuid AND workspace_id = ${principal.workspaceId} LIMIT 1
    `;
    if (!rows.length) return jsonError(res, 404, "Hasil render tidak ditemukan.");
    const expectedPath = validateMp4DownloadRecord(rows[0], principal.workspaceId, id);
    if (!expectedPath) return jsonError(res, 404, "Metadata hasil render tidak valid.");
    const blob = await get(expectedPath, { access: "private", useCache: false });
    if (!blob || blob.statusCode !== 200) return jsonError(res, 404, "File MP4 tidak ditemukan.");
    const bytes = new Uint8Array(await new Response(blob.stream).arrayBuffer());
    if (bytes.byteLength !== Number(rows[0].output_bytes) || bytes.byteLength > MAX_MP4_OUTPUT_BYTES
      || bytes.byteLength < 12 || String.fromCharCode(...bytes.slice(4, 8)) !== "ftyp") {
      return jsonError(res, 502, "Validasi file MP4 gagal.");
    }
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Length", String(bytes.byteLength));
    res.setHeader("Content-Disposition", 'attachment; filename="edu3d-' + id + '.mp4"');
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    return res.status(200).end(bytes);
  } catch {
    return jsonError(res, 502, "Hasil render gagal dibaca dari private storage.");
  }
}
