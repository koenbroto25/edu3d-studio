import * as THREE from "three";
function isTexture(value:unknown):value is THREE.Texture{return Boolean(value&&typeof value==="object"&&"isTexture" in value&&value.isTexture===true);}
function collectTextures(value:unknown,textures:Set<THREE.Texture>,visited:Set<object>):void{
 if(!value||typeof value!=="object")return;if(isTexture(value)){textures.add(value);return;}if(visited.has(value))return;visited.add(value);
 if(Array.isArray(value)){for(const item of value)collectTextures(item,textures,visited);return;}for(const nested of Object.values(value))collectTextures(nested,textures,visited);
}
/** Dispose GPU-backed resources reachable from mesh, line, points and sprite object trees. */
export function disposeObjectResources(root:THREE.Object3D):void{
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>(),visited=new Set<object>();
 root.traverse(object=>{
  const renderable=object as THREE.Object3D & {isMesh?:boolean;isLine?:boolean;isPoints?:boolean;isSprite?:boolean;geometry?:THREE.BufferGeometry;material?:THREE.Material|THREE.Material[]};
  if(!renderable.isMesh&&!renderable.isLine&&!renderable.isPoints&&!renderable.isSprite)return;
  if("geometry" in renderable&&renderable.geometry&&!geometries.has(renderable.geometry)){geometries.add(renderable.geometry);renderable.geometry.dispose();}
  const attached=renderable.material;if(!attached)return;
  for(const material of (Array.isArray(attached)?attached:[attached])){if(materials.has(material))continue;materials.add(material);collectTextures(material,textures,visited);material.dispose();}
 });for(const texture of textures)texture.dispose();
}
