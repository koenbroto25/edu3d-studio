import { useState } from 'react'
import SceneCanvas from './components/SceneCanvas'
import manifest from './data/scene-manifest.json'
import { createPrototypeJob, type ProductionJob } from './services/orchestrator'

export default function App() {
  const [topic, setTopic] = useState(manifest.title)
  const [job, setJob] = useState<ProductionJob | null>(null)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)

  async function startJob() {
    setJob(await createPrototypeJob(topic.trim() || 'Materi baru'))
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-mark">E3D</div>
        <div><strong>Edu3D Studio</strong><small>Prototype · ChatGPT-orchestrated learning production</small></div>
        <span className="status">PROTOTYPE</span>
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
          <input id="topic" value={topic} onChange={e => setTopic(e.target.value)} />
          <div className="meta-grid">
            <div><small>MATA PELAJARAN</small><b>{manifest.subject}</b></div>
            <div><small>JENJANG</small><b>{manifest.grade}</b></div>
          </div>
          <button className="primary" onClick={startJob}>Buat draft produksi <span>↗</span></button>
          {job && <div className="job-card"><small>DEMO JOB · {job.id}</small><b>{job.title}</b><div className="progress"><i style={{width:`${job.progress}%`}}/></div><small>{job.progress}% · {job.stage} · belum tersimpan ke server</small></div>}
          <div className="pipeline">
            <span>PIPELINE</span>
            {['Materi & referensi','Storyboard','Scene 3D','Audio narasi','HTML interaktif','Video animasi','QA & YouTube'].map((s,i)=><div className="pipeline-step" key={s}><i>{String(i+1).padStart(2,'0')}</i>{s}<b>{i===0?'●':'○'}</b></div>)}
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
      <footer><span>EDU3D STUDIO · INDEPENDENT PROTOTYPE</span><span>Audio adapter: server API added · live Gemini test pending</span></footer>
    </main>
  )
}