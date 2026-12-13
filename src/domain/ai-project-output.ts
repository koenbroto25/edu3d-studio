import type { ProjectPage } from "./project-manifest"

type GeneratedSection = {
  type: "hero" | "heading" | "paragraph" | "list" | "callout"
  title?: string
  body?: string
  items?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
function text(value: unknown, max: number): string | null {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max ? value.trim() : null
}
function slug(value: string, fallback: string): string {
  const result = value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  return result || fallback
}

/** Normalize and constrain model-authored page data before it enters a Project Manifest. */
export function normalizeGeneratedPages(value: unknown): ProjectPage[] {
  if (!isRecord(value) || !Array.isArray(value.pages) || value.pages.length < 1 || value.pages.length > 6) {
    throw new Error("AI harus menghasilkan 1 sampai 6 halaman.")
  }
  const paths = new Set<string>()
  return value.pages.map((page, pageIndex) => {
    if (!isRecord(page)) throw new Error(`Halaman AI ${pageIndex + 1} tidak valid.`)
    const title = text(page.title, 160)
    if (!title || !Array.isArray(page.sections) || page.sections.length < 1 || page.sections.length > 12) {
      throw new Error(`Judul atau jumlah section halaman ${pageIndex + 1} tidak valid.`)
    }
    const proposedPath = typeof page.path === "string" ? page.path.trim() : ""
    const path = proposedPath || (pageIndex === 0 ? "/" : "/" + slug(title, `page-${pageIndex + 1}`))
    if (!path.startsWith("/") || path.includes("..") || /[?#\\]/.test(path) || path.length > 120) {
      throw new Error(`path halaman ${pageIndex + 1} harus berupa path internal yang aman.`)
    }
    if (paths.has(path)) throw new Error(`Path halaman duplikat: ${path}.`)
    paths.add(path)

    const sections: ProjectPage["sections"] = page.sections.map((section, sectionIndex) => {
      if (!isRecord(section) || !["hero", "heading", "paragraph", "list", "callout"].includes(String(section.type))) {
        throw new Error(`Section ${sectionIndex + 1} pada halaman ${pageIndex + 1} tidak didukung.`)
      }
      const sectionTitle = section.title === undefined ? undefined : text(section.title, 160)
      const body = section.body === undefined ? undefined : text(section.body, 5000)
      if (section.title !== undefined && !sectionTitle) throw new Error("Judul section AI tidak valid.")
      if (section.body !== undefined && !body) throw new Error("Isi section AI tidak valid.")
      let items: string[] | undefined
      if (section.type === "list") {
        if (!Array.isArray(section.items) || section.items.length < 1 || section.items.length > 20) {
          throw new Error("Section list harus berisi 1 sampai 20 item.")
        }
        items = section.items.map(item => text(item, 500)).filter((item): item is string => item !== null)
        if (items.length !== section.items.length) throw new Error("Item list AI tidak valid.")
      } else if (section.items !== undefined) {
        throw new Error("Hanya section list yang boleh memiliki items.")
      }
      if (!sectionTitle && !body && !items?.length) throw new Error("Section AI tidak boleh kosong.")
      return {
        id: `section-${sectionIndex + 1}`,
        type: section.type as GeneratedSection["type"],
        ...(sectionTitle ? { title: sectionTitle } : {}),
        ...(body ? { body } : {}),
        ...(items ? { items } : {})
      }
    })
    return { id: `page-${pageIndex + 1}`, title, path, sections }
  })
}
