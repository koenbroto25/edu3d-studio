import { disposeObjectResources } from "./threejs-resource-lifecycle.ts"

type LoadedScene = { scene: import("three").Object3D }
type ParseGltf = (data: ArrayBuffer, path: string, onLoad: (gltf: LoadedScene) => void, onError?: (error: unknown) => void) => void
type LoadErrorStage = "fetch" | "parse"

export async function loadGltfAsset(input: {
  assetId: string
  sourceUrl?: string
  signal: AbortSignal
  isActive: () => boolean
  parse: ParseGltf
  onLoaded: (scene: import("three").Object3D) => void
  onError: (message: string, stage: LoadErrorStage) => void
  fetchAsset?: typeof fetch
}): Promise<void> {
  let stage: LoadErrorStage = "fetch"
  try {
    const fetchAsset = input.fetchAsset ?? fetch
    const response = await fetchAsset(input.sourceUrl ?? ("/api/assets?id=" + encodeURIComponent(input.assetId)), { credentials: "same-origin", cache: "no-store", signal: input.signal })
    if (!response.ok) throw new Error("Aset GLB tidak dapat dimuat.")
    const bytes = await response.arrayBuffer()
    if (!input.isActive() || input.signal.aborted) return
    stage = "parse"
    await new Promise<void>(resolve => {
      try {
        input.parse(bytes, "", gltf => {
          if (input.isActive()) input.onLoaded(gltf.scene)
          else disposeObjectResources(gltf.scene)
          resolve()
        }, error => {
          if (input.isActive()) input.onError(error instanceof Error ? error.message : String(error), "parse")
          resolve()
        })
      } catch (error) {
        if (input.isActive()) input.onError(error instanceof Error ? error.message : String(error), "parse")
        resolve()
      }
    })
  } catch (error) {
    const aborted = Boolean(error && typeof error === "object" && "name" in error && error.name === "AbortError")
    if (!input.isActive() || aborted) return
    input.onError(error instanceof Error ? error.message : "Aset GLB tidak tersedia.", stage)
  }
}
