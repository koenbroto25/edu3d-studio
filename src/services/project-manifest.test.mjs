import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applySceneNodeTransform,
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

import { normalizeGeneratedPages, normalizeGeneratedLearning } from '../domain/ai-project-output.ts'

test('normalizes structured AI page output into safe manifest pages', () => {
  const pages = normalizeGeneratedPages({
    pages: [{
      title: 'Portfolio',
      path: '/',
      sections: [
        { type: 'hero', title: 'Hello', body: 'A portfolio introduction.' },
        { type: 'list', title: 'Projects', items: ['Project one', 'Project two'] }
      ]
    }]
  })
  assert.equal(pages[0].id, 'page-1')
  assert.equal(pages[0].sections[1].items.length, 2)
})

test('rejects unsafe paths, duplicate routes, and unsupported AI section types', () => {
  assert.throws(() => normalizeGeneratedPages({
    pages: [{ title: 'Unsafe', path: '/../admin', sections: [{ type: 'paragraph', body: 'x' }] }]
  }), /path halaman/)
  assert.throws(() => normalizeGeneratedPages({
    pages: [
      { title: 'One', path: '/', sections: [{ type: 'paragraph', body: 'one' }] },
      { title: 'Two', path: '/', sections: [{ type: 'paragraph', body: 'two' }] }
    ]
  }), /duplikat/)
  assert.throws(() => normalizeGeneratedPages({
    pages: [{ title: 'Unsupported', path: '/', sections: [{ type: 'script', body: 'no' }] }]
  }), /tidak didukung/)
})

test('rejects out-of-range physically based material parameters', () => {
  const manifest = createProjectManifest({ title: 'Material', brief: 'Material validation' })
  manifest.threejs.enabled = true
  manifest.threejs.scenes = [{
    id: 'scene', title: 'Material scene', sceneType: 'test', assetIds: [], background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 },
    nodes: [{ id: 'mesh', name: 'Mesh', type: 'sphere', roughness: 1.5, metalness: -0.1 }]
  }]
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes('roughness')))
  assert.ok(errors.some(error => error.includes('metalness')))
})

test('requires GLB node asset references to exist in the scene asset registry', () => {
  const manifest = createProjectManifest({ title: 'GLB', brief: 'GLB scene' })
  manifest.threejs.enabled = true
  manifest.threejs.scenes = [{
    id: 'scene', title: 'Scene', sceneType: 'imported', assetIds: [], background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 },
    nodes: [{ id: 'model', name: 'Model', type: 'gltf-model', assetId: 'asset-1' }]
  }]
  assert.ok(validateProjectManifest(manifest).some(error => error.includes('assetId GLB')))
  manifest.threejs.scenes[0].assetIds.push('asset-1')
  assert.deepEqual(validateProjectManifest(manifest), [])
})

test('validates storyboard shot scene references', () => {
  const manifest = createProjectManifest({ title: 'Video', brief: 'Storyboard scene validation' })
  manifest.storyboard.shots = [{ id: 'shot-1', title: 'Opening', durationMs: 3000, sceneId: 'missing-scene' }]
  assert.ok(validateProjectManifest(manifest).some(error => error.includes('storyboard sceneId tidak ditemukan')))
  manifest.threejs.scenes = [{
    id: 'missing-scene', title: 'Scene', sceneType: 'basic', assetIds: [], background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 }, nodes: []
  }]
  assert.deepEqual(validateProjectManifest(manifest), [])
})

test('normalizes a structured learning artifact and rejects invalid answer keys', () => {
  const artifact = normalizeGeneratedLearning({
    subject: 'Science',
    grade: 'Grade 8',
    curriculum: 'School curriculum',
    language: 'id',
    objectives: ['Explain a scientific concept.'],
    lessons: [{
      title: 'Introduction',
      content: 'Core lesson explanation.',
      objectives: ['Identify key terms.'],
      activities: [{
        type: 'quiz',
        title: 'Check understanding',
        content: 'Choose the best answer.',
        questions: [{
          type: 'multiple-choice',
          prompt: 'Which option is correct?',
          options: ['A', 'B', 'C'],
          correctAnswer: 'B',
          explanation: 'B matches the explanation.'
        }]
      }, {
        type: 'worksheet',
        title: 'Practice sheet',
        content: 'Complete the practice tasks.'
      }, {
        type: 'game',
        title: 'Review game',
        content: 'Match each term with its definition.'
      }]
    }],
    assessment: [{
      type: 'true-false',
      prompt: 'A statement to evaluate.',
      correctAnswer: 'Benar',
      explanation: 'The statement is supported.'
    }]
  })
  assert.equal(artifact.lessons.length, 1)
  assert.equal(artifact.lessons[0].activities[0].questions[0].correctAnswer, 'B')
  assert.equal(artifact.assessment[0].type, 'true-false')
  const manifest = createProjectManifest({ title: 'Learning', brief: 'Generated learning artifact', kind: 'learning', outputs: ['learning'] })
  manifest.learning = artifact
  assert.deepEqual(validateProjectManifest(manifest), [])
  assert.throws(() => normalizeGeneratedLearning({
    subject: 'Science', grade: 'Grade 8', objectives: ['Objective'],
    lessons: [{ title: 'Lesson', content: 'Content', objectives: [], activities: [] }],
    assessment: [{ type: 'multiple-choice', prompt: 'Question', options: ['A', 'B'], correctAnswer: 'C' }]
  }), /jawaban benar pilihan ganda/)
})


