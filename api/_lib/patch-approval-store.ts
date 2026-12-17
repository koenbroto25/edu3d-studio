import type { PatchApprovalRecord } from "./orchestration.js";

interface BlobRead { statusCode: number; stream: ReadableStream<Uint8Array>; }
interface BlobHead { etag: string; }
export interface PrivateApprovalBlobPort {
  get(path: string, options: { access: "private"; useCache: false }): Promise<BlobRead | null>;
  head(path: string): Promise<BlobHead | null>;
  put(path: string, body: string, options: {
    access: "private"; addRandomSuffix: false; contentType: "application/json";
    allowOverwrite?: boolean; ifMatch?: string; cacheControlMaxAge?: number;
  }): Promise<unknown>;
}
export interface PatchApprovalStore {
  create(record: PatchApprovalRecord): Promise<void>;
  read(proposalId: string): Promise<PatchApprovalRecord | null>;
  save(record: PatchApprovalRecord): Promise<void>;
}
const approvalPath = (id: string) => {
  if (!/^[a-z0-9][a-z0-9._-]{2,79}$/i.test(id)) throw new Error("Invalid patch proposal ID.");
  return "edu3d/orchestration/patch-approvals/" + id + ".json";
};
function isApprovalRecord(value: unknown, proposalId: string): value is PatchApprovalRecord {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<PatchApprovalRecord>;
  return item.proposal?.proposalId === proposalId
    && typeof item.proposerId === "string"
    && ["pending", "approved", "rejected"].includes(String(item.status))
    && typeof item.createdAt === "string" && typeof item.expiresAt === "string";
}
/** Private Blob persistence. ETag-conditional writes prevent concurrent decisions overwriting one another. */
export class BlobPatchApprovalStore implements PatchApprovalStore {
  private readonly blob: PrivateApprovalBlobPort;
  constructor(blob: PrivateApprovalBlobPort) { this.blob = blob; }
  async create(record: PatchApprovalRecord): Promise<void> {
    const path = approvalPath(record.proposal.proposalId);
    if (await this.blob.head(path)) throw new Error("Patch approval record already exists.");
    await this.blob.put(path, JSON.stringify(record), {
      access: "private", addRandomSuffix: false, contentType: "application/json",
      allowOverwrite: false, cacheControlMaxAge: 0
    });
  }
  async read(proposalId: string): Promise<PatchApprovalRecord | null> {
    const result = await this.blob.get(approvalPath(proposalId), { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) return null;
    const parsed: unknown = JSON.parse(await new Response(result.stream).text());
    if (!isApprovalRecord(parsed, proposalId)) throw new Error("Patch approval record identity or schema mismatch.");
    return parsed;
  }
  async save(record: PatchApprovalRecord): Promise<void> {
    const path = approvalPath(record.proposal.proposalId);
    const currentRecord = await this.read(record.proposal.proposalId);
    if (!currentRecord) throw new Error("Patch approval record does not exist.");
    if ((currentRecord.revision ?? 1) + 1 !== (record.revision ?? 2)) {
      throw new Error("Patch approval revision conflict; record changed after it was read.");
    }
    const current = await this.blob.head(path);
    if (!current?.etag) throw new Error("Patch approval record does not exist.");
    await this.blob.put(path, JSON.stringify(record), {
      access: "private", addRandomSuffix: false, allowOverwrite: true,
      ifMatch: current.etag, contentType: "application/json", cacheControlMaxAge: 0
    });
  }
}
