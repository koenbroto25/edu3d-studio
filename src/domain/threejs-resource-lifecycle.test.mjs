import test from "node:test"
import assert from "node:assert/strict"
import * as THREE from "three"
import { disposeObjectResources } from "./threejs-resource-lifecycle.ts"

test("disposes nested GLTF mesh geometry, material and texture resources", () => {
  const root = new THREE.Group()
  const nested = new THREE.Group()
  const geometry = new THREE.BoxGeometry()
  const texture = new THREE.Texture()
  const material = new THREE.MeshStandardMaterial({ map: texture })
  nested.add(new THREE.Mesh(geometry, material))
  root.add(nested)

  const disposed = { geometry: 0, material: 0, texture: 0 }
  geometry.addEventListener("dispose", () => disposed.geometry += 1)
  material.addEventListener("dispose", () => disposed.material += 1)
  texture.addEventListener("dispose", () => disposed.texture += 1)

  disposeObjectResources(root)

  assert.deepEqual(disposed, { geometry: 1, material: 1, texture: 1 })
})

test("disposes shared resources only once when multiple meshes reference them", () => {
  const root = new THREE.Group()
  const geometry = new THREE.SphereGeometry()
  const texture = new THREE.Texture()
  const material = new THREE.MeshStandardMaterial({ map: texture })
  root.add(new THREE.Mesh(geometry, material))
  root.add(new THREE.Mesh(geometry, material))

  const disposed = { geometry: 0, material: 0, texture: 0 }
  geometry.addEventListener("dispose", () => disposed.geometry += 1)
  material.addEventListener("dispose", () => disposed.material += 1)
  texture.addEventListener("dispose", () => disposed.texture += 1)

  disposeObjectResources(root)

  assert.deepEqual(disposed, { geometry: 1, material: 1, texture: 1 })
})
