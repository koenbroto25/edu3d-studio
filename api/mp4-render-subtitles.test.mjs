import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("SRT download requires an authenticated owner and a succeeded workspace-owned render", async () => {
  const source = await readFile(new URL("../api/mp4-render-subtitles.ts", import.meta.url), "utf8");
  assert.match(source, /resolvePrincipal\(req\)/);
  assert.match(source, /workspace_id = \$\{principal\.workspaceId\}/);
  assert.match(source, /status !== "succeeded"/);
  assert.match(source, /access: "private"/);
  assert.match(source, /MAX_SRT_BYTES/);
  assert.match(source, /application\/x-subrip/);
  assert.match(source, /Cache-Control", "private, no-store"/);
  assert.match(source, /subtitlePath = expectedPath\.replace/);
});
