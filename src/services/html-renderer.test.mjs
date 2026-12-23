import test from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { createProjectManifest } from '../domain/project-manifest.ts'
import { buildSceneAssetPackage, renderG04ChapterPlayerFiles, renderProjectHtml, renderProjectSiteFiles } from './html-renderer.ts'
import { validateProjectManifest as validateProjectManifestForTest } from '../domain/project-manifest.ts'

function createGlb(jsonValue = { asset: { version: '2.0' } }, totalBytes) {
  const json = new TextEncoder().encode(JSON.stringify(jsonValue))
  const jsonLength = Math.ceil(json.byteLength / 4) * 4
  const minimumLength = 20 + jsonLength
  const length = totalBytes ?? minimumLength
  if (length < minimumLength || (length - minimumLength !== 0 && length - minimumLength < 8) || length % 4 !== 0) {
    throw new Error('Invalid synthetic GLB size')
  }
  const hasBinaryChunk = length > minimumLength
  const bytes = new Uint8Array(length)
  const view = new DataView(bytes.buffer)
  view.setUint32(0, 0x46546c67, true)
  view.setUint32(4, 2, true)
  view.setUint32(8, length, true)
  view.setUint32(12, jsonLength, true)
  view.setUint32(16, 0x4e4f534a, true)
  bytes.set(json, 20)
  bytes.fill(0x20, 20 + json.byteLength, 20 + jsonLength)
  if (hasBinaryChunk) {
    const binaryHeader = 20 + jsonLength
    view.setUint32(binaryHeader, length - minimumLength - 8, true)
    view.setUint32(binaryHeader + 4, 0x004e4942, true)
  }
  return bytes
}

test('renders a standalone responsive HTML document from a project manifest', () => {
  const manifest = createProjectManifest({ title: 'Portfolio', brief: 'Showcase selected work', now: '2026-12-13T00:00:00.000Z' })
  const html = renderProjectHtml(manifest)
  assert.match(html, /^<!doctype html>/)
  assert.match(html, /name="viewport"/)
  assert.match(html, /Showcase selected work/)
  assert.match(html, /Created with Edu3D Studio/)
})

