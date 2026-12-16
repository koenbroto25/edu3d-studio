import type { ProjectScene } from "../domain/project-manifest"

export const demoThreeScene: ProjectScene = {
  id: "solar-system-demo",
  title: "Mengenal Tata Surya",
  sceneType: "solar-system-demo",
  assetIds: [],
  background: "#0b1220",
  camera: { position: [0, 4.8, 11], fov: 45 },
  nodes: [
    { id: "ambient", name: "Ambient light", type: "ambient-light", intensity: 1.3 },
    { id: "key-light", name: "Key light", type: "point-light", position: [0, 4, 0], intensity: 80 },
    { id: "sun", name: "Sun", type: "sphere", radius: 0.85, color: "#fbbf24", emissive: "#f59e0b" },
    { id: "orbit-ring", name: "Orbit path", type: "torus", position: [0, 0, 0], rotation: [Math.PI / 2, 0, 0], majorRadius: 3.1, minorRadius: 0.018, color: "#64748b" },
    { id: "planet-orbit", name: "Planet orbit", type: "group", rotationSpeed: [0, 0.35, 0] },
    { id: "planet", name: "Planet", type: "sphere", parentId: "planet-orbit", position: [3.1, 0, 0], radius: 0.34, color: "#38bdf8" },
    { id: "moon-orbit", name: "Moon orbit", type: "group", parentId: "planet", rotationSpeed: [0, 2.5, 0] },
    { id: "moon", name: "Moon", type: "sphere", parentId: "moon-orbit", position: [0.62, 0, 0], radius: 0.11, color: "#e2e8f0" }
  ]
}
