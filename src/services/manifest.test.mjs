import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSceneManifest, validateSceneManifest } from './manifest.ts'

const validManifest = {
  id: 'lesson-01',
  title: 'Mengenal Tata Surya',
  subject: 'IPA',
  grade: 'Kelas 6',
  language: 'id',
  learningObjectives: ['Mengidentifikasi Matahari sebagai pusat tata surya.'],
  scene: { type: 'solar-system-demo', interactive: true },
  narration: { provider: 'gemini', assetId: null },
  video: { youtubeUrl: null, status: 'not-uploaded' },
  assessment: [{
    id: 'q1',
    question: 'Apa pusat tata surya?',
    options: ['Bumi', 'Matahari'],
    answer: 'Matahari'
  }]
}

test('valid Scene Manifest passes validation', () => {
  assert.deepEqual(validateSceneManifest(validManifest), [])
  const parsed = parseSceneManifest(JSON.stringify(validManifest))
  assert.deepEqual(parsed.errors, [])
  assert.equal(parsed.manifest?.id, 'lesson-01')
})

test('invalid JSON and invalid learning assessment are rejected', () => {
  assert.equal(parseSceneManifest('{bad json').manifest, null)
  const invalid = structuredClone(validManifest)
  invalid.assessment[0].answer = 'Mars'
  const result = parseSceneManifest(JSON.stringify(invalid))
  assert.equal(result.manifest, null)
  assert.ok(result.errors.some(error => error.includes('answer')))
})

test('non-HTTPS release URLs are rejected', () => {
  const invalid = structuredClone(validManifest)
  invalid.video.youtubeUrl = 'http://example.com/video'
  assert.ok(validateSceneManifest(invalid).some(error => error.includes('HTTPS')))
})