test('escapes untrusted project text and does not emit executable script', () => {
  const manifest = createProjectManifest({ title: '<img src=x onerror=alert(1)>', brief: '<script>alert("x")</script>', now: '2026-12-13T00:00:00.000Z' })
  const html = renderProjectHtml(manifest)
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'))
  assert.ok(html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'))
  assert.ok(!html.includes('<script>'))
})

test('renders typed page sections and rejects invalid manifests', () => {
  const manifest = createProjectManifest({ title: 'Learning', brief: 'An interactive guide' })
  manifest.content.pages = [{ id: 'intro', title: 'Introduction', path: '/', sections: [{ id: 'welcome', type: 'paragraph', body: 'Welcome to the guide.' }] }]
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

test('builds a portable multi-file website with relative route navigation', () => {
  const manifest = createProjectManifest({ title: 'Site', brief: 'Portable site' })
  manifest.content.pages = [
    { id: 'home', title: 'Home', path: '/', sections: [{ id: 'welcome', type: 'hero', title: 'Welcome' }] },
    { id: 'about', title: 'About', path: '/about', sections: [{ id: 'story', type: 'paragraph', body: 'Our story.' }] },
    { id: 'team', title: 'Team', path: '/about/team', sections: [{ id: 'members', type: 'list', items: ['A', 'B'] }] }
  ]
  const files = renderProjectSiteFiles(manifest)
  assert.ok(files['index.html'])
  assert.ok(files['about/index.html'])
  assert.ok(files['about/team/index.html'])
  assert.match(files['index.html'], /href="about\/index.html"/)
  assert.match(files['about/index.html'], /href="\.\.\/index.html"/)
  assert.match(files['about/index.html'], /href="team\/index.html"/)
  assert.ok(files['README.txt'])
})

test('rejects unsafe route path segments before packaging', () => {
  const manifest = createProjectManifest({ title: 'Unsafe', brief: 'Unsafe route' })
  manifest.content.pages = [{ id: 'bad', title: 'Bad', path: '/about?x=1', sections: [] }]
  assert.throws(() => renderProjectSiteFiles(manifest), /path internal/)
})


import { createStoredZip } from './zip-export.ts'

const productFamilyFixtures = [
  {
    kind: 'website',
    title: 'Community Website',
    brief: 'A community website for local events.',
    page: { id: 'home', title: 'Community', path: '/', sections: [
      { id: 'hero', type: 'hero', title: 'Community Hub', body: 'Events and useful information.' },
      { id: 'events', type: 'list', title: 'Upcoming events', items: ['Open day', 'Workshop'] }
    ] }
  },
  {
    kind: 'portfolio',
    title: 'Creative Portfolio',
    brief: 'A portfolio of selected projects.',
    page: { id: 'home', title: 'Portfolio', path: '/', sections: [
      { id: 'intro', type: 'hero', title: 'Selected work', body: 'A collection of projects.' },
      { id: 'about', type: 'paragraph', title: 'About', body: 'Design and development work.' }
    ] }
  },
  {
    kind: 'catalog',
    title: 'Product Catalog',
    brief: 'A catalog of products.',
    page: { id: 'home', title: 'Catalog', path: '/', sections: [
      { id: 'intro', type: 'heading', title: 'Products' },
      { id: 'items', type: 'list', title: 'Available items', items: ['Item A', 'Item B'] }
    ] }
  },
  {
    kind: 'dashboard',
    title: 'Operations Dashboard',
    brief: 'An operations overview.',
    page: { id: 'home', title: 'Dashboard', path: '/', sections: [
      { id: 'summary', type: 'callout', title: 'Overview', body: 'Current operational status.' },
      { id: 'metrics', type: 'list', title: 'Metrics', items: ['Availability', 'Throughput'] }
    ] }
  },
  {
    kind: 'report',
    title: 'Research Report',
    brief: 'A concise research report.',
    page: { id: 'home', title: 'Report', path: '/', sections: [
      { id: 'summary', type: 'heading', title: 'Executive summary' },
      { id: 'body', type: 'paragraph', body: 'Findings and supporting context.' }
    ] }
  }
]

test('renders and exports five distinct product families with the same generic engine', () => {
  for (const fixture of productFamilyFixtures) {
    const manifest = createProjectManifest({
      title: fixture.title,
      brief: fixture.brief,
      kind: fixture.kind,
      now: '2026-12-13T00:00:00.000Z'
    })
    manifest.content.pages = [fixture.page]
    const errors = validateProjectManifestForTest(manifest)
    assert.deepEqual(errors, [], fixture.kind)
    const html = renderProjectHtml(manifest)
    assert.match(html, new RegExp(fixture.page.title))
    assert.match(html, new RegExp(fixture.page.sections[0].title))
    const files = renderProjectSiteFiles(manifest)
    assert.ok(files['index.html'], fixture.kind)
    assert.match(files['index.html'], /Created with Edu3D Studio/)
    assert.doesNotMatch(files['index.html'], /<script(?:\s|>)/i)
  }
})

test('exports representative product families to an extractable offline ZIP package', () => {
  for (const fixture of productFamilyFixtures) {
    const manifest = createProjectManifest({
      title: fixture.title,
      brief: fixture.brief,
      kind: fixture.kind,
      now: '2026-12-13T00:00:00.000Z'
    })
    manifest.content.pages = [fixture.page]
    const files = renderProjectSiteFiles(manifest)
    const zip = createStoredZip(files, new Date('2026-12-13T00:00:00.000Z'))
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength)
    assert.equal(view.getUint32(0, true), 0x04034b50)
    assert.equal(view.getUint32(zip.length - 22, true), 0x06054b50)
    assert.ok(files['index.html'].includes(fixture.page.title))
  }
})

test('exports learner practice without embedding teacher answer keys', () => {
  const manifest = createProjectManifest({ title: 'Practice', brief: 'Practice material' })
  manifest.learning = {
    subject: 'Science', grade: 'Grade 7', curriculum: '', language: 'en',
    objectives: ['Understand matter.'],
    lessons: [{
      id: 'lesson-1', title: 'Matter', objectives: ['Describe matter.'], content: 'Matter has properties.',
      activities: [{
        id: 'activity-1', type: 'quiz', title: 'Quick quiz', content: 'Choose the answer.',
        questions: [{
          id: 'question-1', type: 'multiple-choice', prompt: 'Which is matter?',
          options: ['Air', 'An idea'], correctAnswer: 'Air', explanation: '<img src=x onerror=alert(1)>'
        }]
      }]
    }],
    assessment: [{
      id: 'question-2', type: 'true-false', prompt: 'Matter occupies space.',
      correctAnswer: 'Benar', explanation: 'Teacher-only explanation token.'
    }]
  }
  const html = renderProjectHtml(manifest)
  assert.match(html, /LATIHAN MANDIRI/)
  assert.match(html, /Which is matter\?/)
  assert.match(html, /type="radio"/)
  assert.match(html, /name="q-1"/)
  assert.match(html, /Selesai mengerjakan/)
  assert.match(html, /addEventListener\("submit"/)
  assert.match(html, /diskusikan jawabanmu dengan guru/)
  // Teacher-only explanations must be omitted, not escaped into learner content.
  assert.doesNotMatch(html, /Teacher-only explanation token/)
  assert.doesNotMatch(html, /<img src=x onerror=alert\(1\)>/)
  assert.doesNotMatch(html, /&lt;img src=x onerror=alert\(1\)&gt;/)
  assert.doesNotMatch(html, /correctAnswer|data-answer|data-explanation/)
  assert.doesNotMatch(html, /fetch\(|\/api\//)
})

test('omits teacher-only explanations and grading metadata from learner exports', () => {
  const manifest = createProjectManifest({ title: 'Teacher-safe projection', brief: 'Learner export boundary.' })
  manifest.learning = {
    subject: 'Science', grade: 'Grade 7', curriculum: '', language: 'en',
    objectives: ['Understand matter.'],
    lessons: [{
      id: 'lesson-1', title: 'Matter', objectives: [], content: 'Matter.',
      activities: [{
        id: 'activity-1', type: 'quiz', title: 'Quick quiz', content: '',
        questions: [{
          id: 'question-1', type: 'multiple-choice', prompt: 'Which is matter?',
          options: ['Air', 'An idea'], correctAnswer: 'Air',
          explanation: 'PRIVATE_TEACHER_EXPLANATION_7f2c'
        }]
      }]
    }],
    assessment: [{
      id: 'question-2', type: 'true-false', prompt: 'Matter occupies space.',
      correctAnswer: 'Benar', explanation: 'PRIVATE_ASSESSMENT_EXPLANATION_9a41'
    }]
  }
  const html = renderProjectHtml(manifest)
  assert.ok(html.includes("Which is matter?"))
  assert.ok(html.includes("<span>Air</span>"))
  assert.doesNotMatch(html, /PRIVATE_TEACHER_EXPLANATION_7f2c/)
  assert.doesNotMatch(html, /PRIVATE_ASSESSMENT_EXPLANATION_9a41/)
  assert.doesNotMatch(html, /correctAnswer|data-answer|data-explanation/)
})

test('learner HTML completion does not expose or locally grade teacher answers', () => {
  const manifest = createProjectManifest({ title: 'Unanswered practice', brief: 'Submit for teacher review.' })
  manifest.learning = {
    subject: 'Science', grade: 'Grade 7', curriculum: '', language: 'en',
    objectives: ['Understand matter.'],
    lessons: [{
      id: 'lesson-1', title: 'Matter', objectives: [], content: 'Matter.',
      activities: [{
        id: 'activity-1', type: 'quiz', title: 'Quick quiz', content: '',
        questions: [{
          id: 'question-1', type: 'multiple-choice', prompt: 'Which is matter?',
          options: ['Air', 'An idea'], correctAnswer: 'Air'
        }]
      }]
    }],
    assessment: []
  }
  const html = renderProjectHtml(manifest)
  assert.match(html, /Which is matter\\?/)
  assert.match(html, /type="radio"/)
  assert.ok(html.includes("<span>Air</span>"))
  assert.doesNotMatch(html, /data-answer|correctAnswer|data-explanation/)
  assert.match(html, /Latihan selesai/)
  assert.doesNotMatch(html, /Belum tepat|Skor latihan/)
})

test('packages referenced GLB assets with validated GLB 2.0 headers and SHA-256 manifests', async () => {
  const manifest = createProjectManifest({ title: '3D package', brief: 'Package test' })
  const scene = {
    id: 'scene-1', title: 'Scene', sceneType: 'test', background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 }, assetIds: ['asset-1', 'unused-asset'],
    nodes: [{ id: 'model-1', name: 'Model', type: 'gltf-model', assetId: 'asset-1' }]
  }
  manifest.threejs.scenes = [scene]
  const glb = createGlb()
  const packaged = await buildSceneAssetPackage(scene, async (url) => {
    if (String(url).includes("three.module.js")) return new Response("/* Three.js */ export const Scene = class {}")
    if (String(url).includes("three.core.js")) return new Response('/* Three.js core */ export const REVISION = "182"')
    if (String(url).includes("GLTFLoader.js")) return new Response("export class GLTFLoader {}")
    if (String(url).includes("BufferGeometryUtils.js")) return new Response("/* BufferGeometryUtils */ export function toCreasedNormals() {}")
    if (String(url).endsWith("LICENSE")) return new Response("MIT License\\nCopyright OpenJS Foundation and contributors.")
    return new Response(glb, { status: 200, headers: { 'content-type': 'model/gltf-binary' } })
  })
  assert.deepEqual([...packaged.files['scene/assets/asset-1.glb']], [...glb])
  assert.equal(packaged.assets.length, 1)
  assert.equal(packaged.assets[0].sizeBytes, glb.byteLength)
  assert.match(packaged.assets[0].sha256, /^[a-f0-9]{64}$/)
  const sceneJson = JSON.parse(packaged.files['scene/scene-manifest.json'])
  assert.equal(sceneJson.nodes[0].assetUri, 'assets/asset-1.glb')
  const assetManifest = JSON.parse(packaged.files['scene/assets-manifest.json'])
  assert.equal(assetManifest.assets[0].sha256, packaged.assets[0].sha256)
  assert.match(packaged.files['scene/ASSETS.txt'], /SHA-256/)
  assert.match(packaged.files['scene/viewer.html'], /GLTFLoader/)
  assert.match(packaged.files['scene/viewer.html'], /three.module.js/)
  assert.match(packaged.files['vendor/three.module.js'], /Three.js/)
  assert.match(packaged.files['vendor/three.core.js'], /Three.js core/)
  assert.match(packaged.files['vendor/GLTFLoader.js'], /GLTFLoader/)
  assert.match(packaged.files['utils/BufferGeometryUtils.js'], /BufferGeometryUtils/)
})

test('rejects invalid GLB bytes, unregistered references, and unsafe asset ids', async () => {
  const base = {
    id: 'scene-1', title: 'Scene', sceneType: 'test', background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 }, assetIds: ['asset-1'],
    nodes: [{ id: 'model-1', name: 'Model', type: 'gltf-model', assetId: 'asset-1' }]
  }
  await assert.rejects(() => buildSceneAssetPackage(base, async () => new Response(new Uint8Array([1, 2, 3]))), /terlalu kecil/)
  await assert.rejects(() => buildSceneAssetPackage({ ...base, assetIds: [] }), /belum terdaftar/)
  await assert.rejects(() => buildSceneAssetPackage({ ...base, nodes: [{ ...base.nodes[0], assetId: '../escape' }], assetIds: ['../escape'] }), /ID aset scene tidak valid/)
})
test('rejects GLB assets that reference external buffers or images', async () => {
  const scene = {
    id: 'scene-1', title: 'Scene', sceneType: 'test', background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 }, assetIds: ['asset-1'],
    nodes: [{ id: 'model-1', name: 'Model', type: 'gltf-model', assetId: 'asset-1' }]
  }
  const bytes = createGlb({ asset: { version: '2.0' }, buffers: [{ uri: 'external.bin' }] })
  await assert.rejects(() => buildSceneAssetPackage(scene, async () => new Response(bytes, { headers: { 'content-type': 'model/gltf-binary' } })), /file eksternal/)
})

test('rejects malformed GLB chunk boundaries, ordering, duplicate JSON and missing asset version', async () => {
  const scene = {
    id: 'scene-1', title: 'Scene', sceneType: 'test', background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 }, assetIds: ['asset-1'],
    nodes: [{ id: 'model-1', name: 'Model', type: 'gltf-model', assetId: 'asset-1' }]
  }
  const malformedLength = createGlb()
  new DataView(malformedLength.buffer).setUint32(12, 3, true)
  const wrongOrder = createGlb()
  new DataView(wrongOrder.buffer).setUint32(16, 0x004e4942, true)
  const duplicateJson = createGlb()
  const duplicate = new Uint8Array(duplicateJson.byteLength + 8 + 4)
  duplicate.set(duplicateJson)
  const duplicateView = new DataView(duplicate.buffer)
  duplicateView.setUint32(8, duplicate.byteLength, true)
  duplicateView.setUint32(duplicateJson.byteLength, 4, true)
  duplicateView.setUint32(duplicateJson.byteLength + 4, 0x4e4f534a, true)
  duplicate.set([0x7b, 0x7d, 0x20, 0x20], duplicateJson.byteLength + 8)
  const missingVersion = createGlb({ asset: { version: '1.0' } })
  for (const bytes of [malformedLength, wrongOrder, duplicate, missingVersion]) {
    await assert.rejects(() => buildSceneAssetPackage(scene, async () => new Response(bytes, { headers: { 'content-type': 'model/gltf-binary' } })))
  }
})

test('enforces per-file and aggregate GLB limits while accepting exact supported boundaries', async () => {
  const perFileLimit = 25 * 1024 * 1024
  const aggregateLimit = 45 * 1024 * 1024
  const makeScene = (ids) => ({
    id: 'scene-limits', title: 'Limits', sceneType: 'test', background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 }, assetIds: ids,
    nodes: ids.map((assetId, index) => ({ id: `node-${index}`, name: assetId, type: 'gltf-model', assetId }))
  })
  const runtimeFetch = async (url) => {
    const value = String(url)
    if (value.includes('three.module.js')) return new Response('/* Three.js */ export const Scene = class {}')
    if (value.includes('three.core.js')) return new Response('/* Three.js core */ export const REVISION = "182"')
    if (value.includes('GLTFLoader.js')) return new Response('export class GLTFLoader {}')
    if (value.includes('BufferGeometryUtils.js')) return new Response('/* BufferGeometryUtils */ export function toCreasedNormals() {}')
    if (value.endsWith('/LICENSE')) return new Response('MIT License\\nCopyright OpenJS Foundation and contributors.')
    throw new Error('Unexpected asset fetch in runtime fixture')
  }
  const boundaryAssets = new Map([
    ['asset-a', createGlb({ asset: { version: '2.0' } }, perFileLimit)],
    ['asset-b', createGlb({ asset: { version: '2.0' } }, aggregateLimit - perFileLimit)]
  ])
  const accepted = await buildSceneAssetPackage(makeScene([...boundaryAssets.keys()]), async (url, init) => {
    const value = String(url)
    if (value.startsWith('/api/assets')) {
      const id = new URL(value, 'http://localhost').searchParams.get('id')
      return new Response(boundaryAssets.get(id), { headers: { 'content-type': 'model/gltf-binary' } })
    }
    return runtimeFetch(url)
  })
  assert.equal(accepted.assets.reduce((sum, asset) => sum + asset.sizeBytes, 0), aggregateLimit)
  assert.equal(accepted.assets[0].sizeBytes, perFileLimit)

  const tooLargeSingle = createGlb({ asset: { version: '2.0' } }, perFileLimit + 4)
  await assert.rejects(() => buildSceneAssetPackage(makeScene(['asset-a']), async (url) =>
    String(url).startsWith('/api/assets') ? new Response(tooLargeSingle, { headers: { 'content-type': 'model/gltf-binary' } }) : runtimeFetch(url)
  ), /maksimal 25 MiB per aset/)

  const overAggregate = new Map([
    ['asset-a', createGlb({ asset: { version: '2.0' } }, perFileLimit)],
    ['asset-b', createGlb({ asset: { version: '2.0' } }, aggregateLimit - perFileLimit + 4)]
  ])
  await assert.rejects(() => buildSceneAssetPackage(makeScene([...overAggregate.keys()]), async (url) => {
    const value = String(url)
    if (value.startsWith('/api/assets')) {
      const id = new URL(value, 'http://localhost').searchParams.get('id')
      return new Response(overAggregate.get(id), { headers: { 'content-type': 'model/gltf-binary' } })
    }
    return runtimeFetch(url)
  }), /batas ekspor 45 MiB/)
})

