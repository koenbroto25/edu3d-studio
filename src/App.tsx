import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import SceneCanvas from './components/SceneCanvas'
import SceneStudioPanel from './components/SceneStudioPanel'
import { createProjectManifest, type ProjectScene, type LearningArtifact } from './domain/project-manifest'
import { demoThreeScene } from './data/demo-three-scene'
import HtmlStudioPanel from './components/HtmlStudioPanel'
import manifest from './data/scene-manifest.json'
import { parseSceneManifest } from './services/manifest'
import {
  createProductionJob,
  getAuthStatus,
  listProductionJobs,
  listProductionAssets,
  uploadProductionAsset,
  loginAdmin,
  logoutAdmin,
  type AssetRecord,
  type ProductionJob,
  generateLearningDraft,
  saveProjectManifest,
  synthesizeNarration,
  openPrivateAsset
} from './services/orchestrator'

type AuthState = 'checking' | 'signed-out' | 'signed-in'

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('checking')
  const [sceneSpec, setSceneSpec] = useState<ProjectScene>(demoThreeScene)
  const [sceneTransformMode, setSceneTransformMode] = useState<"translate" | "rotate" | "scale">("translate")
  const [selectedSceneNodeId, setSelectedSceneNodeId] = useState(demoThreeScene.nodes[0]?.id ?? "")
  const [sceneReady, setSceneReady] = useState(false)
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [otp, setOtp] = useState('')
  const [authMode, setAuthMode] = useState<'sign-in' | 'sign-up' | 'verify' | 'legacy'>('sign-in')
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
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
  const [generatedLearning, setGeneratedLearning] = useState<LearningArtifact | null>(null)
  const [learningBusy, setLearningBusy] = useState(false)
  const [learningError, setLearningError] = useState('')
  const [learningSavedId, setLearningSavedId] = useState('')
  const [narrationText, setNarrationText] = useState('')
  const [narrationVoice, setNarrationVoice] = useState('Kore')
  const [narrationBusy, setNarrationBusy] = useState(false)
  const [narrationError, setNarrationError] = useState('')
  const [narrationUrl, setNarrationUrl] = useState('')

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
    getAuthStatus()
      .then(status => {
        if (!active) return
        setAuthState(status.authenticated ? 'signed-in' : 'signed-out')
        if (status.identityVerified && !status.authenticated) {
          setAuthNotice(status.authorizationAvailable
            ? 'Email sudah terverifikasi. Akun belum memiliki membership owner/admin aktif; akses workspace menunggu bootstrap Super Admin.'
            : 'Identitas terverifikasi, tetapi koneksi database otorisasi belum dikonfigurasi. Akses tetap ditolak sampai konfigurasi server tersedia.')
        } else {
          void import('./services/neon-auth').then(auth => {
            if (!auth.isNeonAuthConfigured() && active) setAuthNotice('Neon Auth belum terhubung pada frontend trial. Atur VITE_NEON_AUTH_URL atau gunakan login pemulihan admin.')
          })
        }
      })
      .catch(() => {
        if (active) {
          setAuthState('signed-out')
          void import('./services/neon-auth').then(auth => {
            if (!auth.isNeonAuthConfigured() && active) setAuthNotice('Neon Auth belum terhubung pada frontend trial. Atur VITE_NEON_AUTH_URL atau gunakan login pemulihan admin.')
          })
        }
      })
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

  async function refreshAuthorizationAfterAuth() {
    const status = await getAuthStatus()
    if (status.authenticated) {
      setAuthState('signed-in'); setAuthNotice(''); setAuthError(''); setPassword(''); setOtp(''); return true
    }
    setAuthState('signed-out')
    if (status.identityVerified && status.authorizationAvailable) setAuthNotice('Email sudah terverifikasi. Membership owner/admin belum aktif. Super Admin harus di-bootstrap secara eksplisit untuk akun terverifikasi ini.')
    else if (status.identityVerified) setAuthNotice('Identitas terverifikasi, tetapi DATABASE_URL belum tersedia pada server. Akses workspace ditolak sampai koneksi otorisasi siap.')
    else setAuthNotice('Sesi belum dapat diverifikasi oleh API Edu3D.')
    return false
  }
  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setAuthError(''); setAuthNotice('')
    try {
      if (authMode === 'legacy') { await loginAdmin(password); setPassword(''); setAuthState('signed-in'); return }
      const auth = await import('./services/neon-auth')
      if (authMode === 'sign-up') {
        await auth.signUpNeon(email.trim(), password, fullName.trim() || email.trim().split('@')[0])
        setAuthMode('verify'); setOtp(''); setAuthNotice('Pendaftaran diterima oleh Neon Auth. Masukkan kode OTP dari email untuk memverifikasi alamat email.'); return
      }
      if (authMode === 'verify') { await auth.verifyNeonEmailOtp(email.trim(), otp.trim()); await refreshAuthorizationAfterAuth(); return }
      await auth.signInNeon(email.trim(), password); await refreshAuthorizationAfterAuth()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Autentikasi gagal.'
      if (authMode === 'sign-in' && /EMAIL_NOT_VERIFIED|email.{0,30}(not verified|belum terverifikasi)|belum terverifikasi.{0,30}email/i.test(message)) {
        setAuthMode('verify'); setAuthNotice('Email belum terverifikasi. Kirim ulang OTP, lalu masukkan kode dari email.'); setAuthError('')
      } else setAuthError(message)
    }
  }
  async function resendOtp() {
    setAuthError(''); setAuthNotice('')
    try { const auth = await import('./services/neon-auth'); await auth.resendNeonEmailOtp(email.trim()); setAuthNotice('Permintaan OTP diterima. Periksa inbox dan folder spam sebelum meminta kode baru.') }
    catch (error) { setAuthError(error instanceof Error ? error.message : 'Pengiriman OTP gagal.') }
  }
  function changeAuthMode(mode: 'sign-in' | 'sign-up' | 'legacy') { setAuthMode(mode); setAuthError(''); setAuthNotice('') }
  async function signOut() {
    try {
      const auth = await import('./services/neon-auth'); await auth.signOutNeon(); await logoutAdmin()
      setAuthState('signed-out'); setJobs([]); setAssets([]); setJob(null); setAuthMode('sign-in')
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Logout gagal.') }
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

  async function createLearningMaterial() {
    setLearningBusy(true); setLearningError(''); setLearningSavedId('')
    try {
      const learning = await generateLearningDraft({
        title: topic.trim() || 'Materi pembelajaran',
        brief: 'Buat materi pembelajaran lengkap yang dapat digunakan ulang. Sertakan tujuan, penjelasan bertahap, contoh, aktivitas, latihan, refleksi, dan asesmen dengan kunci jawaban serta rubrik guru.',
        subject: manifest.subject, grade: manifest.grade,
        curriculum: 'Gunakan kurikulum yang dinyatakan guru; tandai hal yang perlu diverifikasi dan jangan mengarang standar resmi.',
        audience: manifest.grade, language: 'id'
      })
      const project = createProjectManifest({ title: topic.trim() || 'Materi pembelajaran', brief: 'Materi belajar yang dibuat melalui AI dan menunggu review guru.', kind: 'learning', language: 'id', audience: manifest.grade, outputs: ['learning'] })
      project.learning = learning
      const saved = await saveProjectManifest(project)
      setGeneratedLearning(learning); setLearningSavedId(saved.project.id)
      const firstLesson = learning.lessons[0]
      if (firstLesson) setNarrationText([firstLesson.title, firstLesson.content].join('\n\n'))
    } catch (error) { setLearningError(error instanceof Error ? error.message : 'Generasi atau penyimpanan materi gagal.') }
    finally { setLearningBusy(false) }
  }

  async function createNarration() {
    if (!narrationText.trim()) return
    setNarrationBusy(true); setNarrationError('')
    try {
      const asset = await synthesizeNarration({ text: narrationText.trim(), voice: narrationVoice })
      const url = await openPrivateAsset(asset.id)
      setNarrationUrl(current => { if (current) URL.revokeObjectURL(current); return url })
      await refreshAssets()
    } catch (error) { setNarrationError(error instanceof Error ? error.message : 'Produksi narasi gagal.') }
    finally { setNarrationBusy(false) }
  }

  useEffect(() => () => { if (narrationUrl) URL.revokeObjectURL(narrationUrl) }, [narrationUrl])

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
          <span className="status">{authState === 'checking' ? 'CHECKING SESSION' : 'NEON AUTH TRIAL'}</span>
        </header>
        <section className="auth-shell">
          <form className="panel auth-card" onSubmit={submitAuth}>
            <p className="eyebrow">SECURE WORKSPACE</p>
            <h1>{authMode === 'sign-up' ? 'Buat akun trial' : authMode === 'verify' ? 'Verifikasi email' : authMode === 'legacy' ? 'Login pemulihan admin' : 'Masuk ke Edu3D Studio'}</h1>
            <p className="intro">Gunakan email dan kata sandi untuk Neon Auth. Verifikasi OTP wajib. Akun baru tidak otomatis memperoleh akses workspace atau hak Super Admin.</p>
            {authState === 'checking' ? <p className="muted">Memeriksa sesi autentikasi…</p> : authMode === 'legacy' ? <>
              <label htmlFor="admin-password">Kata sandi administrator lama</label>
              <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required minLength={16} />
              <button className="primary" type="submit" disabled={!password}>Masuk dengan pemulihan admin <span>↗</span></button>
              <button className="secondary auth-secondary" type="button" onClick={() => changeAuthMode('sign-in')}>Kembali ke Neon Auth</button>
            </> : authMode === 'verify' ? <>
              <label htmlFor="auth-email-verify">Email terdaftar</label>
              <input id="auth-email-verify" type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" />
              <label htmlFor="auth-otp">Kode OTP</label>
              <input id="auth-otp" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 8))} required minLength={6} maxLength={8} />
              <button className="primary" type="submit" disabled={!email || otp.trim().length < 6}>Verifikasi email <span>↗</span></button>
              <button className="secondary auth-secondary" type="button" onClick={resendOtp} disabled={!email}>Kirim ulang OTP</button>
              <button className="auth-link" type="button" onClick={() => changeAuthMode('sign-in')}>Kembali ke login</button>
            </> : <>
              {authMode === 'sign-up' && <><label htmlFor="auth-name">Nama</label><input id="auth-name" value={fullName} onChange={event => setFullName(event.target.value)} autoComplete="name" required /></>}
              <label htmlFor="auth-email">Email</label>
              <input id="auth-email" type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" />
              <label htmlFor="auth-password">Kata sandi</label>
              <input id="auth-password" type="password" value={password} onChange={event => setPassword(event.target.value)} required minLength={8} autoComplete={authMode === 'sign-up' ? 'new-password' : 'current-password'} />
              <button className="primary" type="submit" disabled={!email || password.length < 8}>{authMode === 'sign-up' ? 'Daftar dan kirim OTP' : 'Masuk'} <span>↗</span></button>
              <button className="auth-link" type="button" onClick={() => changeAuthMode(authMode === 'sign-up' ? 'sign-in' : 'sign-up')}>{authMode === 'sign-up' ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar trial'}</button>
              <button className="secondary auth-secondary" type="button" onClick={() => changeAuthMode('legacy')}>Login pemulihan admin lama</button>
            </>}
            {authNotice && <p className="auth-notice" role="status">{authNotice}</p>}
            {authError && <p className="auth-error" role="alert">{authError}</p>}
          </form>
        </section>
        <footer><span>EDU3D STUDIO · TRIAL AUTH</span><span>Neon Auth JWT · workspace membership enforced server-side</span></footer>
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
      <section className="panel learning-production">
        <div className="panel-heading"><span>AI LEARNING MATERIAL PRODUCTION</span><span className="tag">GEMINI · PRIVATE MANIFEST</span></div>
        <h2>Hasilkan materi belajar</h2>
        <p className="muted">Membuat materi dengan Gemini, memvalidasi Project Manifest, lalu menyimpannya ke private storage. Hasil tetap memerlukan review akademik guru.</p>
        <button className="primary" type="button" onClick={createLearningMaterial} disabled={learningBusy || !topic.trim()}>{learningBusy ? 'Membuat dan menyimpan materi…' : 'Generate materi dengan AI'}</button>
        {learningError && <p className="auth-error" role="alert">{learningError}</p>}
        {generatedLearning && <div className="generated-learning" role="status"><p className="feedback good">Materi tersimpan · Project {learningSavedId.slice(0, 8)}</p><p><b>{generatedLearning.subject} · {generatedLearning.grade}</b></p><ul>{generatedLearning.lessons.map(lesson => <li key={lesson.id}>{lesson.title}</li>)}</ul><p>{generatedLearning.assessment.length} soal asesmen tersedia. Kunci jawaban tersimpan di manifest guru dan tidak disertakan pada ekspor siswa.</p></div>}
        <div className="panel-heading"><span>GEMINI TEXT-TO-SPEECH</span><span className="tag">PRIVATE WAV</span></div>
        <label htmlFor="narration-text">Naskah narasi</label>
        <textarea id="narration-text" value={narrationText} onChange={event => setNarrationText(event.target.value)} rows={5} maxLength={12000} placeholder="Generate materi terlebih dahulu atau masukkan naskah narasi." />
        <label htmlFor="narration-voice">Suara narator</label>
        <select id="narration-voice" value={narrationVoice} onChange={event => setNarrationVoice(event.target.value)}><option value="Kore">Kore</option><option value="Zephyr">Zephyr</option><option value="Puck">Puck</option><option value="Charon">Charon</option><option value="Aoede">Aoede</option></select>
        <button className="secondary" type="button" onClick={createNarration} disabled={narrationBusy || !narrationText.trim()}>{narrationBusy ? 'Membuat audio…' : 'Buat audio narasi'}</button>
        {narrationError && <p className="auth-error" role="alert">{narrationError}</p>}
        {narrationUrl && <audio controls preload="metadata" src={narrationUrl}>Browser tidak mendukung pemutar audio.</audio>}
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
