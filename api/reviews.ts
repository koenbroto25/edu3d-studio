import { get } from "@vercel/blob";
import { neon } from "@neondatabase/serverless";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { belongsToWorkspace, resolvePrincipal } from "./_lib/authorization.js";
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
  const databaseUrl = process.env.DATABASE_URL ?? process.env.NEON_DATABASE_URL ?? "";
  if (!databaseUrl) return jsonError(res, 503, "Database review belum dikonfigurasi.");
  const sql = neon(databaseUrl);
  try {
    if (req.method === "GET") {
      const projectId = queryParam(req, "projectId");
      let rows: ReviewRow[];
      if (principal.role === "admin") {
        rows = projectId
          ? await sql`SELECT workspace_id::text AS "workspaceId", project_id::text AS "projectId", content_version AS "contentVersion", status, approved_version AS "approvedVersion", assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history, submitted_by::text AS "submittedBy", approved_by::text AS "approvedBy", updated_at::text AS "updatedAt" FROM public.content_reviews WHERE workspace_id = ${workspaceId}::uuid AND project_id = ${projectId}::uuid` as ReviewRow[]
          : await sql`SELECT workspace_id::text AS "workspaceId", project_id::text AS "projectId", content_version AS "contentVersion", status, approved_version AS "approvedVersion", assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history, submitted_by::text AS "submittedBy", updated_at::text AS "updatedAt" FROM public.content_reviews WHERE workspace_id = ${workspaceId}::uuid ORDER BY updated_at DESC LIMIT 100` as ReviewRow[];
      } else if (principal.role === "reviewer") {
        rows = await sql`SELECT workspace_id::text AS "workspaceId", project_id::text AS "projectId", content_version AS "contentVersion", status, approved_version AS "approvedVersion", assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history, submitted_by::text AS "submittedBy", updated_at::text AS "updatedAt" FROM public.content_reviews WHERE workspace_id = ${workspaceId}::uuid AND assigned_reviewer_id = ${actorId}::uuid ORDER BY updated_at DESC LIMIT 100` as ReviewRow[];
      } else {
        rows = await sql`SELECT workspace_id::text AS "workspaceId", project_id::text AS "projectId", content_version AS "contentVersion", status, approved_version AS "approvedVersion", assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history, submitted_by::text AS "submittedBy", updated_at::text AS "updatedAt" FROM public.content_reviews WHERE workspace_id = ${workspaceId}::uuid AND submitted_by = ${actorId}::uuid ORDER BY updated_at DESC LIMIT 100` as ReviewRow[];
      }
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ reviews: rows.map(mapRow) });
    }
    const body = readBody(req);
    const projectId = typeof body?.projectId === "string" ? body.projectId : "";
    const action = typeof body?.action === "string" ? body.action : "";
    if (!UUID.test(projectId)) return jsonError(res, 400, "Project ID tidak valid.");
    if (!["submit","assign","request_changes","resubmit","approve","reject","publish","unpublish"].includes(action)) return jsonError(res, 400, "Aksi review tidak valid.");
    const manifest = await readProject(projectId);
    if (!manifest || !belongsToWorkspace(manifest.project, principal)) return jsonError(res, 404, "Project tidak ditemukan.");
    const assigneeId = typeof body?.assigneeId === "string" ? body.assigneeId : undefined;
    if (action === "assign") {
      if (!assigneeId || !UUID.test(assigneeId)) return jsonError(res, 400, "Reviewer ID tidak valid.");
      const members = await sql`SELECT 1 FROM public.workspace_memberships WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${assigneeId}::uuid AND role = 'reviewer' AND status = 'active' LIMIT 1`;
      if (!members.length) return jsonError(res, 400, "Reviewer harus memiliki membership aktif pada workspace ini.");
    }
    const records = await sql`SELECT workspace_id::text AS "workspaceId", project_id::text AS "projectId", content_version AS "contentVersion", status, approved_version AS "approvedVersion", assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history, submitted_by::text AS "submittedBy", updated_at::text AS "updatedAt" FROM public.content_reviews WHERE workspace_id = ${workspaceId}::uuid AND project_id = ${projectId}::uuid LIMIT 1` as ReviewRow[];
    const previous = records[0];
    if (!previous && action !== "submit") return jsonError(res, 404, "Review belum diajukan.");
    let current = previous ? toRecord(previous) : createContentReviewRecord(manifest.revision);
    if (current.contentVersion > manifest.revision) return jsonError(res, 409, "Review menunjuk revision yang lebih baru dari project.");
    if (current.contentVersion < manifest.revision) current = invalidateContentReviewForRevision(current, manifest.revision, new Date().toISOString());
    const next = transitionContentReview(current, { action: action as Exclude<ContentReviewEvent["action"], "revision_invalidated">,
      actor: { id: actorId, role: principal.role as "admin" | "author" | "reviewer" }, at: new Date().toISOString(),
      ...(typeof body?.comment === "string" ? { comment: body.comment } : {}),
      ...(assigneeId ? { assigneeId } : {}) });
    const submittedBy = action === "submit" || action === "resubmit" ? actorId : previous?.submittedBy ?? actorId;
    const approvedBy = action === "approve" ? actorId : next.status === "approved" ? previous?.approvedBy ?? null : null;
    const history = JSON.stringify(next.history);
    let saved: ReviewRow[];
    if (!previous) {
      saved = await sql`INSERT INTO public.content_reviews (workspace_id, project_id, content_version, status, assigned_reviewer_id, submitted_by, approved_by, approved_version, published, review_history, updated_by, updated_at) VALUES (${workspaceId}::uuid, ${projectId}::uuid, ${next.contentVersion}, ${next.status}, ${next.assignedReviewerId}::uuid, ${submittedBy}::uuid, ${approvedBy}::uuid, ${next.approvedVersion}, ${next.published}, ${history}::jsonb, ${actorId}::uuid, now()) RETURNING workspace_id::text AS "workspaceId", project_id::text AS "projectId", content_version AS "contentVersion", status, approved_version AS "approvedVersion", assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history, submitted_by::text AS "submittedBy", updated_at::text AS "updatedAt"` as ReviewRow[];
    } else {
      saved = await sql`UPDATE public.content_reviews SET content_version = ${next.contentVersion}, status = ${next.status}, assigned_reviewer_id = ${next.assignedReviewerId}::uuid, submitted_by = ${submittedBy}::uuid, approved_by = ${approvedBy}::uuid, approved_version = ${next.approvedVersion}, published = ${next.published}, review_history = ${history}::jsonb, updated_by = ${actorId}::uuid, updated_at = now() WHERE workspace_id = ${workspaceId}::uuid AND project_id = ${projectId}::uuid AND updated_at = ${previous.updatedAt}::timestamptz RETURNING workspace_id::text AS "workspaceId", project_id::text AS "projectId", content_version AS "contentVersion", status, approved_version AS "approvedVersion", assigned_reviewer_id::text AS "assignedReviewerId", published, review_history AS history, submitted_by::text AS "submittedBy", updated_at::text AS "updatedAt"` as ReviewRow[];
    }
    if (!saved.length) return jsonError(res, 409, "Review berubah bersamaan. Muat ulang antrean sebelum mencoba lagi.");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ review: mapRow(saved[0]) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/content_reviews|workspace_memberships|does not exist|relation/i.test(message)) return jsonError(res, 503, "Schema review belum diterapkan. Migration tetap source-only sampai ada otorisasi terpisah.");
    return jsonError(res, 502, "Operasi review gagal; tidak ada status persetujuan yang diasumsikan berhasil.");
  }
}
