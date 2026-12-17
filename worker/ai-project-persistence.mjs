import { createHash } from "node:crypto";
import { validateProjectManifest } from "../src/domain/project-manifest.ts";

const projectPath = projectId => "edu3d/projects/" + projectId + "/current.json";
const revisionPath = (projectId, revision, jobId) =>
  "edu3d/projects/" + projectId + "/revisions/" + String(revision).padStart(8, "0") + "-ai-" + jobId + ".json";

async function readBlobJson(storage, path) {
  const response = await storage.get(path, { access: "private", useCache: false });
  if (!response || response.statusCode !== 200) return null;
  return JSON.parse(await new Response(response.stream).text());
}

function digest(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/**
 * Publish an AI-generated manifest as an immutable revision and CAS-update current.json.
 * The caller must hold the AI job row FOR UPDATE until this promise and the terminal DB
 * update commit; this is what fences a stale worker across the external Blob write.
 */
export async function publishAiProjectManifest({ manifest: input, jobId, workspaceId, ownerId, storage }) {
  if (!input || !input.project || typeof input.project.id !== "string"
    || !/^[0-9a-f-]{36}$/i.test(input.project.id)
    || !/^[0-9a-f-]{36}$/i.test(jobId)
    || typeof workspaceId !== "string" || !workspaceId
    || typeof ownerId !== "string" || !ownerId) {
    throw new Error("AI_PROJECT_MANIFEST_SCOPE_INVALID");
  }
  const manifest = structuredClone(input);
  const projectId = manifest.project.id;
  const currentKey = projectPath(projectId);
  const current = await readBlobJson(storage, currentKey);

  if (current) {
    const errors = validateProjectManifest(current);
    if (errors.length || current.project?.id !== projectId
      || current.project?.workspaceId !== workspaceId
      || current.project?.ownerId !== ownerId) {
      throw new Error("AI_PROJECT_MANIFEST_OWNERSHIP_CONFLICT");
    }
    manifest.revision = Number(current.revision) + 1;
    manifest.project.ownerId = ownerId;
    manifest.project.workspaceId = workspaceId;
  } else {
    if (Number(manifest.revision) !== 1) throw new Error("AI_PROJECT_INITIAL_REVISION_INVALID");
    manifest.project.ownerId = ownerId;
    manifest.project.workspaceId = workspaceId;
  }

  const errors = validateProjectManifest(manifest);
  if (errors.length) throw new Error("AI_PROJECT_MANIFEST_INVALID");
  const body = JSON.stringify(manifest);
  const sha256 = digest(body);
  const revisionKey = revisionPath(projectId, manifest.revision, jobId);

  // Idempotent retry: an already-written immutable revision is accepted only when
  // its exact bytes match. A conflicting payload is never overwritten.
  const existingRevision = await readBlobJson(storage, revisionKey);
  if (existingRevision) {
    if (digest(JSON.stringify(existingRevision)) !== sha256) {
      throw new Error("AI_PROJECT_REVISION_COLLISION");
    }
  } else {
    await storage.put(revisionKey, body, {
      access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60
    });
  }

  const currentHead = await storage.head(currentKey);
  try {
    await storage.put(currentKey, body, {
      access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60,
      ...(currentHead?.etag ? { allowOverwrite: true, ifMatch: currentHead.etag } : {})
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name.includes("Precondition") || name.includes("Conflict")) {
      throw new Error("AI_PROJECT_CURRENT_REVISION_CONFLICT");
    }
    throw error;
  }

  return {
    projectId, revision: manifest.revision, currentPath: currentKey,
    revisionPath: revisionKey, sha256, byteLength: Buffer.byteLength(body, "utf8")
  };
}
