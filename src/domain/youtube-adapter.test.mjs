import test from "node:test"
import assert from "node:assert/strict"
import { MockYouTubeAdapter } from "./youtube-adapter.ts"

// YouTube adapter contract tests using the mock implementation.
// These verify the adapter interface behavior — OAuth flow, upload,
// status tracking, and error handling — without real API calls.

test("MockYouTubeAdapter starts disconnected", async () => {
  const adapter = new MockYouTubeAdapter()
  const state = await adapter.getConnectionState("test-workspace")
  assert.equal(state.status, "disconnected")
})

test("initiateOAuth returns a Google authorization URL with state parameter", async () => {
  const adapter = new MockYouTubeAdapter()
  const url = await adapter.initiateOAuth("https://example.com/callback", "csrf-state-token")
  assert.match(url, /accounts\.google\.com/)
  assert.match(url, /state=csrf-state-token/)
  assert.match(url, /youtube\.upload/)
})

test("completeOAuth establishes a connection with channel identity", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "test-state")
  const state = await adapter.completeOAuth("mock-auth-code", "test-state")
  assert.equal(state.status, "connected")
  assert.ok(state.channelId)
  assert.ok(state.channelTitle)
  assert.ok(state.accessTokenExpiry > Date.now())
})

test("completeOAuth rejects mismatched state token (CSRF protection)", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "correct-state")
  await assert.rejects(
    () => adapter.completeOAuth("mock-auth-code", "wrong-state"),
    /state mismatch/i
  )
})

test("upload requires an active connection", async () => {
  const adapter = new MockYouTubeAdapter()
  await assert.rejects(
    () => adapter.upload({
      projectId: "test-project",
      manifestRevision: "rev-1",
      videoBytes: new Uint8Array([0, 1, 2, 3]),
      contentType: "video/mp4",
      metadata: { title: "Test", description: "", tags: [], visibility: "private" }
    }),
    /not connected/i
  )
})

test("upload rejects empty video bytes", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "test-state")
  await adapter.completeOAuth("mock-code", "test-state")
  await assert.rejects(
    () => adapter.upload({
      projectId: "test-project",
      manifestRevision: "rev-1",
      videoBytes: new Uint8Array(0),
      contentType: "video/mp4",
      metadata: { title: "Test", description: "", tags: [], visibility: "private" }
    }),
    /empty video bytes/i
  )
})

test("upload returns a video result with correct metadata", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "test-state")
  await adapter.completeOAuth("mock-code", "test-state")
  const result = await adapter.upload({
    projectId: "test-project",
    manifestRevision: "rev-1",
    videoBytes: new Uint8Array([0, 1, 2, 3, 4, 5]),
    contentType: "video/mp4",
    metadata: { title: "Photosynthesis Lesson", description: "A science lesson", tags: ["education", "science"], visibility: "unlisted" }
  })
  assert.ok(result.videoId)
  assert.match(result.videoUrl, /youtube\.com/)
  assert.equal(result.visibility, "unlisted")
  assert.ok(result.uploadedAt)
  assert.equal(result.channelId, "mock-channel-id")
})

test("getVideoStatus returns processing for newly uploaded videos", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "test-state")
  await adapter.completeOAuth("mock-code", "test-state")
  const result = await adapter.upload({
    projectId: "test-project",
    manifestRevision: "rev-1",
    videoBytes: new Uint8Array([0, 1, 2, 3]),
    contentType: "video/mp4",
    metadata: { title: "Test", description: "", tags: [], visibility: "private" }
  })
  const status = await adapter.getVideoStatus(result.videoId)
  assert.equal(status.status, "processing")
  assert.equal(status.embeddable, false)
  assert.equal(status.availableAt, null)
})

test("markProcessed transitions video to succeeded with embeddable flag", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "test-state")
  await adapter.completeOAuth("mock-code", "test-state")
  const result = await adapter.upload({
    projectId: "test-project",
    manifestRevision: "rev-1",
    videoBytes: new Uint8Array([0, 1, 2, 3]),
    contentType: "video/mp4",
    metadata: { title: "Test", description: "", tags: [], visibility: "public" }
  })
  adapter.markProcessed(result.videoId)
  const status = await adapter.getVideoStatus(result.videoId)
  assert.equal(status.status, "succeeded")
  assert.equal(status.embeddable, true)
  assert.ok(status.availableAt)
})

test("markFailed transitions video to failed status", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "test-state")
  await adapter.completeOAuth("mock-code", "test-state")
  const result = await adapter.upload({
    projectId: "test-project",
    manifestRevision: "rev-1",
    videoBytes: new Uint8Array([0, 1, 2, 3]),
    contentType: "video/mp4",
    metadata: { title: "Test", description: "", tags: [], visibility: "private" }
  })
  adapter.markFailed(result.videoId)
  const status = await adapter.getVideoStatus(result.videoId)
  assert.equal(status.status, "failed")
})

test("disconnect clears the connection", async () => {
  const adapter = new MockYouTubeAdapter()
  await adapter.initiateOAuth("https://example.com/callback", "test-state")
  await adapter.completeOAuth("mock-code", "test-state")
  await adapter.disconnect("mock-workspace")
  const state = await adapter.getConnectionState("mock-workspace")
  assert.equal(state.status, "disconnected")
})

test("getVideoStatus throws for unknown video ID", async () => {
  const adapter = new MockYouTubeAdapter()
  await assert.rejects(
    () => adapter.getVideoStatus("nonexistent-video"),
    /not found/i
  )
})