test('creates a root landing page when the first configured route is nested', () => {
  const manifest = createProjectManifest({ title: 'Nested site', brief: 'A site without a configured root page.' })
  manifest.threejs.enabled = true
  manifest.threejs.scenes = [{
    id: 'scene-1', title: 'Scene', sceneType: 'generic', assetIds: [], background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 }, nodes: []
  }]
  manifest.content.pages = [{ id: 'about', title: 'About', path: '/about', sections: [] }]
  const files = renderProjectSiteFiles(manifest)
  assert.match(files['index.html'], /Nested site/)
  assert.match(files['index.html'], /about\/index\.html/)
  assert.match(files['index.html'], /scene\/viewer\.html/)
  assert.match(files['README.txt'], /localhost:8000/)
})



test('embeds canonical project identity and manifest revision in learner HTML exports', () => {
  const manifest = createProjectManifest({ title: 'Revision-bound lesson', brief: 'Same canonical revision.' })
  manifest.revision = 9
  const html = renderProjectHtml(manifest)
  assert.ok(html.includes('<meta name="edu3d-project-id" content="' + manifest.project.id + '">'))
  assert.ok(html.includes('<meta name="edu3d-manifest-revision" content="9">'))
  const files = renderProjectSiteFiles({
    ...manifest,
    content: { ...manifest.content, pages: [{ id: 'about', title: 'About', path: '/about', sections: [] }] }
  })
  assert.ok(files['index.html'].includes('<meta name="edu3d-manifest-revision" content="9">'))
})


