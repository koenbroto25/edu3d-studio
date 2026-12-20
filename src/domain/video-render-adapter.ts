import { manifestToRenderScenes, type VideoSceneProps } from "./manifest-to-render-scenes.js"
import { type ProjectManifest } from "./project-manifest.js"

export interface VideoRenderRequest {
  projectId: string
  manifestRevision: number
  idempotencyKey: string
  scenes: VideoSceneProps[]
}
export interface VideoRenderResult {
  projectId: string
  manifestRevision: number
  idempotencyKey: string
  artifactUri: string
  checksum: string
  contentType: "video/mp4"
  durationMs: number
}
export interface VideoRenderAdapter {
  render(request: VideoRenderRequest): Promise<VideoRenderResult>
}
export interface RemotionRendererPort {
  renderMedia(request: VideoRenderRequest): Promise<VideoRenderResult>
}

function validateRenderRequest(request: VideoRenderRequest): void {
  if (!request || typeof request.projectId !== "string" || !request.projectId.trim()
    || !Number.isInteger(request.manifestRevision) || request.manifestRevision < 1
    || request.idempotencyKey !== request.projectId + ":revision:" + request.manifestRevision
    || !Array.isArray(request.scenes) || request.scenes.length < 1 || request.scenes.length > 100) {
    throw new Error("Permintaan render harus terikat pada project, revision, idempotency key dan 1–100 cue.")
  }
  const cueIds = new Set<string>()
  const sequenceIndexes = new Set<number>()
  for (const scene of request.scenes) {
    if (!scene || scene.projectId !== request.projectId || scene.manifestRevision !== request.manifestRevision
      || typeof scene.cueId !== "string" || !scene.cueId.trim()
      || !Number.isInteger(scene.sequenceIndex) || scene.sequenceIndex < 0
      || !Number.isInteger(scene.startMs) || scene.startMs < 0
      || !Number.isInteger(scene.durationMs) || scene.durationMs < 1
      || typeof scene.sceneId !== "string" || !scene.sceneId.trim()
      || !Array.isArray(scene.elements)) {
      throw new Error("Cue render tidak valid atau tidak terikat pada project/revision yang diminta.")
    }
    if (cueIds.has(scene.cueId) || sequenceIndexes.has(scene.sequenceIndex)) {
      throw new Error("Cue ID dan sequenceIndex harus unik dalam satu permintaan render.")
    }
    cueIds.add(scene.cueId)
    sequenceIndexes.add(scene.sequenceIndex)
  }
}

function isValidArtifactUri(value: string): boolean {
  const normalized = value.toLowerCase()
  if (value.length > 2048 || (!normalized.startsWith("private://") && !normalized.startsWith("https://"))) return false
  try {
    const parsed = new URL(value)
    const privateUri = parsed.protocol === "private:"
    if ((!privateUri && parsed.protocol !== "https:")
      || !parsed.hostname
      || parsed.username || parsed.password
      || parsed.hash
      || !parsed.pathname.toLowerCase().endsWith(".mp4")) return false
    return true
  } catch {
    return false
  }
}

function validateRenderResult(value: VideoRenderResult, request: VideoRenderRequest): VideoRenderResult {
  if (!value || typeof value !== "object"
    || value.projectId !== request.projectId
    || value.manifestRevision !== request.manifestRevision
    || value.idempotencyKey !== request.idempotencyKey
    || typeof value.artifactUri !== "string" || !/^(private|https):\/\//i.test(value.artifactUri)
    || value.artifactUri.length > 2048
    || typeof value.checksum !== "string" || !/^sha256:[a-f0-9]{64}$/i.test(value.checksum)
    || value.contentType !== "video/mp4"
    || !Number.isInteger(value.durationMs) || value.durationMs <= 0 || value.durationMs > 86_400_000) {
    throw new Error("Hasil render tidak memenuhi kontrak artefak MP4 yang terikat pada project/revision (URI privat/HTTPS, SHA-256, tipe konten, durasi).")
  }
  return value
}

export class RemotionRenderAdapter implements VideoRenderAdapter {
  private readonly renderer: RemotionRendererPort

  constructor(renderer: RemotionRendererPort) {
    this.renderer = renderer
  }

  async render(request: VideoRenderRequest): Promise<VideoRenderResult> {
    validateRenderRequest(request)
    return validateRenderResult(await this.renderer.renderMedia(request), request)
  }
}

export function createVideoRenderService(adapter: VideoRenderAdapter) {
  return {
    renderManifest(manifest: ProjectManifest): Promise<VideoRenderResult> {
      const scenes = manifestToRenderScenes(manifest)
      const idempotencyKey = manifest.project.id + ":revision:" + manifest.revision
      return adapter.render({
        projectId: manifest.project.id,
        manifestRevision: manifest.revision,
        idempotencyKey,
        scenes
      })
    }
  }
}
