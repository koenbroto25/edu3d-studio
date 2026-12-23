import { validateProjectScene, type ProjectScene } from "./project-manifest.ts";

export interface PortableSceneAsset {
  id: string;
  filename: string;
  contentType: "model/gltf-binary";
  sha256: string;
  base64: string;
}
export interface PortableScenePackage {
  format: "edu3d-portable-scene";
  version: 1;
  createdAt: string;
  scene: ProjectScene;
  assets: PortableSceneAsset[];
}
export interface DecodedPortableSceneAsset extends Omit<PortableSceneAsset,"base64"> { bytes: Uint8Array }
export interface DecodedPortableScenePackage { scene: ProjectScene; assets: DecodedPortableSceneAsset[] }

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
  }
  return btoa(binary);
}
function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
async function sha256(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength); copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", copy.buffer);
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2,"0")).join("");
}
export async function encodePortableSceneAsset(id:string,filename:string,contentType:string,bytes:Uint8Array):Promise<PortableSceneAsset>{
  if(!id.trim()||!filename.trim()||contentType!=="model/gltf-binary"||bytes.length===0||bytes.length>25*1024*1024)throw new Error("Metadata atau isi aset GLB tidak valid.");
  return {id,filename:filename.replace(/[\\/\0]/g,"_").slice(0,180),contentType:"model/gltf-binary",sha256:await sha256(bytes),base64:toBase64(bytes)};
}
export async function decodePortableScenePackage(value:unknown):Promise<DecodedPortableScenePackage>{
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Portable package harus berupa object.");
  const input=value as Record<string,unknown>;
  if(input.format!=="edu3d-portable-scene"||input.version!==1||!Array.isArray(input.assets))throw new Error("Format atau versi portable package tidak didukung.");
  const sceneErrors=validateProjectScene(input.scene);
  if(sceneErrors.length)throw new Error("Scene package tidak valid: "+sceneErrors.join(" "));
  const scene=input.scene as ProjectScene;
  const ids=new Set<string>();
  let totalEncodedBytes=0;
  const assets:DecodedPortableSceneAsset[]=[];
  for(const item of input.assets){
    if(!item||typeof item!=="object"||Array.isArray(item))throw new Error("Metadata aset portable tidak valid.");
    const asset=item as Record<string,unknown>;
    if(typeof asset.id!=="string"||!asset.id||ids.has(asset.id)||typeof asset.filename!=="string"||
      asset.contentType!=="model/gltf-binary"||typeof asset.sha256!=="string"||!/^[a-f0-9]{64}$/i.test(asset.sha256)||
      typeof asset.base64!=="string"||asset.base64.length>34*1024*1024)throw new Error("Metadata aset portable tidak valid.");
    totalEncodedBytes+=asset.base64.length;
    if(totalEncodedBytes>64*1024*1024)throw new Error("Portable package melewati batas total 48 MiB.");
    ids.add(asset.id);
    const bytes=fromBase64(asset.base64);
    if(await sha256(bytes)!==asset.sha256.toLowerCase())throw new Error("Checksum aset portable tidak cocok: "+asset.id);
    assets.push({id:asset.id,filename:asset.filename,contentType:"model/gltf-binary",sha256:asset.sha256.toLowerCase(),bytes});
  }
  const required=new Set(scene.assetIds);
  if(required.size!==ids.size||[...required].some(id=>!ids.has(id)))throw new Error("Daftar aset package tidak sama dengan referensi scene.");
  return {scene,assets};
}
