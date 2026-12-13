import { get, put } from "@vercel/blob";

export type AssetRecord = {
  id: string;
  pathname: string;
  manifestPath: string;
  filename: string;
  contentType: string;
  sizeBytes: number;
  sha256: string;
  createdAt: string;
  metadata: Record<string, unknown>;
};

const ASSET_PREFIX = "edu3d/assets/";

export async function persistPrivateAsset(
  bytes: Uint8Array,
  contentType: string,
  filename: string,
  metadata: Record<string, unknown> = {}
): Promise<AssetRecord> {
  const id = crypto.randomUUID();
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100) || "asset.bin";
  const pathname = ASSET_PREFIX + id + "/" + safeName;
  const manifestPath = ASSET_PREFIX + id + "/manifest.json";
  const digest = await crypto.subtle.digest("SHA-256", bytes.slice().buffer as ArrayBuffer);
  const sha256 = Array.from(new Uint8Array(digest)).map((value) => value.toString(16).padStart(2, "0")).join("");
  const arrayBuffer = bytes.slice().buffer as ArrayBuffer;

  await put(pathname, arrayBuffer, {
    access: "private",
    addRandomSuffix: false,
    contentType,
    cacheControlMaxAge: 60
  });

  const record: AssetRecord = {
    id,
    pathname,
    manifestPath,
    filename: safeName,
    contentType,
    sizeBytes: bytes.byteLength,
    sha256,
    createdAt: new Date().toISOString(),
    metadata
  };
  await put(manifestPath, JSON.stringify(record), {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60
  });
  return record;
}

export async function readPrivateAssetRecord(id: string): Promise<AssetRecord | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const result = await get(ASSET_PREFIX + id + "/manifest.json", { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  const raw = await new Response(result.stream).text();
  const record = JSON.parse(raw) as AssetRecord;
  if (record.id !== id
    || !record.pathname.startsWith(ASSET_PREFIX + id + "/")
    || record.manifestPath !== ASSET_PREFIX + id + "/manifest.json"
    || !/^[0-9a-f]{64}$/i.test(record.sha256)
    || !Number.isInteger(record.sizeBytes) || record.sizeBytes < 0
    || typeof record.contentType !== "string" || !record.contentType
    || typeof record.filename !== "string" || !record.filename) return null;
  return record;
}

export async function readPrivateAssetBytes(record: AssetRecord): Promise<Uint8Array | null> {
  if (!record.pathname.startsWith(ASSET_PREFIX + record.id + "/")) return null;
  const result = await get(record.pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  const bytes = new Uint8Array(await new Response(result.stream).arrayBuffer());
  if (bytes.byteLength !== record.sizeBytes) return null;
  const digest = await crypto.subtle.digest("SHA-256", bytes.slice().buffer as ArrayBuffer);
  const actualSha256 = Array.from(new Uint8Array(digest))
    .map(value => value.toString(16).padStart(2, "0"))
    .join("");
  if (actualSha256 !== record.sha256.toLowerCase()) return null;
  return bytes;
}
