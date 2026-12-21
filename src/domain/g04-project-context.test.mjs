import test from "node:test"
import assert from "node:assert/strict"
import { G04_CHAPTERS } from "../data/g04-course.ts"
import { createProjectManifest } from "./project-manifest.ts"
import { reconcileReferencedSourceText, restoreG04ProjectContext, updateReferencedSourceRecord, validateProjectSourceRecords } from "./g04-project-context.ts"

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

test("updates the single referenced text source without losing its identity", () => {
  const refs = [{ sourceId: "notes-a" }]
  const records = [{ id: "notes-a", kind: "text", name: "Catatan guru", text: "Teks lama." }]
  const updated = reconcileReferencedSourceText(records, refs, "Teks revisi.")
  assert.deepEqual(updated, [{ ...records[0], text: "Teks revisi." }])
})

test("preserves multiple referenced text sources when the combined editor is unchanged", () => {
  const refs = [{ sourceId: "notes-a" }, { sourceId: "notes-b" }]
  const records = [
    { id: "notes-a", kind: "text", name: "Catatan A", text: "Bagian A." },
    { id: "notes-b", kind: "text", name: "Catatan B", text: "Bagian B." }
  ]
  assert.deepEqual(reconcileReferencedSourceText(records, refs, "Bagian A.\n\nBagian B."), records)
})

test("rejects clearing a single required text source through the combined editor", () => {
  const refs = [{ sourceId: "notes-a" }]
  const records = [{ id: "notes-a", kind: "text", name: "Catatan guru", text: "Teks wajib." }]
  assert.throws(() => reconcileReferencedSourceText(records, refs, "   "), /tidak boleh dikosongkan/)
})

test("fails closed rather than silently losing edits across multiple text sources", () => {
  const refs = [{ sourceId: "notes-a" }, { sourceId: "notes-b" }]
  const records = [
    { id: "notes-a", kind: "text", name: "Catatan A", text: "Bagian A." },
    { id: "notes-b", kind: "text", name: "Catatan B", text: "Bagian B." }
  ]
  assert.throws(
    () => reconcileReferencedSourceText(records, refs, "Teks gabungan yang diubah."),
    /beberapa sumber teks terpisah/
  )
})

test("rejects clearing multiple source texts through the combined editor", () => {
  const refs = [{ sourceId: "notes-a" }, { sourceId: "notes-b" }]
  const records = [
    { id: "notes-a", kind: "text", name: "Catatan A", text: "Bagian A." },
    { id: "notes-b", kind: "text", name: "Catatan B", text: "Bagian B." }
  ]
  assert.throws(() => reconcileReferencedSourceText(records, refs, ""), /beberapa sumber teks terpisah/)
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


test("edits each referenced text source independently while preserving source identity", () => {
  const records = [
    { id: "notes-a", kind: "text", name: "Catatan A", text: "Bagian A." },
    { id: "notes-b", kind: "text", name: "Catatan B", text: "Bagian B." }
  ]
  const updated = updateReferencedSourceRecord(records, "notes-b", { text: "Bagian B revisi." })
  assert.deepEqual(updated, [
    records[0],
    { ...records[1], text: "Bagian B revisi." }
  ])
  assert.equal(updated[1].id, "notes-b")
  assert.equal(updated[1].kind, "text")
})

test("edits source metadata and preserves the original source kind and identity", () => {
  const records = [{ id: "ref-a", kind: "url", name: "Referensi", uri: "https://example.com" }]
  assert.deepEqual(
    updateReferencedSourceRecord(records, "ref-a", { name: "Referensi utama", rights: "CC BY 4.0", attribution: "Penerbit" }),
    [{ ...records[0], name: "Referensi utama", rights: "CC BY 4.0", attribution: "Penerbit" }]
  )
  assert.deepEqual(updateReferencedSourceRecord(records, "ref-a", { name: "" }), [{ ...records[0], name: "" }])
  assert.deepEqual(updateReferencedSourceRecord(records, "ref-a", { uri: "" }), [{ ...records[0], uri: "" }])
  assert.deepEqual(updateReferencedSourceRecord(records, "ref-a", { uri: "javascript:alert(1)" }), [{ ...records[0], uri: "javascript:alert(1)" }])
  assert.throws(() => updateReferencedSourceRecord(records, "ref-a", { text: "Tidak sesuai jenis sumber." }), /hanya boleh diubah pada sumber teks/)
  assert.throws(() => updateReferencedSourceRecord(records, "ref-a", { id: "other" }), /tidak dapat diubah/)
  assert.throws(() => updateReferencedSourceRecord(records, "missing", { name: "Nope" }), /tidak ditemukan/)
  assert.throws(() => updateReferencedSourceRecord(records, "ref-a", { name: "x".repeat(201) }), /maksimal 200/)
  assert.throws(() => updateReferencedSourceRecord(records, "ref-a", { rights: 42 }), /Metadata hak dan atribusi/)
  assert.match(validateProjectSourceRecords([{ ...records[0], name: "" }]).join(" "), /nama sumber wajib diisi/)
  assert.match(validateProjectSourceRecords([{ ...records[0], uri: "javascript:alert(1)" }]).join(" "), /HTTP atau HTTPS/)
  assert.match(validateProjectSourceRecords([{ ...records[0], uri: "" }]).join(" "), /URI sumber wajib diisi/)
  assert.deepEqual(validateProjectSourceRecords([{ id: "notes", kind: "text", name: "Catatan", text: "Isi sumber." }]), [])
})
