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

test("disposes line, points and sprite resources including nested uniform textures",()=>{
 const root=new THREE.Group(),lineGeometry=new THREE.BufferGeometry(),pointsGeometry=new THREE.BufferGeometry(),lineTexture=new THREE.Texture(),spriteTexture=new THREE.Texture();
 const lineMaterial=new THREE.LineBasicMaterial(),pointsMaterial=new THREE.PointsMaterial(),spriteMaterial=new THREE.SpriteMaterial({map:spriteTexture});lineMaterial.userData={nested:{uniforms:[lineTexture]}};
 root.add(new THREE.Line(lineGeometry,lineMaterial));root.add(new THREE.Points(pointsGeometry,pointsMaterial));root.add(new THREE.Sprite(spriteMaterial));
 const disposed={geometry:0,material:0,texture:0};
 for(const g of [lineGeometry,pointsGeometry])g.dispose=()=>{disposed.geometry++;};
 for(const m of [lineMaterial,pointsMaterial,spriteMaterial])m.dispose=()=>{disposed.material++;};
 for(const t of [lineTexture,spriteTexture])t.dispose=()=>{disposed.texture++;};
 disposeObjectResources(root);assert.deepEqual(disposed,{geometry:2,material:3,texture:2});
});

test("disposes shader-uniform textures once across shared and cyclic metadata", () => {
  const root = new THREE.Group()
  const texture = new THREE.Texture()
  const material = new THREE.ShaderMaterial({ uniforms: { uDiffuse: { value: texture }, uArray: { value: [texture] } } })
  const cyclic = { nested: { texture } }
  cyclic.nested.parent = cyclic
  material.userData = cyclic
  root.add(new THREE.Mesh(new THREE.BufferGeometry(), material))
  root.add(new THREE.Mesh(new THREE.BufferGeometry(), material))
  let textureDisposals = 0
  let materialDisposals = 0
  texture.dispose = () => { textureDisposals += 1 }
  material.dispose = () => { materialDisposals += 1 }
  disposeObjectResources(root)
  assert.equal(materialDisposals, 1)
  assert.equal(textureDisposals, 1)
})
