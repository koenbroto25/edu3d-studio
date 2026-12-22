import { G04_CHAPTERS } from "../data/g04-course.ts"
import { projectLearningForStudent } from "./project-manifest.ts"
import { validateLearningStoryQuality } from "./learning-story-quality.ts"

export const G04_CONTENT_QUALITY_REPORT_VERSION = "1.1.0"
const SOURCE_REPOSITORY = "saintmi/cadas-video-production"
const SOURCE_COMMIT = "0a1061eea58b8111f04d61c5d98190345f53998b"
const SOURCE_BLOBS = {
  "G04-M01": {
    "rawMaterials": "fb151efb5d95a5df71c811ce445f7c2c59fe9c1d",
    "references": "b08b510f00f5d7df3ae901f10631e019ed2a8a3b"
  },
  "G04-M02": {
    "rawMaterials": "d9e2219f6a1d6de44fcd18aeaf7db6c416d21cfd",
    "references": "434f09a2ff8a0fa4d4127ab3ff35f2f633e69289"
  },
  "G04-M03": {
    "rawMaterials": "3d8ac2ff6ce9c7b63b136ff0a3949dc2ead78101",
    "references": "eefcba4f1d497b49e4a186686a736b24ecd9fa64"
  },
  "G04-M04": {
    "rawMaterials": "af4a0aac471c20529aaa6188c9d7e5b95341376a",
    "references": "00f77f3e5b42cb1812ad772415d0a099e026989e"
  },
  "G04-M05": {
    "rawMaterials": "f54788747ac204f9fc976a4ccb1dc1b6b30e03c1",
    "references": "9d116a32d889e4f9ffc7d4520464f4d03d7bea95"
  },
  "G04-M06": {
    "rawMaterials": "f45638c0e107138c600edd88dcddcc7ba8204029",
    "references": "88a637070d59ff3a1464d696ce4a731a3c9ef394"
  },
  "G04-M07": {
    "rawMaterials": "5c529bc5466b1ccde046cf9c226b8a8599ac8bd4",
    "references": "40ee80a1c8b5edccc0a039f0b806e4772ddcf642"
  },
  "G04-M08": {
    "rawMaterials": "c6033507ad96ffedca02b1b0bed9154ba482c721",
    "references": "1f7761887a9d62d860b4497e694b448d3c6e0e2e"
  },
  "G04-M09": {
    "rawMaterials": "25fad29421b7abfc00317eabc3b9a7a2402a1c2b",
    "references": "5c9e00e5f9596bc018ee6eafff6774d396033ec9"
  }
}

const text = value => typeof value === "string" && value.trim().length > 0
const normalize = value => String(value ?? "").normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\s+/g, " ").trim()
const OBJECTIVE_STOP_WORDS = new Set(["dan", "atau", "dengan", "serta", "yang", "untuk", "pada", "dalam", "sampai", "serta", "memahami"])
function objectiveEquivalent(left, right) {
  const tokens = value => new Set(normalize(value).replace(/[^\\p{L}\\p{N}]+/gu, " ").split(/\s+/).filter(token => token.length > 1 && !OBJECTIVE_STOP_WORDS.has(token)))
  const a = tokens(left), b = tokens(right)
  if (!a.size || !b.size) return false
  const smaller = a.size <= b.size ? a : b
  const larger = a.size <= b.size ? b : a
  let shared = 0
  for (const token of smaller) if (larger.has(token)) shared += 1
  return shared / smaller.size >= 0.8
}

function questionInventory(learning) {
  const nested = learning.lessons.flatMap(lesson => lesson.activities.flatMap(activity => activity.questions ?? []))
  return [...learning.assessment, ...nested]
}

function hasAnswerKeyLeakage(value) {
  if (!value || typeof value !== "object") return false
  if (Array.isArray(value)) return value.some(hasAnswerKeyLeakage)
  return Object.entries(value).some(([key, item]) =>
    key === "correctAnswer" || key === "explanation" || hasAnswerKeyLeakage(item)
  )
}

/**
 * Deterministic structural report for all G04 chapters.
 * Source dossier blobs are pinned; crosswalk claims are distinguished from
 * item-level academic verification, which remains UNVERIFIED.
 */
