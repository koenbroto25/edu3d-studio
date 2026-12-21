import { G04_CHAPTERS, type G04ChapterCode } from "../data/g04-course.js"
import type { ProjectManifest, ProjectSource } from "./project-manifest.js"

export interface RestoredG04ProjectContext {
  chapterCode: G04ChapterCode
  sourceText: string
  sourceRecords: ProjectSource[]
}

/**
 * Keep the combined source editor from silently discarding edits when multiple
 * independently referenced text sources are present. A single source can be
 * updated in place; multi-source edits require a future per-source editor.
 */
export function reconcileReferencedSourceText(
  sourceRecords: ProjectSource[],
  sourceRefs: ReadonlyArray<{ sourceId: string }>,
  sourceText: string
): ProjectSource[] {
  const sourceIds = new Set(sourceRefs.map(ref => ref.sourceId))
  const referenced = sourceRecords.filter(source => sourceIds.has(source.id))
  const textSources = referenced.filter(source => source.kind === "text")
  const editedText = sourceText.trim()

  if (textSources.length === 1) {
    if (!editedText) {
      throw new Error("Sumber teks tidak boleh dikosongkan dari editor gabungan. Pertahankan isi sumber atau gunakan editor sumber khusus.")
    }
    const sourceId = textSources[0].id
    return referenced.map(source => source.id === sourceId ? { ...source, text: editedText } : source)
  }

  if (textSources.length > 1) {
    const persistedText = textSources
      .map(source => source.text?.trim() ?? "")
      .filter(Boolean)
      .join("\n\n")
    if (editedText !== persistedText) {
      throw new Error("Proyek memakai beberapa sumber teks terpisah. Perubahan pada editor gabungan belum dapat disimpan dengan aman; pulihkan teks sumber asli atau edit sumber satu per satu setelah fitur editor multi-sumber tersedia.")
    }
  }

  return referenced
}

/** Update one persisted source while preserving its stable identity and kind. */
export function updateReferencedSourceRecord(
  sourceRecords: ProjectSource[],
  sourceId: string,
  patch: Partial<Pick<ProjectSource, "name" | "uri" | "text" | "rights" | "attribution">>
): ProjectSource[] {
  const allowed = new Set(["name", "uri", "text", "rights", "attribution"])
  for (const key of Object.keys(patch)) {
    if (!allowed.has(key)) throw new Error("Field sumber tidak dapat diubah: " + key + ".")
  }
  const current = sourceRecords.find(source => source.id === sourceId)
  if (!current) {
    throw new Error("Sumber yang akan diedit tidak ditemukan pada proyek aktif.")
  }
  if (Object.hasOwn(patch, "name")
    && (typeof patch.name !== "string" || !patch.name.trim() || patch.name.length > 200)) {
    throw new Error("Nama sumber wajib diisi dan maksimal 200 karakter.")
  }
  if (Object.hasOwn(patch, "uri")) {
    if ((current.kind !== "url" && current.kind !== "file")
      || typeof patch.uri !== "string" || !patch.uri.trim() || patch.uri.length > 2048) {
      throw new Error("URI hanya boleh diubah pada sumber URL/file dan tidak boleh kosong.")
    }
    if (current.kind === "url") {
      let parsed: URL
      try { parsed = new URL(patch.uri) } catch { throw new Error("URL sumber tidak valid.") }
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("URL sumber harus menggunakan HTTP atau HTTPS.")
      }
    }
  }
  if (Object.hasOwn(patch, "text")
    && (current.kind !== "text" || typeof patch.text !== "string" || !patch.text.trim())) {
    throw new Error("Isi hanya boleh diubah pada sumber teks dan tidak boleh kosong.")
  }
  for (const key of ["rights", "attribution"] as const) {
    if (Object.hasOwn(patch, key) && typeof patch[key] !== "string") {
      throw new Error("Metadata hak dan atribusi harus berupa teks.")
    }
  }
  return sourceRecords.map(source => source.id === sourceId ? { ...source, ...patch } : source)
}

/** Rebuild the editor source context from the persisted manifest without stale UI state. */
export function restoreG04ProjectContext(manifest: ProjectManifest): RestoredG04ProjectContext {
  const sourceIds = new Set([
    ...manifest.sources.map(source => source.id),
    ...(manifest.learningExperience?.sourceDossier.sourceRefs ?? []).map(ref => ref.sourceId)
  ])
  let matchedChapter: (typeof G04_CHAPTERS)[number] | undefined
  let matchedCount = 0
  let ambiguousMatch = false
  for (const chapter of G04_CHAPTERS) {
    const count = chapter.sources.filter(source => sourceIds.has(source.id)).length
    if (count > matchedCount) {
      matchedChapter = chapter
      matchedCount = count
      ambiguousMatch = false
    } else if (count > 0 && count === matchedCount) {
      ambiguousMatch = true
    }
  }
  if (matchedChapter && !ambiguousMatch) {
    const catalogSources = new Map(matchedChapter.sources.map(source => [source.id, source]))
    const persistedSources = new Map(manifest.sources.map(source => [source.id, source]))
    const sourceRecords = [...sourceIds]
      .map(id => persistedSources.get(id) ?? catalogSources.get(id))
      .filter((source): source is ProjectSource => Boolean(source))
    const persistedText = sourceRecords
      .filter(source => source.kind === "text" && typeof source.text === "string")
      .map(source => source.text?.trim() ?? "")
      .filter(Boolean)
      .join("\n\n")
    return {
      chapterCode: matchedChapter.code,
      sourceText: persistedText || matchedChapter.sourceSummary,
      sourceRecords
    }
  }
  return {
    chapterCode: "G04-M01",
    sourceRecords: manifest.sources,
    sourceText: manifest.sources
      .filter(source => source.kind === "text" && typeof source.text === "string")
      .map(source => source.text?.trim() ?? "")
      .filter(Boolean)
      .join("\n\n")
  }
}
