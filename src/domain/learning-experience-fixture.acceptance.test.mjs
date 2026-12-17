import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { normalizeLearningExperience } from "./learning-experience.ts"

const root = new URL("../../docs/fixtures/learning-materials/perubahan-wujud-benda/", import.meta.url)
const fixture = JSON.parse(await readFile(new URL("learning-material.json", root), "utf8")).fixture

test("learning experience has explicit review gates and provenance warnings", () => {
  assert.equal(fixture.status, "DEMO_FIXTURE_NOT_LIVE_AI")
  assert.ok(fixture.sourceDossier.verificationNeeded.length >= 1)
  assert.equal(fixture.releaseGates.teacherApproval, "pending")
  const normalized = normalizeLearningExperience({
    learning: { ...fixture.lessons.length && { subject:fixture.subject,grade:fixture.grade,curriculum:fixture.curriculum,language:fixture.language,objectives:fixture.learningObjectives,lessons:fixture.lessons,assessment:fixture.assessment } },
    sourceDossier:fixture.sourceDossier,
    thematicConcept:fixture.thematicConcept,
    videoPlan:fixture.videoPlan,
    deliveryPlan:fixture.deliveryPlan
  })
  assert.equal(normalized.releaseGates.teacherApproval, "pending")
  assert.equal(normalized.deliveryPlan[0].hints.length,3)
})
