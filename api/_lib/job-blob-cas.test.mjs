import test from "node:test";
import assert from "node:assert/strict";
import { readJsonSnapshot, writeJsonSnapshot } from "./job-blob-cas.ts";

const job = (title) => ({
  id: "123e4567-e89b-12d3-a456-426614174000",
  title, revision: 1
});

function response(value, etag) {
  return {
    statusCode: 200,
    stream: new Response(JSON.stringify(value)).body,
    blob: { etag }
  };
}

test("retains the ETag paired with the exact body returned by GET", async () => {
  const snapshot = await readJsonSnapshot(
    async () => response(job("snapshot-A"), '"etag-A"'),
    job("unused").id
  );
  assert.deepEqual(snapshot, { value: job("snapshot-A"), etag: '"etag-A"' });
});

test("fails closed for missing stream, missing ETag, wrong id, and not-found", async () => {
  assert.equal(await readJsonSnapshot(async () => null, job("x").id), null);
  assert.equal(await readJsonSnapshot(async () => ({ ...response(job("x"), '"e"'), stream: null }), job("x").id), null);
  assert.equal(await readJsonSnapshot(async () => response(job("x"), ""), job("x").id), null);
  assert.equal(await readJsonSnapshot(async () => response({ ...job("x"), id: "other" }, '"e"'), job("x").id), null);
  assert.equal(await readJsonSnapshot(async () => ({ ...response(job("x"), '"e"'), statusCode: 304 }), job("x").id), null);
});

test("a concurrent update after GET makes the stale conditional write fail without overwriting it", async () => {
  let stored = job("initial");
  let etag = '"etag-1"';
  const snapshot = await readJsonSnapshot(async () => response(stored, etag), stored.id);

  // Simulate another writer committing after this caller's GET.
  stored = { ...stored, title: "concurrent-writer" };
  etag = '"etag-2"';

  await assert.rejects(
    writeJsonSnapshot(async (body, ifMatch) => {
      if (ifMatch !== etag) {
        const error = new Error("ETag precondition failed");
        error.name = "BlobPreconditionFailedError";
        throw error;
      }
      stored = JSON.parse(body);
      etag = '"etag-3"';
    }, { ...snapshot.value, title: "stale-writer" }, snapshot.etag),
    { name: "BlobPreconditionFailedError" }
  );

  assert.equal(stored.title, "concurrent-writer");
  assert.equal(etag, '"etag-2"');
});

test("conditional writer receives the snapshot ETag and serialized next value", async () => {
  let call;
  await writeJsonSnapshot(async (body, etag) => { call = { body, etag }; }, job("updated"), '"snapshot-etag"');
  assert.deepEqual(call, { body: JSON.stringify(job("updated")), etag: '"snapshot-etag"' });
  await assert.rejects(writeJsonSnapshot(async () => {}, job("x"), ""), /ETag/);
});
