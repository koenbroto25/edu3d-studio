import { get } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { belongsToWorkspace, canAccessResource, resolvePrincipal } from "./_lib/authorization.js";
import { withPrincipalTransaction } from "./_lib/principal-db.js";
import { validateProjectManifest, type ProjectManifest } from "../src/domain/project-manifest.js";
import {
  createContentReviewRecord, invalidateContentReviewForRevision, transitionContentReview,
  type ContentReviewEvent, type ContentReviewRecord, type ContentReviewStatus
} from "../src/domain/content-review.js";

declare const process: { env: Record<string, string | undefined> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type ReviewRow = {
  workspaceId: string; projectId: string; contentVersion: number; status: ContentReviewStatus;
  approvedVersion: number | null; assignedReviewerId: string | null; published: boolean;
  history: ContentReviewEvent[]; submittedBy: string | null; approvedBy: string | null; updatedAt: string;
};
type ApiResult = { status: number; body: unknown };
function toRecord(row: ReviewRow): ContentReviewRecord {
  if (!Array.isArray(row.history)) throw new Error("Review history tidak valid.");
  return { status: row.status, contentVersion: Number(row.contentVersion), approvedVersion: row.approvedVersion,
    assignedReviewerId: row.assignedReviewerId, published: row.published, history: row.history };
}
function actorUuid(id: string): string | null {
  const value = id.startsWith("user:") ? id.slice(5) : "";
  return UUID.test(value) ? value : null;
}
async function readProject(id: string): Promise<ProjectManifest | null> {
  const result = await get("edu3d/projects/" + id + "/current.json", { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const parsed: unknown = JSON.parse(await new Response(result.stream).text());
  if (validateProjectManifest(parsed).length) return null;
  return parsed as ProjectManifest;
}
function mapRow(row: ReviewRow) {
  return { projectId: row.projectId, status: row.status, contentVersion: Number(row.contentVersion),
    approvedVersion: row.approvedVersion, assignedReviewerId: row.assignedReviewerId,
    published: row.published, history: row.history, approvedBy: row.approvedBy, updatedAt: row.updatedAt };
}
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET" && req.method !== "POST") return methodNotAllowed(res, "GET, POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const workspaceId = principal.workspaceId;
  const actorId = actorUuid(principal.id);
  if (!UUID.test(workspaceId) || !actorId || principal.role === "service" || principal.role === "learner") {
    return jsonError(res, 403, "Review memerlukan identitas Neon Auth dan membership workspace yang aktif.");
  }
  if (!process.env.EDU3D_APP_DATABASE_URL) return jsonError(res, 503, "Database role aplikasi dengan RLS belum dikonfigurasi.");

  try {
    let result: ApiResult;
    if (req.method === "GET") {
      const projectId = queryParam(req, "projectId");
      if (projectId && !UUID.test(projectId)) return jsonError(res, 400, "Project ID tidak valid.");
      result = await withPrincipalTransaction(principal, async (sql) => {
        const rows = await sql`SELECT workspace_id::text AS "workspaceId", project_id::text AS "projectId",
          content_version AS "contentVersion", status, approved_version AS "approvedVersion",
          assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history,
          submitted_by::text AS "submittedBy", approved_by::text AS "approvedBy", updated_at::text AS "updatedAt"
          FROM public.content_reviews
          WHERE workspace_id = ${workspaceId}::uuid
            AND (${projectId || null}::uuid IS NULL OR project_id = ${projectId || null}::uuid)
            AND (
              ${principal.role} = 'admin'
              OR (${principal.role} = 'reviewer' AND assigned_reviewer_id = ${actorId}::uuid)
              OR (${principal.role} = 'author' AND submitted_by = ${actorId}::uuid)
            )
          ORDER BY updated_at DESC LIMIT 100` as unknown as ReviewRow[];
        return { status: 200, body: { reviews: rows.map(mapRow) } };
      });
    } else {
      const body = readBody(req);
      const projectId = typeof body?.projectId === "string" ? body.projectId : "";
      const action = typeof body?.action === "string" ? body.action : "";
      if (!UUID.test(projectId)) return jsonError(res, 400, "Project ID tidak valid.");
      if (!["submit","assign","request_changes","resubmit","approve","reject","publish","unpublish"].includes(action)) {
        return jsonError(res, 400, "Aksi review tidak valid.");
      }
      const manifest = await readProject(projectId);
      if (!manifest || !(principal.role === "reviewer" ? belongsToWorkspace(manifest.project, principal) : canAccessResource(manifest.project, principal))) {
        return jsonError(res, 404, "Project tidak ditemukan.");
      }
      const assigneeId = typeof body?.assigneeId === "string" ? body.assigneeId : undefined;
      if (action === "assign" && (!assigneeId || !UUID.test(assigneeId))) return jsonError(res, 400, "Reviewer ID tidak valid.");

      result = await withPrincipalTransaction(principal, async (sql) => {
        if (action === "assign") {
          const members = await sql`SELECT 1 FROM public.workspace_memberships
            WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${assigneeId}::uuid
              AND role = 'reviewer' AND status = 'active' LIMIT 1`;
          if (!members.length) return { status: 400, body: { error: "Reviewer harus memiliki membership aktif pada workspace ini." } };
        }
        await sql`SELECT pg_advisory_xact_lock(hashtextextended(${workspaceId + ":" + projectId}, 0))`;
        const records = await sql`SELECT workspace_id::text AS "workspaceId", project_id::text AS "projectId",
          content_version AS "contentVersion", status, approved_version AS "approvedVersion",
          assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history,
          submitted_by::text AS "submittedBy", approved_by::text AS "approvedBy", updated_at::text AS "updatedAt"
          FROM public.content_reviews
          WHERE workspace_id = ${workspaceId}::uuid AND project_id = ${projectId}::uuid
          FOR UPDATE` as unknown as ReviewRow[];
        const previous = records[0];
        if (!previous && action !== "submit") return { status: 404, body: { error: "Review belum diajukan." } };
        let current = previous ? toRecord(previous) : createContentReviewRecord(manifest.revision);
        if (current.contentVersion > manifest.revision) return { status: 409, body: { error: "Review menunjuk revision yang lebih baru dari project." } };
        if (current.contentVersion < manifest.revision) current = invalidateContentReviewForRevision(current, manifest.revision, new Date().toISOString());
        const next = transitionContentReview(current, {
          action: action as Exclude<ContentReviewEvent["action"], "revision_invalidated">,
          actor: { id: actorId, role: principal.role as "admin" | "author" | "reviewer" },
          at: new Date().toISOString(),
          ...(typeof body?.comment === "string" ? { comment: body.comment } : {}),
          ...(assigneeId ? { assigneeId } : {})
        });
        const submittedBy = action === "submit" || action === "resubmit" ? actorId : previous?.submittedBy ?? actorId;
        const approvedBy = action === "approve" ? actorId : next.status === "approved" ? previous?.approvedBy ?? null : null;
        const history = JSON.stringify(next.history);
        let saved: ReviewRow[];
        if (!previous) {
          saved = await sql`INSERT INTO public.content_reviews
            (workspace_id, project_id, content_version, status, assigned_reviewer_id, submitted_by, approved_by,
             approved_version, published, review_history, updated_by, updated_at)
            VALUES (${workspaceId}::uuid, ${projectId}::uuid, ${next.contentVersion}, ${next.status},
              ${next.assignedReviewerId}::uuid, ${submittedBy}::uuid, ${approvedBy}::uuid,
              ${next.approvedVersion}, ${next.published}, ${history}::jsonb, ${actorId}::uuid, now())
            RETURNING workspace_id::text AS "workspaceId", project_id::text AS "projectId",
              content_version AS "contentVersion", status, approved_version AS "approvedVersion",
              assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history,
              submitted_by::text AS "submittedBy", approved_by::text AS "approvedBy", updated_at::text AS "updatedAt"` as unknown as ReviewRow[];
        } else {
          saved = await sql`UPDATE public.content_reviews SET content_version = ${next.contentVersion},
            status = ${next.status}, assigned_reviewer_id = ${next.assignedReviewerId}::uuid,
            submitted_by = ${submittedBy}::uuid, approved_by = ${approvedBy}::uuid,
            approved_version = ${next.approvedVersion}, published = ${next.published},
            review_history = ${history}::jsonb, updated_by = ${actorId}::uuid, updated_at = now()
            WHERE workspace_id = ${workspaceId}::uuid AND project_id = ${projectId}::uuid
            RETURNING workspace_id::text AS "workspaceId", project_id::text AS "projectId",
              content_version AS "contentVersion", status, approved_version AS "approvedVersion",
              assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history,
              submitted_by::text AS "submittedBy", approved_by::text AS "approvedBy", updated_at::text AS "updatedAt"` as unknown as ReviewRow[];
        }
        if (!saved.length) return { status: 409, body: { error: "Review berubah bersamaan. Muat ulang antrean sebelum mencoba lagi." } };
        return { status: 200, body: { review: mapRow(saved[0]) } };
      });
    }
    res.setHeader("Cache-Control", "no-store");
    return res.status(result.status).json(result.body);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/EDU3D_APP_DATABASE_URL|required for RLS|content_reviews|workspace_memberships|does not exist|relation|permission denied/i.test(message)) {
      return jsonError(res, 503, "Database review dengan role RLS tidak tersedia atau hak akses schema belum sesuai.");
    }
    return jsonError(res, 502, "Operasi review gagal; tidak ada status persetujuan yang diasumsikan berhasil.");
  }
}
