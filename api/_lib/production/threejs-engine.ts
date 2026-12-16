/**
 * PE-2: Three.js Engine — interactive HTML + PNG sequence.
 */
import { validateProductionSpec, validateArtifactManifest, ENGINE_REGISTRY, type ProductionSpecification, type ArtifactManifest, type ArtifactManifestEntry, type ValidationError } from "./production-spec.js"

export type ThreejsRenderResult = { ok: boolean; specId: string; manifest?: ArtifactManifest; errors: ValidationError[]; html?: string; imageSequence?: Array<{ index: number; path: string }>; sceneValidation: { nodes: number; cameras: number; assets: number; cycles: string[] } }

function mockSha256(input: string): string { let h1 = 0x811c9dc5; let h2 = 0xcbf29ce4; for (let i = 0; i < input.length; i += 1) { h1 ^= input.charCodeAt(i); h1 = Math.imul(h1, 0x01000193); h2 ^= input.charCodeAt(i) + 7; h2 = Math.imul(h2, 0x01000193) } return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).repeat(4).slice(0, 64) }
function escapeHtml(input: string): string { return input.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] ?? c)) }

export class ThreejsEngine {
  private engineId = ENGINE_REGISTRY["threejs"]
  getEngineDescriptor() { return this.engineId }

  render(spec: ProductionSpecification): ThreejsRenderResult {
    const validation = validateProductionSpec(spec)
    if (!validation.ok) return { ok: false, specId: spec.id, errors: validation.errors, sceneValidation: { nodes: 0, cameras: 0, assets: 0, cycles: [] } }
    if (spec.engineId !== "threejs") return { ok: false, specId: spec.id, errors: [{ code: "engine-mismatch", message: `Three.js engine received spec for ${spec.engineId}`, path: "$.engineId" }], sceneValidation: { nodes: 0, cameras: 0, assets: 0, cycles: [] } }
    const sceneValidation = this.validateSceneGraph(spec)
    if (sceneValidation.cycles.length > 0) return { ok: false, specId: spec.id, errors: sceneValidation.cycles.map(c => ({ code: "scene-invalid" as const, message: `scene graph cycle: ${c}`, path: "$.scene.nodes" })), sceneValidation }
    const manifest = this.buildArtifactManifest(spec)
    const manifestValidation = validateArtifactManifest(manifest)
    if (!manifestValidation.ok) return { ok: false, specId: spec.id, errors: manifestValidation.errors, sceneValidation }
    const result: ThreejsRenderResult = { ok: true, specId: spec.id, manifest, errors: [], sceneValidation }
    if (spec.renderSettings.format === "html") result.html = this.buildInteractiveHtml(spec)
    else if (spec.renderSettings.format === "png-sequence") result.imageSequence = this.buildImageSequence(spec)
    return result
  }

  private validateSceneGraph(spec: ProductionSpecification): { nodes: number; cameras: number; assets: number; cycles: string[] } {
    const cycles: string[] = []; const nodes = spec.scene.nodes
    const visited = new Set<string>(); const stack = new Set<string>()
    const nodeMap = new Map(nodes.map(n => [n.id, n]))
    function dfs(nodeId: string, path: string[]): void {
      if (stack.has(nodeId)) { cycles.push([...path, nodeId].join(" -> ")); return }
      if (visited.has(nodeId)) return
      visited.add(nodeId); stack.add(nodeId)
      const node = nodeMap.get(nodeId)
      if (node?.parentId) dfs(node.parentId, [...path, nodeId])
      stack.delete(nodeId)
    }
    for (const node of nodes) dfs(node.id, [])
    const referencedAssets = new Set<string>()
    for (const node of nodes) if (node.type === "gltf-model" && node.assetRef) referencedAssets.add(node.assetRef)
    for (const ref of referencedAssets) if (!spec.assets.find(a => a.id === ref)) cycles.push(`missing asset ref: ${ref}`)
    return { nodes: nodes.length, cameras: spec.scene.cameras.length, assets: referencedAssets.size, cycles }
  }

  private buildInteractiveHtml(spec: ProductionSpecification): string {
    const sceneJson = JSON.stringify(spec.scene, null, 2)
    return `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>${escapeHtml(spec.title)}</title>\n</head>\n<body>\n  <div id="viewport" role="img" aria-label="${escapeHtml(spec.learningObjective)}"></div>\n  <script type="application/json" id="scene-manifest">${sceneJson}</script>\n  <script type="module">\n    import * as THREE from "../vendor/three.module.js";\n    const sceneData = JSON.parse(document.getElementById("scene-manifest").textContent);\n    const viewport = document.getElementById("viewport");\n    const scene = new THREE.Scene();\n    scene.background = new THREE.Color(sceneData.background);\n    const camera = sceneData.cameras.find(c => c.id === sceneData.activeCameraId) || sceneData.cameras[0];\n    const cam = new THREE.PerspectiveCamera(camera.fov || 60, 1, camera.near, camera.far);\n    cam.position.fromArray(camera.position);\n    cam.lookAt(camera.lookAt[0], camera.lookAt[1], camera.lookAt[2]);\n    const renderer = new THREE.WebGLRenderer({ antialias: true });\n    viewport.appendChild(renderer.domElement);\n    renderer.setAnimationLoop(() => renderer.render(scene, cam));\n  </script>\n</body>\n</html>`
  }

  private buildImageSequence(spec: ProductionSpecification): Array<{ index: number; path: string }> {
    const fps = spec.renderSettings.framesPerSecond
    const totalFrames = Math.ceil(spec.renderSettings.durationMs / (1000 / fps))
    return Array.from({ length: totalFrames }, (_, i) => ({ index: i, path: `/workspaces/${spec.workspaceId}/renders/${spec.id}/frames/frame-${String(i).padStart(6, "0")}.png` }))
  }

  private buildArtifactManifest(spec: ProductionSpecification): ArtifactManifest {
    const entries: ArtifactManifestEntry[] = []
    if (spec.renderSettings.format === "html") {
      entries.push({ id: `${spec.id}-html`, kind: "html", mimeType: "text/html", sizeBytes: Math.ceil(spec.scene.nodes.length * 256 + 2048), sha256: mockSha256(`${spec.id}-html-${spec.variationSeed}`), blobPath: `/workspaces/${spec.workspaceId}/renders/${spec.id}/index.html`, sourceRef: spec.id })
      entries.push({ id: `${spec.id}-scene-json`, kind: "json", mimeType: "application/json", sizeBytes: Math.ceil(JSON.stringify(spec.scene).length), sha256: mockSha256(`${spec.id}-scene-${spec.variationSeed}`), blobPath: `/workspaces/${spec.workspaceId}/renders/${spec.id}/scene.json`, sourceRef: spec.id })
    } else if (spec.renderSettings.format === "png-sequence") {
      const seq = this.buildImageSequence(spec)
      for (const frame of seq) entries.push({ id: `${spec.id}-frame-${frame.index}`, kind: "png", mimeType: "image/png", sizeBytes: Math.ceil(spec.renderSettings.width * spec.renderSettings.height * 4), sha256: mockSha256(`${spec.id}-frame-${frame.index}-${spec.variationSeed}`), blobPath: frame.path, sourceRef: spec.id })
    }
    const requiredKinds: Array<ArtifactManifestEntry["kind"]> = spec.renderSettings.format === "html" ? ["html"] : ["png"]
    return { specId: spec.id, engineId: "threejs", artifacts: entries, requiredArtifactKinds: requiredKinds, finalizedAt: new Date().toISOString() }
  }
}
