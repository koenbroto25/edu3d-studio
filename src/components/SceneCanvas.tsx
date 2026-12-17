import { useEffect, useRef } from "react"
import * as THREE from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { TransformControls } from "three/addons/controls/TransformControls.js"
import { applySceneNodeTransform, type ProjectScene, type ProjectSceneNode } from "../domain/project-manifest"
import { demoThreeScene } from "../data/demo-three-scene"

function createSceneObject(node: ProjectSceneNode): THREE.Object3D {
  if (node.type === "group" || node.type === "gltf-model") return new THREE.Group()
  if (node.type === "ambient-light") return new THREE.AmbientLight(node.color ?? "#ffffff", node.intensity ?? 1)
  if (node.type === "point-light") return new THREE.PointLight(node.color ?? "#ffffff", node.intensity ?? 1)
  if (node.type === "directional-light") return new THREE.DirectionalLight(node.color ?? "#ffffff", node.intensity ?? 1)

  let geometry: THREE.BufferGeometry
  switch (node.type) {
    case "sphere":
      geometry = new THREE.SphereGeometry(node.radius ?? 0.5, 32, 24)
      break
    case "box":
      geometry = new THREE.BoxGeometry(node.width ?? 1, node.height ?? 1, node.depth ?? 1)
      break
    case "torus":
      geometry = new THREE.TorusGeometry(node.majorRadius ?? 1, node.minorRadius ?? 0.05, 12, 96)
      break
    case "plane":
      geometry = new THREE.PlaneGeometry(node.width ?? 1, node.height ?? 1)
      break
    default:
      geometry = new THREE.SphereGeometry(0.5, 24, 16)
  }
  const material = new THREE.MeshStandardMaterial({
    color: node.color ?? "#94a3b8",
    emissive: node.emissive ?? "#000000",
    emissiveIntensity: node.emissiveIntensity ?? 1,
    roughness: node.roughness ?? 0.72,
    metalness: node.metalness ?? 0.08
  })
  return new THREE.Mesh(geometry, material)
}

