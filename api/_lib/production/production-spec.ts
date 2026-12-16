/**
 * PE-0: Engine-neutral Production Specification.
 * The canonical contract every production engine accepts.
 */
export type EngineId = "motion-graphics" | "threejs" | "blender" | "hybrid"
export type EngineCapability = "2d-animation" | "3d-render" | "video-mp4" | "interactive-html" | "audio-mix" | "subtitle-srt" | "image-sequence" | "camera-animation" | "text-animation" | "shape-animation"

export type AssetRequirement = { id: string; kind: "image" | "audio" | "video" | "model-gltf" | "font" | "data"; mimeType: string; maxBytes: number; workspaceOwned: boolean; required: boolean }
export type RenderSettings = { width: number; height: number; framesPerSecond: number; durationMs: number; format: "mp4" | "webm" | "png-sequence" | "html"; codec: "h264" | "vp9" | "av1" | "none"; pixelFormat: "yuv420p" | "rgba" | "rgb"; audioSampleRateHz: number; audioChannels: number }
export type TimelineClip = { id: string; startMs: number; durationMs: number; trackIndex: number; sourceRef: string; transitionIn?: "fade" | "cut" | "slide" | "wipe"; transitionOut?: "fade" | "cut" | "slide" | "wipe" }
export type Timeline = { clips: TimelineClip[]; totalDurationMs: number }
export type SceneNode = { id: string; type: "group" | "mesh" | "light" | "camera" | "gltf-model" | "text" | "shape"; name: string; position?: [number, number, number]; rotation?: [number, number, number]; scale?: [number, number, number]; parentId?: string; properties?: Record<string, unknown>; assetRef?: string }
export type CameraConfiguration = { id: string; type: "perspective" | "orthographic"; fov?: number; position: [number, number, number]; lookAt: [number, number, number]; near: number; far: number; keyframes?: Array<{ timeMs: number; position: [number, number, number]; lookAt: [number, number, number] }> }
export type SceneDescription = { background: string; nodes: SceneNode[]; cameras: CameraConfiguration[]; activeCameraId: string }

export type ProductionSpecification = {
  id: string; engineId: EngineId; projectId: string; workspaceId: string; title: string;
  learningObjective: string; variationSeed: number; assets: AssetRequirement[];
  renderSettings: RenderSettings; timeline: Timeline; scene: SceneDescription;
  createdAt: string; specVersion: number
}

export type ValidationErrorCode = "missing-field" | "invalid-value" | "asset-missing" | "asset-oversize" | "asset-external-not-allowed" | "timeline-inconsistent" | "scene-invalid" | "camera-missing" | "engine-mismatch" | "duration-mismatch"
export type ValidationError = { code: ValidationErrorCode; message: string; path: string }
export type ValidationResult = { ok: boolean; errors: ValidationError[] }

export type ArtifactManifestEntry = { id: string; kind: "mp4" | "srt" | "png" | "html" | "json" | "wav" | "mp3" | "glb"; mimeType: string; sizeBytes: number; sha256: string; blobPath: string; sourceRef: string }
export type ArtifactManifest = { specId: string; engineId: EngineId; artifacts: ArtifactManifestEntry[]; requiredArtifactKinds: Array<ArtifactManifestEntry["kind"]>; finalizedAt: string }

export type EngineDescriptor = { id: EngineId; displayName: string; capabilities: EngineCapability[]; outputKinds: Array<ArtifactManifestEntry["kind"]>; consumesSpecFields: string[]; inProcess: boolean }

export const ENGINE_REGISTRY: Record<EngineId, EngineDescriptor> = {
  "motion-graphics": { id: "motion-graphics", displayName: "Motion Graphics Engine", capabilities: ["2d-animation", "text-animation", "shape-animation", "video-mp4", "audio-mix", "subtitle-srt", "camera-animation"], outputKinds: ["mp4", "srt", "png", "wav"], consumesSpecFields: ["timeline", "renderSettings", "assets"], inProcess: true },
  "threejs": { id: "threejs", displayName: "Three.js Engine", capabilities: ["3d-render", "interactive-html", "image-sequence", "camera-animation"], outputKinds: ["html", "png", "json"], consumesSpecFields: ["scene", "renderSettings", "timeline"], inProcess: true },
  "blender": { id: "blender", displayName: "Blender Worker Engine", capabilities: ["3d-render", "video-mp4", "image-sequence", "camera-animation"], outputKinds: ["mp4", "png"], consumesSpecFields: ["scene", "renderSettings", "timeline", "assets"], inProcess: false },
  "hybrid": { id: "hybrid", displayName: "Hybrid Engine (Motion + Three.js + Blender)", capabilities: ["2d-animation", "3d-render", "video-mp4", "interactive-html", "audio-mix", "subtitle-srt", "image-sequence", "camera-animation", "text-animation", "shape-animation"], outputKinds: ["mp4", "srt", "png", "html", "wav", "json"], consumesSpecFields: ["timeline", "scene", "renderSettings", "assets"], inProcess: false }
}

export function getEngine(id: EngineId): EngineDescriptor | undefined { return ENGINE_REGISTRY[id] }
export function listEngines(): EngineDescriptor[] { return Object.values(ENGINE_REGISTRY) }

const SPEC_VERSION = 1
const MAX_ASSET_BYTES_DEFAULT = 50 * 1024 * 1024

