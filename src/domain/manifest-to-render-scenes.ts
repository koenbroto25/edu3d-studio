import {
  projectLearningForStudent,
  validateProjectManifest,
  type EducationalVisualElement,
  type ProjectManifest
} from "./project-manifest.js"

export interface VideoSceneProps {
  projectId: string
  manifestRevision: number
  cueId: string
  sequenceIndex: number
  startMs: number
  durationMs: number
  sceneId: string
  sceneTitle: string
  background?: string
  elements: EducationalVisualElement[]
  narration?: string
  audioAssetId?: string
  checkpoint?: { id: string; text: string }
  learning?: { subject: string; grade: string; curriculum: string; language: string }
}

function cloneElement(element: EducationalVisualElement): EducationalVisualElement {
  switch (element.kind) {
    case "place-value-table":
      return { ...element, columns: [...element.columns], rows: element.rows.map(row => ({ ...row, values: [...row.values] })) }
    case "make-ten":
      return { ...element }
    case "number-line":
      return { ...element, ...(element.markers ? { markers: element.markers.map(marker => ({ ...marker })) } : {}) }
    case "array-grid":
    case "text-block":
      return { ...element }
    case "bar-chart":
      return { ...element, bars: element.bars.map(bar => ({ ...bar })) }
  }
}

/**
 * Build deterministic Remotion-ready props from one validated canonical manifest.
 * Scene text/numbers are copied as literal strings; learner-facing checkpoint text
 * is sourced through the answer-key-stripping projection.
 */
export function manifestToRenderScenes(manifest: ProjectManifest): VideoSceneProps[] {
  const errors = validateProjectManifest(manifest)
  if (errors.length) throw new Error(`Project Manifest tidak valid untuk video: ${errors.join(" ")}`)
  if (!manifest.videoProduction) throw new Error("Project Manifest belum memiliki videoProduction.")
  const scenesById = new Map(manifest.videoProduction.scenes.map(scene => [scene.id, scene]))
  const shotsById = new Map(manifest.storyboard.shots.map(shot => [shot.id, shot]))
  const learning = manifest.learning ? projectLearningForStudent(manifest.learning) : undefined
  const checkpointText = new Map<string, string>()
  if (learning) {
    for (const lesson of learning.lessons) for (const activity of lesson.activities) {
      if (activity.checkpointId) checkpointText.set(activity.checkpointId, activity.title)
      for (const question of activity.questions ?? []) if (question.checkpointId) checkpointText.set(question.checkpointId, question.prompt)
    }
    for (const question of learning.assessment) if (question.checkpointId) checkpointText.set(question.checkpointId, question.prompt)
  }
  return [...manifest.videoProduction.timeline]
    .sort((left, right) => left.sequenceIndex - right.sequenceIndex)
    .map(cue => {
      const scene = scenesById.get(cue.sceneId)
      if (!scene) throw new Error(`Video cue ${cue.cueId} merujuk scene yang tidak tersedia.`)
      const shot = cue.shotId ? shotsById.get(cue.shotId) : undefined
      const checkpoint = cue.checkpointId
        ? checkpointText.get(cue.checkpointId)
        : undefined
      if (cue.checkpointId && !checkpoint) throw new Error(`Checkpoint ${cue.checkpointId} tidak memiliki teks learner-safe.`)
      return {
        projectId: manifest.project.id,
        manifestRevision: manifest.revision,
        cueId: cue.cueId,
        sequenceIndex: cue.sequenceIndex,
        startMs: cue.startMs,
        durationMs: cue.durationMs,
        sceneId: scene.id,
        sceneTitle: scene.title,
        ...(scene.background ? { background: scene.background } : {}),
        elements: scene.elements.map(cloneElement),
        ...(shot?.narration ? { narration: shot.narration } : {}),
        ...(cue.audioAssetId ? { audioAssetId: cue.audioAssetId } : {}),
        ...(cue.checkpointId && checkpoint ? { checkpoint: { id: cue.checkpointId, text: checkpoint } } : {}),
        ...(learning ? { learning: { subject: learning.subject, grade: learning.grade, curriculum: learning.curriculum, language: learning.language } } : {})
      }
    })
}
