import { get, head, list, put } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { belongsToWorkspace, hasCapability, resolvePrincipal, stampOwnership } from "./_lib/authorization.js";
import { validateProjectManifest, type ProjectManifest } from "../src/domain/project-manifest.js";
import { buildRestoredProjectRevision, mergeProjectRevisionHistory, persistProjectUpdate } from "./_lib/project-revision-history.js";

const PREFIX = "edu3d/projects/";
const ID_PATTERN = /^[0-9a-f-]{36}$/i;

function currentPath(id: string): string {
  return PREFIX + id + "/current.json";
}
function revisionPath(id: string, revision: number): string {
  return PREFIX + id + "/revisions/" + String(revision).padStart(8, "0") + "-" + crypto.randomUUID() + ".json";
}

async function readProjectSnapshot(path: string): Promise<{ manifest: ProjectManifest; etag: string } | null> {
  const result = await get(path, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream || typeof result.blob?.etag !== "string" || !result.blob.etag) return null;
  const parsed: unknown = JSON.parse(await new Response(result.stream).text());
  const errors = validateProjectManifest(parsed);
  if (errors.length) throw new Error("Stored Project Manifest failed validation.");
  return { manifest: parsed as ProjectManifest, etag: result.blob.etag };
}

async function readJsonBlob(path: string): Promise<ProjectManifest | null> {
  return (await readProjectSnapshot(path))?.manifest ?? null;
}

function validateIncoming(value: unknown): { manifest: ProjectManifest | null; errors: string[] } {
  const errors = validateProjectManifest(value);
  return { manifest: errors.length === 0 ? value as ProjectManifest : null, errors };
}

async function saveRevision(manifest: ProjectManifest): Promise<void> {
  await put(revisionPath(manifest.project.id, manifest.revision), JSON.stringify(manifest), {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60
  });
}

