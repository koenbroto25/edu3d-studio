import test from 'node:test'
import assert from 'node:assert/strict'
import { createProjectManifest } from '../domain/project-manifest.ts'
import { renderProjectHtml } from './html-renderer.ts'

test('renders a standalone responsive HTML document from a project manifest', () => {
  const manifest = createProjectManifest({
    title: 'Portfolio',
    brief: 'Showcase selected work',
    now: '2026-12-13T00:00:00.000Z'
  })
  const html = renderProjectHtml(manifest)
  assert.match(html, /^<!doctype html>/)
  assert.match(html, /name="viewport"/)
  assert.match(html, /Showcase selected work/)
  assert.match(html, /Created with Edu3D Studio/)
})

test('escapes untrusted project text and does not emit executable script', () => {
  const manifest = createProjectManifest({
    title: '<img src=x onerror=alert(1)>',
    brief: '<script>alert("x")</script>',
    now: '2026-12-13T00:00:00.000Z'
  })
  const html = renderProjectHtml(manifest)
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'))
  assert.ok(html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'))
  assert.ok(!html.includes('<script>'))
})

test('renders typed page sections and rejects invalid manifests', () => {
  const manifest = createProjectManifest({ title: 'Learning', brief: 'An interactive guide' })
  manifest.content.pages = [{
    id: 'intro', title: 'Introduction', path: '/',
    sections: [{ id: 'welcome', type: 'paragraph', body: 'Welcome to the guide.' }]
  }]
  assert.match(renderProjectHtml(manifest), /Welcome to the guide\./)
  manifest.revision = 0
  assert.throws(() => renderProjectHtml(manifest), /Project Manifest tidak valid/)
})

test('renders anchor navigation for multi-page manifests in a single HTML file', () => {
  const manifest = createProjectManifest({ title: 'Site', brief: 'A small site' })
  manifest.content.pages = [
    { id: 'home', title: 'Home', path: '/', sections: [{ id: 'welcome', type: 'hero', title: 'Welcome' }] },
    { id: 'about', title: 'About', path: '/about', sections: [{ id: 'story', type: 'paragraph', body: 'Our story.' }] }
  ]
  const html = renderProjectHtml(manifest)
  assert.match(html, /href="#home"/)
  assert.match(html, /href="#about"/)
  assert.match(html, /data-path="\/about"/)
})
