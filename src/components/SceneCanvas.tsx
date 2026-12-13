import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function SceneCanvas() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#0b1220')
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 4.8, 11)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 1.3))
    const key = new THREE.PointLight(0xffffff, 80)
    key.position.set(0, 4, 0)
    scene.add(key)

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 40, 32),
      new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 0.8 })
    )
    scene.add(sun)

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(3.1, 0.018, 8, 120),
      new THREE.MeshBasicMaterial({ color: '#64748b' })
    )
    orbit.rotation.x = Math.PI / 2
    scene.add(orbit)

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 32, 24),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.7 })
    )
    scene.add(planet)

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 20, 16),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0' })
    )
    scene.add(moon)

    let frame = 0
    let dragging = false
    let lastX = 0
    let rotation = 0
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX }
    const onUp = () => { dragging = false }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      rotation += (e.clientX - lastX) * 0.008
      lastX = e.clientX
    }
    const onWheel = (e: WheelEvent) => {
      camera.position.z = THREE.MathUtils.clamp(camera.position.z + e.deltaY * 0.008, 6, 17)
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true })

    const resize = () => {
      const w = el.clientWidth || 640
      const h = el.clientHeight || 420
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)

    const animate = () => {
      frame += 0.006
      const a = frame + rotation
      planet.position.set(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1)
      moon.position.set(
        planet.position.x + Math.cos(frame * 3) * 0.62,
        0,
        planet.position.z + Math.sin(frame * 3) * 0.62
      )
      sun.rotation.y += 0.002
      renderer.render(scene, camera)
    }
    renderer.setAnimationLoop(animate)

    return () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointermove', onMove)
      renderer.domElement.removeEventListener('wheel', onWheel)
      scene.traverse(object => {
        const mesh = object as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.geometry.dispose()
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        materials.forEach(material => {
          Object.values(material).forEach(value => {
            if (value && typeof value === 'object' && 'isTexture' in value && value.isTexture) {
              ;(value as THREE.Texture).dispose()
            }
          })
          material.dispose()
        })
      })
      renderer.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  return <div className="scene-canvas" ref={host} aria-label="Simulasi orbit planet; geser untuk memutar dan scroll untuk zoom" />
}