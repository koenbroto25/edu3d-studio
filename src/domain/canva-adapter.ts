/** Canva adapter contract. Mock only; no live OAuth/API integration. */
export interface CanvaDesignRequest{workspaceId:string;projectId:string;title:string;designType:"presentation"|"document"|"whiteboard"}
export interface CanvaDesign{designId:string;workspaceId:string;editUrl:string;createdAt:string}
export interface CanvaExportJob{jobId:string;designId:string;status:"queued"|"succeeded"|"failed";downloadUrl:string|null}
export interface CanvaAdapter{createDesign(r:CanvaDesignRequest):Promise<CanvaDesign>;startExport(w:string,id:string,format:"pdf"|"pptx"|"png"):Promise<CanvaExportJob>;getExportJob(w:string,id:string):Promise<CanvaExportJob>}
export class MockCanvaAdapter{
 designs=new Map();jobs=new Map()
 async createDesign(r:CanvaDesignRequest):Promise<CanvaDesign>{if(!r.workspaceId.trim()||!r.projectId.trim()||!r.title.trim())throw Error("Workspace, project and title required.");const id="mock-design-"+(this.designs.size+1);const d={designId:id,workspaceId:r.workspaceId,editUrl:"https://www.canva.com/design/"+id+"/edit",createdAt:new Date().toISOString()};this.designs.set(id,d);return d}
 async startExport(w:string,id:string,_f:"pdf"|"pptx"|"png"):Promise<CanvaExportJob>{const d=this.designs.get(id);if(!d||d.workspaceId!==w)throw Error("Design not found in this workspace.");const j:CanvaExportJob={jobId:"mock-export-"+(this.jobs.size+1),designId:id,status:"queued",downloadUrl:null};this.jobs.set(j.jobId,j);return j}
 async getExportJob(w:string,id:string):Promise<CanvaExportJob>{const j=this.jobs.get(id),d=j&&this.designs.get(j.designId);if(!j||!d||d.workspaceId!==w)throw Error("Export job not found in this workspace.");return j}
 markExported(id:string,url:string):void{const j=this.jobs.get(id);if(j)this.jobs.set(id,{...j,status:"succeeded",downloadUrl:url})}
}
