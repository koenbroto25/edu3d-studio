import { useEffect, useState, type ChangeEvent } from "react"
import { uploadProductionAsset } from "../services/orchestrator"
import { decodePortableScenePackage, encodePortableSceneAsset } from "../domain/portable-scene-package"
import type { ProjectScene, ProjectSceneNode, SceneNodeType, Vector3Tuple } from "../domain/project-manifest"

const nodeTypes: SceneNodeType[] = ["group", "sphere", "box", "torus", "plane", "ambient-light", "point-light", "directional-light"]

export default function SceneStudioPanel({ scene, onChange, assetSources = {}, onAssetSourcesChange, transformMode, onTransformModeChange, selectedId, onSelectedIdChange }: { scene: ProjectScene; onChange: (scene: ProjectScene) => void; assetSources?: Record<string,string>; onAssetSourcesChange: (sources: Record<string,string>) => void; transformMode: "translate" | "rotate" | "scale"; onTransformModeChange: (mode: "translate" | "rotate" | "scale") => void; selectedId: string; onSelectedIdChange: (id: string) => void }) {
  const [uploadingModel, setUploadingModel] = useState(false)
  const [modelError, setModelError] = useState("")
  const selected = scene.nodes.find(node => node.id === selectedId)

  useEffect(() => {
    if (!scene.nodes.some(node => node.id === selectedId)) onSelectedIdChange(scene.nodes[0]?.id ?? "")
  }, [scene.nodes, selectedId, onSelectedIdChange])

  async function uploadModel(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setUploadingModel(true)
    setModelError("")
    try {
      if (!file.name.toLowerCase().endsWith(".glb")) throw new Error("Gunakan file dengan ekstensi .glb.")
      const normalizedFile = file.type === "model/gltf-binary" ? file : new File([file], file.name, { type: "model/gltf-binary" })
      const asset = await uploadProductionAsset(normalizedFile)
      const id = crypto.randomUUID()
      const node: ProjectSceneNode = { id, name: file.name.slice(0, 80), type: "gltf-model", assetId: asset.id, position: [0, 0, 0], scale: [1, 1, 1] }
      onChange({ ...scene, assetIds: [...new Set([...scene.assetIds, asset.id])], nodes: [...scene.nodes, node] })
      onSelectedIdChange(id)
    } catch (error) {
      setModelError(error instanceof Error ? error.message : "Upload GLB gagal.")
    } finally {
      setUploadingModel(false)
      input.value = ""
    }
  }


  async function exportPortablePackage() {
    setModelError("")
    try {
      const assets = []
      let totalAssetBytes = 0
      for (const assetId of scene.assetIds) {
        const source = assetSources[assetId] ?? ("/api/assets?id=" + encodeURIComponent(assetId))
        const response = await fetch(source, { credentials: "same-origin", cache: "no-store" })
        if (!response.ok) throw new Error("Aset " + assetId + " tidak dapat dimasukkan ke package.")
        const bytes = new Uint8Array(await response.arrayBuffer())
        totalAssetBytes += bytes.byteLength
        if (bytes.byteLength > 25 * 1024 * 1024 || totalAssetBytes > 45 * 1024 * 1024) throw new Error("Aset GLB melewati batas 25 MiB per file atau 45 MiB total.")
        const disposition = response.headers.get("content-disposition") ?? ""
        const filename = disposition.match(/filename="([^"]+)"/)?.[1] ?? (assetId + ".glb")
        const contentType = response.headers.get("content-type")?.split(";")[0] ?? "model/gltf-binary"
        assets.push(await encodePortableSceneAsset(assetId, filename, contentType, bytes))
      }
      const portable = { format: "edu3d-portable-scene", version: 1, createdAt: new Date().toISOString(), scene, assets }
      const blob = new Blob([JSON.stringify(portable)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = (scene.title || "edu3d-scene").replace(/[^a-z0-9-_]+/gi, "-") + ".edu3d.json"
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      setModelError(error instanceof Error ? error.message : "Portable package gagal dibuat.")
    }
  }

  async function importPortablePackage(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setModelError("")
    try {
      const decoded = await decodePortableScenePackage(JSON.parse(await file.text()))
      const sources: Record<string,string> = {}
      for (const asset of decoded.assets) sources[asset.id] = URL.createObjectURL(new Blob([asset.bytes.slice().buffer as ArrayBuffer], { type: asset.contentType }))
      onAssetSourcesChange(sources)
      onChange(decoded.scene)
      onSelectedIdChange(decoded.scene.nodes[0]?.id ?? "")
    } catch (error) {
      setModelError(error instanceof Error ? error.message : "Portable package tidak dapat dibuka.")
    } finally {
      input.value = ""
    }
  }

  function patchScene(patch: Partial<ProjectScene>) { onChange({ ...scene, ...patch }) }
  function patchNode(id: string, patch: Partial<ProjectSceneNode>) {
    patchScene({ nodes: scene.nodes.map(node => node.id === id ? { ...node, ...patch } : node) })
  }
  function addNode(type: SceneNodeType) {
    const id = crypto.randomUUID()
    const node: ProjectSceneNode = {
      id, name: type.replaceAll("-", " "), type,
      position: [0, 0, 0], scale: [1, 1, 1],
      ...(type === "sphere" ? { radius: 0.5, color: "#38bdf8", roughness: 0.55, metalness: 0.1 } : {}),
      ...(type === "box" ? { width: 1, height: 1, depth: 1, color: "#38bdf8" } : {}),
      ...(type === "torus" ? { majorRadius: 1, minorRadius: 0.08, color: "#38bdf8" } : {}),
      ...(type === "plane" ? { width: 2, height: 2, color: "#38bdf8" } : {}),
      ...(type.endsWith("light") ? { color: "#ffffff", intensity: 1 } : {})
    }
    patchScene({ nodes: [...scene.nodes, node] })
    onSelectedIdChange(id)
  }
  function cameraInput(label: string, index: number) {
    return <label>{label}<input type="number" step="0.1" value={scene.camera.position[index]} onChange={event => {
      const position = [...scene.camera.position] as Vector3Tuple
      position[index] = Number(event.target.value)
      patchScene({ camera: { ...scene.camera, position } })
    }} /></label>
  }

  function vectorInput(label: string, field: "position" | "rotation" | "scale" | "rotationSpeed", index: number) {
    const value = selected?.[field] ?? (field === "scale" ? [1, 1, 1] : [0, 0, 0])
    return <label>{label}<input type="number" step="0.1" value={value[index]} onChange={event => {
      const next = [...value] as Vector3Tuple
      next[index] = Number(event.target.value)
      patchNode(selected!.id, { [field]: next })
    }} /></label>
  }

  return <section className="scene-editor">
    <div className="panel-heading"><span>SCENE STUDIO / MANIFEST EDITOR</span><span className="tag">{scene.nodes.length} objek</span></div>
    <div className="scene-editor-toolbar">
      <label className="muted">Latar scene<input type="color" value={scene.background} onChange={event => patchScene({ background: event.target.value })} /></label>
      <label className="muted">Mode gizmo<select value={transformMode} onChange={event => onTransformModeChange(event.target.value as "translate" | "rotate" | "scale")}><option value="translate">Pindahkan</option><option value="rotate">Putar</option><option value="scale">Skala</option></select></label>
      <label className="muted">Field of view<input type="number" min="10" max="120" value={scene.camera.fov} onChange={event => patchScene({ camera: { ...scene.camera, fov: Math.min(120, Math.max(10, Number(event.target.value))) } })} /></label>
      <label className="muted">Tambah objek
        <select value="" onChange={event => { if (event.target.value) addNode(event.target.value as SceneNodeType) }}>
          <option value="">Pilih primitive / light…</option>
          {nodeTypes.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
      </label>
      <label className="muted">Objek aktif
        <select value={selectedId} onChange={event => onSelectedIdChange(event.target.value)}>
          <option value="">Pilih objek…</option>
          {scene.nodes.map(node => <option key={node.id} value={node.id}>{node.name}</option>)}
        </select>
      </label>
      <label className="text-button scene-model-upload"> {uploadingModel ? "Mengunggah GLB…" : "Impor model GLB"}<input type="file" accept=".glb,model/gltf-binary" disabled={uploadingModel} onChange={uploadModel} /></label>
      <button className="text-button" type="button" onClick={() => {
        const blob = new Blob([JSON.stringify(scene, null, 2)], { type: "application/json" })
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement("a")
        anchor.href = url
        anchor.download = "edu3d-scene.json"
        anchor.click()
        URL.revokeObjectURL(url)
      }}>Ekspor scene JSON</button>
      <button className="text-button" type="button" onClick={() => void exportPortablePackage()}>Ekspor portable package</button>
      <label className="text-button">Buka portable package<input type="file" accept=".json,.edu3d.json,application/json" onChange={event => void importPortablePackage(event)} /></label>
    </div>
    {modelError && <p className="auth-error" role="alert">{modelError}</p>}
    <div className="scene-editor-fields camera-fields">
      {cameraInput("Kamera X", 0)}{cameraInput("Kamera Y", 1)}{cameraInput("Kamera Z", 2)}
    </div>
    <div className="scene-node-list">
      {scene.nodes.map(node => <button key={node.id} type="button" className={`scene-node-pill ${selectedId === node.id ? "active" : ""}`} onClick={() => onSelectedIdChange(node.id)}>{node.name}</button>)}
    </div>
    {selected && <div className="scene-editor-fields">
      <label className="wide">Nama objek<input value={selected.name} maxLength={80} onChange={event => patchNode(selected.id, { name: event.target.value })} /></label>
      <label>Jenis<select value={selected.type} onChange={event => patchNode(selected.id, { type: event.target.value as SceneNodeType })}>{nodeTypes.map(type => <option key={type} value={type}>{type}</option>)}</select></label>
      <label>Warna<input type="color" value={selected.color ?? "#94a3b8"} onChange={event => patchNode(selected.id, { color: event.target.value })} /></label>
      <label>Intensitas cahaya<input type="number" min="0" max="1000" step="0.1" value={selected.intensity ?? 1} onChange={event => patchNode(selected.id, { intensity: Math.max(0, Number(event.target.value)) })} /></label>
      <label>Roughness<input type="number" min="0" max="1" step="0.05" value={selected.roughness ?? 0.72} onChange={event => patchNode(selected.id, { roughness: Math.min(1, Math.max(0, Number(event.target.value))) })} /></label>
      <label>Metalness<input type="number" min="0" max="1" step="0.05" value={selected.metalness ?? 0.08} onChange={event => patchNode(selected.id, { metalness: Math.min(1, Math.max(0, Number(event.target.value))) })} /></label>
      <label>Intensitas emisi<input type="number" min="0" max="100" step="0.1" value={selected.emissiveIntensity ?? 1} onChange={event => patchNode(selected.id, { emissiveIntensity: Math.min(100, Math.max(0, Number(event.target.value))) })} /></label>
      <label>Emissive<input type="color" value={selected.emissive ?? "#000000"} onChange={event => patchNode(selected.id, { emissive: event.target.value })} /></label>
      {vectorInput("Posisi X", "position", 0)}{vectorInput("Posisi Y", "position", 1)}{vectorInput("Posisi Z", "position", 2)}
      {vectorInput("Rotasi X", "rotation", 0)}{vectorInput("Rotasi Y", "rotation", 1)}{vectorInput("Rotasi Z", "rotation", 2)}
      {vectorInput("Kecepatan rotasi X", "rotationSpeed", 0)}{vectorInput("Kecepatan rotasi Y", "rotationSpeed", 1)}{vectorInput("Kecepatan rotasi Z", "rotationSpeed", 2)}
      {vectorInput("Skala X", "scale", 0)}{vectorInput("Skala Y", "scale", 1)}{vectorInput("Skala Z", "scale", 2)}
      {selected.type === "sphere" && <label>Radius<input type="number" min="0.01" step="0.1" value={selected.radius ?? 0.5} onChange={event => patchNode(selected.id, { radius: Math.max(0.01, Number(event.target.value)) })} /></label>}
      {selected.type === "box" && <>
        <label>Lebar<input type="number" min="0.01" step="0.1" value={selected.width ?? 1} onChange={event => patchNode(selected.id, { width: Math.max(0.01, Number(event.target.value)) })} /></label>
        <label>Tinggi<input type="number" min="0.01" step="0.1" value={selected.height ?? 1} onChange={event => patchNode(selected.id, { height: Math.max(0.01, Number(event.target.value)) })} /></label>
        <label>Kedalaman<input type="number" min="0.01" step="0.1" value={selected.depth ?? 1} onChange={event => patchNode(selected.id, { depth: Math.max(0.01, Number(event.target.value)) })} /></label>
      </>}
    </div>}
    {selected && <div className="scene-editor-actions"><button className="text-button" type="button" onClick={() => {
      const removed = new Set([selected.id])
      let changed = true
      while (changed) {
        changed = false
        for (const node of scene.nodes) if (node.parentId && removed.has(node.parentId) && !removed.has(node.id)) { removed.add(node.id); changed = true }
      }
      const nodes = scene.nodes.filter(node => !removed.has(node.id))
      const stillUsedAssets = nodes.flatMap(node => node.assetId ? [node.assetId] : [])
      patchScene({ nodes, assetIds: scene.assetIds.filter(assetId => stillUsedAssets.includes(assetId)) })
      onSelectedIdChange(nodes[0]?.id ?? "")
    }}>Hapus objek terpilih</button></div>}
  </section>
}
