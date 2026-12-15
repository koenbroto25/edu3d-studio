import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const THREE_MODULE = new URL("../node_modules/three/build/three.module.js", import.meta.url);
const MAX_FRAMES = 18000;

function scenePage(scene) {
  const payload = JSON.stringify(scene).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#101827}canvas{display:block}</style></head><body>
<script type="module">
import * as THREE from "/three.module.js";
const spec=${payload};
const scene=new THREE.Scene(); scene.background=new THREE.Color(spec.background || "#101827");
const camera=new THREE.PerspectiveCamera(spec.camera?.fov || 45, spec.width/spec.height, .1, 1000);
camera.position.fromArray(spec.camera?.position || [0,4,10]); camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1); renderer.setSize(spec.width,spec.height); renderer.outputColorSpace=THREE.SRGBColorSpace; document.body.appendChild(renderer.domElement);
const objects=new Map();
function make(node){
 if(node.type==="group"||node.type==="gltf-model") return new THREE.Group();
 if(node.type==="ambient-light") return new THREE.AmbientLight(node.color||"#fff",node.intensity??1);
 if(node.type==="point-light") return new THREE.PointLight(node.color||"#fff",node.intensity??1);
 if(node.type==="directional-light") return new THREE.DirectionalLight(node.color||"#fff",node.intensity??1);
 let geometry;
 switch(node.type){
 case "sphere": geometry=new THREE.SphereGeometry(node.radius??.5,32,24);break;
 case "box": geometry=new THREE.BoxGeometry(node.width??1,node.height??1,node.depth??1);break;
 case "torus": geometry=new THREE.TorusGeometry(node.majorRadius??1,node.minorRadius??.05,12,96);break;
 case "plane": geometry=new THREE.PlaneGeometry(node.width??1,node.height??1);break;
 default: throw new Error("UNSUPPORTED_SCENE_NODE:"+node.type);
 }
 return new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:node.color||"#94a3b8",emissive:node.emissive||"#000",emissiveIntensity:node.emissiveIntensity??1,roughness:node.roughness??.72,metalness:node.metalness??.08}));
}
for(const node of spec.nodes||[]) {
 if(node.type==="gltf-model") throw new Error("GLTF_SCENE_CAPTURE_NOT_SUPPORTED");
 const object=make(node); object.name=node.name||node.id;
 if(node.position)object.position.fromArray(node.position);
 if(node.rotation)object.rotation.set(...node.rotation);
 if(node.scale)object.scale.fromArray(node.scale);
 objects.set(node.id,object);
}
for(const node of spec.nodes||[]){const object=objects.get(node.id);const parent=node.parentId?objects.get(node.parentId):scene;(parent||scene).add(object);}
window.__edu3dReady=true;
window.__renderFrame=(timeSeconds)=>{
 for(const node of spec.nodes||[]){const speed=node.rotationSpeed;const object=objects.get(node.id);if(!speed||!object)continue;object.rotation.x=(node.rotation?.[0]||0)+speed[0]*timeSeconds;object.rotation.y=(node.rotation?.[1]||0)+speed[1]*timeSeconds;object.rotation.z=(node.rotation?.[2]||0)+speed[2]*timeSeconds;}
 renderer.render(scene,camera);
};
window.__renderFrame(0);
</script></body></html>`;
}

export async function renderSceneFrames(scene, { width, height, fps, durationMs, outputDir, progress = async () => {} }) {
  if (!scene || !Array.isArray(scene.nodes) || scene.nodes.length > 500) throw new Error("INVALID_SCENE_SPEC");
  if (scene.nodes.some(node => node.type === "gltf-model")) throw new Error("GLTF_SCENE_CAPTURE_NOT_SUPPORTED");
  const frameCount = Math.ceil(durationMs * fps / 1000);
  if (!Number.isSafeInteger(frameCount) || frameCount < 1 || frameCount > MAX_FRAMES) throw new Error("SCENE_FRAME_LIMIT");
  const html = scenePage({ ...scene, width, height });
  const threePath = new URL(THREE_MODULE);
  const threeBytes = await readFile(threePath);
  const server = createServer((req, res) => {
    if (req.url === "/three.module.js") {
      res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" });
      res.end(threeBytes);
    } else if (req.url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(html);
    } else { res.writeHead(404); res.end(); }
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  const address = server.address();
  let browser;
  try {
    browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader"] });
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    let pageError = null;
    page.on("pageerror", error => { pageError = error; });
    await page.goto("http://127.0.0.1:" + address.port + "/", { waitUntil: "load" });
    await page.waitForFunction(() => window.__edu3dReady === true, { timeout: 15000 });
    for (let frame = 0; frame < frameCount; frame++) {
      await page.evaluate(time => window.__renderFrame(time), frame / fps);
      await page.locator("canvas").screenshot({ path: join(outputDir, "frame-" + String(frame).padStart(6, "0") + ".png"), animations: "disabled" });
      if (pageError) throw pageError;
      if (frame % Math.max(1, Math.floor(fps)) === 0) await progress(frameCount ? Math.round((frame / frameCount) * 80) : 80);
    }
    await progress(85);
    return frameCount;
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise(resolve => server.close(resolve));
  }
}
