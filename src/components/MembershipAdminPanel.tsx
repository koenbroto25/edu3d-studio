import { useCallback, useEffect, useState } from "react";
type Membership={userId:string;email:string;name:string;role:string;status:string;createdAt:string;updatedAt:string};
type Event={id:string;targetUserId:string;actorUserId:string;action:string;previousRole:string|null;nextRole:string|null;previousStatus:string|null;nextStatus:string;createdAt:string};
async function api<T>(url:string,init?:RequestInit):Promise<T>{
 const response=await fetch(url,{credentials:"same-origin",cache:"no-store",...init,headers:{"Content-Type":"application/json",...(init?.headers??{})}});
 const payload=await response.json().catch(()=>({error:"Respons server tidak valid."}));
 if(!response.ok)throw new Error(typeof payload.error==="string"?payload.error:"Permintaan gagal ("+response.status+").");
 return payload as T;
}
export default function MembershipAdminPanel(){
 const [rows,setRows]=useState<Membership[]>([]),[events,setEvents]=useState<Event[]>([]);
 const [userId,setUserId]=useState(""),[role,setRole]=useState("editor"),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const refresh=useCallback(async()=>{
  setBusy(true);setError("");
  try{const [m,e]=await Promise.all([api<{memberships:Membership[]}>("/api/admin/memberships"),api<{events:Event[]}>("/api/admin/memberships?events=true")]);setRows(Array.isArray(m.memberships)?m.memberships:[]);setEvents(Array.isArray(e.events)?e.events:[]);}
  catch(err){setError(err instanceof Error?err.message:"Membership gagal dimuat.");}
  finally{setBusy(false);}
 },[]);
 useEffect(()=>{void refresh()},[refresh]);
 async function act(action:string,target:string,extra:Record<string,string>={}){
  setError("");setNotice("");
  try{await api("/api/admin/memberships",{method:"POST",body:JSON.stringify({action,userId:target,...extra})});setNotice("Perubahan membership dan audit event tersimpan.");await refresh();}
  catch(err){setError(err instanceof Error?err.message:"Perubahan membership gagal.");}
 }
 return <section className="panel" aria-labelledby="membership-admin-title">
  <div className="panel-heading"><span>ADMIN / WORKSPACE GOVERNANCE</span><button className="text-button" disabled={busy} onClick={()=>void refresh()}>{busy?"Memuat…":"Muat ulang"}</button></div>
  <h2 id="membership-admin-title">Provisioning & membership</h2>
  <p className="muted">Pengguna harus sudah mendaftar dan memverifikasi email Neon Auth. Admin hanya memberikan role non-privileged; owner/Admin tidak dapat dibuat atau ditimpa dari panel ini.</p>
  <div className="review-actions">
   <input aria-label="Neon Auth user UUID" placeholder="UUID pengguna Neon Auth terverifikasi" value={userId} onChange={e=>setUserId(e.target.value)}/>
   <select aria-label="Role membership" value={role} onChange={e=>setRole(e.target.value)}>
    <option value="editor">Author (editor)</option><option value="reviewer">Reviewer</option><option value="student">Learner (student)</option><option value="viewer">Viewer</option>
   </select>
   <button className="secondary" disabled={!userId||busy} onClick={()=>void act("provision",userId,{role})}>Aktifkan membership</button>
  </div>
  {notice&&<p className="feedback good" role="status">{notice}</p>}
  {error&&<p className="auth-error" role="alert">{error}</p>}
  <div className="job-history">
   {rows.map(row=><article className="job-history-item" key={row.userId}>
    <b>{row.name} · {row.email}</b><small>{row.userId}</small><small>{row.role} · {row.status}</small>
    <div className="review-actions">
     <select aria-label={"Role baru untuk "+row.email} defaultValue={row.role} disabled={row.role==="owner"||row.role==="admin"} onChange={e=>void act("change_role",row.userId,{role:e.target.value})}>
      <option value="editor">Author</option><option value="reviewer">Reviewer</option><option value="student">Learner</option><option value="viewer">Viewer</option>
      {row.role==="owner"||row.role==="admin"?<option value={row.role}>{row.role}</option>:null}
     </select>
     {row.role!=="owner"&&row.role!=="admin"&&<>{row.status==="active"?<button className="secondary" onClick={()=>void act("suspend",row.userId)}>Suspend</button>:<button className="secondary" onClick={()=>void act("reactivate",row.userId)}>Aktifkan</button>}{row.status!=="revoked"&&<button className="secondary" onClick={()=>void act("revoke",row.userId)}>Cabut akses</button>}</>}
    </div>
   </article>)}
   {rows.length===0&&<p className="muted">Belum ada membership yang dapat ditampilkan.</p>}
  </div>
  <h3>Audit membership terbaru</h3>
  {events.slice(0,10).map(event=><p className="muted" key={event.id}>{event.action} · {event.targetUserId} · {new Date(event.createdAt).toLocaleString("id-ID")}</p>)}
 </section>
}