export function validateProductionSpec(spec: ProductionSpecification): ValidationResult {
  const errors: ValidationError[] = []
  if (!spec.id) errors.push({ code: "missing-field", message: "spec.id is required", path: "$.id" })
  if (!spec.projectId) errors.push({ code: "missing-field", message: "spec.projectId is required", path: "$.projectId" })
  if (!spec.workspaceId) errors.push({ code: "missing-field", message: "spec.workspaceId is required", path: "$.workspaceId" })
  if (!spec.title) errors.push({ code: "missing-field", message: "spec.title is required", path: "$.title" })
  if (!spec.learningObjective) errors.push({ code: "missing-field", message: "spec.learningObjective is required", path: "$.learningObjective" })
  if (!spec.engineId || !ENGINE_REGISTRY[spec.engineId]) errors.push({ code: "engine-mismatch", message: `spec.engineId ${spec.engineId} is not registered`, path: "$.engineId" })
  if (spec.specVersion !== SPEC_VERSION) errors.push({ code: "invalid-value", message: `spec.specVersion must be ${SPEC_VERSION}`, path: "$.specVersion" })
  const rs = spec.renderSettings
  if (rs.width <= 0 || rs.width > 7680) errors.push({ code: "invalid-value", message: `width out of range: ${rs.width}`, path: "$.renderSettings.width" })
  if (rs.height <= 0 || rs.height > 4320) errors.push({ code: "invalid-value", message: `height out of range: ${rs.height}`, path: "$.renderSettings.height" })
  if (rs.framesPerSecond <= 0 || rs.framesPerSecond > 120) errors.push({ code: "invalid-value", message: `fps out of range: ${rs.framesPerSecond}`, path: "$.renderSettings.framesPerSecond" })
  if (rs.durationMs <= 0 || rs.durationMs > 3600000) errors.push({ code: "invalid-value", message: `durationMs out of range: ${rs.durationMs}`, path: "$.renderSettings.durationMs" })
  const trackDurations = new Map<number, number>()
  for (const clip of spec.timeline.clips) {
    if (clip.durationMs <= 0) errors.push({ code: "timeline-inconsistent", message: `clip ${clip.id} has non-positive duration`, path: `$.timeline.clips[${clip.id}]` })
    if (clip.startMs < 0) errors.push({ code: "timeline-inconsistent", message: `clip ${clip.id} has negative start`, path: `$.timeline.clips[${clip.id}]` })
    trackDurations.set(clip.trackIndex, Math.max(trackDurations.get(clip.trackIndex) ?? 0, clip.startMs + clip.durationMs))
  }
  const longestTrack = Math.max(...trackDurations.values(), 0)
  if (spec.timeline.totalDurationMs < longestTrack) errors.push({ code: "timeline-inconsistent", message: `totalDurationMs ${spec.timeline.totalDurationMs} < longest track ${longestTrack}`, path: "$.timeline.totalDurationMs" })
  if (spec.renderSettings.durationMs !== spec.timeline.totalDurationMs) errors.push({ code: "duration-mismatch", message: `renderSettings.durationMs != timeline.totalDurationMs`, path: "$.renderSettings.durationMs" })
  if (spec.scene.cameras.length === 0) errors.push({ code: "camera-missing", message: "scene.cameras is empty", path: "$.scene.cameras" })
  if (!spec.scene.cameras.find(c => c.id === spec.scene.activeCameraId)) errors.push({ code: "camera-missing", message: `activeCameraId not found`, path: "$.scene.activeCameraId" })
  for (const node of spec.scene.nodes) {
    if (!node.id) errors.push({ code: "scene-invalid", message: "scene node missing id", path: "$.scene.nodes" })
    if (node.parentId && !spec.scene.nodes.find(n => n.id === node.parentId)) errors.push({ code: "scene-invalid", message: `node ${node.id} references missing parent`, path: `$.scene.nodes[${node.id}]` })
  }
  for (const asset of spec.assets) {
    if (asset.required && !asset.workspaceOwned) errors.push({ code: "asset-external-not-allowed", message: `required asset ${asset.id} must be workspace-owned`, path: `$.assets[${asset.id}]` })
    if (asset.maxBytes > MAX_ASSET_BYTES_DEFAULT) errors.push({ code: "asset-oversize", message: `asset ${asset.id} maxBytes exceeds limit`, path: `$.assets[${asset.id}]` })
  }
  return { ok: errors.length === 0, errors }
}

export function validateArtifactManifest(manifest: ArtifactManifest): ValidationResult {
  const errors: ValidationError[] = []
  const presentKinds = new Set(manifest.artifacts.map(a => a.kind))
  for (const required of manifest.requiredArtifactKinds) { if (!presentKinds.has(required)) errors.push({ code: "asset-missing", message: `required artifact kind ${required} not present`, path: "$.requiredArtifactKinds" }) }
  for (const artifact of manifest.artifacts) {
    if (!artifact.sha256 || artifact.sha256.length !== 64) errors.push({ code: "invalid-value", message: `artifact ${artifact.id} sha256 must be 64 hex chars`, path: `$.artifacts[${artifact.id}].sha256` })
    if (!artifact.blobPath.startsWith("/") || artifact.blobPath.includes("..")) errors.push({ code: "asset-external-not-allowed", message: `artifact ${artifact.id} blobPath must be workspace-owned`, path: `$.artifacts[${artifact.id}].blobPath` })
    if (artifact.sizeBytes <= 0) errors.push({ code: "invalid-value", message: `artifact ${artifact.id} sizeBytes must be positive`, path: `$.artifacts[${artifact.id}].sizeBytes` })
  }
  return { ok: errors.length === 0, errors }
}

export const PRODUCTION_SPEC_VERSION = SPEC_VERSION
