import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import { jsonError, methodNotAllowed, readBody, queryParam } from "../_lib/http.js";
import { resolvePrincipal } from "../_lib/authorization.js";
import { withPrincipalTransaction } from "../_lib/principal-db.js";

declare const process: { env: Record<string, string | undefined> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ASSIGNABLE_ROLES = ["editor", "reviewer", "student", "viewer"] as const;
type AssignableRole = typeof ASSIGNABLE_ROLES[number];
type ApiResult = { status: number; body: unknown };
type MembershipRow = { userId: string; email: string; name: string; role: string; status: string; createdAt: string; updatedAt: string };

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET" && req.method !== "POST") return methodNotAllowed(res, "GET, POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  if (principal.role !== "admin") return jsonError(res, 403, "Hanya Admin yang dapat mengelola membership.");
  const actorId = principal.id.startsWith("user:") ? principal.id.slice(5) : "";
  const workspaceId = principal.workspaceId;
  if (!UUID.test(actorId) || !UUID.test(workspaceId)) return jsonError(res, 403, "Admin membership management memerlukan identitas Neon Auth.");
  if (!process.env.EDU3D_APP_DATABASE_URL) return jsonError(res, 503, "Database role aplikasi dengan RLS belum dikonfigurasi.");

  try {
    let result: ApiResult;
    if (req.method === "GET") {
      result = await withPrincipalTransaction(principal, async (sql) => {
        if (queryParam(req, "events") === "true") {
          const events = await sql`SELECT id::text, target_user_id::text AS "targetUserId",
            actor_user_id::text AS "actorUserId", action, previous_role AS "previousRole",
            next_role AS "nextRole", previous_status AS "previousStatus",
            next_status AS "nextStatus", created_at::text AS "createdAt"
            FROM public.workspace_membership_events
            WHERE workspace_id = ${workspaceId}::uuid ORDER BY created_at DESC LIMIT 100`;
          return { status: 200, body: { events } };
        }
        const rows = await sql`SELECT wm.user_id::text AS "userId", u.email, u.name, wm.role, wm.status,
          wm.created_at::text AS "createdAt", wm.updated_at::text AS "updatedAt"
          FROM public.workspace_memberships wm
          INNER JOIN neon_auth."user" u ON u.id = wm.user_id
          WHERE wm.workspace_id = ${workspaceId}::uuid
          ORDER BY wm.created_at DESC LIMIT 200` as unknown as MembershipRow[];
        return { status: 200, body: { memberships: rows } };
      });
    } else {
      const body = readBody(req);
      const action = typeof body?.action === "string" ? body.action : "";
      const userId = typeof body?.userId === "string" ? body.userId : "";
      if (!UUID.test(userId) || userId === actorId) return jsonError(res, 400, "User ID tidak valid atau tidak boleh mengubah membership sendiri.");
      if (!["provision", "change_role", "suspend", "reactivate", "revoke"].includes(action)) return jsonError(res, 400, "Aksi membership tidak valid.");

      if (action === "provision" || action === "change_role") {
        const role = typeof body?.role === "string" ? body.role : "";
        if (!ASSIGNABLE_ROLES.includes(role as AssignableRole)) {
          return jsonError(res, 400, action === "provision"
            ? "Role yang dapat diberikan: editor, reviewer, student, viewer. Admin/owner tidak dapat diberikan melalui endpoint ini."
            : "Role tidak diizinkan.");
        }
      }

      result = await withPrincipalTransaction(principal, async (sql) => {
        if (action === "provision") {
          const role = body?.role as AssignableRole;
          const users = await sql`SELECT id FROM neon_auth."user"
            WHERE id = ${userId}::uuid AND "emailVerified" = true
              AND COALESCE(banned, false) = false
              AND ("banExpires" IS NULL OR "banExpires" < now()) LIMIT 1`;
          if (!users.length) return { status: 404, body: { error: "Pengguna harus sudah terdaftar, terverifikasi email, dan tidak diblokir di Neon Auth." } };
          await sql`SELECT pg_advisory_xact_lock(hashtextextended(${workspaceId + ":" + userId}, 0))`;
          await sql`SELECT pg_advisory_xact_lock(hashtextextended(${workspaceId + ":" + userId}, 0))`;
        const previousRows = await sql`SELECT role, status FROM public.workspace_memberships
            WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${userId}::uuid FOR UPDATE` as unknown as Array<{ role: string; status: string }>;
          const previous = previousRows[0] ?? null;
          const changed = await sql`INSERT INTO public.workspace_memberships
            (workspace_id, user_id, role, status, invited_by, created_at, updated_at)
            VALUES (${workspaceId}::uuid, ${userId}::uuid, ${role}, 'active', ${actorId}::uuid, now(), now())
            ON CONFLICT (workspace_id, user_id) DO UPDATE
              SET role = EXCLUDED.role, status = 'active', invited_by = EXCLUDED.invited_by, updated_at = now()
              WHERE workspace_memberships.role NOT IN ('owner', 'admin')
            RETURNING user_id::text AS "userId", role, status`;
          if (!changed.length) return { status: 409, body: { error: "Membership owner/admin tidak dapat ditimpa." } };
          const audit = await sql`INSERT INTO public.workspace_membership_events
            (workspace_id, target_user_id, actor_user_id, action, previous_role, next_role, previous_status, next_status)
            VALUES (${workspaceId}::uuid, ${userId}::uuid, ${actorId}::uuid,
              ${previous ? "role_changed" : "provision"}, ${previous?.role ?? null}, ${role},
              ${previous?.status ?? null}, 'active') RETURNING id::text`;
          if (!audit.length) throw new Error("Membership audit insert did not return an event.");
          return { status: 200, body: { membership: { ...changed[0], auditCount: audit.length } } };
        }

        if (action === "change_role") {
          const role = body?.role as AssignableRole;
          await sql`SELECT pg_advisory_xact_lock(hashtextextended(${workspaceId + ":" + userId}, 0))`;
          await sql`SELECT pg_advisory_xact_lock(hashtextextended(${workspaceId + ":" + userId}, 0))`;
        const previousRows = await sql`SELECT role, status FROM public.workspace_memberships
            WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${userId}::uuid FOR UPDATE` as unknown as Array<{ role: string; status: string }>;
          const previous = previousRows[0];
          if (!previous || previous.role === "owner" || previous.role === "admin") {
            return { status: 404, body: { error: "Membership tidak ditemukan atau merupakan owner/admin." } };
          }
          const changed = await sql`UPDATE public.workspace_memberships SET role = ${role}, updated_at = now()
            WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${userId}::uuid
            RETURNING user_id::text AS "userId", role, status`;
          if (!changed.length) return { status: 404, body: { error: "Membership tidak ditemukan atau merupakan owner/admin." } };
          const audit = await sql`INSERT INTO public.workspace_membership_events
            (workspace_id, target_user_id, actor_user_id, action, previous_role, next_role, previous_status, next_status)
            VALUES (${workspaceId}::uuid, ${userId}::uuid, ${actorId}::uuid, 'role_changed',
              ${previous.role}, ${role}, ${previous.status}, ${changed[0].status}) RETURNING id::text`;
          if (!audit.length) throw new Error("Membership audit insert did not return an event.");
          return { status: 200, body: { membership: { ...changed[0], auditCount: audit.length } } };
        }

        const nextStatus = action === "suspend" ? "suspended" : action === "reactivate" ? "active" : "revoked";
        const eventAction = action === "suspend" ? "suspended" : action === "reactivate" ? "reactivated" : "revoked";
        await sql`SELECT pg_advisory_xact_lock(hashtextextended(${workspaceId + ":" + userId}, 0))`;
        const previousRows = await sql`SELECT role, status FROM public.workspace_memberships
          WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${userId}::uuid FOR UPDATE` as unknown as Array<{ role: string; status: string }>;
        const previous = previousRows[0];
        if (!previous || previous.role === "owner" || previous.role === "admin") {
          return { status: 404, body: { error: "Membership tidak ditemukan atau merupakan owner/admin." } };
        }
        const changed = await sql`UPDATE public.workspace_memberships SET status = ${nextStatus}, updated_at = now()
          WHERE workspace_id = ${workspaceId}::uuid AND user_id = ${userId}::uuid
          RETURNING user_id::text AS "userId", role, status`;
        if (!changed.length) return { status: 404, body: { error: "Membership tidak ditemukan atau merupakan owner/admin." } };
        const audit = await sql`INSERT INTO public.workspace_membership_events
          (workspace_id, target_user_id, actor_user_id, action, previous_role, next_role, previous_status, next_status)
          VALUES (${workspaceId}::uuid, ${userId}::uuid, ${actorId}::uuid, ${eventAction},
            ${previous.role}, ${changed[0].role}, ${previous.status}, ${nextStatus}) RETURNING id::text`;
        if (!audit.length) throw new Error("Membership audit insert did not return an event.");
        return { status: 200, body: { membership: { ...changed[0], auditCount: audit.length } } };
      });
    }
    res.setHeader("Cache-Control", "no-store");
    return res.status(result.status).json(result.body);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/EDU3D_APP_DATABASE_URL|required for RLS|workspace_membership_events|workspace_memberships|neon_auth|does not exist|relation|permission denied/i.test(message)) {
      return jsonError(res, 503, "Database membership/audit dengan role RLS tidak tersedia atau hak akses schema belum sesuai.");
    }
    if (/workspace_memberships_role_check|check constraint/i.test(message)) return jsonError(res, 409, "Role membership tidak didukung oleh constraint database yang aktif.");
    return jsonError(res, 502, "Pengelolaan membership gagal. Status tidak diasumsikan berubah.");
  }
}
