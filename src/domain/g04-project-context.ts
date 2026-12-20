import { G04_CHAPTERS, type G04ChapterCode } from "../data/g04-course.js"
import type { ProjectManifest } from "./project-manifest.js"

export interface RestoredG04ProjectContext {
  chapterCode: G04ChapterCode
  sourceText: string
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
    return { chapterCode: matchedChapter.code, sourceText: matchedChapter.sourceSummary }
  }
  return {
    chapterCode: "G04-M01",
    sourceText: manifest.sources
      .filter(source => source.kind === "text" && typeof source.text === "string")
      .map(source => source.text?.trim() ?? "")
      .filter(Boolean)
      .join("\n\n")
  }
}