import { projectLearningForStudent } from '../domain/project-manifest.ts'

test('projects a learner-safe artifact without exposing top-level or nested answer keys', () => {
  const teacherArtifact = normalizeGeneratedLearning({
    subject: 'Mathematics',
    grade: 'Grade 7',
    curriculum: '',
    language: 'id',
    objectives: ['Understand fractions.'],
    lessons: [{
      title: 'Fractions',
      content: 'A fraction represents part of a whole.',
      objectives: ['Identify numerator and denominator.'],
      activities: [{
        type: 'quiz',
        title: 'Quick check',
        content: 'Choose the answer.',
        questions: [{
          type: 'multiple-choice',
          prompt: 'Which is one half?',
          options: ['1/2', '1/3'],
          correctAnswer: '1/2',
          explanation: 'The numerator is half the denominator.'
        }]
      }]
    }],
    assessment: [{
      type: 'true-false',
      prompt: 'A fraction can represent part of a whole.',
      correctAnswer: 'Benar',
      explanation: 'A fraction describes equal parts of a whole.'
    }]
  })

  const studentArtifact = projectLearningForStudent(teacherArtifact)
  assert.equal(studentArtifact.subject, 'Mathematics')
  assert.deepEqual(studentArtifact.assessment[0], {
    id: teacherArtifact.assessment[0].id,
    type: 'true-false',
    prompt: 'A fraction can represent part of a whole.'
  })
  assert.deepEqual(studentArtifact.lessons[0].activities[0].questions[0], {
    id: teacherArtifact.lessons[0].activities[0].questions[0].id,
    type: 'multiple-choice',
    prompt: 'Which is one half?',
    options: ['1/2', '1/3']
  })

  const serialized = JSON.stringify(studentArtifact)
  assert.doesNotMatch(serialized, /correctAnswer|explanation/)
  assert.match(serialized, /Which is one half/)
})

test('does not mutate the teacher artifact while creating learner payloads', () => {
  const teacherArtifact = normalizeGeneratedLearning({
    subject: 'Science',
    grade: 'Grade 8',
    curriculum: '',
    language: 'id',
    objectives: ['Describe matter.'],
    lessons: [{
      title: 'Matter',
      content: 'Matter has properties.',
      objectives: ['Identify properties.'],
      activities: [{
        type: 'practice',
        title: 'Practice',
        content: 'Answer the question.',
        questions: [{
          type: 'short-answer',
          prompt: 'Name one property.',
          correctAnswer: 'Mass',
          explanation: 'Mass is a property of matter.'
        }]
      }]
    }],
    assessment: [{
      type: 'short-answer',
      prompt: 'What occupies space?',
      correctAnswer: 'Matter'
    }]
  })
  const before = structuredClone(teacherArtifact)
  projectLearningForStudent(teacherArtifact)
  assert.deepEqual(teacherArtifact, before)
})


test('strips answer keys from every question nested in all lesson activities', () => {
  const teacherArtifact = normalizeGeneratedLearning({
    subject: 'General', grade: 'Level 1', language: 'id', objectives: ['Review.'],
    lessons: [{
      title: 'Review', content: 'Review content.', objectives: ['Review objective.'],
      activities: ['quiz', 'worksheet', 'question-bank', 'game'].map((type, index) => ({
        type, title: `Activity ${index + 1}`, content: 'Learner content.',
        questions: [{
          type: 'short-answer',
          prompt: `Question ${index + 1}`,
          correctAnswer: `Secret ${index + 1}`,
          explanation: `Teacher explanation ${index + 1}`
        }]
      }))
    }],
    assessment: []
  })
  const learner = projectLearningForStudent(teacherArtifact)
  const learnerJson = JSON.stringify(learner)
  assert.doesNotMatch(learnerJson, /correctAnswer|explanation|Secret [1-4]|Teacher explanation/)
  assert.equal(learner.lessons[0].activities.length, 4)
  for (const [index, activity] of learner.lessons[0].activities.entries()) {
    assert.equal(activity.questions?.[0].prompt, `Question ${index + 1}`)
    assert.equal('correctAnswer' in (activity.questions?.[0] ?? {}), false)
    assert.equal('explanation' in (activity.questions?.[0] ?? {}), false)
  }
})