test('exports learner checkpoint identifiers without exposing teacher answer data', () => {
  const manifest = createProjectManifest({ title: 'Checkpoint lesson', brief: 'Shared checkpoint contract.' })
  manifest.learning = {
    subject: 'Matematika', grade: 'Kelas 4', curriculum: 'Kurikulum Merdeka', language: 'id',
    objectives: ['Memahami nilai tempat'],
    lessons: [{
      id: 'lesson-1', title: 'Nilai tempat', objectives: [], content: 'Materi.',
      activities: [{
        id: 'activity-1', checkpointId: 'checkpoint-activity-1', type: 'quiz', title: 'Latihan', content: 'Pilih jawaban.',
        questions: [{
          id: 'question-1', checkpointId: 'checkpoint-value-1', type: 'short-answer',
          prompt: 'Nilai digit 4 pada 4.321?',
          correctAnswer: '4000', explanation: 'Teacher-only explanation.'
        }]
      }]
    }],
    assessment: []
  }
  const html = renderProjectHtml(manifest)
  assert.match(html, /data-checkpoint-id="checkpoint-value-1"/)
  assert.match(html, /data-checkpoint-id="checkpoint-activity-1"/)
  assert.doesNotMatch(html, /correctAnswer|explanation|Teacher-only explanation|>4000</)
})

