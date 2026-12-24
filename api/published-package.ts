import { withPrincipalTransaction } from "./_lib/principal-db.js";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam } from "./_lib/http.js";
import { canAccessResource, hasCapability, resolvePrincipal } from "./_lib/authorization.js";
import type { ProjectManifest } from "../src/domain/project-manifest.js";

declare const process: { env: Record<string, string | undefined> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function readProject(id: string): Promise<ProjectManifest | null> {
  const [{ get }, { validateProjectManifest }] = await Promise.all([
    import("@vercel/blob"),
    import("../src/domain/project-manifest.js")
  ]);
  const result = await get("edu3d/projects/" + id + "/current.json", { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const parsed: unknown = JSON.parse(await new Response(result.stream).text());
  if (validateProjectManifest(parsed).length) return null;
  return parsed as ProjectManifest;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  if (!hasCapability(principal, "project:read") || (principal.role !== "admin" && principal.role !== "author")) {
    return jsonError(res, 403, "Paket learner hanya dapat diunduh oleh Admin atau pemilik project.");
  }
  const projectId = queryParam(req, "projectId");
  if (!UUID.test(projectId)) return jsonError(res, 400, "Project ID tidak valid.");

  try {
    const manifest = await readProject(projectId);
    if (!manifest || !canAccessResource(manifest.project, principal)) return jsonError(res, 404, "Project tidak ditemukan.");
    const actorId = principal.id.startsWith("user:") ? principal.id.slice(5) : "";
    if (!actorId || !UUID.test(actorId) || !UUID.test(principal.workspaceId) || !process.env.EDU3D_APP_DATABASE_URL) {
      return jsonError(res, 503, "Verifikasi publication memerlukan Neon Auth dan database role RLS yang aktif.");
    }
    const rows = await withPrincipalTransaction(principal, async (sql) => sql`SELECT status,content_version AS "contentVersion",approved_version AS "approvedVersion",published FROM public.content_reviews WHERE workspace_id=${principal.workspaceId}::uuid AND project_id=${projectId}::uuid LIMIT 1` as unknown as Array<{ status: string; contentVersion: number; approvedVersion: number | null; published: boolean }>);
    const review = rows[0];
    if (!review || review.status !== "approved" || !review.published || Number(review.contentVersion) !== manifest.revision || review.approvedVersion !== manifest.revision) {
      return jsonError(res, 403, "Paket learner ditolak: project harus memiliki approval dan publication server-side untuk revision aktif.");
    }

    const [{ readPrivateAssetBytes, readPrivateAssetRecord }, { buildPublishedProjectFiles }, { createStoredZip }] = await Promise.all([
      import("./_lib/assets.js"),
      import("../src/server/published-package.js"),
      import("../src/server/zip-store.js")
    ]);
    const files = await buildPublishedProjectFiles(manifest, async (url) => {
      const sourceUrl = typeof url === "string" ? url : url instanceof URL ? url.toString() : url.url;
      const id = new URL(sourceUrl, "https://edu3d.internal").searchParams.get("id") ?? "";
      const record = await readPrivateAssetRecord(id);
      if (!record || !canAccessResource(record.metadata, principal)) return new Response(null, { status: 404 });
      const bytes = await readPrivateAssetBytes(record);
      if (!bytes) return new Response(null, { status: 502 });
      return new Response(bytes.slice().buffer as ArrayBuffer, { status: 200, headers: { "Content-Type": record.contentType } });
    });
    const zip = createStoredZip(files);
    const filename = (manifest.project.title || "edu3d-project").replace(/[^a-z0-9-_]+/gi, "-").slice(0, 70) || "edu3d-project";
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="' + filename + '-r' + manifest.revision + '.zip"');
    res.setHeader("Content-Length", String(zip.byteLength));
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Edu3D-Publication-Revision", String(manifest.revision));
    res.status(200).end(zip);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/EDU3D_APP_DATABASE_URL|required for RLS|content_reviews|does not exist|relation|permission denied/i.test(message)) {
      return jsonError(res, 503, "Schema publication belum tersedia. Migration tetap source-only sampai ada otorisasi terpisah.");
    }
    return jsonError(res, 502, "Paket offline gagal dibuat; tidak ada publikasi yang diasumsikan berhasil.");
  }
}