async function saveCurrent(manifest: ProjectManifest, etag?: string): Promise<void> {
  await put(currentPath(manifest.project.id), JSON.stringify(manifest), {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
    ...(etag ? { allowOverwrite: true, ifMatch: etag } : {})
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  if (req.method === "GET" && !hasCapability(principal, "project:read")) return jsonError(res, 403, "Akses membaca project tidak diizinkan untuk role ini.");
  if (["POST", "PATCH"].includes(req.method ?? "") && !hasCapability(principal, "project:write")) return jsonError(res, 403, "Akses mengubah project tidak diizinkan untuk role ini.");

  if (req.method === "POST") {
    const body = readBody(req);
    if (body?.action === "restore_revision") {
      if (typeof body.id !== "string" || !ID_PATTERN.test(body.id)
        || typeof body.revision !== "number" || !Number.isSafeInteger(body.revision) || body.revision < 1
        || typeof body.expectedRevision !== "number" || !Number.isSafeInteger(body.expectedRevision) || body.expectedRevision < 1) {
        return jsonError(res, 400, "ID, revision tujuan, dan expectedRevision wajib valid.");
      }
      try {
        const snapshot = await readProjectSnapshot(currentPath(body.id));
        const current = snapshot?.manifest;
        if (!current || !snapshot || !belongsToWorkspace(current.project, principal)) return jsonError(res, 404, "Project tidak ditemukan.");
        if (current.revision !== Number(body.expectedRevision)) return jsonError(res, 409, "Project memiliki revision lebih baru. Muat ulang sebelum memulihkan.");
        if (Number(body.revision) >= current.revision) return jsonError(res, 400, "Hanya revision terdahulu yang dapat dipulihkan.");
        const revisionPrefix = PREFIX + body.id + "/revisions/" + String(body.revision).padStart(8, "0") + "-";
        const page = await list({ prefix: revisionPrefix, limit: 10 });
        const candidates = (await Promise.all(page.blobs.map(blob => readJsonBlob(blob.pathname))))
          .filter((item): item is ProjectManifest => item !== null && item.revision === Number(body.revision)
            && item.project.id === body.id && belongsToWorkspace(item.project, principal));
        if (!candidates.length) return jsonError(res, 404, "Snapshot revision yang diminta tidak ditemukan.");
        if (candidates.some(item => JSON.stringify(item) !== JSON.stringify(candidates[0]))) return jsonError(res, 409, "Terdapat snapshot revision yang saling bertentangan; pemulihan dibatalkan.");
        const restored = buildRestoredProjectRevision(candidates[0], current, new Date().toISOString());
        restored.project.ownerId = current.project.ownerId ?? principal.id;
        restored.project.workspaceId = current.project.workspaceId ?? principal.workspaceId;
        await persistProjectUpdate({ current: { manifest: current, etag: snapshot.etag }, next: restored,
          expectedRevision: Number(body.expectedRevision), saveRevision, saveCurrent });
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ manifest: restored, restoredFromRevision: Number(body.revision) });
      } catch (error) {
        const name = error instanceof Error ? error.name : "";
        return jsonError(res, name.includes("Precondition") ? 409 : 502,
          name.includes("Precondition") ? "Project berubah bersamaan. Muat ulang sebelum memulihkan." : "Revision gagal dipulihkan dari private storage.");
      }
    }
    const checked = validateIncoming(body?.manifest);
    if (!checked.manifest) return jsonError(res, 400, "Project Manifest tidak valid: " + checked.errors.join(" "));
    const manifest = checked.manifest;
    manifest.project = stampOwnership(manifest.project, principal);
    if (!/^[0-9a-f-]{36}$/i.test(manifest.project.id) || manifest.revision !== 1) {
      return jsonError(res, 400, "Project baru harus menggunakan UUID dan revision 1.");
    }
    try {
      if (await head(currentPath(manifest.project.id))) {
        return jsonError(res, 409, "Project ID sudah digunakan. Muat ulang proyek sebelum menyimpan.");
      }
      await saveCurrent(manifest);
      res.setHeader("Cache-Control", "no-store");
      return res.status(201).json({ manifest });
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      return jsonError(res, name.includes("Precondition") ? 409 : 502,
        name.includes("Precondition") ? "Project dibuat secara bersamaan. Muat ulang sebelum mencoba lagi." : "Project gagal disimpan ke private storage.");
    }
  }

  if (req.method === "GET") {
    const id = queryParam(req, "id");
    if (id) {
      if (!ID_PATTERN.test(id)) return jsonError(res, 400, "Project ID tidak valid.");
      try {
        if (queryParam(req, "history") === "1") {
          const currentManifest = await readJsonBlob(currentPath(id));
          if (!currentManifest || !belongsToWorkspace(currentManifest.project, principal)) {
            return jsonError(res, 404, "Project tidak ditemukan.");
          }
          const historyCursor = queryParam(req, "cursor");
          if (historyCursor.length > 2048) return jsonError(res, 400, "Cursor pagination tidak valid.");
          const historyPage = await list({
            prefix: PREFIX + id + "/revisions/",
            limit: 100,
            ...(historyCursor ? { cursor: historyCursor } : {})
          });
          const storedRevisions = (await Promise.all(historyPage.blobs.map(blob => readJsonBlob(blob.pathname))))
            .filter((item): item is ProjectManifest => item !== null && belongsToWorkspace(item.project, principal));
          const revisions = mergeProjectRevisionHistory(storedRevisions, currentManifest);
          res.setHeader("Cache-Control", "no-store");
          return res.status(200).json({ revisions, cursor: historyPage.cursor ?? null, hasMore: Boolean(historyPage.hasMore) });
        }
        const manifest = await readJsonBlob(currentPath(id));
        if (!manifest || !belongsToWorkspace(manifest.project, principal)) return jsonError(res, 404, "Project tidak ditemukan.");
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ manifest });
      } catch {
        return jsonError(res, 502, "Project gagal dibaca atau tidak lolos validasi.");
      }
    }
    const cursor = queryParam(req, "cursor");
    if (cursor.length > 2048) return jsonError(res, 400, "Cursor pagination tidak valid.");
    try {
      const page = await list({ prefix: PREFIX, limit: 100, ...(cursor ? { cursor } : {}) });
      const ids = [...new Set(page.blobs
        .map(blob => blob.pathname)
        .filter(path => path.endsWith("/current.json"))
        .map(path => path.slice(PREFIX.length, -"/current.json".length))
        .filter(id => ID_PATTERN.test(id)))];
      const projects = (await Promise.all(ids.map(id => readJsonBlob(currentPath(id)))))
        .filter((item): item is ProjectManifest => item !== null && belongsToWorkspace(item.project, principal))
        .sort((a, b) => b.project.updatedAt.localeCompare(a.project.updatedAt));
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ projects, cursor: page.cursor ?? null, hasMore: Boolean(page.hasMore) });
    } catch {
      return jsonError(res, 502, "Daftar project gagal dibaca dari private storage.");
    }
  }

  if (req.method === "PATCH") {
    const body = readBody(req);
    if (!body || typeof body.id !== "string" || !ID_PATTERN.test(body.id) || !Number.isInteger(body.expectedRevision)) {
      return jsonError(res, 400, "ID dan expectedRevision wajib valid.");
    }
    const checked = validateIncoming(body.manifest);
    if (!checked.manifest) return jsonError(res, 400, "Project Manifest tidak valid: " + checked.errors.join(" "));
    const manifest = checked.manifest;
    if (manifest.project.id !== body.id || manifest.revision !== Number(body.expectedRevision) + 1) {
      return jsonError(res, 400, "ID proyek atau nomor revision tidak konsisten.");
    }
    try {
      const path = currentPath(body.id);
      const snapshot = await readProjectSnapshot(path);
      const current = snapshot?.manifest;
      if (!current || !snapshot || !belongsToWorkspace(current.project, principal)) return jsonError(res, 404, "Project tidak ditemukan.");
      manifest.project.ownerId = current.project.ownerId ?? principal.id;
      manifest.project.workspaceId = current.project.workspaceId ?? principal.workspaceId;
      if (current.revision !== body.expectedRevision) {
        return jsonError(res, 409, "Project memiliki revision lebih baru. Muat ulang sebelum menyimpan.");
      }
      await persistProjectUpdate({
        current: { manifest: current, etag: snapshot.etag },
        next: manifest,
        expectedRevision: Number(body.expectedRevision),
        saveRevision,
        saveCurrent
      });
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ manifest });
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      return jsonError(res, name.includes("Precondition") ? 409 : 502,
        name.includes("Precondition") ? "Project berubah secara bersamaan. Muat ulang sebelum menyimpan." : "Project gagal diperbarui.");
    }
  }

  return methodNotAllowed(res, "GET, POST, PATCH");
}
