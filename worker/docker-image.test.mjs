import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("MP4 worker image pins Playwright, installs FFmpeg, and runs without root", async () => {
  const dockerfile = await readFile(new URL("./Dockerfile", import.meta.url), "utf8");
  assert.match(dockerfile, /mcr\.microsoft\.com\/playwright:v1\.66\.0-noble/);
  assert.match(dockerfile, /apt-get install .*ffmpeg fonts-dejavu-core/s);
  assert.match(dockerfile, /npm ci --omit=dev/);
  assert.match(dockerfile, /rm -rf \/usr\/local\/lib\/node_modules\/npm/);
  assert.match(dockerfile, /COPY worker \.\/worker/);
  assert.match(dockerfile, /USER pwuser/);
  assert.match(dockerfile, /CMD \["node", "worker\/mp4-worker\.mjs"\]/);
  assert.doesNotMatch(dockerfile, /COPY \.env/);
});
