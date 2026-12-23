import test from "node:test"
import assert from "node:assert/strict"
import { buildRestoredProjectRevision, mergeProjectRevisionHistory, persistProjectUpdate } from "./project-revision-history.ts"

function project(revision, title = "Project") {
  return { project: { id: "project-1", title }, revision }
}

test("history includes the authoritative current snapshot and excludes future orphan candidates", () => {
  const current = project(3, "Current")
  const result = mergeProjectRevisionHistory([
    project(1, "Revision 1"),
    project(2, "Revision 2"),
    project(2, "Revision 2"),
    project(4, "Uncommitted candidate")
  ], current)
  assert.deepEqual(result, [current, project(2, "Revision 2"), project(1, "Revision 1")])
})

test("history rejects conflicting snapshots for one committed revision", () => {
  assert.throws(() => mergeProjectRevisionHistory([
    project(2, "Conflicting A"),
    project(2, "Conflicting B")
  ], project(3)), /Conflicting Project Manifest snapshots/)
})

test("revision history stores the previous committed snapshot before conditional current write", async () => {
  const current = { manifest: project(1, "Before"), etag: "etag-1" }
  const next = project(2, "After")
  const events = []
  await persistProjectUpdate({
    current, next, expectedRevision: 1,
    saveRevision: async value => { events.push(["history", value]) },
    saveCurrent: async (value, etag) => { events.push(["current", value, etag]) }
  })
  assert.deepEqual(events, [
    ["history", current.manifest],
    ["current", next, "etag-1"]
  ])
})

test("a revision-history write failure prevents the current manifest from advancing", async () => {
  let currentWriteCalled = false
  await assert.rejects(persistProjectUpdate({
    current: { manifest: project(1), etag: "etag-1" },
    next: project(2), expectedRevision: 1,
    saveRevision: async () => { throw new Error("storage unavailable") },
    saveCurrent: async () => { currentWriteCalled = true }
  }), /storage unavailable/)
  assert.equal(currentWriteCalled, false)
})

test("competing updates from one snapshot allow one CAS winner and retain only valid history", async () => {
  let storedCurrent = project(1, "Before")
  let etag = "etag-1"
  const history = []
  const saveRevision = async value => { history.push(value) }
  const saveCurrent = async (value, expectedEtag) => {
    if (expectedEtag !== etag) {
      const error = new Error("Precondition failed")
      error.name = "PreconditionFailed"
      throw error
    }
    storedCurrent = value
    etag = "etag-2"
  }
  const snapshot = { manifest: project(1, "Before"), etag: "etag-1" }
  const outcomes = await Promise.allSettled([
    persistProjectUpdate({ current: snapshot, next: project(2, "Writer A"), expectedRevision: 1, saveRevision, saveCurrent }),
    persistProjectUpdate({ current: snapshot, next: project(2, "Writer B"), expectedRevision: 1, saveRevision, saveCurrent })
  ])
  assert.equal(outcomes.filter(item => item.status === "fulfilled").length, 1)
  assert.equal(outcomes.filter(item => item.status === "rejected").length, 1)
  assert.equal(storedCurrent.revision, 2)
  assert.equal(history.length, 2)
  assert.deepEqual(mergeProjectRevisionHistory(history, storedCurrent), [storedCurrent, snapshot.manifest])
})

test("revision helper rejects mismatched project IDs and revision jumps before writing", async () => {
  let writes = 0
  const save = async () => { writes += 1 }
  await assert.rejects(persistProjectUpdate({
    current: { manifest: project(1), etag: "etag-1" },
    next: { project: { id: "project-2" }, revision: 2 }, expectedRevision: 1,
    saveRevision: save, saveCurrent: save
  }), /Project ID tidak konsisten/)
  await assert.rejects(persistProjectUpdate({
    current: { manifest: project(1), etag: "etag-1" },
    next: project(3), expectedRevision: 1,
    saveRevision: save, saveCurrent: save
  }), /Project revision tidak konsisten/)
  assert.equal(writes, 0)
})


test("history uses the current manifest as the sole authoritative snapshot for its revision", () => {
  const current = project(3, "Committed current")
  const staleSameRevision = project(3, "Orphan proposal")
  const result = mergeProjectRevisionHistory([
    project(1, "Revision 1"),
    staleSameRevision
  ], current)
  assert.deepEqual(result, [current, project(1, "Revision 1")])
})

test("history remains available when no immutable revision blob exists yet", () => {
  const current = project(1, "Initial current")
  assert.deepEqual(mergeProjectRevisionHistory([], current), [current])
})

test("restores an old snapshot as a new revision without rolling back ownership metadata", () => {
  const old = { project: { id: "project-1", title: "Old", ownerId: "old-owner", workspaceId: "workspace-current", updatedAt: "2026-01-01T00:00:00.000Z" }, revision: 2, content: "old" };
  const current = { project: { id: "project-1", title: "Current", ownerId: "owner-current", workspaceId: "workspace-current", updatedAt: "2026-02-01T00:00:00.000Z" }, revision: 5, content: "current" };
  const restored = buildRestoredProjectRevision(old, current, "2026-12-23T12:00:00.000Z");
  assert.equal(restored.revision, 6); assert.equal(restored.content, "old");
  assert.equal(restored.project.ownerId, "owner-current"); assert.equal(restored.project.workspaceId, "workspace-current");
  assert.equal(restored.project.updatedAt, "2026-12-23T12:00:00.000Z");
  assert.throws(() => buildRestoredProjectRevision(current, current, "2026-12-23T12:00:00.000Z"), /terdahulu/);
});

test("revision restore rejects a historical snapshot from another workspace", () => {
  const old = {
    project: { id: "project-1", title: "Old", workspaceId: "workspace-old" },
    revision: 2,
    content: "old"
  };
  const current = {
    project: { id: "project-1", title: "Current", workspaceId: "workspace-current" },
    revision: 5,
    content: "current"
  };
  assert.throws(
    () => buildRestoredProjectRevision(old, current, "2026-12-23T12:00:00.000Z"),
    /Workspace tidak konsisten/
  );
});
