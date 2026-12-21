import test from "node:test"
import assert from "node:assert/strict"
import { G04_CHAPTERS } from "../data/g04-course.ts"
import { validateLearningStoryQuality } from "./learning-story-quality.ts"

test("automated G04 audit covers all nine chapters without structural blockers", () => {
  assert.equal(G04_CHAPTERS.length, 9)
  const allIssues = []
  for (const chapter of G04_CHAPTERS) {
    const sourceIds = chapter.sources.map(source => source.id)
    const issues = validateLearningStoryQuality(chapter.experience, {
      hasSourceMaterial: true,
      validSourceIds: sourceIds
    })
    const blockers = issues.filter(issue => issue.severity === "blocking")
    assert.deepEqual(blockers, [], `${chapter.code}: ${blockers.map(issue => issue.code).join(", ")}`)
    assert.equal(new Set(sourceIds).size, sourceIds.length, `${chapter.code}: source IDs must be unique`)
    assert.ok(chapter.experience.sourceDossier.sourceRefs?.length, `${chapter.code}: source refs required`)
    for (const ref of chapter.experience.sourceDossier.sourceRefs ?? []) {
      assert.ok(sourceIds.includes(ref.sourceId), `${chapter.code}: unresolved source ref ${ref.sourceId}`)
      assert.ok(ref.locator.trim(), `${chapter.code}: source locator required`)
      assert.ok(ref.claim.trim(), `${chapter.code}: source claim required`)
    }
    assert.ok(chapter.experience.sourceDossier.verificationNeeded.length, `${chapter.code}: uncertainty must remain explicit`)
    assert.deepEqual(chapter.experience.releaseGates, {
      sourceReview: "pending",
      academicReview: "pending",
      mediaQA: "pending",
      teacherApproval: "pending"
    }, `${chapter.code}: automated audit must never self-approve release gates`)
    allIssues.push(...issues.map(issue => ({ chapter: chapter.code, ...issue })))
  }
  assert.equal(G04_CHAPTERS.filter(chapter => chapter.sourceStatus === "crosswalk-verified").length, 2)
  assert.equal(G04_CHAPTERS.filter(chapter => chapter.sourceStatus === "draft-from-mapping").length, 7)
  assert.ok(allIssues.some(issue => issue.severity === "review"), "non-blocking academic review signals must remain visible")
})

test("every G04 online session has objective-linked instructional sequence and three staged hints", () => {
  for (const chapter of G04_CHAPTERS) {
    const objectives = chapter.experience.learning.objectives
    for (const session of chapter.experience.deliveryPlan) {
      const video = chapter.experience.videoPlan.find(item => item.id === session.videoId)
      assert.ok(video, `${chapter.code}/${session.id}: linked video must exist`)
      assert.equal(video.objective, session.objective, `${chapter.code}/${session.id}: video and session objectives must match`)
      assert.ok(objectives.some(objective => objective === video.objective) || chapter.experience.learning.lessons.some(lesson => lesson.objectives.includes(video.objective)), `${chapter.code}/${session.id}: objective must resolve through the lesson map`)
      assert.ok(session.guidedActivity.trim(), `${chapter.code}/${session.id}: guided activity required`)
      assert.ok(session.independentPractice.trim(), `${chapter.code}/${session.id}: independent practice required`)
      assert.ok(session.transferTask.trim(), `${chapter.code}/${session.id}: transfer task required`)
      assert.equal(session.hints.length, 3, `${chapter.code}/${session.id}: three staged hints required`)
      assert.ok(session.hints.every(hint => hint.trim()), `${chapter.code}/${session.id}: hints cannot be blank`)
    }
  }
})
