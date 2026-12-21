/**
 * Controlled WebGL context-loss / restore state machine for the scene canvas.
 *
 * three.js r182 already rebuilds the GPU context itself: WebGLRenderer listens
 * for `webglcontextlost` / `webglcontextrestored` on the canvas and re-runs
 * `initGLContext()` on restore, and `render()` no-ops while the context is
 * lost. What the application must still own:
 *
 * 1. preventDefault on the loss event so the browser may restore the context.
 * 2. Suspend the render loop while the context is dead instead of ticking a
 *    lost context.
 * 3. Resume the loop exactly once per restore cycle (setAnimationLoop replaces
 *    the previous callback, so no duplicate loops are created).
 * 4. Force material/texture re-uploads after restore so no program or texture
 *    keeps a stale "already uploaded" bookkeeping flag.
 * 5. Resize the backing store once after restore.
 * 6. Guard against spurious restore events without a preceding loss, and
 *    against duplicated suspend/resume cycles.
 *
 * The controller takes injectable doubles for renderer and scene so the full
 * lost/restored lifecycle can be verified with Node tests without a browser.
 */

export interface WebGLRestoreRendererLike {
  resetState?: () => void
  setSize: (width: number, height: number) => void
  setAnimationLoop: (callback: (() => void) | null) => void
}

export interface WebGLRestoreSceneLike {
  traverse(callback: (object: unknown) => void): void
}

export interface WebGLContextRestoreOptions {
  renderer: WebGLRestoreRendererLike
  scene: WebGLRestoreSceneLike
  /** Stop the application render loop; called at most once per loss event. */
  suspendLoop: () => void
  /** Restart the same render loop; called at most once per restore cycle. */
  resumeLoop: () => void
  /** Re-apply viewport size after restore (renderer.setSize + camera aspect). */
  resize: () => void
  onStatus: (message: string) => void
  /** Observability hook fired after each completed restore cycle. */
  onRestoreCycle?: (restoreCount: number) => void
}

interface MaterialRecord {
  needsUpdate: boolean
}

function flagMaterialAndTextures(material: unknown): boolean {
  if (!material || typeof material !== "object") return false
  const record = material as Record<string, unknown> & MaterialRecord
  if (!("needsUpdate" in record)) return false

  // Shader uniforms and custom material metadata may nest textures in arrays,
  // structs, or cyclic objects. Traverse the complete material value graph,
  // while treating Texture objects as leaves to avoid walking GPU internals.
  const visited = new Set<object>()
  const markTextures = (value: unknown): void => {
    if (!value || typeof value !== "object") return
    const candidate = value as { isTexture?: unknown; needsUpdate?: boolean }
    if (candidate.isTexture === true) {
      candidate.needsUpdate = true
      return
    }
    if (visited.has(value)) return
    visited.add(value)
    if (Array.isArray(value)) {
      for (const entry of value) markTextures(entry)
      return
    }
    for (const nested of Object.values(value)) markTextures(nested)
  }

  record.needsUpdate = true
  for (const value of Object.values(record)) markTextures(value)
  return true
}

export function createWebGLContextRestoreController(options: WebGLContextRestoreOptions) {
  const { renderer, scene, suspendLoop, resumeLoop, resize, onStatus, onRestoreCycle } = options
  let awaitingRestore = false
  let suspended = false
  let restoreCount = 0

  const restoreSceneResources = () => {
    scene.traverse(object => {
      if (!object || typeof object !== "object") return
      const material = (object as { material?: unknown }).material
      if (!material) return
      if (Array.isArray(material)) {
        for (const entry of material) flagMaterialAndTextures(entry)
        return
      }
      flagMaterialAndTextures(material)
    })
  }

  const handleContextLost = (event: Event) => {
    event.preventDefault()
    if (awaitingRestore) return
    awaitingRestore = true
    if (!suspended) {
      suspended = true
      suspendLoop()
    }
    onStatus("Konteks WebGL terputus. Menunggu pemulihan browser…")
  }

  const handleContextRestored = () => {
    if (!awaitingRestore) return
    awaitingRestore = false
    restoreCount += 1
    if (typeof renderer.resetState === "function") renderer.resetState()
    restoreSceneResources()
    resize()
    if (suspended) {
      suspended = false
      resumeLoop()
    }
    onStatus("WebGL pulih.")
    onRestoreCycle?.(restoreCount)
  }

  return {
    handleContextLost,
    handleContextRestored,
    isAwaitingRestore: () => awaitingRestore,
    getRestoreCount: () => restoreCount
  }
}
