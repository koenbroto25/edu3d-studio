import { get } from "@vercel/blob";
import { neon } from "@neondatabase/serverless";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { belongsToWorkspace, resolvePrincipal } from "./_lib/authorization.js";
import { validateProjectManifest, type ProjectManifest } from "../src/domain/project-manifest.js";
declare const process: { env: Record<string, string | undefined> };
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function database() {
  const url = process.env.DATABASE_URL ?? process.env.NEON_DATABASE_URL ?? "";
  if (!url) throw new Error("DATABASE_NOT_CONFIGURED");
  return neon(url);
}
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  if (req.method === "POST") {
    const body = readBody(req);
    const projectId = typeof body?.projectId === "string" ? body.projectId : "";
    const idempotencyKey = typeof body?.idempotencyKey === "string" ? body.idempotencyKey.trim() : "";
    const outputValue = body?.output;
    const output = outputValue && typeof outputValue === "object" && !Array.isArray(outputValue) ? outputValue as Record<string, unknown> : null;
    if (!ID.test(projectId) || !/^[a-zA-Z0-9:_-]{8,128}$/.test(idempotencyKey)) return jsonError(res, 400, "Project ID atau idempotency key tidak valid.");
    if (!output || typeof output.fps !== "number" || !((output.width === 1280 && output.height === 720) || (output.width === 1920 && output.height === 1080))
      || ![24,25,30,60].includes(output.fps)) return jsonError(res, 400, "Profil output MP4 tidak didukung.");
    try {
      const result = await get("edu3d/projects/" + projectId + "/current.json", { access: "private", useCache: false });
      if (!result || result.statusCode !== 200) return jsonError(res, 404, "Project tidak ditemukan.");
      const value: unknown = JSON.parse(await new Response(result.stream).text());
      if (validateProjectManifest(value).length || !value || typeof value !== "object" || !("project" in value)) {
        return jsonError(res, 422, "Project Manifest tidak valid.");
      }
      const manifest = value as ProjectManifest;
      if (!belongsToWorkspace(manifest.project, principal)) return jsonError(res, 404, "Project tidak ditemukan.");
      const shots = manifest.storyboard?.shots;
      if (!Array.isArray(shots) || shots.length < 1 || shots.length > 100) return jsonError(res, 422, "Storyboard harus memiliki 1–100 shot.");
      if (shots.some(shot => !Number.isFinite(shot.durationMs) || shot.durationMs < 1000 || shot.durationMs > 120000)
        || shots.reduce((sum, shot) => sum + shot.durationMs, 0) > 900000) return jsonError(res, 422, "Durasi storyboard melewati batas render.");
      const request = { projectId, manifestRevision: manifest.revision, output, shots };
      const sql = database();
      const inserted = await sql`
        INSERT INTO mp4_render_jobs (workspace_id, project_id, manifest_revision, request, idempotency_key)
        VALUES (${principal.workspaceId}, ${projectId}::uuid, ${manifest.revision}, ${JSON.stringify(request)}::jsonb, ${idempotencyKey})
        ON CONFLICT (workspace_id, idempotency_key) DO NOTHING
        RETURNING id, status, progress, created_at
      `;
      const rows = inserted.length ? inserted : await sql`
        SELECT id, project_id, manifest_revision, request, status, progress, created_at FROM mp4_render_jobs
        WHERE workspace_id = ${principal.workspaceId} AND idempotency_key = ${idempotencyKey} LIMIT 1
      `;
      if (!rows.length) return jsonError(res, 500, "Render job gagal dibuat.");
      if (!inserted.length && (rows[0].project_id !== projectId || Number(rows[0].manifest_revision) !== manifest.revision
        || JSON.stringify(rows[0].request) !== JSON.stringify(request))) return jsonError(res, 409, "Idempotency key sudah dipakai untuk permintaan render yang berbeda.");
      res.setHeader("Cache-Control", "no-store");
      return res.status(inserted.length ? 202 : 200).json({ job: rows[0] });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      return jsonError(res, message.includes("DATABASE_NOT_CONFIGURED") ? 503 : 502,
        message.includes("DATABASE_NOT_CONFIGURED") ? "Antrean MP4 belum dikonfigurasi." : "Render job gagal dimasukkan ke antrean.");
    }
  }
  if (req.method === "DELETE") {
    const id = queryParam(req, "id");
    if (!ID.test(id)) return jsonError(res, 400, "Job ID tidak valid.");
    try {
      const sql = database();
      const rows = await sql`
        UPDATE mp4_render_jobs
        SET status = 'cancelled', error_code = 'CANCELLED_BY_OWNER', finished_at = now(), updated_at = now()
        WHERE id = ${id}::uuid AND workspace_id = ${principal.workspaceId} AND status = 'queued'
        RETURNING id, status, progress, finished_at
      `;
      if (rows.length) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ job: rows[0] });
      }
      const current = await sql`SELECT status, cancel_requested_at FROM mp4_render_jobs WHERE id = ${id}::uuid AND workspace_id = ${principal.workspaceId} LIMIT 1`;
      if (!current.length) return jsonError(res, 404, "Render job tidak ditemukan.");
      if (current[0].status === "processing") {
        const requested = await sql`
          UPDATE mp4_render_jobs SET cancel_requested_at = COALESCE(cancel_requested_at, now()), updated_at = now()
          WHERE id = ${id}::uuid AND workspace_id = ${principal.workspaceId} AND status = 'processing'
          RETURNING id, status, progress, cancel_requested_at
        `;
        if (requested.length) {
          res.setHeader("Cache-Control", "no-store");
          return res.status(202).json({ job: requested[0], cancellation: "requested" });
        }
      }
      return jsonError(res, 409, "Render job sudah berada pada status terminal.");
    } catch {
      return jsonError(res, 503, "Pembatalan render belum tersedia.");
    }
  }
  if (req.method === "GET") {
    const id = queryParam(req, "id");
    if (!ID.test(id)) return jsonError(res, 400, "Job ID tidak valid.");
    try {
      const sql = database();
      const rows = await sql`
        SELECT id, project_id, manifest_revision, status, progress, output_path, output_bytes, error_code, created_at, updated_at, finished_at
        FROM mp4_render_jobs WHERE id = ${id}::uuid AND workspace_id = ${principal.workspaceId} LIMIT 1
      `;
      if (!rows.length) return jsonError(res, 404, "Render job tidak ditemukan.");
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ job: rows[0] });
    } catch {
      return jsonError(res, 503, "Status antrean MP4 belum tersedia.");
    }
  }
  return methodNotAllowed(res, "GET, POST, DELETE");
}
