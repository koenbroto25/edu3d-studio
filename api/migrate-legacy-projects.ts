declare const process: { env: Record<string, string | undefined> };
import { get, head, list, put } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed } from "./_lib/http.js";
import { resolvePrincipal } from "./_lib/authorization.js";
import { EDU3D_WORKSPACE_ID } from "./_lib/neon-auth.js";
import { migrateLegacySceneManifest, validateProjectManifest, type ProjectManifest } from "../src/domain/project-manifest.js";

const JOB_PREFIX = "edu3d/jobs/";
const PROJECT_PREFIX = "edu3d/projects/";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
}
function projectCurrentPath(id: string): string { return PROJECT_PREFIX + id + "/current.json"; }
function projectRevisionPath(id: string, revision: number): string {
  return PROJECT_PREFIX + id + "/revisions/" + String(revision).padStart(8, "0") + "-" + crypto.randomUUID() + ".json";
}
async function readJob(path: string): Promise<Record<string, unknown> | null> {
  const result = await get(path, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  const parsed: unknown = JSON.parse(await new Response(result.stream).text());
  return isRecord(parsed) ? parsed : null;
}
async function writeMigrated(manifest: ProjectManifest): Promise<void> {
  await put(projectRevisionPath(manifest.project.id, manifest.revision), JSON.stringify(manifest), {
    access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60
  });
  await put(projectCurrentPath(manifest.project.id), JSON.stringify(manifest), {
    access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  if (principal.role !== "admin" || principal.workspaceId !== (process.env.EDU3D_WORKSPACE_ID ?? EDU3D_WORKSPACE_ID)) {
    return jsonError(res, 403, "Migrasi legacy hanya diizinkan untuk admin workspace utama.");
  }
  const body = isRecord(req.body) ? req.body : {};
  const cursor = typeof body.cursor === "string" ? body.cursor : "";
  if (cursor.length > 2048) return jsonError(res, 400, "Cursor migrasi tidak valid.");
  try {
    const page = await list({ prefix: JOB_PREFIX, limit: 100, ...(cursor ? { cursor } : {}) });
    let migrated = 0;
    let skipped = 0;
    for (const blob of page.blobs) {
      if (!blob.pathname.endsWith(".json")) { skipped += 1; continue; }
      const job = await readJob(blob.pathname);
      if (!job || !isUuid(job.id) || !isRecord(job.metadata) || !isRecord(job.metadata.sceneManifest)) { skipped += 1; continue; }
      const id = job.id;
      if (await head(projectCurrentPath(id))) { skipped += 1; continue; }
      const now = new Date().toISOString();
      const manifest = migrateLegacySceneManifest(job.metadata.sceneManifest, now);
      manifest.project.id = id;
      manifest.project.ownerId = principal.id;
      manifest.project.workspaceId = principal.workspaceId;
      if (typeof job.title === "string" && job.title.trim()) manifest.project.title = job.title.trim().slice(0, 120);
      manifest.project.createdAt = typeof job.createdAt === "string" && Number.isFinite(Date.parse(job.createdAt)) ? job.createdAt : now;
      manifest.project.updatedAt = typeof job.updatedAt === "string" && Number.isFinite(Date.parse(job.updatedAt)) ? job.updatedAt : now;
      manifest.revision = 1;
      const errors = validateProjectManifest(manifest);
      if (errors.length) { skipped += 1; continue; }
      await writeMigrated(manifest);
      migrated += 1;
    }
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ migrated, skipped, cursor: page.cursor ?? null, hasMore: Boolean(page.hasMore) });
  } catch {
    return jsonError(res, 502, "Migrasi job lama gagal membaca atau menulis private Blob storage.");
  }
}