test('rejects duplicate source, scene, asset, activity and learning-question identifiers', () => {
  const manifest = createProjectManifest({ title: 'Identity integrity', brief: 'Duplicate ID checks' })
  manifest.sources = [
    { id: 'source-1', kind: 'text', name: 'First', text: 'First source' },
    { id: 'source-1', kind: 'text', name: 'Second', text: 'Second source' }
  ]
  const scene = {
    id: 'scene-1', title: 'Scene one', sceneType: 'generic',
    assetIds: ['asset-1', 'asset-1'], background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 },
    nodes: []
  }
  manifest.threejs.scenes = [scene, { ...structuredClone(scene), title: 'Duplicate scene' }]
  manifest.learning = {
    subject: 'General', grade: 'Level 1', curriculum: '', language: 'id',
    objectives: ['Review'],
    lessons: [{
      id: 'lesson-1', title: 'Lesson', objectives: ['Review'], content: 'Content',
      activities: [
        { id: 'activity-1', type: 'quiz', title: 'Quiz one', content: 'Question', questions: [{ id: 'question-1', type: 'short-answer', prompt: 'Q1', correctAnswer: 'A' }] },
        { id: 'activity-1', type: 'quiz', title: 'Quiz two', content: 'Question', questions: [{ id: 'question-1', type: 'short-answer', prompt: 'Q2', correctAnswer: 'B' }] }
      ]
    }],
    assessment: [{ id: 'question-1', type: 'short-answer', prompt: 'Assessment', correctAnswer: 'C' }]
  }
  const errors = validateProjectManifest(manifest)
  assert.ok(errors.some(error => error.includes('sources[1].id duplikat')))
  assert.ok(errors.some(error => error.includes('threejs.scenes[1].id duplikat')))
  assert.ok(errors.some(error => error.includes('assetIds tidak boleh duplikat')))
  assert.ok(errors.some(error => error.includes('learning activity ID duplikat')))
  assert.ok(errors.some(error => error.includes('learning question ID duplikat')))
})

test('persists gizmo transforms immutably on the selected scene node only', () => {
  const manifest = createProjectManifest({ title: 'Transform', brief: 'Transform persistence' })
  const scene = {
    id: 'scene-1', title: 'Scene', sceneType: 'generic', assetIds: [], background: '#101827',
    camera: { position: [0, 0, 8], fov: 45 },
    nodes: [
      { id: 'node-a', name: 'A', type: 'box', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
      { id: 'node-b', name: 'B', type: 'sphere', position: [1, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }
    ]
  }
  manifest.threejs.scenes = [scene]
  const before = structuredClone(scene)
  const updated = applySceneNodeTransform(scene, 'node-b', {
    position: [3, 4, 5], rotation: [0.1, 0.2, 0.3], scale: [2, 2, 2]
  })
  assert.deepEqual(scene, before)
  assert.deepEqual(updated.nodes[0], scene.nodes[0])
  assert.deepEqual(updated.nodes[1].position, [3, 4, 5])
  assert.deepEqual(updated.nodes[1].rotation, [0.1, 0.2, 0.3])
  assert.deepEqual(updated.nodes[1].scale, [2, 2, 2])
  assert.notEqual(updated, scene)
  assert.equal(applySceneNodeTransform(scene, 'missing', {
    position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1]
  }), scene)
})



test('accepts valid server-owned project scope metadata and rejects malformed values', () => {
  const manifest = createProjectManifest({ title: 'Scoped', brief: 'Workspace ownership validation' })
  manifest.project.ownerId = 'principal:admin-bootstrap'
  manifest.project.workspaceId = 'workspace:single-admin'
  assert.deepEqual(validateProjectManifest(manifest), [])
  manifest.project.workspaceId = ''
  assert.ok(validateProjectManifest(manifest).some(error => error.includes('project.workspaceId')))
  manifest.project.workspaceId = 'workspace:single-admin'
  manifest.project.ownerId = ''
  assert.ok(validateProjectManifest(manifest).some(error => error.includes('project.ownerId')))
})
