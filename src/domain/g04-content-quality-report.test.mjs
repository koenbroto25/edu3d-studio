import test from "node:test"
import assert from "node:assert/strict"
import { buildG04ContentQualityReport } from "./g04-content-quality-report.mjs"

test("G04 quality report is deterministic, versioned and covers all nine chapters", () => {
  const first = buildG04ContentQualityReport()
  const second = buildG04ContentQualityReport()
  assert.equal(first.reportVersion, "1.1.0")
  assert.equal(first.deterministic, true)
  assert.deepEqual(first, second)
  assert.equal(first.totals.chapterCount, 9)
  assert.equal(first.totals.crosswalkVerifiedCount, 3)
  assert.equal(first.totals.sourceMappedOnlyCount, 6)
  assert.equal(first.totals.itemContentUnverifiedCount, 9)
  assert.equal(first.totals.pinnedSourceDocumentCount, 9)
  assert.equal(first.totals.structuralPassCount, 9)
  assert.equal(first.sourceVerification, "ITEM-CONTENT-UNVERIFIED")
  assert.equal(first.overallStatus, "STRUCTURE-PASS-CROSSWALK-PARTIAL-ITEMS-UNVERIFIED")
})

test("all G04 chapters have pinned source dossiers, resolved source IDs, objective-linked sessions and learner-safe answer keys", () => {
  const report = buildG04ContentQualityReport()
  for (const chapter of report.chapters) {
    assert.ok(chapter.sourceAudit.rawMaterialsBlobSha, chapter.chapter)
    assert.ok(chapter.sourceAudit.referencesBlobSha, chapter.chapter)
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

test("report preserves source-confidence boundaries instead of promoting draft item content", () => {
  const report = buildG04ContentQualityReport()
  const mappedOnly = report.chapters.filter(chapter => chapter.sourceVerification === "SOURCE-MAPPED-ITEMS-UNVERIFIED")
  assert.equal(mappedOnly.length, 6)
  assert.ok(report.chapters.every(chapter => chapter.academicContentStatus === "DRAFT-ITEM-LEVEL-UNVERIFIED"))
  assert.equal(report.chapters.find(chapter => chapter.chapter === "G04-M03").sourceVerification, "CROSSWALK-VERIFIED-ITEMS-UNVERIFIED")
})
