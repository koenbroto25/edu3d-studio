import { useEffect, useState, type FormEvent } from 'react'
import SceneCanvas from './components/SceneCanvas'
import manifest from './data/scene-manifest.json'
import {
  createProductionJob,
  getAdminSession,
  listProductionJobs,
  loginAdmin,
  logoutAdmin,
  type ProductionJob
} from './services/orchestrator'

type AuthState = 'checking' | 'signed-out' | 'signed-in'

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('checking')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [topic, setTopic] = useState(manifest.title)
  const [job, setJob] = useState<ProductionJob | null>(null)
  const [jobs, setJobs] = useState<ProductionJob[]>([])
  const [jobError, setJobError] = useState('')
  const [loadingJobs, setLoadingJobs] = useState(false)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)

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

  useEffect(() => {
    if (authState === 'signed-in') void refreshJobs()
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
      setJob(null)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Logout gagal.')
    }
  }

  async function startJob() {
    setJobError('')
    try {
      const created = await createProductionJob(topic.trim() || 'Materi baru')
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
          <SceneCanvas />
          <div className="scene-legend"><span><i className="sun"/> Matahari</span><span><i className="planet"/> Planet</span><span><i className="moon"/> Satelit</span></div>
        </section>
      </section>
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
      <footer><span>EDU3D STUDIO · ADMIN WORKSPACE</span><span>Job records are stored in private Blob storage</span></footer>
    </main>
  )
}
