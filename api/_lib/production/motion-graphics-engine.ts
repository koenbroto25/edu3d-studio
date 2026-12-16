/**
 * PE-1: Motion Graphics Engine — 2D animations, timeline-driven.
 */
import { validateProductionSpec, validateArtifactManifest, ENGINE_REGISTRY, type ProductionSpecification, type ArtifactManifest, type ArtifactManifestEntry, type TimelineClip, type ValidationError } from "./production-spec.js"

export type MotionFrame = { index: number; timeMs: number; activeClips: Array<{ clipId: string; sourceRef: string; transitionIn?: string; transitionOut?: string }>; textOverlays: Array<{ text: string; x: number; y: number; fontSize: number; opacity: number }>; shapes: Array<{ kind: string; x: number; y: number; w: number; h: number; color: string; opacity: number }>; background: string }
export type MotionGraphicsRenderResult = { ok: boolean; specId: string; manifest?: ArtifactManifest; errors: ValidationError[]; framePlan: MotionFrame[]; renderDurationMs: number }

function mockSha256(input: string): string { let h1 = 0x811c9dc5; let h2 = 0xcbf29ce4; for (let i = 0; i < input.length; i += 1) { h1 ^= input.charCodeAt(i); h1 = Math.imul(h1, 0x01000193); h2 ^= input.charCodeAt(i) + 7; h2 = Math.imul(h2, 0x01000193) } return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).repeat(4).slice(0, 64) }

export class MotionGraphicsEngine {
  private engineId = ENGINE_REGISTRY["motion-graphics"]
  getEngineDescriptor() { return this.engineId }

  render(spec: ProductionSpecification): MotionGraphicsRenderResult {
    const validation = validateProductionSpec(spec)
    if (!validation.ok) return { ok: false, specId: spec.id, errors: validation.errors, framePlan: [], renderDurationMs: 0 }
    if (spec.engineId !== "motion-graphics") return { ok: false, specId: spec.id, errors: [{ code: "engine-mismatch", message: `Motion Graphics engine received spec for ${spec.engineId}`, path: "$.engineId" }], framePlan: [], renderDurationMs: 0 }
    const framePlan = this.buildFramePlan(spec)
    const manifest = this.buildArtifactManifest(spec, framePlan)
    const manifestValidation = validateArtifactManifest(manifest)
    if (!manifestValidation.ok) return { ok: false, specId: spec.id, errors: manifestValidation.errors, framePlan, renderDurationMs: 0 }
    return { ok: true, specId: spec.id, manifest, errors: [], framePlan, renderDurationMs: framePlan.length * (1000 / spec.renderSettings.framesPerSecond) }
  }

  private buildFramePlan(spec: ProductionSpecification): MotionFrame[] {
    const fps = spec.renderSettings.framesPerSecond
    const totalFrames = Math.ceil(spec.renderSettings.durationMs / (1000 / fps))
    const frames: MotionFrame[] = []
    for (let i = 0; i < totalFrames; i += 1) {
      const timeMs = i * (1000 / fps)
      const activeClips = spec.timeline.clips.filter(c => timeMs >= c.startMs && timeMs < c.startMs + c.durationMs)
      const textOverlays: Array<{ text: string; x: number; y: number; fontSize: number; opacity: number }> = []
      for (const node of spec.scene.nodes) {
        if (node.type !== "text") continue
        const text = String(node.properties?.text ?? "")
        if (!text) continue
        const opacity = node.properties?.fadeInMs ? Math.min(1, timeMs / Number(node.properties.fadeInMs)) : 1
        textOverlays.push({ text, x: node.position?.[0] ?? 50, y: node.position?.[1] ?? 50, fontSize: Number(node.properties?.fontSize ?? 24), opacity })
      }
      frames.push({ index: i, timeMs, activeClips: activeClips.map(c => ({ clipId: c.id, sourceRef: c.sourceRef, transitionIn: c.transitionIn, transitionOut: c.transitionOut })), textOverlays, shapes: [], background: spec.scene.background })
    }
    return frames
  }

  private buildArtifactManifest(spec: ProductionSpecification, framePlan: MotionFrame[]): ArtifactManifest {
    const entries: ArtifactManifestEntry[] = [
      { id: `${spec.id}-mp4`, kind: "mp4", mimeType: "video/mp4", sizeBytes: Math.ceil(framePlan.length * 1024), sha256: mockSha256(`${spec.id}-mp4-${spec.variationSeed}`), blobPath: `/workspaces/${spec.workspaceId}/renders/${spec.id}/output.mp4`, sourceRef: spec.id },
      { id: `${spec.id}-srt`, kind: "srt", mimeType: "application/x-subrip", sizeBytes: Math.ceil(framePlan.length * 32), sha256: mockSha256(`${spec.id}-srt-${spec.variationSeed}`), blobPath: `/workspaces/${spec.workspaceId}/renders/${spec.id}/captions.srt`, sourceRef: spec.id }
    ]
    if (spec.assets.some(a => a.kind === "audio")) entries.push({ id: `${spec.id}-wav`, kind: "wav", mimeType: "audio/wav", sizeBytes: Math.ceil(spec.renderSettings.durationMs * 96), sha256: mockSha256(`${spec.id}-wav-${spec.variationSeed}`), blobPath: `/workspaces/${spec.workspaceId}/renders/${spec.id}/audio.wav`, sourceRef: spec.id })
    return { specId: spec.id, engineId: "motion-graphics", artifacts: entries, requiredArtifactKinds: ["mp4", "srt"], finalizedAt: new Date().toISOString() }
  }
}
