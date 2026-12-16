/**
 * PE-4: Hybrid Engine — routes spec across multiple sub-engines.
 */
import { validateProductionSpec, type ProductionSpecification, type ArtifactManifest, type ArtifactManifestEntry, type ValidationError } from "./production-spec.js"
import { MotionGraphicsEngine } from "./motion-graphics-engine.js"
import { ThreejsEngine } from "./threejs-engine.js"
import { BlenderWorkerEngine } from "./blender-worker-engine.js"

export type HybridRenderResult = { ok: boolean; specId: string; errors: ValidationError[]; manifest?: ArtifactManifest; subresults: Array<{ engineId: string; ok: boolean; error?: string }> }

export class HybridEngine {
  private motion = new MotionGraphicsEngine()
  private threejs = new ThreejsEngine()
  private blender = new BlenderWorkerEngine()

  render(spec: ProductionSpecification): HybridRenderResult {
    const validation = validateProductionSpec(spec)
    if (!validation.ok) return { ok: false, specId: spec.id, errors: validation.errors, subresults: [] }
    if (spec.engineId !== "hybrid") return { ok: false, specId: spec.id, errors: [{ code: "engine-mismatch", message: `Hybrid engine received spec for ${spec.engineId}`, path: "$.engineId" }], subresults: [] }
    const hasTextOrShapes = spec.scene.nodes.some(n => n.type === "text" || n.type === "shape")
    const has3d = spec.scene.nodes.some(n => n.type === "mesh" || n.type === "gltf-model")
    const wantsMp4 = spec.renderSettings.format === "mp4"
    const wantsHtml = spec.renderSettings.format === "html"
    const subresults: Array<{ engineId: string; ok: boolean; error?: string }> = []
    const allArtifacts: ArtifactManifestEntry[] = []
    const allRequiredKinds: Array<ArtifactManifestEntry["kind"]> = []

    if (hasTextOrShapes) {
      const result = this.motion.render({ ...spec, engineId: "motion-graphics" })
      subresults.push({ engineId: "motion-graphics", ok: result.ok, error: result.errors[0]?.message })
      if (result.ok && result.manifest) { allArtifacts.push(...result.manifest.artifacts); allRequiredKinds.push(...result.manifest.requiredArtifactKinds) }
    }
    if (has3d && wantsHtml) {
      const result = this.threejs.render({ ...spec, engineId: "threejs" })
      subresults.push({ engineId: "threejs", ok: result.ok, error: result.errors[0]?.message })
      if (result.ok && result.manifest) { allArtifacts.push(...result.manifest.artifacts); allRequiredKinds.push(...result.manifest.requiredArtifactKinds) }
    }
    if (has3d && wantsMp4) {
      const subSpec = { ...spec, engineId: "blender" as const }
      const job = this.blender.submit(subSpec)
      if (job.status === "queued") {
        const claimed = this.blender.claim()
        if (claimed && claimed.status === "claimed") {
          const manifest = this.blender.buildManifest(subSpec)
          const succeeded = this.blender.succeed(claimed.id, manifest)
          if (succeeded && succeeded.status === "succeeded" && succeeded.manifest) { allArtifacts.push(...succeeded.manifest.artifacts); allRequiredKinds.push(...succeeded.manifest.requiredArtifactKinds); subresults.push({ engineId: "blender", ok: true }) }
          else subresults.push({ engineId: "blender", ok: false, error: succeeded?.error?.message })
        } else subresults.push({ engineId: "blender", ok: false, error: claimed?.error?.message ?? "claim failed" })
      } else subresults.push({ engineId: "blender", ok: false, error: job.error?.message })
    }
    const manifest: ArtifactManifest = { specId: spec.id, engineId: "hybrid", artifacts: allArtifacts, requiredArtifactKinds: Array.from(new Set(allRequiredKinds)), finalizedAt: new Date().toISOString() }
    return { ok: subresults.every(s => s.ok), specId: spec.id, errors: [], manifest, subresults }
  }
}
