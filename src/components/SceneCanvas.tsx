import { useEffect, useRef } from "react"
import {
  AmbientLight, BoxGeometry, type BufferGeometry, Clock, Color, DirectionalLight, Group,
  MathUtils, Mesh, MeshStandardMaterial, type Object3D, PerspectiveCamera, PlaneGeometry,
  PointLight, Raycaster, Scene, SphereGeometry, TorusGeometry, Vector2
} from "three"
import { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js"
import { TransformControls } from "three/addons/controls/TransformControls.js"
import { applySceneNodeTransform, validateProjectScene, type ProjectScene, type ProjectSceneNode } from "../domain/project-manifest"
import { demoThreeScene } from "../data/demo-three-scene"
import { disposeObjectResources } from "../domain/threejs-resource-lifecycle"
import { loadGltfAsset } from "../domain/gltf-asset-lifecycle"
import { createWebGLContextRestoreController } from "../domain/webgl-context-restore"

function createSceneObject(node: ProjectSceneNode): Object3D {
  if (node.type === "group" || node.type === "gltf-model") return new Group()
  if (node.type === "ambient-light") return new AmbientLight(node.color ?? "#ffffff", node.intensity ?? 1)
  if (node.type === "point-light") return new PointLight(node.color ?? "#ffffff", node.intensity ?? 1)
  if (node.type === "directional-light") return new DirectionalLight(node.color ?? "#ffffff", node.intensity ?? 1)

  let geometry: BufferGeometry
  switch (node.type) {
    case "sphere":
      geometry = new SphereGeometry(node.radius ?? 0.5, 32, 24)
      break
    case "box":
      geometry = new BoxGeometry(node.width ?? 1, node.height ?? 1, node.depth ?? 1)
      break
    case "torus":
      geometry = new TorusGeometry(node.majorRadius ?? 1, node.minorRadius ?? 0.05, 12, 96)
      break
    case "plane":
      geometry = new PlaneGeometry(node.width ?? 1, node.height ?? 1)
      break
    default:
      geometry = new SphereGeometry(0.5, 24, 16)
  }
  const material = new MeshStandardMaterial({
    color: node.color ?? "#94a3b8",
    emissive: node.emissive ?? "#000000",
    emissiveIntensity: node.emissiveIntensity ?? 1,
    roughness: node.roughness ?? 0.72,
    metalness: node.metalness ?? 0.08
  })
  return new Mesh(geometry, material)
}

export default function SceneCanvas({ sceneSpec = demoThreeScene, assetSources = {}, transformMode = "translate", selectedNodeId: selectedNodeIdProp = "", onSceneChange, onSelectionChange }: { sceneSpec?: ProjectScene; assetSources?: Record<string,string>; transformMode?: "translate" | "rotate" | "scale"; selectedNodeId?: string; onSceneChange?: (scene: ProjectScene) => void; onSelectionChange?: (nodeId: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const objectsRef = useRef<Map<string, Object3D>>(new Map())
  const controlsRef = useRef<TransformControls | null>(null)
  const selectedIdRef = useRef("")

  useEffect(() => {
    const el = host.current
    if (!el) return

    const validationErrors = validateProjectScene(sceneSpec)
    if (validationErrors.length > 0) {
      el.textContent = `Scene tidak valid: ${validationErrors.join(" ")}`
      return () => { el.textContent = "" }
    }

    const scene = new Scene()
    scene.background = new Color(sceneSpec.background)
    const camera = new PerspectiveCamera(sceneSpec.camera.fov, 1, 0.1, 200)
    camera.position.fromArray(sceneSpec.camera.position)
    camera.lookAt(0, 0, 0)

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: false })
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
    let active = true
    const assetAbortController = new AbortController()
    let renderLoop: (() => void) | null = null
    let resizeViewport: () => void = () => {}
    const restoreController = createWebGLContextRestoreController({
      renderer,
      scene,
      suspendLoop: () => renderer.setAnimationLoop(null),
      resumeLoop: () => { if (renderLoop) renderer.setAnimationLoop(renderLoop) },
      resize: () => resizeViewport(),
      onStatus: message => {
        status.textContent = message
        status.hidden = false
      },
      onRestoreCycle: restoreCount => {
        el.dataset.webglRestoreCount = String(restoreCount)
        el.dispatchEvent(new CustomEvent("edu3d:webgl-restored", { detail: { restoreCount } }))
        window.setTimeout(() => { if (active) status.hidden = true }, 1600)
      }
    })
    const onContextLost = (event: Event) => restoreController.handleContextLost(event)
    const onContextRestored = () => restoreController.handleContextRestored()
    el.dataset.webglRestoreCount = "0"
    renderer.domElement.addEventListener("webglcontextlost", onContextLost)
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored)

    const world = new Group()
    scene.add(world)
    const objects = new Map<string, Object3D>()
    for (const node of sceneSpec.nodes) objects.set(node.id, createSceneObject(node))
    objectsRef.current = objects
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
    transformControls.addEventListener("dragging-changed", event => {
      transformDragging = Boolean(event.value)
      const activeNodeId = selectedIdRef.current
      if (event.value || !activeNodeId || !onSceneChange) return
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
        const assetId = node.assetId
        void import("three/addons/loaders/GLTFLoader.js")
          .then(({ GLTFLoader }) => {
            if (!active || assetAbortController.signal.aborted) return
            return loadGltfAsset({
              assetId,
              sourceUrl: assetSources[assetId],
              signal: assetAbortController.signal,
              isActive: () => active,
              parse: (bytes, path, onLoad, onError) => new GLTFLoader().parse(bytes, path, onLoad, onError),
              onLoaded: loadedScene => object.add(loadedScene),
              onError: (detail, stage) => {
                status.textContent = stage === "parse" ? `File GLB gagal diproses: ${detail}` : "Aset GLB tidak tersedia. Periksa koneksi dan izin aset."
                status.hidden = false
              }
            })
          })
          .catch(error => {
            if (!active || assetAbortController.signal.aborted) return
            status.textContent = error instanceof Error ? error.message : "Modul GLB tidak dapat dimuat."
            status.hidden = false
          })
      }
    }

    const raycaster = new Raycaster()
    const pointer = new Vector2()
    let dragging = false
    let pointerMoved = false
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
      if (transformDragging) return
      dragging = true
      pointerMoved = false
      downX = event.clientX
      downY = event.clientY
      lastX = event.clientX
    }
    const onUp = (event: PointerEvent) => {
      if (dragging && !pointerMoved && !transformDragging) selectObject(event)
      dragging = false
    }
    const onMove = (event: PointerEvent) => {
      if (!dragging || transformDragging) return
      if (Math.abs(event.clientX - downX) + Math.abs(event.clientY - downY) > 4) pointerMoved = true
      world.rotation.y += (event.clientX - lastX) * 0.008
      lastX = event.clientX
    }
    const onWheel = (event: WheelEvent) => {
      camera.position.z = MathUtils.clamp(camera.position.z + event.deltaY * 0.008, 3, 40)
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
    resizeViewport = resize
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)

    const clock = new Clock()
    const animatedNodes = sceneSpec.nodes.filter(node => node.rotationSpeed)
    renderLoop = () => {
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
    }
    renderer.setAnimationLoop(renderLoop)

    return () => {
      active = false
      assetAbortController.abort()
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
      disposeObjectResources(scene)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [sceneSpec, assetSources, transformMode, onSceneChange, onSelectionChange])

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
