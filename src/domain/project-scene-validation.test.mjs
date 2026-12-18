import test from "node:test"
import assert from "node:assert/strict"
import { demoThreeScene } from "../data/demo-three-scene.ts"
import { validateProjectScene } from "./project-manifest.ts"

test("accepts the checked-in demo scene before renderer allocation", () => {
  assert.deepEqual(validateProjectScene(demoThreeScene), [])
})

test("rejects malformed camera and duplicate node identifiers", () => {
  const scene = structuredClone(demoThreeScene)
  scene.camera.fov = 0
  scene.nodes.push({ ...scene.nodes[0] })
  const errors = validateProjectScene(scene)
  assert.ok(errors.some(error => error.includes("Kamera")))
  assert.ok(errors.some(error => error.includes("duplikat")))
})

test("rejects GLB nodes whose asset is not registered by the scene", () => {
  const scene = structuredClone(demoThreeScene)
  scene.nodes.push({ id: "model", name: "Model", type: "gltf-model", assetId: "missing-asset" })
  assert.ok(validateProjectScene(scene).some(error => error.includes("assetId tidak terdaftar")))
})

test("rejects missing parents and cyclic node hierarchies", () => {
  const scene = structuredClone(demoThreeScene)
  scene.nodes.push(
    { id: "orphan", name: "Orphan", type: "group", parentId: "absent" },
    { id: "cycle-a", name: "Cycle A", type: "group", parentId: "cycle-b" },
    { id: "cycle-b", name: "Cycle B", type: "group", parentId: "cycle-a" }
  )
  const errors = validateProjectScene(scene)
  assert.ok(errors.some(error => error.includes("tidak ditemukan")))
  assert.ok(errors.some(error => error.includes("cycle")))
})

test("rejects non-finite transforms and invalid primitive dimensions", () => {
  const scene = structuredClone(demoThreeScene)
  scene.nodes[2].position = [0, Number.NaN, 0]
  scene.nodes[2].radius = 0
  const errors = validateProjectScene(scene)
  assert.ok(errors.some(error => error.includes("Vector3")))
  assert.ok(errors.some(error => error.includes("harus positif")))
})
