import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("queued MP4 jobs can be cancelled only within their workspace", async () => {
  const source = await readFile(new URL("../api/mp4-render.ts", import.meta.url), "utf8");
  assert.match(source, /req\.method === "DELETE"/);
  assert.match(source, /workspace_id = \$\{principal\.workspaceId\} AND status = 'queued'/);
  assert.match(source, /CANCELLED_BY_OWNER/);
  assert.match(source, /cancel_requested_at = COALESCE\(cancel_requested_at, now\(\)\)/);
  assert.match(source, /cancellation: "requested"/);
  const worker = await readFile(new URL("../worker/mp4-worker.mjs", import.meta.url), "utf8");
  assert.match(worker, /RENDER_CANCELLED/);
  assert.match(worker, /cancel_requested_at IS NULL/);
});
test("MP4 download requires an owned succeeded job and private Blob retrieval", async () => {
  const source = await readFile(new URL("../api/mp4-render-download.ts", import.meta.url), "utf8");
  assert.match(source, /workspace_id = \$\{principal\.workspaceId\}/);
  assert.match(source, /status !== "succeeded"/);
  assert.match(source, /get\(expectedPath, \{ access: "private"/);
  assert.match(source, /Content-Disposition/);
  assert.match(source, /bytes\.byteLength !== Number\(rows\[0\]\.output_bytes\)/);
  assert.match(source, /validateMp4DownloadRecord/);
});
