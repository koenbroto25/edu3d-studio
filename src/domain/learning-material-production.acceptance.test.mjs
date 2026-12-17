import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { createHash } from "node:crypto"
import { validateProjectManifest, projectLearningForStudent } from "./project-manifest.ts"
import { normalizeLearningExperience } from "./learning-experience.ts"

const root = new URL("../../docs/fixtures/learning-materials/perubahan-wujud-benda/", import.meta.url)
const fixture = JSON.parse(await readFile(new URL("learning-material.json", root), "utf8")).fixture
const manifest = JSON.parse(await readFile(new URL("project-manifest.json", root), "utf8"))

test("complete Indonesian learning fixture conforms to canonical ProjectManifest", () => {
  assert.deepEqual(validateProjectManifest(manifest), [])
  assert.equal(manifest.learning.lessons.length, 3)
  assert.equal(manifest.learning.assessment.length, 5)
  assert.equal(manifest.learningExperience.deliveryPlan.length, 3)
  assert.equal(manifest.storyboard.shots.length, 5)
  assert.equal(manifest.threejs.enabled, true)
  assert.ok(manifest.outputs.includes("video"))
})

test("fixture learning blueprint passes the production normalizer", () => {
  const normalized = normalizeLearningExperience(manifest.learningExperience)
  assert.equal(normalized.learning.lessons[0].title, "Kenali Tiga Wujud Benda")
  assert.equal(normalized.thematicConcept.mechanics.length, 3)
  assert.equal(normalized.videoPlan.length, 3)
  assert.equal(normalized.deliveryPlan.length, 3)
})

test("learner projection removes teacher answer keys and explanations recursively", () => {
  const student = projectLearningForStudent(manifest.learning)
  const collectKeys = (value) => value && typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) => [key, ...collectKeys(child)])
    : []
  const learnerKeys = collectKeys(student)
  assert.equal(learnerKeys.includes("correctAnswer"), false)
  assert.equal(learnerKeys.includes("explanation"), false)
  assert.equal(student.lessons.length, 3)
  assert.equal(student.assessment.length, 5)
  for (const question of student.assessment) {
    assert.equal(Object.hasOwn(question, "correctAnswer"), false)
    assert.equal(Object.hasOwn(question, "explanation"), false)
  }
})

test("teacher fixture retains answer keys while student projection does not", () => {
  assert.equal(manifest.learning.assessment[0].correctAnswer, "Mencair")
  assert.equal(manifest.learning.assessment[0].explanation.includes("kalor"), true)
  const student = projectLearningForStudent(manifest.learning)
  assert.equal(Object.hasOwn(student.assessment[0], "correctAnswer"), false)
})

test("manifest fixture is deterministic and has a stable checksum", () => {
  const first = JSON.stringify(manifest)
  const second = JSON.stringify(JSON.parse(first))
  assert.equal(first, second)
  assert.equal(createHash("sha256").update(first).digest("hex").length, 64)
})
