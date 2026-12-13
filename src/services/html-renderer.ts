import { validateProjectManifest, type ProjectManifest } from "../domain/project-manifest.ts"

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }
  return value.replace(/[&<>"']/g, character => entities[character] ?? character)
}

function renderSection(section: ProjectManifest["content"]["pages"][number]["sections"][number]): string {
  const title = section.title ? `<h2>${escapeHtml(section.title)}</h2>` : ""
  const body = section.body ? `<p>${escapeHtml(section.body).replace(/\n/g, "<br>")}</p>` : ""
  if (section.type === "list") {
    const items = (section.items ?? []).map(item => `<li>${escapeHtml(item)}</li>`).join("")
    return `<section class="content-section">${title}${body}<ul>${items}</ul></section>`
  }
  if (section.type === "callout") return `<aside class="callout">${title}${body}</aside>`
  if (section.type === "hero") return `<header class="hero">${title}${body}</header>`
  return `<section class="content-section">${title}${body}</section>`
}

function renderLearningPractice(manifest: ProjectManifest): string {
  const learning = manifest.learning
  if (!learning) return ""
  const questions = [
    ...learning.lessons.flatMap(lesson => lesson.activities.flatMap(activity => activity.questions ?? [])),
    ...learning.assessment
  ]
  if (!questions.length) return ""
  const cards = questions.map((question, index) => {
    const options = question.type === "true-false"
      ? ["Benar", "Salah"]
      : question.options ?? []
    const control = options.length
      ? `<fieldset><legend>Pilih jawaban</legend>${options.map(option => `<label class="practice-option"><input type="radio" name="q-${index}" value="${escapeHtml(option)}"><span>${escapeHtml(option)}</span></label>`).join("")}</fieldset>`
      : `<label class="practice-answer">Jawaban <input type="text" name="q-${index}" autocomplete="off"></label>`
    return `<article class="practice-question" data-answer="${escapeHtml(question.correctAnswer)}" data-explanation="${escapeHtml(question.explanation ?? "")}"><h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>${control}<p class="practice-feedback" aria-live="polite"></p></article>`
  }).join("")
  return `<section class="practice-module" aria-labelledby="practice-title"><p class="eyebrow">LATIHAN MANDIRI</p><h2 id="practice-title">Periksa pemahamanmu</h2><p>Jawaban diperiksa langsung di browser ini. Hasil tidak dikirim ke server.</p><form id="edu3d-practice">${cards}<button type="submit">Periksa jawaban</button><p id="edu3d-score" role="status" aria-live="polite"></p></form></section>
<script>
(function(){
  const form=document.getElementById("edu3d-practice");
  if(!form)return;
  form.addEventListener("submit",function(event){
    event.preventDefault();
    let correct=0;
    const cards=Array.from(form.querySelectorAll(".practice-question"));
    cards.forEach(function(card,index){
      const chosen=form.querySelector('[name="q-'+index+'"]:checked')||form.querySelector('[name="q-'+index+'"]');
      const value=chosen?String(chosen.value||"").trim().toLocaleLowerCase():"";
      const answer=String(card.dataset.answer||"").trim().toLocaleLowerCase();
      const passed=value!==""&&value===answer;
      if(passed)correct++;
      const feedback=card.querySelector(".practice-feedback");
      feedback.textContent=(passed?"Benar. ":"Belum tepat. Jawaban: "+card.dataset.answer+". ")+(card.dataset.explanation||"");
      card.dataset.result=passed?"correct":"incorrect";
    });
    document.getElementById("edu3d-score").textContent="Skor latihan: "+correct+" dari "+cards.length+". Hasil ini hanya tersimpan di sesi browser.";
  });
})();
</script>`
}

/** Render validated project data to a self-contained, with locally-authored practice interactions HTML document. */
export function renderProjectHtml(manifest: ProjectManifest): string {
  const errors = validateProjectManifest(manifest)
  if (errors.length) throw new Error(`Project Manifest tidak valid: ${errors.join(" ")}`)

  const title = escapeHtml(manifest.project.title)
  const navigation = manifest.content.pages.length > 1
    ? `<nav class="page-nav" aria-label="Navigasi halaman">${manifest.content.pages.map(page => `<a href="#${escapeHtml(page.id)}">${escapeHtml(page.title)}</a>`).join("")}</nav>`
    : ""
  const practice = renderLearningPractice(manifest)
  const pages = manifest.content.pages.length
    ? manifest.content.pages.map(page => `<article id="${escapeHtml(page.id)}" data-path="${escapeHtml(page.path)}"><h1>${escapeHtml(page.title)}</h1>${page.sections.map(renderSection).join("\n")}</article>`).join("\n")
    : `<article><header class="hero"><p class="eyebrow">${escapeHtml(manifest.project.kind.toUpperCase())}</p><h1>${title}</h1><p>${escapeHtml(manifest.project.brief)}</p></header></article>`

  const color = /^#[0-9a-fA-F]{6}$/.test(manifest.html.accent) ? manifest.html.accent : "#2563eb"
  const theme = manifest.html.theme === "dark" ? "dark" : "light"
  return `<!doctype html>
<html lang="${escapeHtml(manifest.project.language)}" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="Edu3D Studio">
<title>${title}</title>
<style>
:root{color-scheme:${theme};--accent:${color};font-family:Inter,ui-sans-serif,system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;background:${theme === "dark" ? "#101827" : "#f5f7fb"};color:${theme === "dark" ? "#f8fafc" : "#172033"};line-height:1.65}
main{width:min(920px,calc(100% - 32px));margin:48px auto}.page-nav{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px}.page-nav a{display:inline-block;padding:9px 14px;border:1px solid ${theme === "dark" ? "#475569" : "#dbe3ef"};border-radius:999px;text-decoration:none;font-size:.9rem}.page-nav a:hover{background:var(--accent);color:#fff}.practice-module,.practice-question{padding:clamp(18px,4vw,32px);margin:0 0 18px;border-radius:18px;background:${theme === "dark" ? "#1e293b" : "#fff"}}.practice-option{display:flex;gap:10px;align-items:center;padding:8px 0}.practice-answer input{display:block;width:100%;max-width:480px;padding:12px;margin-top:6px}.practice-question fieldset{border:0;padding:0;margin:12px 0}.practice-question button,.practice-module button{padding:11px 18px;border:0;border-radius:10px;background:var(--accent);color:white;font-weight:700}.practice-feedback{font-weight:600}.practice-question[data-result="correct"]{outline:2px solid #16a34a}.practice-question[data-result="incorrect"]{outline:2px solid #d97706}.hero,.content-section,.callout{padding:clamp(22px,5vw,44px);margin:0 0 20px;border-radius:22px;background:${theme === "dark" ? "#1e293b" : "#fff"};box-shadow:0 8px 32px #0f172a0d}
.hero{border-top:5px solid var(--accent)}h1{font-size:clamp(2rem,6vw,3.6rem);line-height:1.1;margin:.2em 0 .45em}h2{font-size:1.35rem;margin-top:0}.eyebrow{color:var(--accent);font-weight:700;letter-spacing:.12em;text-transform:uppercase}a{color:var(--accent)}footer{opacity:.65;text-align:center;padding:24px;font-size:.85rem}
</style>
</head>
<body><main>${navigation}${pages}${practice}</main><footer>Created with Edu3D Studio</footer></body>
</html>`
}

function routeFilePath(route: string): string {
  const segments = route.split("/").filter(Boolean)
  return segments.length ? segments.join("/") + "/index.html" : "index.html"
}

function relativeRoute(fromRoute: string, toRoute: string): string {
  const from = fromRoute.split("/").filter(Boolean)
  const to = toRoute.split("/").filter(Boolean)
  let common = 0
  while (common < from.length && common < to.length && from[common] === to[common]) common += 1
  const relative = [...Array(from.length - common).fill(".."), ...to.slice(common), "index.html"].join("/")
  return relative || "index.html"
}

/** Build a portable static website file map. All routes share the same safe renderer and design tokens. */
export function renderProjectSiteFiles(manifest: ProjectManifest): Record<string, string> {
  const errors = validateProjectManifest(manifest)
  if (errors.length) throw new Error(`Project Manifest tidak valid: ${errors.join(" ")}`)
  const pages = manifest.content.pages.length ? manifest.content.pages : [{
    id: "home", title: manifest.project.title, path: "/", sections: [
      { id: "intro", type: "hero" as const, title: manifest.project.title, body: manifest.project.brief }
    ]
  }]
  const files: Record<string, string> = {}
  for (const page of pages) {
    const pageManifest: ProjectManifest = {
      ...manifest,
      content: { ...manifest.content, pages: [page] }
    }
    let html = renderProjectHtml(pageManifest)
    if (pages.length > 1) {
      const links = pages.map(target => `<a href="${escapeHtml(relativeRoute(page.path, target.path))}">${escapeHtml(target.title)}</a>`).join("")
      html = html.replace("<main>", `<main><nav class="page-nav" aria-label="Navigasi halaman">${links}</nav>`)
    }
    const outputPath = routeFilePath(page.path)
    if (files[outputPath]) throw new Error("Dua halaman menghasilkan path file yang sama.")
    files[outputPath] = html
  }
  files["README.txt"] = [
    manifest.project.title,
    "Static website exported by Edu3D Studio.",
    "",
    "Open index.html to view the website.",
    "Each route is stored as an index.html file in its route folder.",
    "All page navigation is relative and works when the folder is hosted as a static site."
  ].join("\n")
  return files
}

export interface PackagedSceneAsset {
  id: string
  path: string
  sizeBytes: number
  contentType: string
  sha256: string
}

export interface SceneAssetPackage {
  files: Record<string, Uint8Array | string>
  assets: PackagedSceneAsset[]
}

function bytesToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, "0")).join("")
}

