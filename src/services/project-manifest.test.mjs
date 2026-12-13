import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createProjectManifest,
  migrateLegacySceneManifest,
  validateProjectManifest
} from '../domain/project-manifest.ts'

test('creates a neutral HTML-first project manifest', () => {
  const manifest = createProjectManifest({ title: 'Portfolio', brief: 'Build a personal portfolio', now: '2026-12-13T00:00:00.000Z' })
  assert.deepEqual(validateProjectManifest(manifest), [])
  assert.equal(manifest.project.kind, 'custom')
  assert.deepEqual(manifest.outputs, ['html'])
  assert.equal(manifest.threejs.enabled, false)
  assert.equal(manifest.audience.objectives.length, 0)
})

test('rejects unsupported schema and output targets', () => {
  const manifest = createProjectManifest({ title: 'Demo', brief: 'A demo' })
  manifest.schemaVersion = '0.0.0'
  manifest.outputs = ['ipa']
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes('schemaVersion')))
  assert.ok(errors.some(error => error.includes('outputs')))
})

test('migrates the existing solar-system sample without making it the new-project default', () => {
  const migrated = migrateLegacySceneManifest({
    id: 'solar-demo', title: 'Tata Surya', subject: 'IPA', grade: 'Kelas 6',
    language: 'id', learningObjectives: ['Memahami orbit'],
    scene: { type: 'solar-system-demo', interactive: true },
    video: { youtubeUrl: null }
  }, '2026-12-13T00:00:00.000Z')
  assert.deepEqual(validateProjectManifest(migrated), [])
  assert.equal(migrated.project.kind, 'learning')
  assert.equal(migrated.threejs.scenes[0].sceneType, 'solar-system-demo')
  assert.ok(migrated.content.tags.includes('migrated-legacy-scene-manifest'))
})

test('rejects unsafe source URLs, duplicate page paths, and malformed storyboard shots', () => {
  const manifest = createProjectManifest({ title: 'Bad project', brief: 'Validation test' })
  manifest.sources = [{ id: 'src-1', kind: 'url', name: 'Unsafe source', uri: 'javascript:alert(1)' }]
  manifest.content.pages = [
    { id: 'page-1', title: 'One', path: '/', sections: [] },
    { id: 'page-2', title: 'Two', path: '/', sections: [] }
  ]
  manifest.storyboard.shots = [{ id: 'shot-1', title: 'Invalid duration', durationMs: 0 }]
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes('HTTPS')))
  assert.ok(errors.some(error => error.includes('path duplikat')))
  assert.ok(errors.some(error => error.includes('storyboard.shots')))
})

test('rejects invalid nested section content and unsafe accent values', () => {
  const manifest = createProjectManifest({ title: 'Nested', brief: 'Validation test' })
  manifest.html.accent = 'red; background:url(javascript:alert(1))'
  manifest.content.pages = [{
    id: 'home', title: 'Home', path: '/',
    sections: [{ id: 'list', type: 'list', items: [] }]
  }]
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes('accent')))
  assert.ok(errors.some(error => error.includes('list')))
})

test('validates generic Three.js scene graph nodes and rejects parent cycles', () => {
  const manifest = createProjectManifest({ title: '3D Scene', brief: 'Scene graph test' })
  manifest.threejs.enabled = true
  manifest.threejs.scenes = [{
    id: 'scene-1',
    title: 'Generic scene',
    sceneType: 'product-showcase',
    assetIds: [],
    background: '#101827',
    camera: { position: [0, 3, 8], fov: 45 },
    nodes: [
      { id: 'root', name: 'Root group', type: 'group' },
      { id: 'shape', name: 'Main shape', type: 'box', parentId: 'root', width: 2, height: 1, depth: 1, color: '#2563eb' }
    ]
  }]
  assert.deepEqual(validateProjectManifest(manifest), [])

  manifest.threejs.scenes[0].nodes[0].parentId = 'shape'
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes('parent cycle')))
})
