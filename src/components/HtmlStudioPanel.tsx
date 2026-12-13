import { useEffect, useMemo, useState } from "react"
import { createProjectManifest, type ProjectKind, type ProjectPage } from "../domain/project-manifest"
import { renderProjectHtml } from "../services/html-renderer"
import { generateProjectDraft, getProjectManifest, listProjectManifests, listProjectRevisions, saveProjectManifest } from "../services/orchestrator"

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
  const [audience, setAudience] = useState("")
  const [kind, setKind] = useState<ProjectKind>("website")
  const [pages, setPages] = useState<ProjectPage[]>([])
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState("")
  const [projectId, setProjectId] = useState<string>(() => crypto.randomUUID())
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString())
  const [revision, setRevision] = useState(0)
  const [saving, setSaving] = useState(false)
  const [savedMessage, setSavedMessage] = useState("")
  const [projects, setProjects] = useState<Awaited<ReturnType<typeof listProjectManifests>>["projects"]>([])
  const [history, setHistory] = useState<Awaited<ReturnType<typeof listProjectRevisions>>>([])
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [loadingProjectId, setLoadingProjectId] = useState("")

  async function refreshProjects() {
    setLoadingProjects(true)
    try {
      const result = await listProjectManifests()
      setProjects(result.projects)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Daftar proyek gagal dimuat.")
    } finally {
      setLoadingProjects(false)
    }
  }

  useEffect(() => {
    void refreshProjects()
  }, [])

  async function openProject(id: string) {
    setLoadingProjectId(id)
    setError("")
    try {
      const manifest = await getProjectManifest(id)
      setProjectId(manifest.project.id)
      setCreatedAt(manifest.project.createdAt)
      setRevision(manifest.revision)
      setTitle(manifest.project.title)
      setBrief(manifest.project.brief)
      setAudience(manifest.audience.description)
      setKind(manifest.project.kind)
      setPages(manifest.content.pages)
      setHistory(await listProjectRevisions(id))
      setSavedMessage(`Proyek dibuka · revision ${manifest.revision}`)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Proyek gagal dibuka.")
    } finally {
      setLoadingProjectId("")
    }
  }

  function startNewProject() {
    setProjectId(crypto.randomUUID())
    setCreatedAt(new Date().toISOString())
    setRevision(0)
    setTitle("")
    setBrief("")
    setAudience("")
    setKind("website")
    setPages([])
    setHistory([])
    setSavedMessage("Draft proyek baru.")
    setError("")
  }

  const html = useMemo(() => {
    if (!title.trim() || !brief.trim()) return ""
    try {
      const manifest = createProjectManifest({ title, brief, kind, audience })
      manifest.content.pages = pages.length ? pages : [{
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
  }, [title, brief, kind, audience, pages])

  function buildManifest() {
    const now = new Date().toISOString()
    const manifest = createProjectManifest({ title, brief, kind, audience, now })
    manifest.project.id = projectId
    manifest.project.createdAt = createdAt
    manifest.project.updatedAt = now
    manifest.revision = revision + 1
    manifest.content.pages = pages.length ? pages : [{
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

  async function generateDraft() {
    if (!title.trim() || !brief.trim()) {
      setError("Isi judul dan brief sebelum meminta AI membuat draft.")
      return
    }
    setGenerating(true)
    setError("")
    setSavedMessage("")
    try {
      const generated = await generateProjectDraft({ title, brief, kind, audience, language: "id" })
      setPages(generated.content.pages)
      setSavedMessage(`AI membuat ${generated.content.pages.length} halaman. Periksa hasil sebelum menyimpan.`)
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "Generasi AI gagal.")
    } finally {
      setGenerating(false)
    }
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
      setCreatedAt(saved.project.createdAt)
      setSavedMessage(`Tersimpan · revision ${saved.revision} · ${saved.project.id.slice(0, 8)}`)
      await refreshProjects()
      setHistory(await listProjectRevisions(saved.project.id))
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
      <p className="muted">Buat struktur halaman dari brief menggunakan AI, tinjau hasilnya, simpan revision proyek, lalu ekspor HTML mandiri. Renderer tetap membatasi output ke komponen konten aman tanpa skrip hasil AI.</p>
      <div className="project-library">
        <div className="panel-heading"><span>PROYEK PRIVAT TERSIMPAN</span><button className="text-button" onClick={refreshProjects}>{loadingProjects ? "Memuat…" : "Muat ulang"}</button></div>
        <div className="project-library-list">
          {projects.length === 0 && <p className="muted">{loadingProjects ? "Memuat daftar proyek…" : "Belum ada proyek tersimpan."}</p>}
          {projects.slice(0, 8).map(project => (
            <div className="project-library-item" key={project.project.id}>
              <div><b>{project.project.title}</b><small>{project.project.kind} · revision {project.revision} · {new Date(project.project.updatedAt).toLocaleDateString("id-ID")}</small></div>
              <button className="secondary" onClick={() => openProject(project.project.id)} disabled={Boolean(loadingProjectId)}>{loadingProjectId === project.project.id ? "Membuka…" : "Buka"}</button>
            </div>
          ))}
        </div>
        <button className="text-button new-project" onClick={startNewProject}>+ Proyek baru</button>
      </div>
      <div className="html-studio-form">
        <label>Nama proyek<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} /></label>
        <label>Jenis output<select value={kind} onChange={event => setKind(event.target.value as ProjectKind)}>{kinds.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="brief-field">Target pembaca / audience<input value={audience} onChange={event => setAudience(event.target.value)} maxLength={1000} placeholder="Contoh: calon pelanggan, siswa SMP, tim internal…" /></label>
        <label className="brief-field">Brief proyek<textarea value={brief} onChange={event => setBrief(event.target.value)} rows={4} maxLength={8000} placeholder="Jelaskan tujuan, isi, dan informasi yang harus tampil…" /></label>
      </div>
      <div className="manifest-actions">
        <button className="secondary" onClick={generateDraft} disabled={generating || !title.trim() || !brief.trim()}>{generating ? "AI sedang menyusun…" : "Buat draft dengan AI"} ✦</button>
        <button className="primary" onClick={saveProject} disabled={saving || !title.trim() || !brief.trim()}>{saving ? "Menyimpan…" : revision ? "Simpan revisi proyek" : "Simpan proyek privat"} ↗</button>
        <button className="secondary" onClick={downloadHtml} disabled={!html}>Ekspor HTML mandiri ↗</button>
        {savedMessage && <span className="feedback good" role="status">{savedMessage}</span>}
        {error && <span className="auth-error" role="alert">{error}</span>}
      </div>
      {history.length > 0 && <div className="project-history"><div className="panel-heading"><span>RIWAYAT REVISION</span><span className="tag">{history.length} snapshot</span></div>{history.slice(0, 5).map(item => <div className="project-history-item" key={item.revision}><b>Revision {item.revision}</b><small>{new Date(item.project.updatedAt).toLocaleString("id-ID")} · {item.project.title}</small></div>)}</div>}
      {html && <div className="html-preview"><div className="panel-heading"><span>PREVIEW TERISOLASI</span><span className="tag">SANDBOXED</span></div><iframe title="Pratinjau HTML hasil generator" sandbox="" srcDoc={html} /></div>}
    </section>
  )
}
