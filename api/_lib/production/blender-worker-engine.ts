/**
 * PE-3: Blender Worker Engine (mocked) — isolated worker lifecycle.
 */
import { validateProductionSpec, validateArtifactManifest, ENGINE_REGISTRY, type ProductionSpecification, type ArtifactManifest, type ValidationError } from "./production-spec.js"

export type BlenderJobStatus = "queued" | "claimed" | "rendering" | "uploading" | "succeeded" | "failed" | "cancelled" | "timed-out"
export type BlenderJob = { id: string; specId: string; projectId: string; workspaceId: string; status: BlenderJobStatus; progress: number; claimedAt: number | null; heartbeatAt: number | null; timeoutMs: number; retryCount: number; maxRetries: number; error?: { code: string; message: string }; manifest?: ArtifactManifest; submittedAt: number; finalizedAt: number | null }

function mockSha256(input: string): string { let h1 = 0x811c9dc5; let h2 = 0xcbf29ce4; for (let i = 0; i < input.length; i += 1) { h1 ^= input.charCodeAt(i); h1 = Math.imul(h1, 0x01000193); h2 ^= input.charCodeAt(i) + 7; h2 = Math.imul(h2, 0x01000193) } return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).repeat(4).slice(0, 64) }

export class BlenderWorkerEngine {
  private engineId = ENGINE_REGISTRY["blender"]
  private queue: BlenderJob[] = []
  private now: () => number

  constructor(options: { now?: () => number; failNextClaim?: boolean } = {}) { this.now = options.now ?? (() => Date.now()); if (options.failNextClaim) this.failNextClaim = true }
  private failNextClaim = false

  getEngineDescriptor() { return this.engineId }

  submit(spec: ProductionSpecification, timeoutMs = 120000): BlenderJob {
    const validation = validateProductionSpec(spec)
    if (!validation.ok || spec.engineId !== "blender") return this.failedJob(spec, validation.ok ? "engine-mismatch" : "validation", timeoutMs)
    const now = this.now()
    const job: BlenderJob = { id: `blender-${spec.id}-${now}`, specId: spec.id, projectId: spec.projectId, workspaceId: spec.workspaceId, status: "queued", progress: 0, claimedAt: null, heartbeatAt: null, timeoutMs, retryCount: 0, maxRetries: 2, submittedAt: now, finalizedAt: null }
    this.queue.push(job)
    return job
  }

  claim(): BlenderJob | null {
    const job = this.queue.find(j => j.status === "queued")
    if (!job) return null
    const now = this.now()
    job.status = "claimed"; job.claimedAt = now; job.heartbeatAt = now
    if (this.failNextClaim) { this.failNextClaim = false; job.status = "failed"; job.error = { code: "simulated-failure", message: "Mocked failure" }; job.finalizedAt = now; return job }
    return job
  }

  heartbeat(jobId: string, progress: number): BlenderJob | null { const job = this.queue.find(j => j.id === jobId); if (!job) return null; job.heartbeatAt = this.now(); job.progress = Math.max(0, Math.min(100, progress)); if (job.status === "claimed") job.status = "rendering"; return job }
  timeout(jobId: string): BlenderJob | null { const job = this.queue.find(j => j.id === jobId); if (!job) return null; job.status = "timed-out"; job.error = { code: "timeout", message: `Worker exceeded ${job.timeoutMs}ms timeout` }; job.finalizedAt = this.now(); return job }
  retry(jobId: string): BlenderJob | null { const job = this.queue.find(j => j.id === jobId); if (!job || job.retryCount >= job.maxRetries || (job.status !== "failed" && job.status !== "timed-out")) return job ?? null; job.retryCount += 1; job.status = "queued"; job.progress = 0; job.claimedAt = null; job.heartbeatAt = null; job.error = undefined; return job }
  cancel(jobId: string): BlenderJob | null { const job = this.queue.find(j => j.id === jobId); if (!job || job.status === "succeeded" || job.status === "cancelled") return job ?? null; job.status = "cancelled"; job.finalizedAt = this.now(); return job }

  succeed(jobId: string, manifest: ArtifactManifest): BlenderJob | null {
    const job = this.queue.find(j => j.id === jobId)
    if (!job) return null
    const manifestValidation = validateArtifactManifest(manifest)
    if (!manifestValidation.ok) { job.status = "failed"; job.error = { code: "manifest-invalid", message: manifestValidation.errors.map(e => e.message).join("; ") }; job.finalizedAt = this.now(); return job }
    const presentKinds = new Set(manifest.artifacts.map(a => a.kind))
    const missing = manifest.requiredArtifactKinds.filter(k => !presentKinds.has(k))
    if (missing.length > 0) { job.status = "failed"; job.error = { code: "missing-artifacts", message: `Missing required artifacts: ${missing.join(", ")}` }; job.finalizedAt = this.now(); return job }
    job.status = "succeeded"; job.progress = 100; job.manifest = manifest; job.finalizedAt = this.now(); return job
  }

  cleanup(jobId: string): BlenderJob | null { const job = this.queue.find(j => j.id === jobId); if (!job) return null; if (job.status !== "succeeded") job.manifest = undefined; return job }
  healthCheck(): { ok: boolean; queueDepth: number; activeJobs: number } { return { ok: true, queueDepth: this.queue.filter(j => j.status === "queued").length, activeJobs: this.queue.filter(j => j.status === "claimed" || j.status === "rendering").length } }
  getJob(jobId: string): BlenderJob | null { return this.queue.find(j => j.id === jobId) ?? null }
  listByWorkspace(workspaceId: string): BlenderJob[] { return this.queue.filter(j => j.workspaceId === workspaceId) }
  buildManifest(spec: ProductionSpecification): ArtifactManifest { return { specId: spec.id, engineId: "blender", artifacts: [{ id: `${spec.id}-mp4`, kind: "mp4", mimeType: "video/mp4", sizeBytes: Math.ceil(spec.renderSettings.width * spec.renderSettings.height * spec.renderSettings.durationMs / 1000), sha256: mockSha256(`${spec.id}-blender-mp4-${spec.variationSeed}`), blobPath: `/workspaces/${spec.workspaceId}/renders/${spec.id}/output.mp4`, sourceRef: spec.id }], requiredArtifactKinds: ["mp4"], finalizedAt: new Date().toISOString() } }

  private failedJob(spec: ProductionSpecification, code: string, timeoutMs: number): BlenderJob {
    const now = this.now()
    return { id: `blender-${spec.id}-${now}-failed`, specId: spec.id, projectId: spec.projectId, workspaceId: spec.workspaceId, status: "failed", progress: 0, claimedAt: null, heartbeatAt: null, timeoutMs, retryCount: 0, maxRetries: 0, error: { code, message: "Validation failed" }, submittedAt: now, finalizedAt: now }
  }
}
