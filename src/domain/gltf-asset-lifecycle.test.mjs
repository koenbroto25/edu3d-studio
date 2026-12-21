import test from "node:test"
import assert from "node:assert/strict"
import * as THREE from "three"
import { loadGltfAsset } from "./gltf-asset-lifecycle.ts"

test("disposes a GLTF scene that finishes parsing after the renderer unmounts", async () => {
  const controller = new AbortController()
  const root = new THREE.Group()
  const geometry = new THREE.BoxGeometry()
  const texture = new THREE.Texture()
  const material = new THREE.MeshStandardMaterial({ map: texture })
  root.add(new THREE.Mesh(geometry, material))
  let disposeCount = 0
  geometry.dispose = () => { disposeCount += 1 }
  material.dispose = () => { disposeCount += 1 }
  texture.dispose = () => { disposeCount += 1 }
  let finishParse
  let active = true
  let loaded = 0
  let errors = 0
  const pending = loadGltfAsset({ assetId: "asset-late", signal: controller.signal, isActive: () => active,
    fetchAsset: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }),
    parse: (_bytes, _path, onLoad) => { finishParse = onLoad },
    onLoaded: () => { loaded += 1 }, onError: () => { errors += 1 }
  })
  await new Promise(resolve => setImmediate(resolve))
  active = false
  finishParse({ scene: root })
  await pending
  assert.equal(loaded, 0)
  assert.equal(errors, 0)
  assert.equal(disposeCount, 3)
})

test("aborts an in-flight GLTF fetch on unmount without surfacing a false asset error", async () => {
  const controller = new AbortController()
  let active = true
  let errors = 0
  const pending = loadGltfAsset({ assetId: "asset-abort", signal: controller.signal, isActive: () => active,
    fetchAsset: (_url, options) => new Promise((_resolve, reject) => { options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true }) }),
    parse: () => { throw new Error("parse must not run") }, onLoaded: () => {}, onError: () => { errors += 1 }
  })
  active = false
  controller.abort()
  await pending
  assert.equal(errors, 0)
})
