import { G04_CHAPTERS } from "../data/g04-course.ts"
import { projectLearningForStudent } from "./project-manifest.ts"
import { validateLearningStoryQuality } from "./learning-story-quality.ts"

export const G04_CONTENT_QUALITY_REPORT_VERSION = "1.0.0"

const text = value => typeof value === "string" && value.trim().length > 0
const normalize = value => String(value ?? "").normalize("NFKC").toLocaleLowerCase("id-ID").replace(/\\s+/g, " ").trim()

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
 * Deterministic structural report for the nine G04 chapters.
 * Source contents are not fetched here; all source claims remain explicitly UNVERIFIED.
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
      return !video || normalize(video.objective) !== normalize(session.objective)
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
    return {
      chapter: chapter.code,
      title: chapter.title,
      declaredSourceStatus: chapter.sourceStatus,
      sourceVerification: "UNVERIFIED",
      sourceAudit: {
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
  return {
    reportType: "edu3d-g04-content-quality",
    reportVersion: G04_CONTENT_QUALITY_REPORT_VERSION,
    deterministic: true,
    sourceVerification: "UNVERIFIED",
    overallStatus: structuralPassCount === chapterReports.length ? "STRUCTURE-PASS-SOURCE-UNVERIFIED" : "STRUCTURE-FAIL",
    totals: {
      chapterCount: chapterReports.length,
      structuralPassCount,
      structuralFailCount: chapterReports.length - structuralPassCount,
      declaredCrosswalkVerifiedCount: chapterReports.filter(chapter => chapter.declaredSourceStatus === "crosswalk-verified").length,
      declaredDraftFromMappingCount: chapterReports.filter(chapter => chapter.declaredSourceStatus === "draft-from-mapping").length,
      sourceUnverifiedCount: chapterReports.filter(chapter => chapter.sourceVerification === "UNVERIFIED").length,
      sourceReferenceCount: chapterReports.reduce((total, chapter) => total + chapter.sourceAudit.referenceCount, 0),
      resolvedSourceReferenceCount: chapterReports.reduce((total, chapter) => total + chapter.sourceAudit.resolvedReferenceCount, 0),
      lessonCount: sum("lessonCount"),
      assessmentItemCount: sum("assessmentItemCount"),
      onlineSessionCount: sum("onlineSessionCount"),
      teacherClinicSessionCount: sum("teacherClinicSessionCount"),
      answerKeyIsolationPassCount: chapterReports.filter(chapter => chapter.answerKeyIsolation === "PASS").length
    },
    limitations: [
      "Source URLs and referenced source contents are not fetched or independently verified by this report.",
      "A declared crosswalk-verified status is preserved as metadata, not upgraded into independent source verification.",
      "Lexical/objective structure checks do not establish mathematical correctness or curriculum authority.",
      "UNVERIFIED source ambiguities remain visible and must not be inferred away."
    ],
    chapters: chapterReports
  }
}
