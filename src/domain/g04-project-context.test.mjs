import test from "node:test"
import assert from "node:assert/strict"
import { G04_CHAPTERS } from "../data/g04-course.ts"
import { createProjectManifest } from "./project-manifest.ts"
import { restoreG04ProjectContext } from "./g04-project-context.ts"

test("restores the selected G04 chapter and source summary from persisted source IDs", () => {
  const chapter = G04_CHAPTERS.find(item => item.code === "G04-M05")
  assert.ok(chapter)
  const manifest = createProjectManifest({ title: "G04 M05", brief: "Fractions", kind: "learning" })
  manifest.learningExperience = chapter.experience
  manifest.sources = chapter.sources
  const restored = restoreG04ProjectContext(manifest)
  assert.equal(restored.chapterCode, "G04-M05")
  assert.equal(restored.sourceText, chapter.sourceSummary)
  assert.deepEqual(restored.sourceRecords.map(source => source.id).sort(), chapter.sources.map(source => source.id).sort())
})

test("preserves edited persisted text when reopening a G04 project", () => {
  const chapter = G04_CHAPTERS.find(item => item.code === "G04-M05")
  assert.ok(chapter)
  const manifest = createProjectManifest({ title: "G04 M05 edited", brief: "Fractions", kind: "learning" })
  manifest.learningExperience = chapter.experience
  manifest.sources = chapter.sources.map((source, index) => index === 0
    ? { ...source, kind: "text", text: "Teacher-edited source text." }
    : source)
  const restored = restoreG04ProjectContext(manifest)
  assert.equal(restored.chapterCode, "G04-M05")
  assert.equal(restored.sourceText, "Teacher-edited source text.")
})

test("restores generic text source material without inheriting a previous G04 chapter", () => {
  const manifest = createProjectManifest({ title: "Generic", brief: "Text source", kind: "learning" })
  manifest.sources = [{ id: "generic-source", kind: "text", name: "Teacher notes", text: "First note.\nSecond note." }]
  const restored = restoreG04ProjectContext(manifest)
  assert.equal(restored.chapterCode, "G04-M01")
  assert.equal(restored.sourceText, "First note.\nSecond note.")
  assert.deepEqual(restored.sourceRecords, manifest.sources)
})

test("does not infer a G04 chapter when source identifiers do not match the catalog", () => {
  const manifest = createProjectManifest({ title: "Other", brief: "Other course", kind: "learning" })
  manifest.sources = [{ id: "other-source", kind: "url", name: "Other course", uri: "https://example.com" }]
  const restored = restoreG04ProjectContext(manifest)
  assert.equal(restored.chapterCode, "G04-M01")
  assert.equal(restored.sourceText, "")
})

test("does not guess when a manifest contains equally strong source matches for multiple G04 chapters", () => {
  const manifest = createProjectManifest({ title: "Ambiguous", brief: "Mixed chapter sources", kind: "learning" })
  const chapterTwo = G04_CHAPTERS.find(item => item.code === "G04-M02")
  const chapterThree = G04_CHAPTERS.find(item => item.code === "G04-M03")
  assert.ok(chapterTwo)
  assert.ok(chapterThree)
  manifest.sources = [...chapterTwo.sources, ...chapterThree.sources]
  const restored = restoreG04ProjectContext(manifest)
  assert.equal(restored.chapterCode, "G04-M01")
  assert.equal(restored.sourceText, "")
})