import { G04_M01_LEARNING_EXPERIENCE, G04_M01_SOURCE_RECORDS } from "../data/g04-m01-learning.ts"

test("renders G04-M01 O1/O2/O3 sessions with staged hints and learner-safe output", () => {
  const manifest = createProjectManifest({
    title: "Operasi Arsip Rahasia: Buka Kode Kota Numeria",
    brief: "Bilangan cacah sampai 10.000",
    kind: "learning"
  })
  manifest.sources = G04_M01_SOURCE_RECORDS
  manifest.learning = G04_M01_LEARNING_EXPERIENCE.learning
  manifest.learningExperience = G04_M01_LEARNING_EXPERIENCE
  const html = renderProjectHtml(manifest)

  for (const sessionId of ["M01-C1-O1", "M01-C1-O2", "M01-C1-O3"]) {
    assert.match(html, new RegExp('data-session-id="' + sessionId + '"'))
  }
  assert.match(html, /Misi belajar Kota Numeria/)
  assert.match(html, /Pemandu: Nara/)
  assert.match(html, /Lihat petunjuk bertahap/)
  assert.match(html, /Latihan terbimbing/)
  assert.match(html, /Tantangan transfer/)
  assert.match(html, /3\.286/)
  assert.match(html, /10\.000/)
  assert.match(html, /4\.860/)
  assert.doesNotMatch(html, /correctAnswer|teacherApproval|Teacher-only explanation/)
  assert.doesNotMatch(html, /Tujuh ribu tiga; kedua nol/)
})

