import * as THREE from "three"

function isTexture(value: unknown): value is THREE.Texture {
  return Boolean(value && typeof value === "object" && "isTexture" in value && value.isTexture === true)
}

/**
 * Dispose GPU-backed resources reachable from a Three.js object tree.
 * Shared geometry, materials and textures are disposed once per tree.
 * This is also used for GLTF loads that finish after their owning component unmounts.
 */
export function disposeObjectResources(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()

  root.traverse(object => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return

    if (!geometries.has(mesh.geometry)) {
      geometries.add(mesh.geometry)
      mesh.geometry.dispose()
    }

    const attachedMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of attachedMaterials) {
      if (materials.has(material)) continue
      materials.add(material)
      for (const value of Object.values(material)) {
        if (!isTexture(value) || textures.has(value)) continue
        textures.add(value)
        value.dispose()
      }
      material.dispose()
    }
  })
}
