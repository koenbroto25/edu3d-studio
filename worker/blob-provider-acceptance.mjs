import { createHash, randomUUID } from "node:crypto";
import { del, get, head, put } from "@vercel/blob";
import { createProjectManifest, validateProjectManifest } from "../src/domain/project-manifest.ts";
import { publishAiProjectManifest } from "./ai-project-persistence.mjs";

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
const projectId = randomUUID();
const jobId = randomUUID();
const projectCurrentPath = "edu3d/projects/" + projectId + "/current.json";
const projectRevisionPath = "edu3d/projects/" + projectId + "/revisions/ai-" + jobId + ".json";
const mp4Bytes = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypisom"), Buffer.from("edu3d-acceptance")]);
const srtBytes = Buffer.from("1\n00:00:00,000 --> 00:00:01,000\nEdu3D isolated Blob acceptance\n", "utf8");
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

  // Verify the exact private project-manifest contract used by the AI worker.
  const manifest = createProjectManifest({
    title: "AI Blob acceptance fixture", brief: "Disposable private project manifest readback.",
    kind: "custom", language: "id", outputs: ["html"]
  });
  manifest.project.id = projectId;
  uploaded.push(projectRevisionPath, projectCurrentPath);
  const artifact = await publishAiProjectManifest({
    manifest, jobId, workspaceId: "blob-acceptance-" + nonce,
    ownerId: "blob-acceptance-owner-" + nonce,
    storage: { get, head, put }
  });
  const currentObject = await get(projectCurrentPath, { access: "private", useCache: false });
  const revisionObject = await get(projectRevisionPath, { access: "private", useCache: false });
  if (!currentObject || currentObject.statusCode !== 200 || !revisionObject || revisionObject.statusCode !== 200) {
    throw new Error("PRIVATE_PROJECT_MANIFEST_READBACK_FAILED");
  }
  const currentBytes = Buffer.from(await new Response(currentObject.stream).arrayBuffer());
  const revisionBytes = Buffer.from(await new Response(revisionObject.stream).arrayBuffer());
  const currentManifest = JSON.parse(currentBytes.toString("utf8"));
  const revisionManifest = JSON.parse(revisionBytes.toString("utf8"));
  if (validateProjectManifest(currentManifest).length || validateProjectManifest(revisionManifest).length) {
    throw new Error("PRIVATE_PROJECT_MANIFEST_INVALID");
  }
  if (currentManifest.project.id !== projectId || currentManifest.project.workspaceId !== "blob-acceptance-" + nonce
    || currentManifest.revision !== 1 || revisionManifest.project.id !== projectId
    || createHash("sha256").update(currentBytes).digest("hex") !== artifact.sha256
    || createHash("sha256").update(revisionBytes).digest("hex") !== artifact.sha256) {
    throw new Error("PRIVATE_PROJECT_MANIFEST_CHECKSUM_OR_SCOPE_MISMATCH");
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
  projectManifest: "private-current-and-immutable-revision-verified",
  cleanup: "verified",
  namespace: "edu3d/acceptance/<uuid>/"
}));
