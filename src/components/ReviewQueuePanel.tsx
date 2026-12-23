import { useCallback, useEffect, useState } from "react";

type Role = "admin" | "author" | "reviewer";
type Project = { project: { id: string; title?: string }; revision: number };
type Review = { projectId: string; status: string; contentVersion: number; approvedVersion: number | null; assignedReviewerId: string | null; published: boolean; history: Array<{action:string;actorId:string;at:string;comment?:string}> };
async function request<T>(url:string, init?:RequestInit):Promise<T>{
 const response=await fetch(url,{credentials:"same-origin",cache:"no-store",...init,headers:{"Content-Type":"application/json",...(init?.headers??{})}});
 const payload=await response.json().catch(()=>({error:"Respons server tidak valid."}));
 if(!response.ok)throw new Error(typeof payload.error==="string"?payload.error:"Permintaan gagal ("+response.status+").");
 return payload as T;
}
export default function ReviewQueuePanel({role}:{role:Role}){
 const [projects,setProjects]=useState<Project[]>([]);
 const [reviews,setReviews]=useState<Review[]>([]);
 const [projectId,setProjectId]=useState("");
 const [assignees,setAssignees]=useState<Record<string,string>>({});
 const [comments,setComments]=useState<Record<string,string>>({});
 const [notice,setNotice]=useState("");
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 const refresh=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const reviewResult=await request<{reviews:Review[]}>("/api/reviews");
   setReviews(Array.isArray(reviewResult.reviews) ? reviewResult.reviews : []);
   if(role!=="reviewer"){
    const projectResult=await request<{projects:Project[]}>("/api/projects");
    setProjects(Array.isArray(projectResult.projects) ? projectResult.projects : []);
    if(!projectId&&projectResult.projects[0])setProjectId(projectResult.projects[0].project.id);
   }
  }catch(e){setError(e instanceof Error?e.message:"Antrean review gagal dimuat.");}
  finally{setLoading(false);}
 },[role,projectId]);
 useEffect(()=>{void refresh()},[refresh]);
 async function act(id:string,action:string,extra:Record<string,string>={}){
  setError("");setNotice("");
  try{await request("/api/reviews",{method:"POST",body:JSON.stringify({projectId:id,action,...extra})});setNotice("Perubahan review tersimpan.");await refresh();}
  catch(e){setError(e instanceof Error?e.message:"Operasi review gagal.");}
 }
 return <section className="panel" aria-labelledby="review-queue-title">
  <div className="panel-heading"><span>CONTENT GOVERNANCE / REVIEW WORKFLOW</span><button className="text-button" onClick={()=>void refresh()} disabled={loading}>{loading?"Memuat…":"Muat ulang"}</button></div>
  <h2 id="review-queue-title">{role==="reviewer"?"Antrean review":role==="author"?"Pengajuan konten":"Pengelolaan review & publikasi"}</h2>
  <p className="muted">Keputusan review disimpan server-side dan terikat pada revision project. Perubahan revision membatalkan approval dan publication sebelumnya.</p>
  {role!=="reviewer"&&<div className="review-submit">
   <label htmlFor="review-project">Project milik workspace</label>
   <select id="review-project" value={projectId} onChange={e=>setProjectId(e.target.value)}>
    {projects.map(p=><option key={p.project.id} value={p.project.id}>{p.project.title||p.project.id} · rev {p.revision}</option>)}
   </select>
   <button className="secondary" disabled={!projectId||loading} onClick={()=>void act(projectId,"submit")}>Ajukan review</button>
  </div>}
  {notice&&<p className="feedback good" role="status">{notice}</p>}
  {error&&<p className="auth-error" role="alert">{error}</p>}
  {reviews.length===0?<p className="muted">Belum ada review yang dapat ditampilkan.</p>:<div className="job-history">
   {reviews.map(r=><article className="job-history-item" key={r.projectId}>
    <b>Project {r.projectId}</b><small>Status: {r.status} · revision {r.contentVersion} · {r.published?"Published":"Belum published"}</small>
    <small>Reviewer: {r.assignedReviewerId||"Belum ditugaskan"}</small>
    {r.history.slice(-3).map((h,i)=><small key={i}>{h.action} · {new Date(h.at).toLocaleString("id-ID")}{h.comment?" · "+h.comment:""}</small>)}
    {role==="admin"&&r.status==="submitted"&&<div className="review-actions"><input aria-label="ID reviewer" placeholder="UUID reviewer aktif" value={assignees[r.projectId]||""} onChange={e=>setAssignees(v=>({...v,[r.projectId]:e.target.value}))}/><button className="secondary" onClick={()=>void act(r.projectId,"assign",{assigneeId:assignees[r.projectId]||""})}>Tetapkan reviewer</button></div>}
    {(role==="reviewer"||role==="admin")&&r.status==="submitted"&&<div className="review-actions">
     <input aria-label="Komentar review" placeholder="Komentar (wajib untuk revisi/tolak)" value={comments[r.projectId]||""} onChange={e=>setComments(v=>({...v,[r.projectId]:e.target.value}))}/>
     <button className="secondary" onClick={()=>void act(r.projectId,"approve")}>Setujui</button>
     <button className="secondary" onClick={()=>void act(r.projectId,"request_changes",{comment:comments[r.projectId]||""})}>Minta revisi</button>
     <button className="secondary" onClick={()=>void act(r.projectId,"reject",{comment:comments[r.projectId]||""})}>Tolak</button>
    </div>}
    {role==="author"&&r.status==="changes_requested"&&<button className="secondary" onClick={()=>void act(r.projectId,"resubmit")}>Kirim ulang</button>}
    {role==="admin"&&r.status==="approved"&&!r.published&&<button className="secondary" onClick={()=>void act(r.projectId,"publish")}>Terbitkan versi disetujui</button>}
    {role==="admin"&&r.published&&<button className="secondary" onClick={()=>void act(r.projectId,"unpublish")}>Tarik publikasi</button>}
    {(role==="admin"||role==="author")&&r.published&&<a href={"/api/published-package?projectId="+encodeURIComponent(r.projectId)}>Unduh paket learner offline</a>}
   </article>)}
  </div>}
 </section>
}
