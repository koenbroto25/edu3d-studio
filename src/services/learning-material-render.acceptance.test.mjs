import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { renderProjectHtml } from "./html-renderer.ts"

const root = new URL("../../docs/fixtures/learning-materials/perubahan-wujud-benda/", import.meta.url)
const manifest = JSON.parse(await readFile(new URL("project-manifest.json", root), "utf8"))

test("the same canonical learning material renders as a learner-facing HTML project", () => {
  const html = renderProjectHtml(manifest)
  for (const title of [
    "Misi Sains: Perubahan Wujud Benda",
    "Kenali Tiga Wujud Benda",
    "Perubahan Wujud karena Kalor",
    "Gunakan Konsep dalam Kehidupan",
    "LATIHAN MANDIRI"
  ]) assert.ok(html.includes(title), "Missing rendered content: " + title)
  for (const question of manifest.learning.assessment) {
    assert.ok(html.includes(question.prompt), "Missing assessment prompt: " + question.id)
  }
  for (const explanation of manifest.learning.assessment.map(question => question.explanation)) {
    assert.equal(html.includes(explanation), false, "Teacher-only explanation leaked into learner HTML")
  }
  assert.equal(html.includes("correctAnswer"), false)
  assert.equal(html.includes("data-answer"), false)
  assert.equal(html.includes("data-explanation"), false)
  assert.ok(html.includes("Selesai mengerjakan"))
})

test("rendered learning project preserves learner-visible options but not teacher answer metadata", () => {
  const html = renderProjectHtml(manifest)
  for (const question of manifest.learning.assessment.filter(item => item.options)) {
    for (const option of question.options) assert.ok(html.includes(option))
  }
  assert.equal(html.includes("Mencair</span></label><span class=\"answer-key\""), false)
})