export function buildG04ContentQualityReport(chapters = G04_CHAPTERS) {
  const chapterReports = chapters.map(chapter => {
    const experience = chapter.experience
    const learning = experience.learning
    const sourceIds = chapter.sources.map(source => source.id)
    const sourceIdSet = new Set(sourceIds)
    const refs = experience.sourceDossier.sourceRefs ?? []
    const duplicateSourceIds = sourceIds.length - sourceIdSet.size
    const unresolvedRefs = refs.filter(ref =>
      !sourceIdSet.has(ref.sourceId) || !text(ref.locator) || !text(ref.claim)
    )
    const invalidSourceUris = chapter.sources.filter(source => {
      if (source.kind !== "url") return false
      try { return new URL(source.uri).protocol !== "https:" } catch { return true }
    })
    const qualityIssues = validateLearningStoryQuality(experience, {
      hasSourceMaterial: true,
      validSourceIds: sourceIds
    })
    const blockers = qualityIssues.filter(issue => issue.severity === "blocking")
    const reviewIssues = qualityIssues.filter(issue => issue.severity === "review")
    const sessions = experience.deliveryPlan
    const onlineSessions = sessions.filter(session => session.mode === "online")
    const clinicSessions = sessions.filter(session => session.mode === "teacher-clinic")
    const videoMismatches = onlineSessions.filter(session => {
      const video = experience.videoPlan.find(item => item.id === session.videoId)
      return !video || !objectiveEquivalent(video.objective, session.objective)
    })
    const invalidSessions = sessions.filter(session =>
      !text(session.objective) || !text(session.guidedActivity) ||
      !text(session.independentPractice) || !text(session.transferTask) ||
      !Array.isArray(session.hints) || session.hints.length !== 3 ||
      session.hints.some(hint => !text(hint))
    )
    const questions = questionInventory(learning)
    const questionIds = questions.map(question => question.id)
    const invalidQuestions = questions.filter(question =>
      !text(question.id) || !text(question.prompt) || !text(question.correctAnswer)
    )
    const duplicateQuestionIds = questionIds.length - new Set(questionIds).size
    const learnerProjection = projectLearningForStudent(learning)
    const answerKeyLeakage = hasAnswerKeyLeakage(learnerProjection)
    const scopeLint = {
      scopePresent: text(chapter.scope) && text(experience.sourceDossier.scope),
      boundaryPresent: text(chapter.boundary) && text(experience.sourceDossier.verificationNeeded?.[0]),
      uncertaintyExplicit: Array.isArray(experience.sourceDossier.verificationNeeded)
        && experience.sourceDossier.verificationNeeded.length > 0
    }
    const structuralErrors = [
      ...blockers.map(issue => issue.code),
      ...(duplicateSourceIds ? ["DUPLICATE_SOURCE_ID"] : []),
      ...(unresolvedRefs.length ? ["UNRESOLVED_SOURCE_REFERENCE"] : []),
      ...(invalidSourceUris.length ? ["INVALID_SOURCE_URI"] : []),
      ...(videoMismatches.length ? ["SESSION_VIDEO_OBJECTIVE_MISMATCH"] : []),
      ...(invalidSessions.length ? ["INVALID_SESSION_SEQUENCE"] : []),
      ...(invalidQuestions.length ? ["INVALID_ASSESSMENT_ITEM"] : []),
      ...(duplicateQuestionIds ? ["DUPLICATE_QUESTION_ID"] : []),
      ...(answerKeyLeakage ? ["LEARNER_ANSWER_KEY_LEAKAGE"] : []),
      ...(!scopeLint.scopePresent ? ["SCOPE_MISSING"] : []),
      ...(!scopeLint.boundaryPresent || !scopeLint.uncertaintyExplicit ? ["UNCERTAINTY_BOUNDARY_MISSING"] : [])
    ]
    const pinnedSources = SOURCE_BLOBS[chapter.code]
    const crosswalkVerified = chapter.sourceStatus === "crosswalk-verified"
    return {
      chapter: chapter.code,
      title: chapter.title,
      declaredSourceStatus: chapter.sourceStatus,
      sourceVerification: crosswalkVerified ? "CROSSWALK-VERIFIED-ITEMS-UNVERIFIED" : "SOURCE-MAPPED-ITEMS-UNVERIFIED",
      academicContentStatus: "DRAFT-ITEM-LEVEL-UNVERIFIED",
      sourceAudit: {
        sourceRepository: SOURCE_REPOSITORY,
        sourceCommit: SOURCE_COMMIT,
        rawMaterialsBlobSha: pinnedSources?.rawMaterials ?? null,
        referencesBlobSha: pinnedSources?.references ?? null,
        sourceCount: chapter.sources.length,
        referenceCount: refs.length,
        resolvedReferenceCount: refs.length - unresolvedRefs.length,
        invalidSourceUriCount: invalidSourceUris.length,
        claimContentVerified: false
      },
      learningAudit: {
        objectiveCount: learning.objectives.length,
        lessonCount: learning.lessons.length,
        assessmentItemCount: learning.assessment.length,
        nestedQuestionCount: questions.length - learning.assessment.length,
        onlineSessionCount: onlineSessions.length,
        teacherClinicSessionCount: clinicSessions.length,
        videoObjectiveMismatchCount: videoMismatches.length,
        invalidSessionCount: invalidSessions.length,
        invalidQuestionCount: invalidQuestions.length,
        duplicateQuestionIdCount: duplicateQuestionIds,
        reviewSignalCount: reviewIssues.length
      },
      scopeLint,
      answerKeyIsolation: answerKeyLeakage ? "FAIL" : "PASS",
      structuralStatus: structuralErrors.length ? "FAIL" : "PASS",
      structuralErrors,
      reviewSignals: reviewIssues.map(issue => ({ code: issue.code, message: issue.message }))
    }
  })

  const sum = key => chapterReports.reduce((total, chapter) => total + chapter.learningAudit[key], 0)
  const structuralPassCount = chapterReports.filter(chapter => chapter.structuralStatus === "PASS").length
  const crosswalkVerifiedCount = chapterReports.filter(chapter => chapter.sourceVerification === "CROSSWALK-VERIFIED-ITEMS-UNVERIFIED").length
  return {
    reportType: "edu3d-g04-content-quality",
    reportVersion: G04_CONTENT_QUALITY_REPORT_VERSION,
    deterministic: true,
    sourceRepository: SOURCE_REPOSITORY,
    sourceCommit: SOURCE_COMMIT,
    sourceVerification: "ITEM-CONTENT-UNVERIFIED",
    overallStatus: structuralPassCount === chapterReports.length ? "STRUCTURE-PASS-CROSSWALK-PARTIAL-ITEMS-UNVERIFIED" : "STRUCTURE-FAIL",
    totals: {
      chapterCount: chapterReports.length,
      structuralPassCount,
      structuralFailCount: chapterReports.length - structuralPassCount,
      crosswalkVerifiedCount,
      sourceMappedOnlyCount: chapterReports.length - crosswalkVerifiedCount,
      itemContentUnverifiedCount: chapterReports.filter(chapter => chapter.academicContentStatus === "DRAFT-ITEM-LEVEL-UNVERIFIED").length,
      pinnedSourceDocumentCount: chapterReports.filter(chapter => chapter.sourceAudit.rawMaterialsBlobSha && chapter.sourceAudit.referencesBlobSha).length,
      sourceReferenceCount: chapterReports.reduce((total, chapter) => total + chapter.sourceAudit.referenceCount, 0),
      resolvedSourceReferenceCount: chapterReports.reduce((total, chapter) => total + chapter.sourceAudit.resolvedReferenceCount, 0),
      lessonCount: sum("lessonCount"),
      assessmentItemCount: sum("assessmentItemCount"),
      onlineSessionCount: sum("onlineSessionCount"),
      teacherClinicSessionCount: sum("teacherClinicSessionCount"),
      answerKeyIsolationPassCount: chapterReports.filter(chapter => chapter.answerKeyIsolation === "PASS").length
    },
    limitations: [
      "Raw-materials.md and references.md blobs are pinned to the stated source repository commit.",
      "Crosswalk-verified means the references dossier records the textbook/curriculum section mapping; it does not verify every authored lesson, assessment, answer, hint or feedback item.",
      "All nine chapter contents remain draft at item level; mathematical correctness and curriculum alignment of every item are not established by structural lint.",
      "Source claim text in the application dossier is structurally resolved, not independently matched to every source paragraph."
    ],
    chapters: chapterReports
  }
}
