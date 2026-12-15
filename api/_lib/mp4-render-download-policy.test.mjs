import test from "node:test";
import assert from "node:assert/strict";
import { expectedRenderPath, validateMp4DownloadRecord, validateSrtDownloadRecord } from "./mp4-render-download-policy.mjs";

const job = "123e4567-e89b-42d3-a456-426614174000";
const workspaceA = "1fd74cb7-94af-4b1e-947a-34953af91f08";
const workspaceB = "2fd74cb7-94af-4b1e-947a-34953af91f09";
const pathA = "edu3d/renders/" + workspaceA + "/" + job + ".mp4";

test("download policy permits only succeeded artifacts in the authenticated workspace", () => {
  const row = { status: "succeeded", output_path: pathA, output_bytes: 4096 };
  assert.equal(validateMp4DownloadRecord(row, workspaceA, job), pathA);
  assert.equal(validateSrtDownloadRecord(row, workspaceA, job), pathA.replace(/\.mp4$/, ".srt"));
  assert.equal(validateMp4DownloadRecord(row, workspaceB, job), null);
  assert.equal(validateSrtDownloadRecord(row, workspaceB, job), null);
});
test("download policy denies every nonterminal or failed job state", () => {
  for (const status of ["queued", "processing", "failed", "cancelled"]) {
    const row = { status, output_path: pathA, output_bytes: 4096 };
    assert.equal(validateMp4DownloadRecord(row, workspaceA, job), null);
    assert.equal(validateSrtDownloadRecord(row, workspaceA, job), null);
  }
});
test("download policy rejects tampered paths, malformed IDs, and unsafe sizes", () => {
  assert.equal(expectedRenderPath(workspaceA, "../" + job), null);
  assert.equal(expectedRenderPath("", job), null);
  assert.equal(validateMp4DownloadRecord({status:"succeeded",output_path:"edu3d/renders/workspace_other/"+job+".mp4",output_bytes:4096},workspaceA,job),null);
  for (const output_bytes of [0, 1, 1023, 1024*1024*1024+1, Number.MAX_SAFE_INTEGER+1, "not-a-number"]) {
    assert.equal(validateMp4DownloadRecord({status:"succeeded",output_path:pathA,output_bytes},workspaceA,job),null);
  }
});
