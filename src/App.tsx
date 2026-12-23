import { lazy, Suspense, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
const SceneCanvas = lazy(() => import('./components/SceneCanvas'))
const SceneStudioPanel = lazy(() => import('./components/SceneStudioPanel'))
import type { ProjectScene } from './domain/project-manifest'
import { demoThreeScene } from './data/demo-three-scene'
const HtmlStudioPanel = lazy(() => import('./components/HtmlStudioPanel'))
const ReviewQueuePanel = lazy(() => import('./components/ReviewQueuePanel'))
const MembershipAdminPanel = lazy(() => import('./components/MembershipAdminPanel'))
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
  type ProductionJob
} from './services/orchestrator'

type AuthState = 'checking' | 'signed-out' | 'signed-in'

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('checking')
  const [principalRole, setPrincipalRole] = useState<string | null>(null)
  const [sceneSpec, setSceneSpec] = useState<ProjectScene>(demoThreeScene)
  const [sceneTransformMode, setSceneTransformMode] = useState<"translate" | "rotate" | "scale">("translate")
  const [selectedSceneNodeId, setSelectedSceneNodeId] = useState(demoThreeScene.nodes[0]?.id ?? "")
  const [sceneReady, setSceneReady] = useState(false)
  const [assetSources, setAssetSources] = useState<Record<string, string>>({})
  const assetSourcesRef = useRef<Record<string, string>>({})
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

  useEffect(() => { assetSourcesRef.current = assetSources }, [assetSources])
  useEffect(() => () => { Object.values(assetSourcesRef.current).forEach(url => URL.revokeObjectURL(url)) }, [])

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
        setPrincipalRole(status.authenticated ? status.role : null)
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
          setPrincipalRole(null)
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
    if (authState === 'signed-in' && (principalRole === 'admin' || principalRole === 'author')) {
      void refreshJobs()
      void refreshAssets()
    }
  }, [authState, principalRole])

  async function refreshAuthorizationAfterAuth() {
    const status = await getAuthStatus()
    if (status.authenticated) {
      setAuthState('signed-in'); setPrincipalRole(status.role); setAuthNotice(''); setAuthError(''); setPassword(''); setOtp(''); return true
    }
    setAuthState('signed-out'); setPrincipalRole(null)
    if (status.identityVerified && status.authorizationAvailable) setAuthNotice('Email sudah terverifikasi. Membership owner/admin belum aktif. Super Admin harus di-bootstrap secara eksplisit untuk akun terverifikasi ini.')
    else if (status.identityVerified) setAuthNotice('Identitas terverifikasi, tetapi DATABASE_URL belum tersedia pada server. Akses workspace ditolak sampai koneksi otorisasi siap.')
    else setAuthNotice('Sesi belum dapat diverifikasi oleh API Edu3D.')
    return false
  }
  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setAuthError(''); setAuthNotice('')
    try {
      if (authMode === 'legacy') { await loginAdmin(password); setPassword(''); setAuthState('signed-in'); setPrincipalRole('admin'); return }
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
      setAuthState('signed-out'); setPrincipalRole(null); setJobs([]); setAssets([]); setJob(null); setAuthMode('sign-in')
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

  if (authState === 'signed-in' && !['admin', 'author', 'reviewer', 'learner'].includes(principalRole ?? '')) {
    return <main className="shell"><header className="topbar"><div className="brand-mark">E3D</div><div><strong>Edu3D Studio</strong><small>Learning production workspace</small></div><span className="status">ROLE NOT VERIFIED</span><button className="logout" onClick={signOut}>Keluar</button></header><section className="panel"><h2>Akses workspace ditahan</h2><p className="muted">Server belum mengembalikan role aktif yang valid untuk sesi ini. Akses editor dan data workspace tidak diberikan.</p></section></main>
  }

  if (principalRole === 'reviewer' || principalRole === 'learner') {
    return (
      <main className="shell">
        <header className="topbar">
          <div className="brand-mark">E3D</div>
          <div><strong>Edu3D Studio</strong><small>Learning production workspace</small></div>
          <span className="status">{principalRole.toUpperCase()} SESSION</span>
          <button className="logout" onClick={signOut}>Keluar</button>
        </header>
        {principalRole === 'reviewer' ? <Suspense fallback={<div className="scene-loading">Memuat antrean review…</div>}><ReviewQueuePanel role="reviewer" /></Suspense> :
          <section className="panel"><h2>Ruang belajar belum diaktifkan</h2><p className="muted">Akun learner terverifikasi, tetapi layanan delivery learner belum dinyatakan siap. Tidak ada konten yang dibuka sebelum publication dan learner-delivery gate diterima.</p></section>}
        <footer><span>EDU3D STUDIO · {principalRole.toUpperCase()} WORKSPACE</span><span>Role-scoped access</span></footer>
      </main>
    )
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-mark">E3D</div>
        <div><strong>Edu3D Studio</strong><small>Learning production workspace</small></div>
        <span className="status">{(principalRole ?? 'ADMIN').toUpperCase()} SESSION</span>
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
          <Suspense fallback={<div className="scene-loading" role="status">Memuat editor scene 3D…</div>}>
            <SceneCanvas sceneSpec={sceneSpec} assetSources={assetSources} transformMode={sceneTransformMode} selectedNodeId={selectedSceneNodeId} onSceneChange={setSceneSpec} onSelectionChange={setSelectedSceneNodeId} />
            <SceneStudioPanel scene={sceneSpec} onChange={setSceneSpec} assetSources={assetSources} onAssetSourcesChange={sources => { Object.values(assetSourcesRef.current).forEach(url => URL.revokeObjectURL(url)); assetSourcesRef.current = sources; setAssetSources(sources) }} transformMode={sceneTransformMode} onTransformModeChange={setSceneTransformMode} selectedId={selectedSceneNodeId} onSelectedIdChange={setSelectedSceneNodeId} />
          </Suspense>
          <div className="scene-legend"><span><i className="sun"/> Matahari</span><span><i className="planet"/> Planet</span><span><i className="moon"/> Satelit</span></div>
        </section>
      </section>
      <Suspense fallback={<div className="scene-loading" role="status">Memuat editor HTML interaktif…</div>}>
        <HtmlStudioPanel initialTitle="Proyek baru" sceneSpec={sceneSpec} onSceneChange={setSceneSpec} />
      </Suspense>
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
      {principalRole === 'admin' && <Suspense fallback={<div className="scene-loading">Memuat administrasi membership…</div>}><MembershipAdminPanel /></Suspense>}
      <Suspense fallback={<div className="scene-loading">Memuat workflow review…</div>}>
        <ReviewQueuePanel role={principalRole === 'author' ? 'author' : 'admin'} />
      </Suspense>
      <footer><span>EDU3D STUDIO · {(principalRole ?? "ADMIN").toUpperCase()} WORKSPACE</span><span>Job records are stored in private Blob storage</span></footer>
    </main>
  )
}
