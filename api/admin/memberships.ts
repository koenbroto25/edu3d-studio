import { neon } from "@neondatabase/serverless";
import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import { jsonError, methodNotAllowed, readBody, queryParam } from "../_lib/http.js";
import { resolvePrincipal } from "../_lib/authorization.js";

declare const process: { env: Record<string, string | undefined> };
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ASSIGNABLE_ROLES=["editor","reviewer","student","viewer"] as const;
type AssignableRole=typeof ASSIGNABLE_ROLES[number];
type MembershipRow={userId:string;email:string;name:string;role:string;status:string;createdAt:string;updatedAt:string};
export default async function handler(req:ApiRequest,res:ApiResponse):Promise<void>{
 if(req.method!=="GET"&&req.method!=="POST")return methodNotAllowed(res,"GET, POST");
 const principal=await resolvePrincipal(req);
 if(!principal)return jsonError(res,401,"Unauthorized.");
 if(principal.role!=="admin")return jsonError(res,403,"Hanya Admin yang dapat mengelola membership.");
 const actorId=principal.id.startsWith("user:")?principal.id.slice(5):"";
 const workspaceId=principal.workspaceId;
 if(!UUID.test(actorId)||!UUID.test(workspaceId))return jsonError(res,403,"Admin membership management memerlukan identitas Neon Auth.");
 const databaseUrl=process.env.DATABASE_URL??process.env.NEON_DATABASE_URL??"";
 if(!databaseUrl)return jsonError(res,503,"Database membership belum dikonfigurasi.");
 const sql=neon(databaseUrl);
 try{
  if(req.method==="GET"){
   if(queryParam(req,"events")==="true"){
    const events=await sql`SELECT id::text, target_user_id::text AS "targetUserId", actor_user_id::text AS "actorUserId", action, previous_role AS "previousRole", next_role AS "nextRole", previous_status AS "previousStatus", next_status AS "nextStatus", created_at::text AS "createdAt" FROM public.workspace_membership_events WHERE workspace_id=${workspaceId}::uuid ORDER BY created_at DESC LIMIT 100`;
    res.setHeader("Cache-Control","no-store");return res.status(200).json({events});
   }
   const rows=await sql`SELECT wm.user_id::text AS "userId", u.email, u.name, wm.role, wm.status, wm.created_at::text AS "createdAt", wm.updated_at::text AS "updatedAt" FROM public.workspace_memberships wm INNER JOIN neon_auth."user" u ON u.id=wm.user_id WHERE wm.workspace_id=${workspaceId}::uuid ORDER BY wm.created_at DESC LIMIT 200` as MembershipRow[];
   res.setHeader("Cache-Control","no-store");return res.status(200).json({memberships:rows});
  }
  const body=readBody(req),action=typeof body?.action==="string"?body.action:"",userId=typeof body?.userId==="string"?body.userId:"";
  if(!UUID.test(userId)||userId===actorId)return jsonError(res,400,"User ID tidak valid atau tidak boleh mengubah membership sendiri.");
  if(!["provision","change_role","suspend","reactivate","revoke"].includes(action))return jsonError(res,400,"Aksi membership tidak valid.");
  if(action==="provision"){
   const role=typeof body?.role==="string"?body.role:"";
   if(!ASSIGNABLE_ROLES.includes(role as AssignableRole))return jsonError(res,400,"Role yang dapat diberikan: editor, reviewer, student, viewer. Admin/owner tidak dapat diberikan melalui endpoint ini.");
   const users=await sql`SELECT id FROM neon_auth."user" WHERE id=${userId}::uuid AND "emailVerified"=true AND COALESCE(banned,false)=false AND ( "banExpires" IS NULL OR "banExpires" < now()) LIMIT 1`;
   if(!users.length)return jsonError(res,404,"Pengguna harus sudah terdaftar, terverifikasi email, dan tidak diblokir di Neon Auth.");
   const rows=await sql`WITH previous AS MATERIALIZED (SELECT role,status FROM public.workspace_memberships WHERE workspace_id=${workspaceId}::uuid AND user_id=${userId}::uuid), changed AS (INSERT INTO public.workspace_memberships (workspace_id,user_id,role,status,invited_by,created_at,updated_at) VALUES (${workspaceId}::uuid,${userId}::uuid,${role},"active",${actorId}::uuid,now(),now()) ON CONFLICT (workspace_id,user_id) DO UPDATE SET role=EXCLUDED.role,status='active',invited_by=EXCLUDED.invited_by,updated_at=now() WHERE public.workspace_memberships.role NOT IN ('owner','admin') RETURNING workspace_id,user_id,role,status), audited AS (INSERT INTO public.workspace_membership_events (workspace_id,target_user_id,actor_user_id,action,previous_role,next_role,previous_status,next_status) SELECT changed.workspace_id,changed.user_id,${actorId}::uuid,CASE WHEN previous.role IS NULL THEN 'provision' ELSE 'role_changed' END,previous.role,changed.role,previous.status,changed.status FROM changed LEFT JOIN previous ON true RETURNING id) SELECT changed.user_id::text AS "userId",changed.role,changed.status,(SELECT count(*) FROM audited) AS "auditCount" FROM changed`;
   if(!rows.length)return jsonError(res,409,"Membership owner/admin tidak dapat ditimpa.");
   res.setHeader("Cache-Control","no-store");return res.status(200).json({membership:rows[0]});
  }
  if(action==="change_role"){
   const role=typeof body?.role==="string"?body.role:"";
   if(!ASSIGNABLE_ROLES.includes(role as AssignableRole))return jsonError(res,400,"Role tidak diizinkan.");
   const rows=await sql`WITH previous AS MATERIALIZED (SELECT role,status FROM public.workspace_memberships WHERE workspace_id=${workspaceId}::uuid AND user_id=${userId}::uuid), changed AS (UPDATE public.workspace_memberships SET role=${role},updated_at=now() WHERE workspace_id=${workspaceId}::uuid AND user_id=${userId}::uuid AND role NOT IN ('owner','admin') RETURNING workspace_id,user_id,role,status), audited AS (INSERT INTO public.workspace_membership_events (workspace_id,target_user_id,actor_user_id,action,previous_role,next_role,previous_status,next_status) SELECT changed.workspace_id,changed.user_id,${actorId}::uuid,'role_changed',previous.role,changed.role,previous.status,changed.status FROM changed JOIN previous ON true RETURNING id) SELECT changed.user_id::text AS "userId",changed.role,changed.status,(SELECT count(*) FROM audited) AS "auditCount" FROM changed`;
   if(!rows.length)return jsonError(res,404,"Membership tidak ditemukan atau merupakan owner/admin.");
   res.setHeader("Cache-Control","no-store");return res.status(200).json({membership:rows[0]});
  }
  const nextStatus=action==="suspend"?"suspended":action==="reactivate"?"active":"revoked";
  const rows=await sql`WITH previous AS MATERIALIZED (SELECT role,status FROM public.workspace_memberships WHERE workspace_id=${workspaceId}::uuid AND user_id=${userId}::uuid), changed AS (UPDATE public.workspace_memberships SET status=${nextStatus},updated_at=now() WHERE workspace_id=${workspaceId}::uuid AND user_id=${userId}::uuid AND role NOT IN ('owner','admin') RETURNING workspace_id,user_id,role,status), audited AS (INSERT INTO public.workspace_membership_events (workspace_id,target_user_id,actor_user_id,action,previous_role,next_role,previous_status,next_status) SELECT changed.workspace_id,changed.user_id,${actorId}::uuid,${action},previous.role,changed.role,previous.status,changed.status FROM changed JOIN previous ON true RETURNING id) SELECT changed.user_id::text AS "userId",changed.role,changed.status,(SELECT count(*) FROM audited) AS "auditCount" FROM changed`;
  if(!rows.length)return jsonError(res,404,"Membership tidak ditemukan atau merupakan owner/admin.");
  res.setHeader("Cache-Control","no-store");return res.status(200).json({membership:rows[0]});
 }catch(error){
  const message=error instanceof Error?error.message:"";
  if(/workspace_membership_events|does not exist|relation/i.test(message))return jsonError(res,503,"Migration membership audit belum diterapkan. Tidak ada perubahan production yang dilakukan.");
  if(/workspace_memberships_role_check|check constraint/i.test(message))return jsonError(res,409,"Schema belum mengizinkan role reviewer. Migration reviewer harus diterapkan melalui proses terpisah.");
  return jsonError(res,502,"Pengelolaan membership gagal. Status tidak diasumsikan berubah.");
 }
}
