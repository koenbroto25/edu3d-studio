import { manifestToRenderScenes, type VideoSceneProps } from "./manifest-to-render-scenes.js";
import { type ProjectManifest } from "./project-manifest.js";
export interface VideoRenderRequest{projectId:string;manifestRevision:number;scenes:VideoSceneProps[];}
export interface VideoRenderResult{artifactUri:string;checksum:string;contentType:"video/mp4";durationMs:number;}
export interface VideoRenderAdapter{render(request:VideoRenderRequest):Promise<VideoRenderResult>;}
export interface RemotionRendererPort{renderMedia(request:VideoRenderRequest):Promise<VideoRenderResult>;}
function validateRenderResult(value:VideoRenderResult):VideoRenderResult{
 if(!value||typeof value!=="object"||typeof value.artifactUri!=="string"||!value.artifactUri.trim()||value.artifactUri.length>2048||typeof value.checksum!=="string"||!value.checksum.trim()||value.checksum.length>256||value.contentType!=="video/mp4"||!Number.isFinite(value.durationMs)||value.durationMs<=0||value.durationMs>86400000)throw new Error("Hasil render tidak memenuhi kontrak artefak MP4 (URI, checksum, tipe konten, durasi).");
 return value;
}
export class RemotionRenderAdapter implements VideoRenderAdapter{
 private readonly renderer:RemotionRendererPort;constructor(renderer:RemotionRendererPort){this.renderer=renderer;}
 async render(request:VideoRenderRequest):Promise<VideoRenderResult>{
  if(!request.projectId||!Number.isInteger(request.manifestRevision)||request.manifestRevision<1||!Array.isArray(request.scenes)||request.scenes.length<1)throw new Error("Permintaan render harus terikat pada project, revision dan minimal satu cue.");
  return validateRenderResult(await this.renderer.renderMedia(request));
 }
}
export function createVideoRenderService(adapter:VideoRenderAdapter){return{renderManifest(manifest:ProjectManifest):Promise<VideoRenderResult>{const scenes=manifestToRenderScenes(manifest);return adapter.render({projectId:manifest.project.id,manifestRevision:manifest.revision,scenes});}};}
