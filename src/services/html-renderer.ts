import { projectLearningForStudent, validateProjectManifest, type ProjectManifest } from "../domain/project-manifest.ts"
import { getG04SessionDelivery } from "../data/g04-session-delivery-map.ts"
import { G04_CHAPTERS } from "../data/g04-course.ts"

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

function renderLearningExperienceSessions(manifest: ProjectManifest): string {
  const experience = manifest.learningExperience
  if (!experience || !experience.deliveryPlan.length) return ""
  const onlineSessions = experience.deliveryPlan.filter(session => session.mode === "online")
  const sessions = onlineSessions.map((session, index) => {
    const video = session.videoId ? experience.videoPlan.find(item => item.id === session.videoId) : undefined
    const canonical = getG04SessionDelivery(session.id)
    const hints = session.hints.map((hint, hintIndex) => `<li data-hint-index="${hintIndex}"${hintIndex > 0 ? " hidden" : ""}><span>Hint ${hintIndex + 1}</span><p>${escapeHtml(hint)}</p></li>`).join("")
    const tasks = [
      { key: "guided", title: "Latihan terbimbing", prompt: session.guidedActivity, id: canonical?.guidedHtmlId ?? "" },
      { key: "independent", title: "Latihan mandiri", prompt: canonical?.independentPrompt ?? session.independentPractice, id: canonical?.independentItemId ?? "" },
      { key: "transfer", title: "Tantangan transfer", prompt: canonical?.transferPrompt ?? session.transferTask, id: canonical?.transferId ?? "" }
    ].map(task => `<section class="session-activity" data-task-id="${escapeHtml(task.id)}"><h3>${task.title}</h3><p>${escapeHtml(task.prompt)}</p><label>Jawabanmu<textarea data-response="${task.key}" rows="3" maxlength="4000" aria-label="${task.title} ${escapeHtml(session.id)}"></textarea></label></section>`).join("")
    return `<article class="learning-session" data-session-id="${escapeHtml(session.id)}" data-video-id="${escapeHtml(canonical?.videoId ?? session.videoId ?? "")}" data-guided-html-id="${escapeHtml(canonical?.guidedHtmlId ?? "")}" data-independent-item-id="${escapeHtml(canonical?.independentItemId ?? "")}" data-transfer-id="${escapeHtml(canonical?.transferId ?? "")}">
      <header class="learning-session-header"><p class="eyebrow">SESI ${index + 1} · ONLINE</p><h2>${escapeHtml(video?.title ?? session.id)}</h2><p>${escapeHtml(session.objective)}</p>
      ${video ? `<p class="session-video-outline"><strong>Rencana video · ${video.durationMinutes} menit · belum tersedia sebagai MP4</strong><br>${escapeHtml(video.narrationOutline)}</p>` : ""}</header>
      ${tasks}<div class="session-progress-actions"><button type="button" class="session-hint-next">Tampilkan petunjuk berikutnya</button><button type="button" class="session-mark-complete" disabled>Tandai sesi selesai</button><button type="button" class="session-reset">Reset jawaban sesi</button><p class="session-progress-status" role="status" aria-live="polite">Jawaban tersimpan lokal di perangkat ini.</p></div>
      <details class="session-hints"><summary>Lihat petunjuk bertahap</summary><ol>${hints}</ol></details><details class="session-feedback"><summary>Lihat penjelasan dan umpan balik</summary><p>${escapeHtml(session.feedback)}</p></details><p class="session-evidence"><strong>Yang dilatih:</strong> ${escapeHtml(session.evidence)}</p></article>`;
  }).join("")
  return `<section class="learning-session-module" aria-labelledby="learning-session-title">
    <p class="eyebrow">JALUR BELAJAR</p><h2 id="learning-session-title">Misi belajar Kota Numeria</h2>
    <p class="learning-story-intro">${escapeHtml(experience.thematicConcept.premise)}</p>
    <p class="learning-story-guide">Pemandu: ${escapeHtml(experience.thematicConcept.guideCharacter)} · Peranmu: ${escapeHtml(experience.thematicConcept.learnerRole)}</p>
    ${sessions}
  </section>`
}

