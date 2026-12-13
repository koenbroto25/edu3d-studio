import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import SceneCanvas from './components/SceneCanvas'
import SceneStudioPanel from './components/SceneStudioPanel'
import type { ProjectScene } from './domain/project-manifest'
import { demoThreeScene } from './data/demo-three-scene'
import HtmlStudioPanel from './components/HtmlStudioPanel'
import manifest from './data/scene-manifest.json'
import { parseSceneManifest } from './services/manifest'
import {
  createProductionJob,
  getAdminSession,
  listProductionJobs,
  listProductionAssets,
  uploadProductionAsset,
  loginAdmin,
  logoutAdmin,
  type AssetRecord,
  type ProductionJob
} from './services/orchestrator'

type AuthState = 'checking' | 'signed-out' | 'signed-in'

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('checking')
  const [sceneSpec, setSceneSpec] = useState<ProjectScene>(demoThreeScene)
  const [sceneTransformMode, setSceneTransformMode] = useState<"translate" | "rotate" | "scale">("translate")
  const [selectedSceneNodeId, setSelectedSceneNodeId] = useState(demoThreeScene.nodes[0]?.id ?? "")
  const [sceneReady, setSceneReady] = useState(false)
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [topic, setTopic] = useState(manifest.title)
  const [manifestDraft, setManifestDraft] = useState(JSON.stringify(manifest, null, 2))
  const [manifestErrors, setManifestErrors] = useState<string[]>([])
  const [manifestChecked, setManifestChecked] = useState(false)
  const [job, setJob] = useState<ProductionJob | null>(null)
  const [jobs, setJobs] = useState<ProductionJob[]>([])
  const [assets, setAssets] = useState<AssetRecord[]>([])
  const [assetError, setAssetError] = useState('')
  const [uploadingAsset, setUploadingAsset] = useState(false)
  const [jobError, setJobError] = useState('')
  const [loadingJobs, setLoadingJobs] = useState(false)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem("edu3d:scene:v1")
      if (saved) {
        const parsed = JSON.parse(saved) as ProjectScene
        if (parsed && Array.isArray(parsed.nodes) && parsed.camera && typeof parsed.background === "string") setSceneSpec(parsed)
      }
    } catch { /* keep the safe built-in sample */ }
    setSceneReady(true)
  }, [])

  useEffect(() => {
    if (!sceneReady) return
    try { localStorage.setItem("edu3d:scene:v1", JSON.stringify(sceneSpec)) } catch { /* scene remains editable in memory */ }
  }, [sceneReady, sceneSpec])

  useEffect(() => {
    let active = true
    getAdminSession()
      .then(authenticated => { if (active) setAuthState(authenticated ? 'signed-in' : 'signed-out') })
      .catch(() => { if (active) setAuthState('signed-out') })
    return () => { active = false }
  }, [])

  async function refreshJobs() {
    setLoadingJobs(true)
    try {
      const result = await listProductionJobs()
      setJobs(result.jobs)
      setJobError('')
    } catch (error) {
      setJobError(error instanceof Error ? error.message : 'Daftar pekerjaan gagal dimuat.')
    } finally {
      setLoadingJobs(false)
    }
  }

  async function refreshAssets() {
    try {
      const result = await listProductionAssets()
      setAssets(result.assets)
      setAssetError('')
    } catch (error) {
      setAssetError(error instanceof Error ? error.message : 'Daftar aset gagal dimuat.')
    }
  }

  useEffect(() => {
    if (authState === 'signed-in') {
      void refreshJobs()
      void refreshAssets()
    }
  }, [authState])

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthError('')
    try {
      await loginAdmin(password)
      setPassword('')
      setAuthState('signed-in')
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Login gagal.')
    }
  }

  async function signOut() {
    try {
      await logoutAdmin()
      setAuthState('signed-out')
      setJobs([])
      setAssets([])
      setJob(null)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Logout gagal.')
    }
  }

  async function uploadAsset(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setUploadingAsset(true)
    setAssetError('')
    try {
      await uploadProductionAsset(file)
      await refreshAssets()
    } catch (error) {
      setAssetError(error instanceof Error ? error.message : 'Upload aset gagal.')
    } finally {
      setUploadingAsset(false)
      input.value = ''
    }
  }

  function validateManifestDraft() {
    const result = parseSceneManifest(manifestDraft)
    setManifestErrors(result.errors)
    setManifestChecked(true)
    return result.manifest
  }

  async function startJob() {
    setJobError('')
    const validatedManifest = validateManifestDraft()
    if (!validatedManifest) {
      setJobError('Job belum dibuat. Perbaiki Scene Manifest terlebih dahulu.')
      return
    }
    try {
      const created = await createProductionJob(topic.trim() || 'Materi baru', { sceneManifest: validatedManifest })
      setJob(created)
      await refreshJobs()
    } catch (error) {
      setJobError(error instanceof Error ? error.message : 'Job gagal dibuat.')
    }
  }

  if (authState !== 'signed-in') {
    return (
      <main className="shell">
        <header className="topbar">
          <div className="brand-mark">E3D</div>
          <div><strong>Edu3D Studio</strong><small>Learning production workspace</small></div>
          <span className="status">{authState === 'checking' ? 'CHECKING SESSION' : 'ADMIN LOGIN'}</span>
        </header>
        <section className="auth-shell">
          <form className="panel auth-card" onSubmit={submitLogin}>
            <p className="eyebrow">SECURE WORKSPACE</p>
            <h1>Masuk ke Edu3D Studio</h1>
            <p className="intro">Gunakan kata sandi administrator yang disimpan sebagai environment variable di Vercel. Kata sandi tidak dikirim ke penyimpanan browser.</p>
            {authState === 'checking' ? (
              <p className="muted">Memeriksa sesi administrator…</p>
            ) : (
              <>
                <label htmlFor="admin-password">Kata sandi administrator</label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  required
                  minLength={16}
                />
                <button className="primary" type="submit" disabled={!password}>Masuk <span>↗</span></button>
                {authError && <p className="auth-error" role="alert">{authError}</p>}
              </>
            )}
          </form>
        </section>
        <footer><span>EDU3D STUDIO · ADMIN ACCESS</span><span>Session protected · HttpOnly cookie</span></footer>
      </main>
    )
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-mark">E3D</div>
        <div><strong>Edu3D Studio</strong><small>Learning production workspace</small></div>
        <span className="status">ADMIN SESSION</span>
        <button className="logout" onClick={signOut}>Keluar</button>
      </header>
      <section className="hero">
        <div>
          <p className="eyebrow">LEARNING CONTENT WORKSPACE</p>
          <h1>Dari materi menjadi<br/><em>pengalaman belajar 3D.</em></h1>
          <p className="intro">Satu storyboard dan scene manifest menjadi dasar HTML interaktif dan video animasi.</p>
        </div>
        <div className="hero-stat"><b>01</b><span>Single source<br/>of truth</span></div>
      </section>
      <section className="workspace">
        <aside className="panel brief">
          <div className="panel-heading"><span>01 / PRODUCTION BRIEF</span><span className="dot"/></div>
          <h2>Mulai materi</h2>
          <label htmlFor="topic">Topik pembelajaran</label>
          <input id="topic" value={topic} onChange={event => setTopic(event.target.value)} />
          <div className="meta-grid">
            <div><small>MATA PELAJARAN</small><b>{manifest.subject}</b></div>
            <div><small>JENJANG</small><b>{manifest.grade}</b></div>
          </div>
          <button className="primary" onClick={startJob}>Simpan job produksi <span>↗</span></button>
          {job && <div className="job-card"><small>JOB TERSIMPAN · {job.id.slice(0, 8)}</small><b>{job.title}</b><div className="progress"><i style={{width:`${job.progress}%`}}/></div><small>{job.progress}% · {job.stage} · private storage</small></div>}
          {jobError && <p className="auth-error" role="alert">{jobError}</p>}
          <div className="pipeline">
            <span>PIPELINE</span>
            {['Materi & referensi','Storyboard','Scene 3D','Audio narasi','HTML interaktif','Video animasi','QA & YouTube'].map((step,index)=><div className="pipeline-step" key={step}><i>{String(index+1).padStart(2,'0')}</i>{step}<b>{index===0?'●':'○'}</b></div>)}
          </div>
          <div className="job-history">
            <div className="panel-heading"><span>JOB TERSIMPAN</span><button className="text-button" onClick={refreshJobs}>{loadingJobs ? 'Memuat…' : 'Muat ulang'}</button></div>
            {jobs.length === 0 && <p className="muted">Belum ada job tersimpan.</p>}
            {jobs.slice(0, 6).map(item => (
              <div className="job-history-item" key={item.id}>
                <b>{item.title}</b><small>{item.stage} · {item.progress}% · {new Date(item.updatedAt).toLocaleString('id-ID')}</small>
              </div>
            ))}
          </div>
        </aside>
        <section className="panel preview">
          <div className="panel-heading"><span>02 / THREE.JS SCENE PREVIEW</span><span className="live">● LIVE RENDER</span></div>
          <div className="scene-title"><div><h2>{manifest.title}</h2><p>Simulasi orbit sederhana · drag untuk memutar · scroll untuk zoom</p></div><span className="tag">INTERACTIVE</span></div>
          <SceneCanvas sceneSpec={sceneSpec} transformMode={sceneTransformMode} selectedNodeId={selectedSceneNodeId} onSceneChange={setSceneSpec} onSelectionChange={setSelectedSceneNodeId} />
          <SceneStudioPanel scene={sceneSpec} onChange={setSceneSpec} transformMode={sceneTransformMode} onTransformModeChange={setSceneTransformMode} selectedId={selectedSceneNodeId} onSelectedIdChange={setSelectedSceneNodeId} />
          <div className="scene-legend"><span><i className="sun"/> Matahari</span><span><i className="planet"/> Planet</span><span><i className="moon"/> Satelit</span></div>
        </section>
      </section>
      <HtmlStudioPanel initialTitle="Proyek baru" sceneSpec={sceneSpec} onSceneChange={setSceneSpec} />
      <section className="lower-grid">
        <article className="panel lesson">
          <div className="panel-heading"><span>03 / STUDENT HTML PLAYER</span><span className="tag">PREVIEW</span></div>
          <h2>Video pembelajaran</h2>
          <div className="video-placeholder"><div className="play">▶</div><span>Video YouTube akan tampil di sini setelah upload terverifikasi.</span></div>
          <p className="muted">Status video: <b>Belum diunggah</b>. URL tidak dibuat otomatis atau diasumsikan tersedia.</p>
        </article>
        <article className="panel quiz">
          <div className="panel-heading"><span>04 / LEARNING CHECKPOINT</span><span className="tag">SAMPLE</span></div>
          <h2>Cek pemahaman</h2>
          <p>{manifest.assessment[0].question}</p>
          {manifest.assessment[0].options.map(option=><button key={option} className={`option ${answer===option?'selected':''}`} onClick={()=>{setAnswer(option);setChecked(false)}}>{option}</button>)}
          <button className="secondary" disabled={!answer} onClick={()=>setChecked(true)}>Periksa jawaban</button>
          {checked && <p className={answer===manifest.assessment[0].answer?'feedback good':'feedback'}>{answer===manifest.assessment[0].answer?'Benar! Matahari menjadi pusat tata surya.':'Belum tepat. Coba perhatikan kembali scene 3D.'}</p>}
        </article>
      </section>
      <section className="panel asset-library">
        <div className="panel-heading"><span>05 / PRIVATE ASSET LIBRARY</span><button className="text-button" onClick={refreshAssets}>Muat ulang</button></div>
        <div className="asset-library-head">
          <div><h2>Aset produksi</h2><p className="muted">Audio, gambar, dan video tersimpan privat. Upload JSON/Base64 dibatasi 3 MiB per file.</p></div>
          <label className="asset-upload">{uploadingAsset ? 'Mengunggah…' : 'Tambah aset'}<input type="file" accept="audio/wav,audio/mpeg,image/png,image/jpeg,image/webp,video/mp4" disabled={uploadingAsset} onChange={uploadAsset}/></label>
        </div>
        {assetError && <p className="auth-error" role="alert">{assetError}</p>}
        {assets.length === 0 && <p className="muted">Belum ada aset tersimpan.</p>}
        <div className="asset-list">
          {assets.slice(0, 8).map(asset => (
            <div className="asset-item" key={asset.id}>
              <div><b>{asset.filename}</b><small>{asset.contentType} · {(asset.sizeBytes / 1024).toFixed(1)} KB · {asset.sha256.slice(0, 12)}…</small></div>
              <a href={`/api/assets?id=${encodeURIComponent(asset.id)}`}>Unduh</a>
            </div>
          ))}
        </div>
      </section>
      <section className="panel manifest-editor">
        <div className="panel-heading"><span>06 / CANONICAL SCENE MANIFEST</span><span className="tag">JSON VALIDATOR</span></div>
        <h2>Editor Scene Manifest</h2>
        <p className="muted">Manifest yang lolos validasi disimpan sebagai metadata job dan menjadi kontrak untuk pipeline HTML/video berikutnya.</p>
        <textarea
          aria-label="Scene Manifest JSON"
          spellCheck={false}
          value={manifestDraft}
          onChange={event => { setManifestDraft(event.target.value); setManifestChecked(false); setManifestErrors([]) }}
        />
        <div className="manifest-actions">
          <button className="secondary" onClick={validateManifestDraft}>Validasi manifest</button>
          {manifestChecked && manifestErrors.length === 0 && <span className="feedback good">Manifest valid</span>}
          {manifestChecked && manifestErrors.length > 0 && <span className="auth-error">{manifestErrors.length} masalah ditemukan</span>}
        </div>
        {manifestErrors.length > 0 && <ul className="manifest-errors">{manifestErrors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
      </section>
      <footer><span>EDU3D STUDIO · ADMIN WORKSPACE</span><span>Job records are stored in private Blob storage</span></footer>
    </main>
  )
}
