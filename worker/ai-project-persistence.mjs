import { createHash } from "node:crypto";
import { validateProjectManifest } from "../src/domain/project-manifest.ts";

const projectPath = projectId => "edu3d/projects/" + projectId + "/current.json";
const revisionPath = (projectId, jobId) =>
  "edu3d/projects/" + projectId + "/revisions/ai-" + jobId + ".json";

async function readBlobJson(storage, path) {
  const response = await storage.get(path, { access: "private", useCache: false });
  if (!response || response.statusCode !== 200) return null;
  return JSON.parse(await new Response(response.stream).text());
}

async function readBlobText(storage, path) {
  const response = await storage.get(path, { access: "private", useCache: false });
  if (!response || response.statusCode !== 200) throw new Error("AI_PROJECT_BLOB_READBACK_MISSING");
  return await new Response(response.stream).text();
}

function digest(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function assertScope(manifest, projectId, workspaceId) {
  const errors = validateProjectManifest(manifest);
  if (errors.length || manifest.project?.id !== projectId
    || manifest.project?.workspaceId !== workspaceId) {
    throw new Error("AI_PROJECT_MANIFEST_OWNERSHIP_CONFLICT");
  }
}

async function readCurrentSnapshot(storage, key) {
  const before = await storage.head(key);
  const value = await readBlobJson(storage, key);
  const after = await storage.head(key);
  if ((before?.etag ?? null) !== (after?.etag ?? null) || Boolean(before) !== Boolean(value)) {
    throw new Error("AI_PROJECT_CURRENT_REVISION_CONFLICT");
  }
  return { value, etag: before?.etag ?? null };
}

async function updateCurrent(storage, key, body, expectedEtag) {
  try {
    await storage.put(key, body, {
      access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60,
      ...(expectedEtag ? { allowOverwrite: true, ifMatch: expectedEtag } : {})
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name.includes("Precondition") || name.includes("Conflict")) {
      throw new Error("AI_PROJECT_CURRENT_REVISION_CONFLICT");
    }
    throw error;
  }
}

/**
 * Publish an immutable, job-addressed project revision and CAS-update current.json.
 * The caller holds the AI job row FOR UPDATE until this function and terminal DB
 * update commit. The immutable key makes retries idempotent after a Blob write.
 */
export async function publishAiProjectManifest({ manifest: input, jobId, workspaceId, ownerId, storage }) {
  if (!input || !input.project || typeof input.project.id !== "string"
    || !/^[0-9a-f-]{36}$/i.test(input.project.id)
    || !/^[0-9a-f-]{36}$/i.test(jobId)
    || typeof workspaceId !== "string" || !workspaceId
    || typeof ownerId !== "string" || !ownerId) {
    throw new Error("AI_PROJECT_MANIFEST_SCOPE_INVALID");
  }

  const projectId = input.project.id;
  const currentKey = projectPath(projectId);
  const immutableKey = revisionPath(projectId, jobId);
  const [{ value: current, etag: currentEtag }, priorArtifact] = await Promise.all([
    readCurrentSnapshot(storage, currentKey),
    readBlobJson(storage, immutableKey)
  ]);

  if (priorArtifact) {
    assertScope(priorArtifact, projectId, workspaceId);
    const artifactBody = JSON.stringify(priorArtifact);
    const artifactHash = digest(artifactBody);
    if (current) {
      assertScope(current, projectId, workspaceId);
      if (current.project?.ownerId && priorArtifact.project?.ownerId !== current.project.ownerId) {
        throw new Error("AI_PROJECT_CURRENT_REVISION_CONFLICT");
      }
      if (Number(current.revision) === Number(priorArtifact.revision)
        && digest(JSON.stringify(current)) !== artifactHash) {
        throw new Error("AI_PROJECT_CURRENT_REVISION_CONFLICT");
      }
      if (Number(current.revision) < Number(priorArtifact.revision)) {
        if (Number(current.revision) + 1 !== Number(priorArtifact.revision)) {
          throw new Error("AI_PROJECT_CURRENT_REVISION_CONFLICT");
        }
        await updateCurrent(storage, currentKey, artifactBody, currentEtag);
      }
    } else {
      if (Number(priorArtifact.revision) !== 1) throw new Error("AI_PROJECT_CURRENT_REVISION_CONFLICT");
      await updateCurrent(storage, currentKey, artifactBody, null);
    }
    return {
      projectId, revision: priorArtifact.revision, currentPath: currentKey,
      revisionPath: immutableKey, sha256: artifactHash, byteLength: Buffer.byteLength(artifactBody, "utf8"),
      idempotentReplay: true
    };
  }

  const next = structuredClone(input);
  if (current) {
    assertScope(current, projectId, workspaceId, ownerId);
    next.revision = Number(current.revision) + 1;
  } else if (Number(next.revision) !== 1) {
    throw new Error("AI_PROJECT_INITIAL_REVISION_INVALID");
  }
  next.project.ownerId = current?.project?.ownerId || ownerId;
  next.project.workspaceId = workspaceId;

  const errors = validateProjectManifest(next);
  if (errors.length) throw new Error("AI_PROJECT_MANIFEST_INVALID");
  const body = JSON.stringify(next);
  const sha256 = digest(body);

  await storage.put(immutableKey, body, {
    access: "private", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60
  });
  await updateCurrent(storage, currentKey, body, currentEtag);
  const readbackBody = await readBlobText(storage, currentKey);
  if (digest(readbackBody) !== sha256) throw new Error("AI_PROJECT_BLOB_READBACK_CHECKSUM_MISMATCH");

  return {
    projectId, revision: next.revision, currentPath: currentKey,
    revisionPath: immutableKey, sha256, byteLength: Buffer.byteLength(body, "utf8"),
    idempotentReplay: false
  };
}
