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

/** Render validated project data to a self-contained, script-free HTML document. */
export function renderProjectHtml(manifest: ProjectManifest): string {
  const errors = validateProjectManifest(manifest)
  if (errors.length) throw new Error(`Project Manifest tidak valid: ${errors.join(" ")}`)

  const title = escapeHtml(manifest.project.title)
  const navigation = manifest.content.pages.length > 1
    ? `<nav class="page-nav" aria-label="Navigasi halaman">${manifest.content.pages.map(page => `<a href="#${escapeHtml(page.id)}">${escapeHtml(page.title)}</a>`).join("")}</nav>`
    : ""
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
main{width:min(920px,calc(100% - 32px));margin:48px auto}.page-nav{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px}.page-nav a{display:inline-block;padding:9px 14px;border:1px solid ${theme === "dark" ? "#475569" : "#dbe3ef"};border-radius:999px;text-decoration:none;font-size:.9rem}.page-nav a:hover{background:var(--accent);color:#fff}.hero,.content-section,.callout{padding:clamp(22px,5vw,44px);margin:0 0 20px;border-radius:22px;background:${theme === "dark" ? "#1e293b" : "#fff"};box-shadow:0 8px 32px #0f172a0d}
.hero{border-top:5px solid var(--accent)}h1{font-size:clamp(2rem,6vw,3.6rem);line-height:1.1;margin:.2em 0 .45em}h2{font-size:1.35rem;margin-top:0}.eyebrow{color:var(--accent);font-weight:700;letter-spacing:.12em;text-transform:uppercase}a{color:var(--accent)}footer{opacity:.65;text-align:center;padding:24px;font-size:.85rem}
</style>
</head>
<body><main>${navigation}${pages}</main><footer>Created with Edu3D Studio</footer></body>
</html>`
}