function renderLearningPractice(manifest: ProjectManifest): string {
  const learning = manifest.learning ? projectLearningForStudent(manifest.learning) : undefined
  if (!learning) return ""
  const activityCheckpointMarkers = learning.lessons
    .flatMap(lesson => lesson.activities)
    .filter(activity => activity.checkpointId)
    .map(activity => '<span hidden data-checkpoint-id="' + escapeHtml(activity.checkpointId!) + '"></span>')
    .join("")
  const questions = [
    ...learning.lessons.flatMap(lesson => lesson.activities.flatMap(activity => activity.questions ?? [])),
    ...learning.assessment
  ]
  if (!questions.length && !activityCheckpointMarkers) return ""
  const cards = questions.map((question, index) => {
    const options = question.type === "true-false"
      ? ["Benar", "Salah"]
      : question.options ?? []
    const control = options.length
      ? `<fieldset><legend>Pilih jawaban</legend>${options.map(option => `<label class="practice-option"><input type="radio" name="q-${index}" value="${escapeHtml(option)}"><span>${escapeHtml(option)}</span></label>`).join("")}</fieldset>`
      : `<label class="practice-answer">Jawaban <input type="text" name="q-${index}" autocomplete="off"></label>`
    const checkpoint = question.checkpointId ? ` data-checkpoint-id="${escapeHtml(question.checkpointId)}"` : ""
    return `<article class="practice-question"${checkpoint}><h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>${control}<p class="practice-feedback" aria-live="polite"></p></article>`
  }).join("")
  return `<section class="practice-module" aria-labelledby="practice-title"><p class="eyebrow">LATIHAN MANDIRI</p><h2 id="practice-title">Periksa pemahamanmu</h2><p>Kerjakan pertanyaan berikut. Kunci jawaban dan pembahasan guru tidak disertakan dalam paket siswa; mintalah guru memeriksa hasil pekerjaanmu.</p>${activityCheckpointMarkers}<form id="edu3d-practice">${cards}<button type="submit">Selesai mengerjakan</button><p id="edu3d-score" role="status" aria-live="polite"></p></form></section>
<script>
(function(){
  const form=document.getElementById("edu3d-practice");
  if(!form)return;
  form.addEventListener("submit",function(event){
    event.preventDefault();
    document.getElementById("edu3d-score").textContent="Latihan selesai. Serahkan atau diskusikan jawabanmu dengan guru untuk mendapatkan umpan balik.";
  });
})();
</script>`
}