function validateGlbBytes(bytes: Uint8Array, assetId: string): void {
  if (bytes.byteLength < 12) throw new Error(`Aset GLB ${assetId} terlalu kecil atau rusak.`)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 || view.getUint32(8, true) !== bytes.byteLength) {
    throw new Error(`Aset ${assetId} bukan GLB 2.0 yang valid.`)
  }
}

/** Fetch only referenced GLB assets, validate their binary headers, and package checksummed relative paths. */
export async function buildSceneAssetPackage(
  scene: ProjectManifest["threejs"]["scenes"][number],
  fetchAsset: typeof fetch = fetch
): Promise<SceneAssetPackage> {
  const referenced = [...new Set(scene.nodes.flatMap(node => node.type === "gltf-model" && node.assetId ? [node.assetId] : []))]
  const files: Record<string, Uint8Array | string> = {}
  const assets: PackagedSceneAsset[] = []
  let totalBytes = 0
  for (const assetId of referenced) {
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(assetId)) throw new Error("ID aset scene tidak valid untuk ekspor.")
    if (!scene.assetIds.includes(assetId)) throw new Error(`Aset ${assetId} belum terdaftar pada scene.`)
    const response = await fetchAsset(`/api/assets?id=${encodeURIComponent(assetId)}`, { credentials: "same-origin", cache: "no-store" })
    if (!response.ok) throw new Error(`Aset scene ${assetId} gagal diambil (HTTP ${response.status}).`)
    const contentType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase()
    if (contentType && !["model/gltf-binary", "application/octet-stream"].includes(contentType)) {
      throw new Error(`Tipe konten aset ${assetId} tidak didukung: ${contentType}.`)
    }
    const bytes = new Uint8Array(await response.arrayBuffer())
    validateGlbBytes(bytes, assetId)
    totalBytes += bytes.byteLength
    if (bytes.byteLength > 25 * 1024 * 1024 || totalBytes > 50 * 1024 * 1024) {
      throw new Error("Total aset GLB melewati batas ekspor 50 MiB (maksimal 25 MiB per aset).")
    }
    const sha256 = bytesToHex(await crypto.subtle.digest("SHA-256", bytes))
    const path = `assets/${assetId}.glb`
    files[`scene/${path}`] = bytes
    assets.push({ id: assetId, path, sizeBytes: bytes.byteLength, contentType: contentType || "model/gltf-binary", sha256 })
  }
  const exportedScene = {
    ...scene,
    nodes: scene.nodes.map(node => node.type === "gltf-model" && node.assetId
      ? { ...node, assetUri: `assets/${node.assetId}.glb` }
      : node)
  }
  files["scene/scene-manifest.json"] = JSON.stringify(exportedScene, null, 2)
  files["scene/assets-manifest.json"] = JSON.stringify({ formatVersion: 1, sceneId: scene.id, assets }, null, 2)
  files["scene/ASSETS.txt"] = [
    "GLB assets included in this Edu3D Studio export.",
    "Scene manifest: scene-manifest.json.",
    "Asset paths are relative to the scene directory.",
    "SHA-256 checksums are recorded in assets-manifest.json.",
    ...(assets.length ? assets.map(asset => `${asset.path} · ${asset.sizeBytes} bytes · SHA-256 ${asset.sha256}`) : ["No external GLB assets are referenced by this scene."])
  ].join("\n")
  return { files, assets }
}