import { G04_CHAPTERS } from "../data/g04-course.ts";
test("G04 learner HTML exposes canonical IDs, response capture and local progress without clinics",()=>{
 const chapter=G04_CHAPTERS.find(item=>item.code==="G04-M02");assert.ok(chapter);
 const manifest=createProjectManifest({title:chapter.title,brief:chapter.scope,kind:"learning"});
 manifest.sources=chapter.sources;manifest.learning=chapter.experience.learning;manifest.learningExperience=chapter.experience;
 const html=renderProjectHtml(manifest);
 for(const session of chapter.experience.deliveryPlan.filter(item=>item.mode==="online"))assert.match(html,new RegExp('data-session-id="'+session.id+'"'));
 assert.match(html,/data-video-id="V-G04-M02-C1-O1"/);assert.match(html,/data-guided-html-id="H-G04-M02-C1-O1"/);
 assert.match(html,/data-independent-item-id="G04-M02-C1-O1-IP01"/);assert.match(html,/data-transfer-id="G04-M02-C1-O1-TR01"/);
 assert.match(html,/data-response="guided"/);assert.match(html,/data-response="independent"/);assert.match(html,/data-response="transfer"/);
 assert.match(html,/localStorage/);assert.match(html,/Tandai sesi selesai/);assert.match(html,/Reset jawaban sesi/);
 assert.doesNotMatch(html,/M02-C1-MANUAL|Klinik guru|correctAnswer/);
});

