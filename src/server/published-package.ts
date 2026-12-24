import { G04_CHAPTERS } from "../data/g04-course.js";
import { validateProjectManifest, type ProjectManifest } from "../domain/project-manifest.js";
import { buildSceneAssetPackage, renderProjectHtml, renderProjectSiteFiles } from "../services/html-renderer.js";

function isG04Project(manifest:ProjectManifest):boolean{
 const ids=new Set([...manifest.sources.map(source=>source.id),...(manifest.learningExperience?.sourceDossier.sourceRefs??[]).map(ref=>ref.sourceId)]);
 return G04_CHAPTERS.some(chapter=>chapter.sources.some(source=>ids.has(source.id)));
}
/** Build the learner-safe static files only after the caller has verified the server-owned publication record. */
export async function buildPublishedProjectFiles(manifest:ProjectManifest,fetchAsset:typeof fetch=fetch):Promise<Record<string,Uint8Array|string>>{
 const errors=validateProjectManifest(manifest);
 if(errors.length)throw new Error("Project Manifest tidak valid: "+errors.join(" "));
 if(manifest.threejs.enabled&&manifest.threejs.scenes.length>1)throw new Error("Paket offline saat ini menerima maksimal satu scene 3D per project.");
 const files:Record<string,Uint8Array|string>={};
 if(isG04Project(manifest)){
  for(const chapter of G04_CHAPTERS){
   const chapterManifest:ProjectManifest={
    ...manifest,
    project:{...manifest.project,title:chapter.studentTitle,brief:chapter.scope+" Batas materi: "+chapter.boundary+" Status sumber: "+chapter.sourceStatus+"."},
    outputs:["html","learning"],
    sources:chapter.sources,
    learning:chapter.experience.learning,
    learningExperience:chapter.experience,
    videoProduction:undefined,
    content:{...manifest.content,pages:[]},
    storyboard:{...manifest.storyboard,shots:[]}
   };
   files["student-players/"+chapter.code+"/index.html"]=renderProjectHtml(chapterManifest);
  }
  files["index.html"]="<!doctype html><html lang=\"id\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>"+manifest.project.title+"</title><body><main><h1>"+manifest.project.title+"</h1><p>Pilih bab untuk belajar secara offline.</p><ul>"+G04_CHAPTERS.map(ch=>"<li><a href=\"student-players/"+ch.code+"/index.html\">"+ch.studentTitle+"</a></li>").join("")+"</ul></main></body></html>";
  files["README.txt"]="Paket belajar Edu3D Studio yang sudah disetujui dan diterbitkan. Buka index.html. Progress latihan disimpan lokal pada browser/perangkat. Paket yang sudah diunduh merupakan salinan offline dan tidak dapat ditarik dari perangkat penerima.";
 }else{
  Object.assign(files,renderProjectSiteFiles(manifest));
 }
 if(manifest.threejs.enabled&&manifest.threejs.scenes.length===1){
  const scene=manifest.threejs.scenes[0];
  const packaged=await buildSceneAssetPackage(scene,fetchAsset);
  for(const [path,value] of Object.entries(packaged.files))files[path]=value;
 }
 files["PUBLICATION-METADATA.json"]=JSON.stringify({format:"edu3d-static-publication",version:1,projectId:manifest.project.id,revision:manifest.revision,generatedAt:new Date().toISOString(),delivery:"static-offline",progressStorage:"local-device-only",remoteRevocation:"not-available-after-download"},null,2);
 return files;
}
