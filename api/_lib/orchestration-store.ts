import type { RunRecord, RunStore } from "./orchestration.js";

interface BlobRead { statusCode: number; stream: ReadableStream<Uint8Array>; }
interface BlobHead { etag: string; }
export interface PrivateRunBlobPort {
  get(path: string, options: { access: "private"; useCache: false }): Promise<BlobRead | null>;
  head(path: string): Promise<BlobHead | null>;
  put(path: string, body: string, options: {
    access: "private"; addRandomSuffix: false; contentType: "application/json";
    allowOverwrite?: boolean; ifMatch?: string; cacheControlMaxAge?: number;
  }): Promise<unknown>;
}
const runPath = (id: string) => {
  if (!/^[a-z0-9][a-z0-9._-]{1,63}$/i.test(id)) throw new Error("Invalid run ID.");
  return "edu3d/orchestration/runs/" + id + ".json";
};

/** Private Blob persistence with optimistic ETag writes; inject the Blob SDK at the API boundary. */
export class BlobRunStore implements RunStore {
  private readonly blob: PrivateRunBlobPort;
  constructor(blob: PrivateRunBlobPort) { this.blob = blob; }
  async create(record: RunRecord): Promise<void> {
    const path = runPath(record.runId);
    await this.blob.put(path, JSON.stringify(record), {
      access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 0
    });
  }
  async save(record: RunRecord): Promise<void> {
    const path = runPath(record.runId);
    const current = await this.blob.head(path);
    if (!current?.etag) throw new Error("Run record does not exist; refusing non-create write.");
    await this.blob.put(path, JSON.stringify(record), {
      access: "private", addRandomSuffix: false, allowOverwrite: true, ifMatch: current.etag,
      contentType: "application/json", cacheControlMaxAge: 0
    });
  }
  async read(runId: string): Promise<RunRecord | null> {
    const result = await this.blob.get(runPath(runId), { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) return null;
    const parsed = JSON.parse(await new Response(result.stream).text()) as RunRecord;
    if (parsed.runId !== runId) throw new Error("Run record identity mismatch.");
    return parsed;
  }
}
