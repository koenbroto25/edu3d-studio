import { get } from "@vercel/blob";
import { neon } from "@neondatabase/serverless";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam } from "./_lib/http.js";
import { resolvePrincipal } from "./_lib/authorization.js";
declare const process: { env: Record<string, string | undefined> };
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_SRT_BYTES = 256 * 1024;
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
      SELECT output_path, status FROM mp4_render_jobs
      WHERE id = ${id}::uuid AND workspace_id = ${principal.workspaceId} LIMIT 1
    `;
    if (!rows.length || rows[0].status !== "succeeded" || typeof rows[0].output_path !== "string") {
      return jsonError(res, 404, "Subtitle render tidak ditemukan.");
    }
    const expectedPath = "edu3d/renders/" + principal.workspaceId.replace(/[^a-zA-Z0-9_-]/g, "_") + "/" + id + ".mp4";
    if (rows[0].output_path !== expectedPath) return jsonError(res, 404, "Metadata hasil render tidak valid.");
    const subtitlePath = expectedPath.replace(/\.mp4$/, ".srt");
    const blob = await get(subtitlePath, { access: "private", useCache: false });
    if (!blob || blob.statusCode !== 200) return jsonError(res, 404, "Subtitle belum tersedia untuk render ini.");
    const bytes = new Uint8Array(await new Response(blob.stream).arrayBuffer());
    if (!bytes.byteLength || bytes.byteLength > MAX_SRT_BYTES) return jsonError(res, 502, "Validasi file subtitle gagal.");
    const content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    if (content.includes("\u0000") || !/^1\r?\n\d{2}:\d{2}:\d{2},\d{3} --> \d{2}:\d{2}:\d{2},\d{3}/m.test(content)) {
      return jsonError(res, 502, "Format file subtitle tidak valid.");
    }
    res.setHeader("Content-Type", "application/x-subrip; charset=utf-8");
    res.setHeader("Content-Length", String(bytes.byteLength));
    res.setHeader("Content-Disposition", 'attachment; filename="edu3d-' + id + '.srt"');
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    return res.status(200).end(bytes);
  } catch {
    return jsonError(res, 502, "Subtitle gagal dibaca dari private storage.");
  }
}
