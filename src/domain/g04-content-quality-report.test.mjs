import test from "node:test"
import assert from "node:assert/strict"
import { buildG04ContentQualityReport } from "./g04-content-quality-report.mjs"

test("G04 quality report is deterministic, versioned and covers all nine chapters", () => {
  const first = buildG04ContentQualityReport()
  const second = buildG04ContentQualityReport()
  assert.equal(first.reportVersion, "1.0.0")
  assert.equal(first.deterministic, true)
  assert.deepEqual(first, second)
  assert.equal(first.totals.chapterCount, 9)
  assert.equal(first.totals.declaredCrosswalkVerifiedCount, 2)
  assert.equal(first.totals.declaredDraftFromMappingCount, 7)
  assert.equal(first.totals.sourceUnverifiedCount, 9)
  assert.equal(first.totals.structuralPassCount, 9)
  assert.equal(first.overallStatus, "STRUCTURE-PASS-SOURCE-UNVERIFIED")
})

test("all G04 chapters have resolved source IDs, objective-linked sessions and learner-safe answer keys", () => {
  const report = buildG04ContentQualityReport()
  for (const chapter of report.chapters) {
    assert.equal(chapter.sourceAudit.resolvedReferenceCount, chapter.sourceAudit.referenceCount, chapter.chapter)
    assert.equal(chapter.sourceAudit.invalidSourceUriCount, 0, chapter.chapter)
    assert.equal(chapter.learningAudit.videoObjectiveMismatchCount, 0, chapter.chapter)
    assert.equal(chapter.learningAudit.invalidSessionCount, 0, chapter.chapter)
    assert.equal(chapter.learningAudit.invalidQuestionCount, 0, chapter.chapter)
    assert.equal(chapter.answerKeyIsolation, "PASS", chapter.chapter)
    assert.equal(chapter.structuralStatus, "PASS", chapter.chapter)
  }
  assert.equal(report.totals.onlineSessionCount, 36)
  assert.equal(report.totals.teacherClinicSessionCount, 12)
  assert.equal(report.totals.answerKeyIsolationPassCount, 9)
})

test("report preserves unresolved source confidence instead of promoting draft chapters", () => {
  const report = buildG04ContentQualityReport()
  const draft = report.chapters.filter(chapter => chapter.declaredSourceStatus === "draft-from-mapping")
  assert.equal(draft.length, 7)
  assert.ok(draft.every(chapter => chapter.sourceVerification === "UNVERIFIED"))
  assert.ok(report.limitations.some(item => item.includes("not fetched")))
})
