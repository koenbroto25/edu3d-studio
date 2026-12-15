import { randomUUID } from "node:crypto";
import { del, get, put } from "@vercel/blob";

const token = process.env.BLOB_READ_WRITE_TOKEN || process.env.EDU3D_BLOB_ACCEPTANCE_TOKEN;
if (!token) throw new Error("EDU3D_BLOB_ACCEPTANCE_TOKEN is required.");
if (process.env.EDU3D_BLOB_ACCEPTANCE_CONFIRM !== "I_CONFIRM_ISOLATED_BLOB_STORE") {
  throw new Error("Explicit isolated-store confirmation is required.");
}
if (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production") {
  throw new Error("Refusing Blob acceptance against a production runtime.");
}

const nonce = randomUUID();
const prefix = "edu3d/acceptance/" + nonce + "/";
const mp4Path = prefix + "roundtrip.mp4";
const srtPath = prefix + "roundtrip.srt";
const mp4Bytes = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypisom"), Buffer.from("edu3d-acceptance")]);
const srtBytes = Buffer.from("1\\n00:00:00,000 --> 00:00:01,000\\nEdu3D isolated Blob acceptance\\n", "utf8");
const equal = (a, b) => Buffer.from(a).equals(Buffer.from(b));
const uploaded = [];

let acceptanceError = null;
try {
  await put(mp4Path, mp4Bytes, { access: "private", addRandomSuffix: false, allowOverwrite: false, contentType: "video/mp4" });
  uploaded.push(mp4Path);
  await put(srtPath, srtBytes, { access: "private", addRandomSuffix: false, allowOverwrite: false, contentType: "application/x-subrip" });
  uploaded.push(srtPath);

  for (const [pathname, expected] of [[mp4Path, mp4Bytes], [srtPath, srtBytes]]) {
    const object = await get(pathname, { access: "private", useCache: false });
    if (!object || object.statusCode !== 200) throw new Error("PRIVATE_READBACK_FAILED:" + pathname);
    const actual = Buffer.from(await new Response(object.stream).arrayBuffer());
    if (!equal(actual, expected)) throw new Error("PRIVATE_READBACK_MISMATCH:" + pathname);
  }
} catch (error) {
  acceptanceError = error;
}

const cleanupFailures = [];
for (const pathname of uploaded.reverse()) {
  try {
    await del(pathname);
  } catch (error) {
    cleanupFailures.push(pathname);
    console.error("ACCEPTANCE_CLEANUP_FAILED", pathname,
      error instanceof Error ? error.message : "unknown");
  }
}

if (acceptanceError) throw acceptanceError;
if (cleanupFailures.length) {
  throw new Error("ACCEPTANCE_CLEANUP_INCOMPLETE:" + cleanupFailures.length);
}

console.log(JSON.stringify({
  status: "PASS",
  access: "private",
  objectsVerified: uploaded.length,
  cleanup: "verified",
  namespace: "edu3d/acceptance/<uuid>/"
}));
