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
const ASSET_TYPES = new Set(["audio/wav", "audio/mpeg", "image/png", "image/jpeg", "image/webp", "video/mp4", "model/gltf-binary"]);

export function isValidPrivateAssetRecord(value: unknown, expectedId?: string): value is AssetRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Partial<AssetRecord>;
  if (typeof record.id !== "string" || !/^[0-9a-f-]{36}$/i.test(record.id)) return false;
  if (expectedId && record.id !== expectedId) return false;
  if (typeof record.filename !== "string" || !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,99}$/.test(record.filename)
    || record.filename === "." || record.filename === "..") return false;
  if (record.pathname !== ASSET_PREFIX + record.id + "/" + record.filename) return false;
  if (record.manifestPath !== ASSET_PREFIX + record.id + "/manifest.json") return false;
  if (typeof record.sha256 !== "string" || !/^[0-9a-f]{64}$/i.test(record.sha256)) return false;
  if (!Number.isSafeInteger(record.sizeBytes) || Number(record.sizeBytes) < 0) return false;
  if (typeof record.contentType !== "string" || !ASSET_TYPES.has(record.contentType)) return false;
  if (typeof record.createdAt !== "string" || !Number.isFinite(Date.parse(record.createdAt))) return false;
  if (!record.metadata || typeof record.metadata !== "object" || Array.isArray(record.metadata)) return false;
  return true;
}

/** Verify that uploaded bytes match the media type selected by the client. */
export function hasMatchingAssetSignature(bytes: Uint8Array, contentType: string): boolean {
  if (bytes.byteLength < 4) return false;
  const ascii = (start: number, value: string) =>
    start + value.length <= bytes.length
    && value.split("").every((character, index) => bytes[start + index] === character.charCodeAt(0));
  const uint32le = (offset: number) =>
    new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset, true);
  switch (contentType.toLowerCase()) {
    case "image/png":
      return bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
        .every((value, index) => bytes[index] === value);
    case "image/jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/webp":
      return bytes.length >= 12 && ascii(0, "RIFF") && ascii(8, "WEBP")
        && uint32le(4) === bytes.length - 8;
    case "audio/wav":
      return bytes.length >= 12 && ascii(0, "RIFF") && ascii(8, "WAVE")
        && uint32le(4) === bytes.length - 8;
    case "audio/mpeg":
      return ascii(0, "ID3") || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
    case "video/mp4": {
      if (bytes.length < 12 || !ascii(4, "ftyp")) return false;
      const boxSize = uint32le(0);
      return boxSize >= 12 && boxSize <= bytes.length;
    }
    case "model/gltf-binary":
      return bytes.length >= 12 && ascii(0, "glTF")
        && uint32le(4) === 2 && uint32le(8) === bytes.length;
    default:
      return false;
  }
}

export async function hasValidAssetChecksum(bytes: Uint8Array, record: Pick<AssetRecord, "sha256" | "sizeBytes">): Promise<boolean> {
  if (bytes.byteLength !== record.sizeBytes || !/^[0-9a-f]{64}$/i.test(record.sha256)) return false;
  const digest = await crypto.subtle.digest("SHA-256", bytes.slice().buffer as ArrayBuffer);
  const actual = Array.from(new Uint8Array(digest)).map(value => value.toString(16).padStart(2, "0")).join("");
  return actual === record.sha256.toLowerCase();
}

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
  if (!isValidPrivateAssetRecord(record, id)) return null;
  return record;
}

export async function readPrivateAssetBytes(record: AssetRecord): Promise<Uint8Array | null> {
  if (!isValidPrivateAssetRecord(record, record.id)) return null;
  const result = await get(record.pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  const bytes = new Uint8Array(await new Response(result.stream).arrayBuffer());
  return await hasValidAssetChecksum(bytes, record) && hasMatchingAssetSignature(bytes, record.contentType) ? bytes : null;
}
