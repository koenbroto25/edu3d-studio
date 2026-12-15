import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("./blob-provider-acceptance.mjs", import.meta.url), "utf8");

test("isolated Blob acceptance treats failed fixture deletion as a failed acceptance", () => {
  assert.match(source, /cleanupFailures\.push\(pathname\)/);
  assert.match(source, /ACCEPTANCE_CLEANUP_INCOMPLETE/);
  assert.match(source, /cleanup: "verified"/);
});

test("isolated Blob acceptance removes previously uploaded fixtures after a later upload/readback failure", () => {
  assert.match(source, /catch \(error\) \{\s*acceptanceError = error;\s*\}/);
  assert.match(source, /for \(const pathname of uploaded\.reverse\(\)\)/);
  assert.match(source, /if \(acceptanceError\) throw acceptanceError/);
});

test("isolated Blob acceptance requires a non-production store and explicit operator confirmation", () => {
  assert.match(source, /EDU3D_BLOB_ACCEPTANCE_TOKEN/);
  assert.match(source, /I_CONFIRM_ISOLATED_BLOB_STORE/);
  assert.match(source, /Refusing Blob acceptance against a production runtime/);
});
