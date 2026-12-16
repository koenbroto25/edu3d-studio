import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { normalizeLearningExperience } from "../domain/learning-experience.ts"
import { validateProjectManifest } from "../domain/project-manifest.ts"

const project = new URL("../../projects/cadas-g04-m01-numeria/", import.meta.url)
const read = path => readFileSync(new URL(path, project), "utf8")

test("CADAS G04-M01 project manifest validates and preserves the canonical delivery allocation", () => {
  const manifest = JSON.parse(read("project-manifest.json"))
  assert.deepEqual(validateProjectManifest(manifest), [])

  const experience = normalizeLearningExperience(manifest.learningExperience)
  assert.equal(experience.videoPlan.length, 3)
  assert.equal(experience.deliveryPlan.filter(item => item.mode === "online").length, 3)
  assert.equal(experience.deliveryPlan.filter(item => item.mode === "teacher-clinic").length, 1)
  assert.deepEqual(experience.releaseGates, {
    sourceReview: "pending",
    academicReview: "pending",
    mediaQA: "pending",
    teacherApproval: "pending"
  })
  assert.equal(manifest.content.pages.length, 5)
  assert.equal(manifest.learning.assessment.length, 0, "public manifest must not publish answer keys")
})

test("student HTML packages are separate, interactive, local-only and contain no teacher answer keys", () => {
  const files = ["student/index.html", "student/o1.html", "student/o2.html", "student/o3.html", "student/game-practice.html"]
  const allHtml = files.map(read)
  for (const html of allHtml) {
    assert.match(html, /<html lang="id">/)
    assert.match(html, /name="viewport"/)
    assert.doesNotMatch(html, /correctAnswer|answerKey|Teacher-only explanation/i)
    assert.doesNotMatch(html, /fetch\s*\(|XMLHttpRequest/)
  }

  for (const path of ["student/o1.html", "student/o2.html", "student/o3.html", "student/game-practice.html"]) {
    const html = read(path)
    assert.match(html, /<input/)
    assert.match(html, /localStorage/)
    assert.match(html, /Petunjuk/)
  }

  const studentSource = allHtml.join("\n")
  assert.doesNotMatch(studentSource, /enam ribu delapan puluh/i)
  assert.doesNotMatch(studentSource, /2\.046\s*<\s*2\.604\s*<\s*2\.640/)
  assert.doesNotMatch(studentSource, /3\.500;\s*jarak 20/i)
  assert.match(read("teacher/teacher-test.md"), /Kunci jawaban tidak disimpan di repository publik/)
})
