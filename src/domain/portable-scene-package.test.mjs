import test from "node:test";
import assert from "node:assert/strict";
import { decodePortableScenePackage, encodePortableSceneAsset } from "./portable-scene-package.ts";
const scene={id:"scene-1",title:"Offline test",sceneType:"3d",assetIds:["asset-1"],background:"#000000",camera:{position:[0,0,5],fov:50},nodes:[{id:"node-1",name:"Model",type:"gltf-model",assetId:"asset-1",position:[0,0,0],scale:[1,1,1]}]};
test("portable GLB package embeds byte-identical asset and verifies SHA-256",async()=>{
 const bytes=new Uint8Array([0x67,0x6c,0x54,0x46,0x02,0x00,0x00,0x00]);
 const asset=await encodePortableSceneAsset("asset-1","model.glb","model/gltf-binary",bytes);
 const decoded=await decodePortableScenePackage({format:"edu3d-portable-scene",version:1,createdAt:"2026-12-24T00:00:00.000Z",scene,assets:[asset]});
 assert.deepEqual([...decoded.assets[0].bytes],[...bytes]);
 assert.equal(decoded.scene.id,scene.id);
});
test("portable package rejects checksum tampering and missing referenced assets",async()=>{
 const asset=await encodePortableSceneAsset("asset-1","model.glb","model/gltf-binary",new Uint8Array([1,2,3]));
 await assert.rejects(()=>decodePortableScenePackage({format:"edu3d-portable-scene",version:1,scene,assets:[{...asset,base64:"AQIDBA=="}]}),/Checksum/);
 await assert.rejects(()=>decodePortableScenePackage({format:"edu3d-portable-scene",version:1,scene,assets:[]}),/Daftar aset/);
});
