import { list } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http";
import { authorized, jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http";
import { persistPrivateAsset, readPrivateAssetBytes, readPrivateAssetRecord } from "./_lib/assets";

const ASSET_PREFIX = "edu3d/assets/";
const TYPES = new Set(["audio/wav", "audio/mpeg", "image/png", "image/jpeg", "image/webp", "video/mp4", "model/gltf-binary"]);
// Keep base64 JSON requests below Vercel Functions' 4.5 MB request-body ceiling.
// 3 MiB binary becomes about 4 MiB base64 plus JSON overhead.
const MAX_BYTES = 3 * 1024 * 1024;

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!await authorized(req)) return jsonError(res, 401, "Unauthorized.");
  if (req.method === "POST") {
    const body = readBody(req);
    if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");
    const audioBase64 = typeof body.base64 === "string" ? body.base64 : "";
    const contentType = typeof body.contentType === "string" ? body.contentType.toLowerCase() : "";
    const filename = typeof body.filename === "string" ? body.filename : "edu3d-asset.bin";
    if (!TYPES.has(contentType)) return jsonError(res, 400, "Tipe aset tidak diizinkan.");
    if (!audioBase64 || audioBase64.length > Math.ceil(MAX_BYTES * 4 / 3) + 8) {
      return jsonError(res, 413, "Aset kosong atau melewati batas ukuran 3 MiB.");
    }
    try {
      const raw = atob(audioBase64);
      if (raw.length > MAX_BYTES) return jsonError(res, 413, "Aset melewati batas ukuran 3 MiB.");
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
      const record = await persistPrivateAsset(bytes, contentType, filename, {
        source: "api-upload",
        ...(typeof body.projectId === "string" ? { projectId: body.projectId.slice(0, 100) } : {})
      });
      res.setHeader("Cache-Control", "no-store");
      res.status(201).json({ asset: record });
    } catch {
      return jsonError(res, 502, "Aset gagal disimpan ke private storage.");
    }
    return;
  }
  if (req.method === "GET") {
    const id = queryParam(req, "id");
    try {
      if (id) {
        const record = await readPrivateAssetRecord(id);
        if (!record) return jsonError(res, 404, "Aset tidak ditemukan.");
        const bytes = await readPrivateAssetBytes(record);
        if (!bytes) return jsonError(res, 404, "Isi aset tidak ditemukan.");
        res.setHeader("Content-Type", record.contentType);
        res.setHeader("Content-Length", String(bytes.byteLength));
        res.setHeader("Content-Disposition", 'attachment; filename="' + record.filename.replace(/["\\]/g, "_") + '"');
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("X-Asset-Id", record.id);
        res.setHeader("X-Asset-Sha256", record.sha256);
        res.setHeader("Cache-Control", "private, no-store");
        res.status(200).end(bytes);
        return;
      }
      const cursor = queryParam(req, "cursor");
      if (cursor.length > 2048) return jsonError(res, 400, "Cursor pagination tidak valid.");
      const page = await list({ prefix: ASSET_PREFIX, limit: 100, ...(cursor ? { cursor } : {}) });
      const ids = page.blobs
        .map((blob) => blob.pathname)
        .filter((pathname) => pathname.endsWith("/manifest.json"))
        .map((pathname) => pathname.slice(ASSET_PREFIX.length).split("/")[0])
        .filter((value) => /^[0-9a-f-]{36}$/i.test(value));
      const assets = (await Promise.all(ids.map(readPrivateAssetRecord)))
        .filter((asset) => asset !== null)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ assets, cursor: page.cursor ?? null, hasMore: Boolean(page.hasMore) });
    } catch {
      return jsonError(res, 502, "Aset gagal dibaca dari private storage.");
    }
    return;
  }
  return methodNotAllowed(res, "GET, POST");
}