test("generic HTML exports never include learner progress runtime",()=>{
 const manifest=createProjectManifest({title:"Generic page",brief:"A standard HTML export."});
 const html=renderProjectHtml(manifest);
 assert.doesNotMatch(html,/edu3d:learner-progress|session-hint-next|data-response=/);
});

test("G04 learner progress storage is project-scoped and revision-stable",()=>{
 const chapter=G04_CHAPTERS.find(item=>item.code==="G04-M03");assert.ok(chapter);
 const manifest=createProjectManifest({title:chapter.title,brief:chapter.scope,kind:"learning"});
 manifest.sources=chapter.sources;manifest.learning=chapter.experience.learning;manifest.learningExperience=chapter.experience;
 const html=renderProjectHtml(manifest);
 assert.match(html,/edu3d:learner-progress:v1:/);
 assert.doesNotMatch(html,/edu3d:learner-progress:[^"]*manifest-revision/);
 assert.match(html,/aria-live="polite"/);
 assert.match(html,/aria-label="Latihan terbimbing/);
});

test("exports nine chapter-scoped G04 learner players with all 36 online sessions and no manual clinics", () => {
  const firstChapter = G04_CHAPTERS.find(item => item.code === "G04-M01")
  assert.ok(firstChapter)
  const manifest = createProjectManifest({ title: firstChapter.studentTitle, brief: firstChapter.scope, kind: "learning" })
  manifest.sources = firstChapter.sources
  manifest.learning = firstChapter.experience.learning
  manifest.learningExperience = firstChapter.experience
  const players = renderG04ChapterPlayerFiles(manifest, { mode: "preview" })
  assert.equal(Object.keys(players).length, 9)
  let onlineCount = 0
  for (const chapter of G04_CHAPTERS) {
    const path = "student-players/" + chapter.code + "/index.html"
    const html = players[path]
    assert.ok(html, path)
    const sessions = chapter.experience.deliveryPlan.filter(item => item.mode === "online")
    onlineCount += sessions.length
    for (const session of sessions) assert.match(html, new RegExp('data-session-id="' + session.id + '"'))
    assert.doesNotMatch(html, /-MANUAL|teacher-clinic|correctAnswer|Teacher-only explanation/)
    assert.match(html, new RegExp("Status sumber: " + chapter.sourceStatus))
  }
  assert.equal(onlineCount, 36)
})

test("G04 learner export is deny-by-default and requires approved, published, exact-version review",()=>{const m=createProjectManifest({title:"G04 publication gate",brief:"Approval guard",kind:"learning"});const c=G04_CHAPTERS[0];m.sources=c.sources;m.learning=c.experience.learning;m.learningExperience=c.experience;m.revision=3;assert.throws(()=>renderG04ChapterPlayerFiles(m),/bukti persetujuan/);assert.throws(()=>renderG04ChapterPlayerFiles(m,{publication:{status:"approved",contentVersion:3,approvedVersion:3,assignedReviewerId:"reviewer-1",published:false,history:[]}}),/diterbitkan/);assert.throws(()=>renderG04ChapterPlayerFiles(m,{publication:{status:"approved",contentVersion:2,approvedVersion:2,assignedReviewerId:"reviewer-1",published:true,history:[]}}),/revision manifest/);assert.equal(Object.keys(renderG04ChapterPlayerFiles(m,{publication:{status:"approved",contentVersion:3,approvedVersion:3,assignedReviewerId:"reviewer-1",published:true,history:[]}})).length,9);});
test("G04 preview exports are visibly marked as not approved for learner publication",()=>{const m=createProjectManifest({title:"G04 preview",brief:"Preview only",kind:"learning"});m.sources=G04_CHAPTERS[0].sources;m.learning=G04_CHAPTERS[0].experience.learning;m.learningExperience=G04_CHAPTERS[0].experience;const files=renderG04ChapterPlayerFiles(m,{mode:"preview"});assert.match(files["student-players/G04-M01/index.html"],/PRATINJAU — BELUM DISETUJUI UNTUK LEARNER/);});

test("does not generate G04 chapter players for unrelated projects", () => {
  const manifest = createProjectManifest({ title: "Generic", brief: "Unrelated project" })
  assert.deepEqual(renderG04ChapterPlayerFiles(manifest), {})
})
