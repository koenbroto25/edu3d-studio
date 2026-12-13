import { useMemo, useState } from "react"
import { createProjectManifest, type ProjectKind } from "../domain/project-manifest"
import { renderProjectHtml } from "../services/html-renderer"
import { saveProjectManifest } from "../services/orchestrator"

const kinds: Array<{ value: ProjectKind; label: string }> = [
  { value: "website", label: "Website" },
  { value: "landing-page", label: "Landing page" },
  { value: "portfolio", label: "Portfolio" },
  { value: "catalog", label: "Katalog produk" },
  { value: "dashboard", label: "Dashboard" },
  { value: "report", label: "Laporan interaktif" },
  { value: "learning", label: "Materi pembelajaran" },
  { value: "interactive", label: "Pengalaman interaktif" },
  { value: "presentation", label: "Presentasi" },
  { value: "custom", label: "Lainnya" }
]

export default function HtmlStudioPanel({ initialTitle }: { initialTitle: string }) {
  const [title, setTitle] = useState(initialTitle)
  const [brief, setBrief] = useState("")
  const [kind, setKind] = useState<ProjectKind>("website")
  const [error, setError] = useState("")
  const [projectId] = useState(() => crypto.randomUUID())
  const [createdAt] = useState(() => new Date().toISOString())
  const [revision, setRevision] = useState(0)
  const [saving, setSaving] = useState(false)
  const [savedMessage, setSavedMessage] = useState("")

  const html = useMemo(() => {
    if (!title.trim() || !brief.trim()) return ""
    try {
      const manifest = createProjectManifest({ title, brief, kind })
      manifest.content.pages = [{
        id: "home",
        title,
        path: "/",
        sections: [
          { id: "intro", type: "hero", title, body: brief },
          { id: "details", type: "paragraph", title: "Tentang proyek", body: brief }
        ]
      }]
      return renderProjectHtml(manifest)
    } catch {
      return ""
    }
  }, [title, brief, kind])

  function buildManifest() {
    const now = new Date().toISOString()
    const manifest = createProjectManifest({ title, brief, kind, now })
    manifest.project.id = projectId
    manifest.project.createdAt = createdAt
    manifest.project.updatedAt = now
    manifest.revision = revision + 1
    manifest.content.pages = [{
      id: "home",
      title,
      path: "/",
      sections: [
        { id: "intro", type: "hero", title, body: brief },
        { id: "details", type: "paragraph", title: "Tentang proyek", body: brief }
      ]
    }]
    return manifest
  }

  async function saveProject() {
    if (!title.trim() || !brief.trim()) {
      setError("Isi judul dan brief sebelum menyimpan proyek.")
      return
    }
    setSaving(true)
    setError("")
    setSavedMessage("")
    try {
      const saved = await saveProjectManifest(buildManifest(), revision || undefined)
      setRevision(saved.revision)
      setSavedMessage(`Tersimpan · revision ${saved.revision} · ${saved.project.id.slice(0, 8)}`)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Project gagal disimpan.")
    } finally {
      setSaving(false)
    }
  }

  function downloadHtml() {
    if (!html) {
      setError("Isi judul dan brief terlebih dahulu.")
      return
    }
    setError("")
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }))
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "edu3d-project"}.html`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="panel html-studio">
      <div className="panel-heading"><span>HTML STUDIO / UNIVERSAL GENERATOR</span><span className="tag">MVP</span></div>
      <h2>Buat halaman HTML pertama</h2>
      <p className="muted">Buat dokumen HTML mandiri dari brief. Project Manifest dapat disimpan sebagai proyek privat dengan revision control; generasi AI dan editor visual lanjutan masih dalam backlog.</p>
      <div className="html-studio-form">
        <label>Nama proyek<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} /></label>
        <label>Jenis output<select value={kind} onChange={event => setKind(event.target.value as ProjectKind)}>{kinds.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="brief-field">Brief proyek<textarea value={brief} onChange={event => setBrief(event.target.value)} rows={4} maxLength={8000} placeholder="Jelaskan tujuan, isi, dan informasi yang harus tampil…" /></label>
      </div>
      <div className="manifest-actions">
        <button className="primary" onClick={saveProject} disabled={saving || !title.trim() || !brief.trim()}>{saving ? "Menyimpan…" : revision ? "Simpan revisi proyek" : "Simpan proyek privat"} ↗</button>
        <button className="secondary" onClick={downloadHtml} disabled={!html}>Ekspor HTML mandiri ↗</button>
        {savedMessage && <span className="feedback good" role="status">{savedMessage}</span>}
        {error && <span className="auth-error" role="alert">{error}</span>}
      </div>
      {html && <div className="html-preview"><div className="panel-heading"><span>PREVIEW TERISOLASI</span><span className="tag">SANDBOXED</span></div><iframe title="Pratinjau HTML hasil generator" sandbox="" srcDoc={html} /></div>}
    </section>
  )
}
