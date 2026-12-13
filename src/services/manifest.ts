export type SceneManifestRecord = Record<string, unknown>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function validateSceneManifest(value: unknown): string[] {
  const errors: string[] = []
  if (!isRecord(value)) return ['Manifest harus berupa object JSON.']

  for (const field of ['id', 'title', 'subject', 'grade', 'language']) {
    if (!isNonEmptyString(value[field])) errors.push(`Field "${field}" wajib berupa teks.`)
  }

  if (!Array.isArray(value.learningObjectives) || value.learningObjectives.length === 0
    || !value.learningObjectives.every(isNonEmptyString)) {
    errors.push('learningObjectives harus berisi minimal satu tujuan belajar berupa teks.')
  }

  if (!isRecord(value.scene) || !isNonEmptyString(value.scene.type)) {
    errors.push('scene.type wajib diisi untuk mengidentifikasi jenis scene.')
  } else if (typeof value.scene.interactive !== 'boolean') {
    errors.push('scene.interactive harus berupa boolean.')
  }

  if (!isRecord(value.narration)) errors.push('narration harus berupa object.')
  if (!isRecord(value.video)) {
    errors.push('video harus berupa object.')
  } else if (value.video.youtubeUrl !== null && value.video.youtubeUrl !== undefined) {
    if (!isNonEmptyString(value.video.youtubeUrl)) {
      errors.push('video.youtubeUrl harus berupa URL HTTPS atau null.')
    } else {
      try {
        if (new URL(value.video.youtubeUrl).protocol !== 'https:') errors.push('video.youtubeUrl harus menggunakan HTTPS.')
      } catch {
        errors.push('video.youtubeUrl bukan URL yang valid.')
      }
    }
  }

  if (!Array.isArray(value.assessment) || value.assessment.length === 0) {
    errors.push('assessment harus berisi minimal satu soal.')
  } else {
    value.assessment.forEach((item, index) => {
      if (!isRecord(item)) {
        errors.push(`assessment[${index}] harus berupa object.`)
        return
      }
      if (!isNonEmptyString(item.id)) errors.push(`assessment[${index}].id wajib diisi.`)
      if (!isNonEmptyString(item.question)) errors.push(`assessment[${index}].question wajib diisi.`)
      if (!Array.isArray(item.options) || item.options.length < 2 || !item.options.every(isNonEmptyString)) {
        errors.push(`assessment[${index}].options harus berisi minimal dua pilihan teks.`)
      } else if (!isNonEmptyString(item.answer) || !item.options.includes(item.answer)) {
        errors.push(`assessment[${index}].answer harus cocok dengan salah satu pilihan.`)
      }
    })
  }

  return errors
}

export function parseSceneManifest(source: string): {
  manifest: SceneManifestRecord | null
  errors: string[]
} {
  let value: unknown
  try {
    value = JSON.parse(source)
  } catch {
    return { manifest: null, errors: ['JSON tidak valid. Periksa tanda kutip, koma, dan kurung.'] }
  }
  const errors = validateSceneManifest(value)
  return { manifest: errors.length === 0 && isRecord(value) ? value : null, errors }
}
