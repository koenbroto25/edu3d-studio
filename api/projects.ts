import { get, head, list, put } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { belongsToWorkspace, resolvePrincipal, stampOwnership } from "./_lib/authorization.js";
import { validateProjectManifest, type ProjectManifest } from "../src/domain/project-manifest.js";
import { mergeProjectRevisionHistory, persistProjectUpdate } from "./_lib/project-revision-history.js";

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

  if (req.method === "POST") {
    const body = readBody(req);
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
      await saveRevision(manifest);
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
