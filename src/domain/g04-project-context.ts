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
    && (typeof patch.name !== "string" || patch.name.length > 200)) {
    throw new Error("Nama sumber harus berupa teks maksimal 200 karakter.")
  }
  if (Object.hasOwn(patch, "uri")
    && ((current.kind !== "url" && current.kind !== "file")
      || typeof patch.uri !== "string" || patch.uri.length > 2048)) {
    throw new Error("URI hanya boleh diubah pada sumber URL/file dan maksimal 2048 karakter.")
  }
  if (Object.hasOwn(patch, "text")
    && (current.kind !== "text" || typeof patch.text !== "string" || patch.text.length > 30000)) {
    throw new Error("Isi hanya boleh diubah pada sumber teks dan maksimal 30000 karakter.")
  }
  for (const key of ["rights", "attribution"] as const) {
    if (Object.hasOwn(patch, key) && (typeof patch[key] !== "string" || patch[key]!.length > 500)) {
      throw new Error("Metadata hak dan atribusi harus berupa teks maksimal 500 karakter.")
    }
  }
  return sourceRecords.map(source => source.id === sourceId ? { ...source, ...patch } : source)
}

/** Validate complete source records at save/export boundaries, not on each keystroke. */
export function validateProjectSourceRecords(sourceRecords: ProjectSource[]): string[] {
  const errors: string[] = []
  for (const [index, source] of sourceRecords.entries()) {
    const label = source.name?.trim() || `Sumber ${index + 1}`
    if (typeof source.name !== "string" || !source.name.trim()) errors.push(`${label}: nama sumber wajib diisi.`)
    else if (source.name.length > 200) errors.push(`${label}: nama sumber maksimal 200 karakter.`)
    if (source.kind === "text") {
      if (typeof source.text !== "string" || !source.text.trim()) errors.push(`${label}: isi sumber teks wajib diisi.`)
      else if (source.text.length > 30000) errors.push(`${label}: isi sumber maksimal 30000 karakter.`)
    } else {
      if (typeof source.uri !== "string" || !source.uri.trim()) errors.push(`${label}: URI sumber wajib diisi.`)
      else if (source.uri.length > 2048) errors.push(`${label}: URI sumber maksimal 2048 karakter.`)
      else if (source.kind === "url") {
        try {
          const parsed = new URL(source.uri)
          if (parsed.protocol !== "https:" && parsed.protocol !== "http:") errors.push(`${label}: URL harus menggunakan HTTP atau HTTPS.`)
        } catch { errors.push(`${label}: URL sumber tidak valid.`) }
      }
    }
    for (const key of ["rights", "attribution"] as const) {
      const value = source[key]
      if (value !== undefined && (typeof value !== "string" || value.length > 500)) {
        errors.push(`${label}: metadata hak/atribusi maksimal 500 karakter dan harus berupa teks.`)
      }
    }
  }
  return errors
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
