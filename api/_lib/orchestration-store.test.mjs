import test from "node:test";
import assert from "node:assert/strict";
import { BlobRunStore } from "./orchestration-store.ts";
import { createRunRecord } from "./orchestration.ts";

function fakeBlob() {
  const objects = new Map(), etags = new Map(); let sequence = 0;
  return {
    objects,
    async put(path, body, options) {
      if (options.ifMatch && options.ifMatch !== etags.get(path)) throw new Error("Precondition failed");
      if (!options.allowOverwrite && objects.has(path)) throw new Error("Already exists");
      objects.set(path, body); etags.set(path, "etag-" + (++sequence)); return {};
    },
    async head(path) { return etags.has(path) ? { etag: etags.get(path) } : null; },
    async get(path) {
      if (!objects.has(path)) return null;
      return { statusCode: 200, stream: new Response(objects.get(path)).body };
    }
  };
}
const plan = { id: "durable-run", version: 1, goal: "Persistence test", tasks: [], maxConcurrency: 1, tokenBudget: 0, allowLiveProviders: false, allowExternalEffects: false };

test("private run store creates, reads and conditionally updates a durable record", async () => {
  const blob = fakeBlob(), store = new BlobRunStore(blob), record = createRunRecord(plan);
  await store.create(record);
  assert.equal((await store.read("durable-run")).status, "queued");
  record.status = "running"; await store.save(record);
  assert.equal((await store.read("durable-run")).status, "running");
  assert.equal([...blob.objects.keys()][0], "edu3d/orchestration/runs/durable-run.json");
});
test("private run store rejects unsafe IDs and refuses blind overwrite", async () => {
  const blob = fakeBlob(), store = new BlobRunStore(blob), record = createRunRecord(plan);
  await assert.rejects(() => store.read("../secret"), /Invalid run ID/);
  await assert.rejects(() => store.save(record), /does not exist/);
  await store.create(record);
  await assert.rejects(() => store.create(record), /Already exists/);
});
