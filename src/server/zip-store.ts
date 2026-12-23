export type ZipFileValue = string | Uint8Array;
type Entry = { name: Uint8Array; data: Uint8Array; crc: number; offset: number };
const CRC_TABLE = (() => {
 const table=new Uint32Array(256);
 for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);table[n]=c>>>0;}
 return table;
})();
function crc32(bytes:Uint8Array):number{let c=0xffffffff;for(const b of bytes)c=CRC_TABLE[(c^b)&0xff]^(c>>>8);return(c^0xffffffff)>>>0;}
function concat(parts:Uint8Array[]):Uint8Array{const size=parts.reduce((n,p)=>n+p.length,0);const out=new Uint8Array(size);let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}return out;}
function u16(view:DataView,offset:number,value:number){view.setUint16(offset,value,true);}
function u32(view:DataView,offset:number,value:number){view.setUint32(offset,value>>>0,true);}
function safeName(name:string):boolean{return Boolean(name)&&!name.startsWith("/")&&!name.startsWith("\\")&&!name.includes("\0")&&!name.includes("\\")&&name.split("/").every(part=>part&&part!=="."&&part!=="..");}
/** Creates a ZIP32 archive using the STORE method; suitable for static packages and offline export. */
export function createStoredZip(files:Record<string,ZipFileValue>):Uint8Array{
 const names=Object.keys(files).sort();
 if(!names.length||names.length>65535)throw new Error("Jumlah file ZIP tidak valid.");
 const local:Uint8Array[]=[],central:Uint8Array[]=[];
 const entries:Entry[]=[];let offset=0;
 for(const name of names){
  if(!safeName(name))throw new Error("Path ZIP tidak aman: "+name);
  const nameBytes=new TextEncoder().encode(name);
  const value=files[name];
  const data=typeof value==="string"?new TextEncoder().encode(value):value;
  if(nameBytes.length>65535||data.length>0xffffffff||offset>0xffffffff)throw new Error("File ZIP melewati batas ZIP32.");
  const crc=crc32(data),header=new Uint8Array(30+nameBytes.length),view=new DataView(header.buffer);
  u32(view,0,0x04034b50);u16(view,4,20);u16(view,6,0x0800);u16(view,8,0);u16(view,10,0);u16(view,12,0x21);
  u32(view,14,crc);u32(view,18,data.length);u32(view,22,data.length);u16(view,26,nameBytes.length);u16(view,28,0);header.set(nameBytes,30);
  local.push(header,data);entries.push({name:nameBytes,data,crc,offset});offset+=header.length+data.length;if(offset>0xffffffff)throw new Error("Arsip ZIP melewati batas ZIP32.");
 }
 const centralOffset=offset;
 for(const entry of entries){
  const header=new Uint8Array(46+entry.name.length),view=new DataView(header.buffer);
  u32(view,0,0x02014b50);u16(view,4,20);u16(view,6,20);u16(view,8,0x0800);u16(view,10,0);u16(view,12,0);u16(view,14,0x21);
  u32(view,16,entry.crc);u32(view,20,entry.data.length);u32(view,24,entry.data.length);u16(view,28,entry.name.length);
  u16(view,30,0);u16(view,32,0);u16(view,34,0);u32(view,36,0);u32(view,40,entry.offset);header.set(entry.name,46);central.push(header);
 }
 const centralBytes=concat(central),end=new Uint8Array(22),endView=new DataView(end.buffer);
 u32(endView,0,0x06054b50);u16(endView,4,0);u16(endView,6,0);u16(endView,8,entries.length);u16(endView,10,entries.length);
 u32(endView,12,centralBytes.length);u32(endView,16,centralOffset);u16(endView,20,0);
 return concat([...local,centralBytes,end]);
}
