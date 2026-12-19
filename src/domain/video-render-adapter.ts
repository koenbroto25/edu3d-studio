import { manifestToRenderScenes, type VideoSceneProps } from "./manifest-to-render-scenes.js"
import { type ProjectManifest } from "./project-manifest.js"

export interface VideoRenderRequest {
  projectId: string
  manifestRevision: number
  scenes: VideoSceneProps[]
}

export interface VideoRenderResult {
  artifactUri: string
  checksum: string
  contentType: "video/mp4"
  durationMs: number
}

export interface VideoRenderAdapter {
  render(request: VideoRenderRequest): Promise<VideoRenderResult>
}

/**
 * Narrow port implemented by the installed Remotion renderer integration.
 * Keeping the package-specific call behind this adapter prevents Remotion
 * imports from leaking into project/API call sites.
 */
export interface RemotionRendererPort {
  renderMedia(request: VideoRenderRequest): Promise<VideoRenderResult>
}

export class RemotionRenderAdapter implements VideoRenderAdapter {
  private readonly renderer: RemotionRendererPort

  constructor(renderer: RemotionRendererPort) {
    this.renderer = renderer
  }

  render(request: VideoRenderRequest): Promise<VideoRenderResult> {
    return this.renderer.renderMedia(request)
  }
}

export function createVideoRenderService(adapter: VideoRenderAdapter) {
  return {
    renderManifest(manifest: ProjectManifest): Promise<VideoRenderResult> {
      const scenes = manifestToRenderScenes(manifest)
      return adapter.render({
        projectId: manifest.project.id,
        manifestRevision: manifest.revision,
        scenes
      })
    }
  }
}
