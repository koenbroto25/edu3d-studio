import test from "node:test"
import assert from "node:assert/strict"
import { renderProjectHtml, LEARNER_CSP } from "./html-renderer.ts"

// Tests that exported learner HTML includes a Content-Security-Policy meta
// tag that blocks external connections, framing, plugins, and form
// submissions while allowing local resources and inline interactions.

// Minimal valid manifest matching the pattern used by html-renderer-security.test.mjs
const MINIMAL_MANIFEST = {
  schemaVersion: "1.0.0",
  project: { id: "p1", title: "Test Project", brief: "Test brief", kind: "website", language: "id", audience: "general", createdAt: "2026-12-15T00:00:00.000Z", updatedAt: "2026-12-15T00:00:00.000Z" },
  content: { pages: [{ id: "home", title: "Home", path: "/", sections: [{ id: "s1", type: "heading", title: "Hello", body: "World" }] }] },
  html: { theme: "light", accent: "#2563eb" },
  threejs: { enabled: false, scenes: [] },
  storyboard: { shots: [] },
  artifacts: [],
  outputTargets: [],
  sources: []
}

test("exported learner HTML includes a CSP meta tag", () => {
  const html = renderProjectHtml(MINIMAL_MANIFEST)
  assert.match(html, /<meta http-equiv="Content-Security-Policy"/, "CSP meta tag must be present in exported HTML")
})

test("learner CSP blocks external connections", () => {
  assert.match(LEARNER_CSP, /connect-src 'none'/, "connect-src must be 'none' to block all external connections")
})

test("learner CSP blocks framing and plugins", () => {
  assert.match(LEARNER_CSP, /frame-ancestors 'none'/, "frame-ancestors must be 'none' to prevent clickjacking")
  assert.match(LEARNER_CSP, /object-src 'none'/, "object-src must be 'none' to block plugins")
})

test("learner CSP blocks form submissions", () => {
  assert.match(LEARNER_CSP, /form-action 'none'/, "form-action must be 'none' to prevent form data exfiltration")
})

test("learner CSP allows local resources and data/blob URLs", () => {
  assert.match(LEARNER_CSP, /default-src 'self'/, "default-src must be 'self'")
  assert.match(LEARNER_CSP, /img-src 'self' data: blob:/, "img-src must allow self, data:, and blob:")
  assert.match(LEARNER_CSP, /media-src 'self' blob:/, "media-src must allow self and blob:")
})

test("learner CSP allows inline scripts and styles for app-authored interactions", () => {
  assert.match(LEARNER_CSP, /script-src 'self' 'unsafe-inline'/, "script-src must allow inline for practice interactions")
  assert.match(LEARNER_CSP, /style-src 'self' 'unsafe-inline'/, "style-src must allow inline for responsive styling")
})

test("learner CSP restricts base URI", () => {
  assert.match(LEARNER_CSP, /base-uri 'self'/, "base-uri must be 'self' to prevent base URL hijacking")
})
