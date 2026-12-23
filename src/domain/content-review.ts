export type ContentReviewStatus = "draft" | "submitted" | "changes_requested" | "approved" | "rejected";
export type ContentReviewRole = "admin" | "author" | "reviewer";
export interface ContentReviewEvent { action: "submit" | "assign" | "request_changes" | "resubmit" | "approve" | "reject" | "publish" | "unpublish" | "revision_invalidated"; actorId: string; at: string; version: number; comment?: string; assigneeId?: string; }
export interface ContentReviewRecord { status: ContentReviewStatus; contentVersion: number; approvedVersion: number | null; assignedReviewerId: string | null; published: boolean; history: ContentReviewEvent[]; }
export interface ContentReviewCommand { action: Exclude<ContentReviewEvent["action"], "revision_invalidated">; actor: { id: string; role: ContentReviewRole }; at: string; comment?: string; assigneeId?: string; }
export function createContentReviewRecord(contentVersion = 1): ContentReviewRecord {
 if (!Number.isSafeInteger(contentVersion) || contentVersion < 1) throw new Error("Versi konten tidak valid.");
 return { status:"draft",contentVersion,approvedVersion:null,assignedReviewerId:null,published:false,history:[] };
}
function requireIdentity(c:ContentReviewCommand){if(!c.actor.id.trim()||!Number.isFinite(Date.parse(c.at)))throw new Error("Identitas aktor dan waktu audit wajib valid.");}
function requireComment(c:ContentReviewCommand){if(!c.comment?.trim()||c.comment.length>2000)throw new Error("Komentar review wajib diisi (maksimal 2.000 karakter).");}
export function transitionContentReview(current:ContentReviewRecord,c:ContentReviewCommand):ContentReviewRecord{
 requireIdentity(c);const next:ContentReviewRecord={...current,history:[...current.history]};
 const event:ContentReviewEvent={action:c.action,actorId:c.actor.id,at:c.at,version:current.contentVersion,...(c.comment?{comment:c.comment.trim()}:{}),...(c.assigneeId?{assigneeId:c.assigneeId}:{})};
 const admin=c.actor.role==="admin",reviewer=c.actor.role==="reviewer"||admin,assigned=admin||current.assignedReviewerId===c.actor.id;
 const submitter=[...current.history].reverse().find(x=>x.action==="submit"||x.action==="resubmit")?.actorId;
 switch(c.action){
 case "submit": if(c.actor.role!=="author"&&!admin)throw new Error("Hanya penulis atau Admin yang dapat mengajukan review.");if(current.status!=="draft")throw new Error("Hanya draft yang dapat diajukan untuk review.");next.status="submitted";break;
 case "assign":if(!admin||current.status!=="submitted"||!c.assigneeId?.trim())throw new Error("Penugasan reviewer hanya dapat dilakukan Admin pada konten yang diajukan.");next.assignedReviewerId=c.assigneeId;break;
 case "request_changes":if(!reviewer||!assigned||current.status!=="submitted")throw new Error("Reviewer yang ditugaskan diperlukan untuk meminta revisi.");if(c.actor.id===submitter)throw new Error("Penulis tidak boleh meninjau kontennya sendiri.");requireComment(c);next.status="changes_requested";next.published=false;next.approvedVersion=null;break;
 case "resubmit":if(c.actor.role!=="author"||current.status!=="changes_requested"||c.actor.id!==submitter)throw new Error("Hanya penulis pengaju yang dapat mengirim ulang revisi.");next.contentVersion++;next.status="submitted";next.approvedVersion=null;next.published=false;break;
 case "approve":if(!reviewer||!assigned||current.status!=="submitted")throw new Error("Reviewer yang ditugaskan diperlukan untuk menyetujui konten.");if(c.actor.id===submitter)throw new Error("Penulis tidak boleh menyetujui kontennya sendiri.");next.status="approved";next.approvedVersion=current.contentVersion;next.published=false;break;
 case "reject":if(!reviewer||!assigned||current.status!=="submitted")throw new Error("Reviewer yang ditugaskan diperlukan untuk menolak konten.");if(c.actor.id===submitter)throw new Error("Penulis tidak boleh menolak kontennya sendiri.");requireComment(c);next.status="rejected";next.published=false;break;
 case "publish":if(!admin||current.status!=="approved"||current.approvedVersion!==current.contentVersion)throw new Error("Hanya Admin yang dapat menerbitkan versi konten yang sudah disetujui.");next.published=true;break;
 case "unpublish":if(!admin||!current.published)throw new Error("Hanya Admin yang dapat menarik publikasi aktif.");next.published=false;break;
 }
 next.history.push(event);return next;
}
export function assertLearnerPublicationAllowed(r:Pick<ContentReviewRecord,"status"|"contentVersion"|"approvedVersion"|"published">):void{
 if(r.status!=="approved"||!r.published||r.approvedVersion!==r.contentVersion)throw new Error("Publikasi learner ditolak: versi konten harus disetujui dan diterbitkan oleh Admin.");
}

/** Invalidate approval and publication whenever the canonical project revision advances. */
export function invalidateContentReviewForRevision(current: ContentReviewRecord, nextVersion: number, at: string): ContentReviewRecord {
 if (!Number.isSafeInteger(nextVersion) || nextVersion <= current.contentVersion || !Number.isFinite(Date.parse(at))) {
  throw new Error("Revision baru dan waktu invalidasi tidak valid.");
 }
 return {
  ...current,
  status: "draft",
  contentVersion: nextVersion,
  approvedVersion: null,
  assignedReviewerId: null,
  published: false,
  history: [...current.history, {
   action: "revision_invalidated",
   actorId: "system:project-revision",
   at,
   version: nextVersion,
   comment: "Approval dan publication dibatalkan karena project revision berubah."
  }]
 };
}