/** Render validated project data to a self-contained, with locally-authored practice interactions HTML document. */
export function renderProjectHtml(manifest: ProjectManifest, options: { includeSceneViewer?: boolean } = {}): string {
  const errors = validateProjectManifest(manifest)
  if (errors.length) throw new Error(`Project Manifest tidak valid: ${errors.join(" ")}`)

  const title = escapeHtml(manifest.project.title)
  const navigation = manifest.content.pages.length > 1
    ? `<nav class="page-nav" aria-label="Navigasi halaman">${manifest.content.pages.map(page => `<a href="#${escapeHtml(page.id)}">${escapeHtml(page.title)}</a>`).join("")}</nav>`
    : ""
  const practice = renderLearningPractice(manifest)
  const learningSessions = renderLearningExperienceSessions(manifest)
  const sceneViewerLink = options.includeSceneViewer && manifest.threejs.enabled && manifest.threejs.scenes.length
    ? '<aside class="scene-viewer-link"><strong>Visualisasi 3D</strong><p>Buka scene interaktif yang ikut dikemas bersama proyek ini.</p><a href="scene/viewer.html">Buka visualisasi 3D ↗</a></aside>'
    : ""
  const pages = manifest.content.pages.length
    ? manifest.content.pages.map(page => `<article id="${escapeHtml(page.id)}" data-path="${escapeHtml(page.path)}"><h1>${escapeHtml(page.title)}</h1>${page.sections.map(renderSection).join("\n")}</article>`).join("\n")
    : `<article><header class="hero"><p class="eyebrow">${escapeHtml(manifest.project.kind.toUpperCase())}</p><h1>${title}</h1><p>${escapeHtml(manifest.project.brief)}</p></header></article>`

  const color = /^#[0-9a-fA-F]{6}$/.test(manifest.html.accent) ? manifest.html.accent : "#2563eb"
  const theme = manifest.html.theme === "dark" ? "dark" : "light"
  const learnerProgressRuntime = learningSessions ? String.raw`<script>(function(){const root=document.querySelector(".learning-session-module");if(!root)return;const projectId=document.querySelector('meta[name="edu3d-project-id"]')?.content||"project";const revision=document.querySelector('meta[name="edu3d-manifest-revision"]')?.content||"0";const key="edu3d:learner-progress:v1:"+projectId+":r"+revision;let state={},storageAvailable=true;try{const parsed=JSON.parse(localStorage.getItem(key)||"{}");state=parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:{};}catch{storageAvailable=false;}function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{storageAvailable=false;}}root.querySelectorAll(".learning-session").forEach(card=>{const id=card.dataset.sessionId;const saved=state[id]||{responses:{},hintsRevealed:1,completed:false};const fields=[...card.querySelectorAll("[data-response]")];fields.forEach(field=>{field.value=(saved.responses||{})[field.dataset.response]||"";});let revealed=Math.max(1,Math.min(3,Number(saved.hintsRevealed)||1));const hints=[...card.querySelectorAll("[data-hint-index]")],next=card.querySelector(".session-hint-next"),complete=card.querySelector(".session-mark-complete"),reset=card.querySelector(".session-reset"),status=card.querySelector(".session-progress-status");function update(){complete.disabled=!fields.every(field=>field.value.trim().length>0);complete.textContent=saved.completed?"Sesi selesai · batalkan status":"Tandai sesi selesai";status.textContent=saved.completed?"Sesi ditandai selesai pada perangkat ini.":(storageAvailable?"Jawaban tersimpan lokal di perangkat ini.":"Penyimpanan lokal tidak tersedia; catat jawaban sebelum menutup halaman.");hints.forEach((item,index)=>{item.hidden=index>=revealed;});next.disabled=revealed>=hints.length;}fields.forEach(field=>field.addEventListener("input",()=>{saved.responses=saved.responses||{};saved.responses[field.dataset.response]=field.value;saved.completed=false;state[id]=saved;save();update();}));next.addEventListener("click",()=>{revealed=Math.min(hints.length,revealed+1);saved.hintsRevealed=revealed;state[id]=saved;save();update();});complete.addEventListener("click",()=>{saved.completed=!saved.completed;state[id]=saved;save();update();});reset.addEventListener("click",()=>{delete state[id];save();fields.forEach(field=>{field.value="";});saved.responses={};saved.hintsRevealed=1;saved.completed=false;revealed=1;update();});update();});})();</script>` : ""

  return `<!doctype html>
<html lang="${escapeHtml(manifest.project.language)}" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="Edu3D Studio">
<meta name="edu3d-project-id" content="${escapeHtml(manifest.project.id)}">
<meta name="edu3d-manifest-revision" content="${manifest.revision}">
<title>${title}</title>
<style>
:root{color-scheme:${theme};--accent:${color};font-family:Inter,ui-sans-serif,system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;background:${theme === "dark" ? "#101827" : "#f5f7fb"};color:${theme === "dark" ? "#f8fafc" : "#172033"};line-height:1.65}
main{width:min(920px,calc(100% - 32px));margin:48px auto}.page-nav{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px}.page-nav a{display:inline-block;padding:9px 14px;border:1px solid ${theme === "dark" ? "#475569" : "#dbe3ef"};border-radius:999px;text-decoration:none;font-size:.9rem}.page-nav a:hover{background:var(--accent);color:#fff}.scene-viewer-link{padding:22px;margin:0 0 20px;border:1px solid var(--accent);border-radius:18px;background:${theme === "dark" ? "#1e293b" : "#fff"}}.practice-module,.practice-question,.learning-session,.learning-story-intro{padding:clamp(18px,4vw,32px);margin:0 0 18px;border-radius:18px;background:${theme === "dark" ? "#1e293b" : "#fff"}}.learning-session{border:1px solid ${theme === "dark" ? "#475569" : "#dbe3ef"}}.learning-session-header{border-bottom:1px solid ${theme === "dark" ? "#475569" : "#dbe3ef"};padding-bottom:12px;margin-bottom:16px}.learning-session-header h2{margin:.2em 0}.session-activity{padding:12px 0}.session-activity h3{margin:0 0 4px}.session-hints,.session-feedback{margin:12px 0;padding:12px 16px;border-radius:12px;background:${theme === "dark" ? "#111c30" : "#eef3fb"}}.session-hints summary,.session-feedback summary{cursor:pointer;font-weight:700}.session-hints li{margin:8px 0}.session-hints li span{font-weight:700;color:var(--accent)}.session-hints li p{margin:2px 0}.session-evidence,.session-video-outline,.learning-story-guide{font-size:.95rem;opacity:.85}.session-activity label{display:block;font-weight:600}.session-activity textarea{display:block;width:100%;max-width:100%;min-height:5rem;margin-top:6px;padding:10px;border:1px solid #94a3b8;border-radius:10px;font:inherit;background:transparent;color:inherit}.session-progress-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:14px 0}.session-progress-actions button{padding:9px 12px;border:1px solid #94a3b8;border-radius:9px;background:transparent;color:inherit;font:inherit}.session-progress-actions button:disabled{opacity:.45;cursor:not-allowed}.session-progress-status{flex-basis:100%;margin:0;font-size:.9rem}.practice-option{display:flex;gap:10px;align-items:center;padding:8px 0}.practice-answer input{display:block;width:100%;max-width:480px;padding:12px;margin-top:6px}.practice-question fieldset{border:0;padding:0;margin:12px 0}.practice-question button,.practice-module button{padding:11px 18px;border:0;border-radius:10px;background:var(--accent);color:white;font-weight:700}.practice-feedback{font-weight:600}.practice-question[data-result="correct"]{outline:2px solid #16a34a}.practice-question[data-result="incorrect"]{outline:2px solid #d97706}.hero,.content-section,.callout{padding:clamp(22px,5vw,44px);margin:0 0 20px;border-radius:22px;background:${theme === "dark" ? "#1e293b" : "#fff"};box-shadow:0 8px 32px #0f172a0d}
.hero{border-top:5px solid var(--accent)}h1{font-size:clamp(2rem,6vw,3.6rem);line-height:1.1;margin:.2em 0 .45em}h2{font-size:1.35rem;margin-top:0}.eyebrow{color:var(--accent);font-weight:700;letter-spacing:.12em;text-transform:uppercase}a{color:var(--accent)}footer{opacity:.65;text-align:center;padding:24px;font-size:.85rem}
</style>
</head>
<body><main>${navigation}${pages}${learningSessions}${sceneViewerLink}${practice}</main><footer>Created with Edu3D Studio</footer>${learnerProgressRuntime}</body>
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
/**
 * Build one learner-safe chapter player per CADAS G04 chapter.
 * The export is emitted only when the current manifest is demonstrably linked to G04.
 */
import { assertLearnerPublicationAllowed, type ContentReviewRecord } from "../domain/content-review.ts"

export function renderG04ChapterPlayerFiles(manifest: ProjectManifest, options: { mode?: "preview" | "published"; publication?: ContentReviewRecord } = {}): Record<string, string> {
 const mode=options.mode??"published";
 if(mode==="published"){if(!options.publication)throw new Error("Publikasi learner ditolak: bukti persetujuan dan publikasi Admin wajib tersedia.");assertLearnerPublicationAllowed(options.publication);if(options.publication.contentVersion!==manifest.revision)throw new Error("Publikasi learner ditolak: versi persetujuan tidak cocok dengan revision manifest.");}
  const persistedSourceIds = new Set([
    ...manifest.sources.map(source => source.id),
    ...(manifest.learningExperience?.sourceDossier.sourceRefs ?? []).map(ref => ref.sourceId)
  ])
  const isG04Project = G04_CHAPTERS.some(chapter => chapter.sources.some(source => persistedSourceIds.has(source.id)))
  if (!isG04Project) return {}

  const files: Record<string, string> = {}
  for (const chapter of G04_CHAPTERS) {
    const chapterManifest: ProjectManifest = {
      ...manifest,
      project: {
        ...manifest.project,
        title: chapter.studentTitle,
        brief: `${mode === "preview" ? "PRATINJAU — BELUM DISETUJUI UNTUK LEARNER. Hanya untuk pemeriksaan internal; bukan materi terbit." : "VERSI TERBIT — persetujuan tercatat."} ${chapter.scope} Batas materi: ${chapter.boundary} Status sumber: ${chapter.sourceStatus}. Status crosswalk bukan persetujuan akademik; semua bab tetap memerlukan review guru/pemilik sumber sebelum rilis. Bab M03–M09 masih materi kerja berbasis mapping.`
      },
      outputs: ["html", "learning"],
      sources: chapter.sources,
      learning: chapter.experience.learning,
      learningExperience: chapter.experience,
      videoProduction: undefined,
      content: { ...manifest.content, pages: [] },
      storyboard: { ...manifest.storyboard, shots: [] }
    }
    files[`student-players/${chapter.code}/index.html`] = renderProjectHtml(chapterManifest)
  }
  return files
}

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
    let html = renderProjectHtml(pageManifest, { includeSceneViewer: page.path === "/" })
    if (pages.length > 1) {
      const links = pages.map(target => `<a href="${escapeHtml(relativeRoute(page.path, target.path))}">${escapeHtml(target.title)}</a>`).join("")
      html = html.replace("<main>", `<main><nav class="page-nav" aria-label="Navigasi halaman">${links}</nav>`)
    }
    const outputPath = routeFilePath(page.path)
    if (files[outputPath]) throw new Error("Dua halaman menghasilkan path file yang sama.")
    files[outputPath] = html
  }
  if (!files["index.html"]) {
    const links = pages.map(page => `<li><a href="${escapeHtml(routeFilePath(page.path))}">${escapeHtml(page.title)}</a></li>`).join("")
    const viewer = manifest.threejs.enabled && manifest.threejs.scenes.length
      ? '<p><a href="scene/viewer.html">Buka visualisasi 3D ↗</a></p>'
      : ""
    files["index.html"] = `<!doctype html><html lang="${escapeHtml(manifest.project.language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="edu3d-project-id" content="${escapeHtml(manifest.project.id)}"><meta name="edu3d-manifest-revision" content="${manifest.revision}"><title>${escapeHtml(manifest.project.title)}</title></head><body><main><h1>${escapeHtml(manifest.project.title)}</h1><p>${escapeHtml(manifest.project.brief)}</p><nav aria-label="Halaman proyek"><ul>${links}</ul></nav>${viewer}</main></body></html>`
  }
  files["README.txt"] = [
    manifest.project.title,
    "Static website exported by Edu3D Studio.",
    "",
    "Open index.html to view the website.",
    "Each route is stored as an index.html file in its route folder.",
    "All page navigation is relative and works when the folder is hosted as a static site.",
    "To open the bundled 3D viewer offline, start a local server in this folder:",
    "Windows: py -m http.server 8000",
    "macOS/Linux: python3 -m http.server 8000",
    "Then open http://localhost:8000 and choose Buka visualisasi 3D.",
    "Three.js and GLTFLoader are bundled under vendor/; no CDN access is required at runtime."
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
  if (bytes.byteLength < 20) throw new Error(`Aset GLB ${assetId} terlalu kecil atau rusak.`)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 || view.getUint32(8, true) !== bytes.byteLength) {
    throw new Error(`Aset ${assetId} bukan GLB 2.0 yang valid.`)
  }
  let offset = 12
  let chunkIndex = 0
  let json: Record<string, unknown> | null = null
  while (offset < bytes.byteLength) {
    if (offset + 8 > bytes.byteLength) throw new Error(`Header chunk GLB ${assetId} terpotong.`)
    const length = view.getUint32(offset, true)
    const type = view.getUint32(offset + 4, true)
    const start = offset + 8
    const end = start + length
    if (length % 4 !== 0) throw new Error(`Panjang chunk GLB ${assetId} tidak sejajar 4 byte.`)
    if (end > bytes.byteLength || end < start) throw new Error(`Chunk GLB ${assetId} melewati batas file.`)
    if (chunkIndex === 0 && type !== 0x4e4f534a) throw new Error(`Chunk pertama GLB ${assetId} harus berupa JSON.`)
    if (type === 0x4e4f534a) {
      if (json) throw new Error(`GLB ${assetId} memiliki lebih dari satu chunk JSON.`)
      try {
        const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes.subarray(start, end)).trim())
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("JSON root must be an object")
        json = parsed as Record<string, unknown>
      } catch {
        throw new Error(`Metadata JSON GLB ${assetId} tidak valid.`)
      }
    }
    offset = end
    chunkIndex += 1
  }
  if (offset !== bytes.byteLength) throw new Error(`Struktur chunk GLB ${assetId} tidak berakhir tepat di batas file.`)
  if (!json) throw new Error(`Metadata JSON GLB ${assetId} tidak ditemukan.`)
  const asset = json.asset
  if (!asset || typeof asset !== "object" || (asset as Record<string, unknown>).version !== "2.0") {
    throw new Error(`Metadata GLB ${assetId} tidak menyatakan asset.version 2.0.`)
  }
  const collectUris = (value: unknown): string[] => {
    if (value === undefined) return []
    if (!Array.isArray(value) || !value.every(item => item && typeof item === "object" && !Array.isArray(item))) {
      throw new Error(`Daftar buffer/image GLB ${assetId} tidak valid.`)
    }
    return value.map(item => (item as { uri?: unknown }).uri)
      .filter((uri): uri is string => typeof uri === "string" && uri.length > 0 && !uri.startsWith("data:"))
  }
  const externalUris = [...collectUris(json.buffers), ...collectUris(json.images)]
  if (externalUris.length) throw new Error(`GLB ${assetId} memiliki file eksternal yang belum dikemas: ${externalUris.join(", ")}.`)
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
    if (bytes.byteLength > 25 * 1024 * 1024 || totalBytes > 45 * 1024 * 1024) {
      throw new Error("Total aset GLB melewati batas ekspor 45 MiB (maksimal 25 MiB per aset) agar tersisa ruang untuk runtime Three.js.")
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
  const viewerHtml = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Edu3D Scene Viewer</title>\n<style>\n*{box-sizing:border-box}body{margin:0;background:#0b1220;color:#e2e8f0;font:15px system-ui,sans-serif}header{padding:16px 20px;background:#111c30;display:flex;gap:16px;align-items:center;justify-content:space-between}a{color:#7dd3fc}#viewport{height:calc(100vh - 62px);min-height:360px;position:relative}canvas{display:block;width:100%;height:100%;touch-action:none}#status{position:absolute;left:16px;bottom:16px;padding:10px 14px;border-radius:10px;background:#17243a}button{padding:8px 12px;border:1px solid #475569;border-radius:8px;background:#1e293b;color:white}\n</style>\n<script type=\"importmap\">{\"imports\":{\"three\":\"../vendor/three.module.js\"}}</script>\n</head>\n<body>\n<header><strong id=\"scene-title\">Edu3D Scene</strong><div><a href=\"../index.html\">Kembali ke materi</a> · <button id=\"reset-camera\" type=\"button\">Reset tampilan</button></div></header>\n<div id=\"viewport\"><div id=\"status\" role=\"status\">Memuat scene…</div></div>\n<script type=\"module\">\nimport * as THREE from \"../vendor/three.module.js\";\nimport { GLTFLoader } from \"../vendor/GLTFLoader.js\";\nconst status=document.getElementById(\"status\");\nconst host=document.getElementById(\"viewport\");\nlet renderer,scene,camera,world;\ntry{\n const response=await fetch(\"./scene-manifest.json\");\n if(!response.ok)throw new Error(\"Scene manifest tidak ditemukan.\");\n const spec=await response.json();\n document.getElementById(\"scene-title\").textContent=spec.title||\"Edu3D Scene\";\n scene=new THREE.Scene();scene.background=new THREE.Color(spec.background||\"#101827\");\n camera=new THREE.PerspectiveCamera(spec.camera?.fov||45,1,.1,500);\n const initialPosition=spec.camera?.position||[0,3,8];camera.position.fromArray(initialPosition);camera.lookAt(0,0,0);\n renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));host.appendChild(renderer.domElement);\n world=new THREE.Group();scene.add(world);\n const objects=new Map();\n function make(node){\n  if(node.type===\"group\"||node.type===\"gltf-model\")return new THREE.Group();\n  if(node.type===\"ambient-light\")return new THREE.AmbientLight(node.color||\"#fff\",node.intensity??1);\n  if(node.type===\"point-light\")return new THREE.PointLight(node.color||\"#fff\",node.intensity??1);\n  if(node.type===\"directional-light\")return new THREE.DirectionalLight(node.color||\"#fff\",node.intensity??1);\n  let geometry;\n  if(node.type===\"box\")geometry=new THREE.BoxGeometry(node.width??1,node.height??1,node.depth??1);\n  else if(node.type===\"torus\")geometry=new THREE.TorusGeometry(node.majorRadius??1,node.minorRadius??.05,12,96);\n  else if(node.type===\"plane\")geometry=new THREE.PlaneGeometry(node.width??1,node.height??1);\n  else geometry=new THREE.SphereGeometry(node.radius??.5,32,24);\n  return new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:node.color||\"#94a3b8\",emissive:node.emissive||\"#000\",emissiveIntensity:node.emissiveIntensity??1,roughness:node.roughness??.72,metalness:node.metalness??.08}));\n }\n for(const node of spec.nodes||[])objects.set(node.id,make(node));\n for(const node of spec.nodes||[]){\n  const object=objects.get(node.id);object.name=node.name||node.id;\n  if(node.position)object.position.fromArray(node.position);\n  if(node.rotation)object.rotation.set(...node.rotation);\n  if(node.scale)object.scale.fromArray(node.scale);\n  (objects.get(node.parentId)||world).add(object);\n  if(node.type===\"gltf-model\"&&node.assetUri){\n   const bytes=await (await fetch(node.assetUri)).arrayBuffer();\n   const gltf=await new Promise((resolve,reject)=>new GLTFLoader().parse(bytes,\"\",resolve,reject));\n   object.add(gltf.scene);\n  }\n }\n if(!(spec.nodes||[]).some(node=>node.type.includes(\"light\")))scene.add(new THREE.HemisphereLight(0xffffff,0x334155,2));\n function resize(){const w=host.clientWidth||640,h=host.clientHeight||420;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}\n resize();const observer=new ResizeObserver(resize);observer.observe(host);\n let down=false,lastX=0,lastY=0;\n renderer.domElement.addEventListener(\"pointerdown\",event=>{down=true;lastX=event.clientX;lastY=event.clientY;renderer.domElement.setPointerCapture(event.pointerId)});\n renderer.domElement.addEventListener(\"pointerup\",()=>down=false);\n renderer.domElement.addEventListener(\"pointermove\",event=>{if(!down)return;world.rotation.y+=(event.clientX-lastX)*.008;world.rotation.x+=(event.clientY-lastY)*.005;lastX=event.clientX;lastY=event.clientY});\n renderer.domElement.addEventListener(\"wheel\",event=>{camera.position.z=THREE.MathUtils.clamp(camera.position.z+event.deltaY*.008,2,60)},{passive:true});\n document.getElementById(\"reset-camera\").addEventListener(\"click\",()=>{camera.position.fromArray(initialPosition);camera.lookAt(0,0,0);world.rotation.set(0,0,0)});\n const clock=new THREE.Clock();renderer.setAnimationLoop(()=>{const delta=Math.min(clock.getDelta(),.05);for(const node of spec.nodes||[]){const speed=node.rotationSpeed;const object=objects.get(node.id);if(speed&&object){object.rotation.x+=speed[0]*delta;object.rotation.y+=speed[1]*delta;object.rotation.z+=speed[2]*delta}}renderer.render(scene,camera)});\n status.textContent=\"Scene siap · geser untuk memutar, scroll untuk zoom.\";\n}catch(error){status.textContent=error instanceof Error?error.message:\"Scene gagal dimuat.\"}\n</script>\n</body></html>"
  files["scene/viewer.html"] = viewerHtml
  const vendorUrls = {
    "vendor/three.module.js": "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js",
    "vendor/three.core.js": "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.core.js",
    "vendor/GLTFLoader.js": "https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/loaders/GLTFLoader.js",
    "utils/BufferGeometryUtils.js": "https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/utils/BufferGeometryUtils.js",
    "vendor/THREE-LICENSE.txt": "https://cdn.jsdelivr.net/npm/three@0.182.0/LICENSE"
  }
  const runtimeFiles: Array<{ path: string; sizeBytes: number; sha256: string }> = []
  for (const [path, url] of Object.entries(vendorUrls)) {
    const response = await fetchAsset(url)
    if (!response.ok) throw new Error(`Library Three.js gagal diunduh untuk ekspor (HTTP ${response.status}).`)
    const source = await response.text()
    const validSource = path.endsWith("THREE-LICENSE.txt")
      ? source.includes("MIT License")
      : path.endsWith("GLTFLoader.js") ? source.includes("GLTFLoader")
      : path.endsWith("BufferGeometryUtils.js") ? source.includes("toCreasedNormals")
      : path.endsWith("three.core.js") ? source.includes("REVISION")
      : source.includes("Three.js")
    if (!validSource) throw new Error(`Library runtime ${path} tidak valid.`)
    if (source.length > 8 * 1024 * 1024) throw new Error(`Library runtime ${path} melewati batas ukuran.`)
    files[path] = source
    runtimeFiles.push({ path, sizeBytes: new TextEncoder().encode(source).byteLength, sha256: bytesToHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(source))) })
  }
  files["scene/runtime-manifest.json"] = JSON.stringify({ threeVersion: "0.182.0", runtimeFiles }, null, 2)
  files["scene/scene-manifest.json"] = JSON.stringify(exportedScene, null, 2)
  files["scene/assets-manifest.json"] = JSON.stringify({ formatVersion: 1, sceneId: scene.id, assets }, null, 2)
  files["scene/ASSETS.txt"] = [
    "GLB assets included in this Edu3D Studio export.",
    "Scene manifest: scene-manifest.json.",
    "Asset paths are relative to the scene directory.",
    "SHA-256 checksums are recorded in assets-manifest.json.",
    "Offline 3D viewer: scene/viewer.html (serve this folder over localhost; no internet is needed after export).",
    "Three.js runtime files and their MIT license are bundled in ../vendor/.",
    ...(assets.length ? assets.map(asset => `${asset.path} · ${asset.sizeBytes} bytes · SHA-256 ${asset.sha256}`) : ["No external GLB assets are referenced by this scene."])
  ].join("\n")
  return { files, assets }
}
