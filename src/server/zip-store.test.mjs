import test from "node:test";
import assert from "node:assert/strict";
import { createStoredZip } from "./zip-store.ts";
test("creates a ZIP32 archive with local headers, central directory and binary payload",()=>{
 const zip=createStoredZip({"index.html":"<h1>Edu3D</h1>","scene/model.glb":new Uint8Array([0x67,0x6c,0x54,0x46])});
 const view=new DataView(zip.buffer,zip.byteOffset,zip.byteLength);
 assert.equal(view.getUint32(0,true),0x04034b50);
 const eocd=zip.length-22;
 assert.equal(view.getUint32(eocd,true),0x06054b50);
 assert.equal(view.getUint16(eocd+10,true),2);
 assert.equal(view.getUint32(eocd+12,true)>0,true);
});
test("rejects traversal paths and empty archives",()=>{
 assert.throws(()=>createStoredZip({"../secret.txt":"no"}),/tidak aman/);
 assert.throws(()=>createStoredZip({}),/Jumlah file/);
});