export default function SceneCanvas({ sceneSpec = demoThreeScene, transformMode = "translate", selectedNodeId: selectedNodeIdProp = "", onSceneChange, onSelectionChange }: { sceneSpec?: ProjectScene; transformMode?: "translate" | "rotate" | "scale"; selectedNodeId?: string; onSceneChange?: (scene: ProjectScene) => void; onSelectionChange?: (nodeId: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const objectsRef = useRef<Map<string, THREE.Object3D>>(new Map())
  const controlsRef = useRef<TransformControls | null>(null)
  const selectedIdRef = useRef("")

  useEffect(() => {
    const el = host.current
    if (!el) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(sceneSpec.background)
    const camera = new THREE.PerspectiveCamera(sceneSpec.camera.fov, 1, 0.1, 200)
    camera.position.fromArray(sceneSpec.camera.position)
    camera.lookAt(0, 0, 0)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    } catch {
      el.textContent = "WebGL tidak tersedia pada browser ini."
      return () => { el.textContent = "" }
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.domElement.style.touchAction = "none"
    el.appendChild(renderer.domElement)
    const status = document.createElement("div")
    status.className = "scene-runtime-status"
    status.hidden = true
    el.appendChild(status)
    const onContextLost = (event: Event) => {
      event.preventDefault()
      status.textContent = "Konteks WebGL terputus. Menunggu pemulihan browser…"
      status.hidden = false
    }
    const onContextRestored = () => {
      status.textContent = "WebGL pulih."
      status.hidden = false
      window.setTimeout(() => { status.hidden = true }, 1600)
    }
    renderer.domElement.addEventListener("webglcontextlost", onContextLost)
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored)

    const world = new THREE.Group()
    scene.add(world)
    const objects = new Map<string, THREE.Object3D>()
    for (const node of sceneSpec.nodes) objects.set(node.id, createSceneObject(node))
    objectsRef.current = objects
    let active = true
    const transformControls = new TransformControls(camera, renderer.domElement)
    transformControls.setMode(transformMode)
    controlsRef.current = transformControls
    scene.add(transformControls.getHelper())
    let selectedNodeId = objects.has(selectedNodeIdProp) ? selectedNodeIdProp : ""
    selectedIdRef.current = selectedNodeId
    controlsRef.current = transformControls
    if (selectedNodeId) {
      const selectedObject = objects.get(selectedNodeId)
      if (selectedObject) transformControls.attach(selectedObject)
    }
    let transformDragging = false
    transformControls.addEventListener("mouseDown", () => {
      transformDragging = true
    })
    transformControls.addEventListener("mouseUp", () => {
      transformDragging = false
      const activeNodeId = selectedIdRef.current
      if (!activeNodeId || !onSceneChange) return
      const selectedObject = objects.get(activeNodeId)
      if (!selectedObject) return
      onSceneChange(applySceneNodeTransform(sceneSpec, activeNodeId, {
        position: selectedObject.position.toArray() as [number, number, number],
        rotation: [selectedObject.rotation.x, selectedObject.rotation.y, selectedObject.rotation.z],
        scale: selectedObject.scale.toArray() as [number, number, number]
      }))
    })
    for (const node of sceneSpec.nodes) {
      const object = objects.get(node.id)
      if (!object) continue
      object.name = node.name
      if (node.position) object.position.fromArray(node.position)
      if (node.rotation) object.rotation.set(...node.rotation)
      if (node.scale) object.scale.fromArray(node.scale)
      const parent = node.parentId ? objects.get(node.parentId) : world
      ;(parent ?? world).add(object)
      if (node.type === "gltf-model" && node.assetId) {
        void fetch("/api/assets?id=" + encodeURIComponent(node.assetId), { credentials: "same-origin", cache: "no-store" })
          .then(response => {
            if (!response.ok) throw new Error("Aset GLB tidak dapat dimuat.")
            return response.arrayBuffer()
          })
          .then(bytes => new GLTFLoader().parse(bytes, "", gltf => {
            if (!active) {
              gltf.scene.traverse(child => {
                const mesh = child as THREE.Mesh
                if (!mesh.isMesh) return
                mesh.geometry.dispose()
                const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
                materials.forEach(material => material.dispose())
              })
              return
            }
            object.add(gltf.scene)
          }, error => {
            const detail = error instanceof Error ? error.message : String(error)
            status.textContent = `File GLB gagal diproses: ${detail}`
            status.hidden = false
          }))
          .catch(() => {
            if (active) {
              status.textContent = "Aset GLB tidak tersedia. Periksa koneksi dan izin aset."
              status.hidden = false
            }
          })
      }
    }

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragging = false
    let pointerMoved = false
    let fallbackDrag: { id: string; startX: number; startY: number; position: THREE.Vector3; rotation: THREE.Euler; scale: THREE.Vector3; moved: boolean } | null = null
    let downX = 0
    let downY = 0
    let lastX = 0
    const selectObject = (event: PointerEvent) => {
      const bounds = renderer.domElement.getBoundingClientRect()
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(Array.from(objects.values()), true)[0]
      if (!hit) {
        selectedNodeId = ""
        selectedIdRef.current = ""
        transformControls.detach()
        onSelectionChange?.("")
        return
      }
      let root = hit.object
      while (root.parent && root.parent !== world) root = root.parent
      const selected = Array.from(objects.entries()).find(([, object]) => object === root)
      if (!selected) return
      selectedNodeId = selected[0]
      selectedIdRef.current = selectedNodeId
      transformControls.attach(root)
      onSelectionChange?.(selectedNodeId)
    }
    const onDown = (event: PointerEvent) => {
      pointerMoved = false
      downX = event.clientX
      downY = event.clientY
      lastX = event.clientX

      // Prefer a deterministic screen-space fallback for gestures near the
      // selected object. Clear a speculative native hit if its drag plane was
      // not usable in this browser; the fallback then owns the whole gesture.
      const selectedId = selectedIdRef.current
      const selectedObject = objects.get(selectedId)
      if (selectedObject) {
        const projected = selectedObject.getWorldPosition(new THREE.Vector3()).project(camera)
        const bounds = renderer.domElement.getBoundingClientRect()
        const centerX = bounds.left + (projected.x + 1) * bounds.width / 2
        const centerY = bounds.top + (1 - projected.y) * bounds.height / 2
        if (Math.hypot(event.clientX - centerX, event.clientY - centerY) <= 88) {
          if (transformControls.dragging) transformControls.dragging = false
          transformControls.axis = null
          transformDragging = false
          fallbackDrag = {
            id: selectedId, startX: event.clientX, startY: event.clientY,
            position: selectedObject.position.clone(), rotation: selectedObject.rotation.clone(),
            scale: selectedObject.scale.clone(), moved: false
          }
          dragging = false
          return
        }
      }

      if (transformDragging || transformControls.axis !== null) return
      dragging = true
    }
    const onUp = (event: PointerEvent) => {
      if (fallbackDrag) {
        const active = fallbackDrag
        fallbackDrag = null
        if (!active.moved) {
          selectObject(event)
        } else if (onSceneChange) {
          const selectedObject = objects.get(active.id)
          if (selectedObject) onSceneChange(applySceneNodeTransform(sceneSpec, active.id, {
            position: selectedObject.position.toArray() as [number, number, number],
            rotation: [selectedObject.rotation.x, selectedObject.rotation.y, selectedObject.rotation.z],
            scale: selectedObject.scale.toArray() as [number, number, number]
          }))
        }
        return
      }
      if (dragging && !pointerMoved && !transformDragging && transformControls.axis === null) selectObject(event)
      dragging = false
    }
    const onMove = (event: PointerEvent) => {
      if (fallbackDrag) {
        const deltaX = event.clientX - fallbackDrag.startX
        const deltaY = event.clientY - fallbackDrag.startY
        if (Math.abs(deltaX) + Math.abs(deltaY) > 4) fallbackDrag.moved = true
        if (!fallbackDrag.moved) return
        const selectedObject = objects.get(fallbackDrag.id)
        if (!selectedObject) return
        if (transformMode === "translate") selectedObject.position.x = fallbackDrag.position.x + deltaX * 0.01
        else if (transformMode === "scale") selectedObject.scale.x = Math.max(0.05, fallbackDrag.scale.x + deltaX * 0.01)
        else selectedObject.rotation.z = fallbackDrag.rotation.z + (deltaX + deltaY) * 0.015
        return
      }
      if (!dragging || transformDragging || transformControls.axis !== null) return
      if (Math.abs(event.clientX - downX) + Math.abs(event.clientY - downY) > 4) pointerMoved = true
      world.rotation.y += (event.clientX - lastX) * 0.008
      lastX = event.clientX
    }
    const onWheel = (event: WheelEvent) => {
      camera.position.z = THREE.MathUtils.clamp(camera.position.z + event.deltaY * 0.008, 3, 40)
    }
    renderer.domElement.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointermove", onMove)
    renderer.domElement.addEventListener("wheel", onWheel, { passive: true })

    const resize = () => {
      const width = el.clientWidth || 640
      const height = el.clientHeight || 420
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)

    const clock = new THREE.Clock()
    const animatedNodes = sceneSpec.nodes.filter(node => node.rotationSpeed)
    renderer.setAnimationLoop(() => {
      const delta = Math.min(clock.getDelta(), 0.05)
      for (const node of animatedNodes) {
        const object = objects.get(node.id)
        const speed = node.rotationSpeed
        if (!object || !speed) continue
        object.rotation.x += speed[0] * delta
        object.rotation.y += speed[1] * delta
        object.rotation.z += speed[2] * delta
      }
      renderer.render(scene, camera)
    })

    return () => {
      active = false
      renderer.setAnimationLoop(null)
      transformControls.detach()
      transformControls.dispose()
      if (controlsRef.current === transformControls) controlsRef.current = null
      if (objectsRef.current === objects) objectsRef.current = new Map()
      observer.disconnect()
      renderer.domElement.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointermove", onMove)
      renderer.domElement.removeEventListener("wheel", onWheel)
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost)
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored)
      status.remove()
      scene.traverse(object => {
        const mesh = object as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.geometry.dispose()
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        materials.forEach(material => {
          Object.values(material).forEach(value => {
            if (value && typeof value === "object" && "isTexture" in value && value.isTexture) {
              ;(value as THREE.Texture).dispose()
            }
          })
          material.dispose()
        })
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [sceneSpec, transformMode, onSceneChange, onSelectionChange])

  useEffect(() => {
    selectedIdRef.current = selectedNodeIdProp
    const controls = controlsRef.current
    const objects = objectsRef.current
    if (!controls) return
    const selected = objects.get(selectedNodeIdProp)
    if (selected) controls.attach(selected)
    else controls.detach()
  }, [selectedNodeIdProp])

  return <div className="scene-canvas" ref={host} aria-label="Scene 3D interaktif; geser untuk memutar dan scroll untuk zoom" />
}
