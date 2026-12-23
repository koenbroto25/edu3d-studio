import test from "node:test"
import assert from "node:assert/strict"
import { createProjectManifest } from "../domain/project-manifest.ts"
import { G04_CHAPTERS } from "../data/g04-course.ts"
import { G04_MANUAL_SESSION_IDS, getG04SessionDelivery } from "../data/g04-session-delivery-map.ts"
import { renderG04ChapterPlayerFiles } from "./html-renderer.ts"

const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

test("exports nine chapter-scoped learner players with all 36 online sessions and canonical IDs", () => {
  const selected = G04_CHAPTERS[0]
  const manifest = createProjectManifest({
    title: "G04 player acceptance",
    brief: "Source-backed chapter export fixture",
    kind: "learning"
  })
  manifest.sources = selected.sources
  manifest.learning = selected.experience.learning
  manifest.learningExperience = selected.experience
  manifest.revision = 7

  const files = renderG04ChapterPlayerFiles(manifest, { mode: "preview" })
  assert.equal(Object.keys(files).length, 9)

  let totalOnlineSessions = 0
  for (const chapter of G04_CHAPTERS) {
    const path = `student-players/${chapter.code}/index.html`
    const html = files[path]
    assert.equal(typeof html, "string", path)
    assert.match(html, new RegExp(escapeRegExp(chapter.studentTitle)))
    assert.match(html, /name="edu3d-manifest-revision" content="7"/)

    const online = chapter.experience.deliveryPlan.filter(session => session.mode === "online")
    const renderedIds = [...html.matchAll(/class="learning-session" data-session-id="([^"]+)"/g)].map(match => match[1])
    totalOnlineSessions += online.length
    assert.equal(online.length, chapter.onlineSessions, path)
    assert.equal(renderedIds.length, online.length, path)

    for (const session of online) {
      assert.ok(renderedIds.includes(session.id), session.id)
      const canonical = getG04SessionDelivery(session.id)
      assert.ok(canonical, `Missing canonical delivery mapping: ${session.id}`)
      const markup = html.match(new RegExp(`<article class="learning-session" data-session-id="${escapeRegExp(session.id)}"[\\s\\S]*?<\\/article>`))?.[0]
      assert.ok(markup, session.id)
      assert.ok(markup.includes(`data-video-id="${canonical.videoId}"`), session.id)
      assert.ok(markup.includes(`data-guided-html-id="${canonical.guidedHtmlId}"`), session.id)
      assert.ok(markup.includes(`data-independent-item-id="${canonical.independentItemId}"`), session.id)
      assert.ok(markup.includes(`data-transfer-id="${canonical.transferId}"`), session.id)
    }

    for (const manualId of G04_MANUAL_SESSION_IDS) assert.equal(html.includes(manualId), false, manualId)
    assert.doesNotMatch(html, /correctAnswer|teacherFollowUp|Kunci jawaban guru/)
    assert.ok(html.includes('edu3d:learner-progress:v1:"+projectId+":r"+revision'))
  }

  assert.equal(totalOnlineSessions, 36)
})

test("does not add G04 chapter players to a generic project", () => {
  const manifest = createProjectManifest({
    title: "Generic project",
    brief: "No CADAS source references",
    kind: "website"
  })
  assert.deepEqual(renderG04ChapterPlayerFiles(manifest, { mode: "preview" }), {})
})
