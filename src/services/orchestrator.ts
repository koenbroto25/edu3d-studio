import type { ProjectManifest } from "../domain/project-manifest"

export type JobStage =
  | 'draft' | 'storyboard' | 'scene' | 'audio' | 'html'
  | 'video' | 'quality-check' | 'youtube' | 'released'

export interface ProductionJob {
  id: string
  title: string
  stage: JobStage
  progress: number
  notes: string[]
  createdAt: string
  updatedAt: string
  revision: number
  metadata: Record<string, unknown>
}

type JobResponse = { job: ProductionJob }
type JobsResponse = { jobs: ProductionJob[]; cursor: string | null; hasMore: boolean }

async function readJson<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => ({})) as { error?: string } & T
  if (!response.ok) throw new Error(payload.error || `Permintaan gagal (HTTP ${response.status}).`)
  return payload
}

export type AuthStatus = { authenticated: boolean; role: string | null; identityVerified: boolean; membershipActive: boolean; membershipRole?: string | null; authorizationAvailable?: boolean }
async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  const { getNeonAccessToken } = await import('./neon-auth')
  const token = await getNeonAccessToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return fetch(input, { ...init, headers, credentials: init.credentials ?? 'same-origin' })
}
export async function getAuthStatus(): Promise<AuthStatus> {
  const response = await apiFetch('/api/auth/session', { cache: 'no-store' })
  return readJson<AuthStatus>(response)
}
export async function getAdminSession(): Promise<boolean> { return (await getAuthStatus()).authenticated }

export async function loginAdmin(password: string): Promise<void> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  })
  await readJson<{ authenticated: boolean }>(response)
}

export async function logoutAdmin(): Promise<void> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin'
  })
  await readJson<{ authenticated: boolean }>(response)
}

export async function createProductionJob(
  title: string,
  metadata: Record<string, unknown> = {}
): Promise<ProductionJob> {
  const response = await apiFetch('/api/jobs', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, metadata: { source: 'edu3d-workspace', ...metadata } })
  })
  const payload = await readJson<JobResponse>(response)
  return payload.job
}

export async function listProductionJobs(cursor?: string): Promise<JobsResponse> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''
  const response = await apiFetch('/api/jobs' + query, {
    credentials: 'same-origin',
    cache: 'no-store'
  })
  return readJson<JobsResponse>(response)
}

export interface AssetRecord {
  id: string
  filename: string
  contentType: string
  sizeBytes: number
  sha256: string
  createdAt: string
}

type AssetsResponse = { assets: AssetRecord[]; cursor: string | null; hasMore: boolean }
type AssetResponse = { asset: AssetRecord }

export async function listProductionAssets(cursor?: string): Promise<AssetsResponse> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''
  const response = await apiFetch('/api/assets' + query, {
    credentials: 'same-origin',
    cache: 'no-store'
  })
  return readJson<AssetsResponse>(response)
}

export async function uploadProductionAsset(file: File): Promise<AssetRecord> {
  const allowed = ['audio/wav', 'audio/mpeg', 'image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'model/gltf-binary']
  if (!allowed.includes(file.type)) throw new Error('Format file tidak didukung.')
  if (file.size === 0 || file.size > 3 * 1024 * 1024) throw new Error('Ukuran file harus lebih dari 0 dan maksimal 3 MiB.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  let binary = ''
  const chunkSize = 0x8000
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)))
  }
  const response = await apiFetch('/api/assets', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      base64: btoa(binary)
    })
  })
  const payload = await readJson<AssetResponse>(response)
  return payload.asset
}

export async function saveProjectManifest(
  manifest: ProjectManifest,
  expectedRevision?: number
): Promise<ProjectManifest> {
  const creating = expectedRevision === undefined
  const response = await apiFetch('/api/projects', {
    method: creating ? 'POST' : 'PATCH',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(creating
      ? { manifest }
      : { id: manifest.project.id, expectedRevision, manifest })
  })
  const payload = await readJson<{ manifest: ProjectManifest }>(response)
  return payload.manifest
}

export async function getProjectManifest(id: string): Promise<ProjectManifest> {
  const response = await apiFetch('/api/projects?id=' + encodeURIComponent(id), {
    credentials: 'same-origin',
    cache: 'no-store'
  })
  const payload = await readJson<{ manifest: ProjectManifest }>(response)
  return payload.manifest
}

export async function listProjectManifests(cursor?: string): Promise<{
  projects: ProjectManifest[]
  cursor: string | null
  hasMore: boolean
}> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''
  const response = await apiFetch('/api/projects' + query, {
    credentials: 'same-origin',
    cache: 'no-store'
  })
  return readJson(response)
}

export async function listProjectRevisions(id: string): Promise<ProjectManifest[]> {
  const response = await apiFetch('/api/projects?id=' + encodeURIComponent(id) + '&history=1', {
    credentials: 'same-origin',
    cache: 'no-store'
  })
  const payload = await readJson<{ revisions: ProjectManifest[] }>(response)
  return payload.revisions
}

export async function generateProjectDraft(input: {
  title: string
  brief: string
  kind: string
  language?: string
  audience?: string
  model?: string
}): Promise<ProjectManifest> {
  const response = await apiFetch('/api/ai/generate-project', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  })
  const payload = await readJson<{ manifest: ProjectManifest; model: string }>(response)
  return payload.manifest
}

export async function regenerateProjectSection(input: {
  projectTitle: string
  brief: string
  audience?: string
  pageTitle: string
  section: ProjectManifest["content"]["pages"][number]["sections"][number]
  instruction?: string
}): Promise<ProjectManifest["content"]["pages"][number]["sections"][number]> {
  const response = await apiFetch('/api/ai/regenerate-section', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  })
  const payload = await readJson<{ section: ProjectManifest["content"]["pages"][number]["sections"][number] }>(response)
  return payload.section
}

export async function migrateLegacyProjects(cursor?: string): Promise<{
  migrated: number
  skipped: number
  cursor: string | null
  hasMore: boolean
}> {
  const response = await apiFetch('/api/migrate-legacy-projects', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cursor ? { cursor } : {})
  })
  return readJson(response)
}

export async function generateLearningDraft(input: {
  title: string
  brief: string
  subject: string
  grade: string
  curriculum?: string
  audience?: string
  language?: string
}): Promise<NonNullable<ProjectManifest["learning"]>> {
  const response = await apiFetch('/api/ai/generate-learning', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  })
  const payload = await readJson<{ learning: NonNullable<ProjectManifest["learning"]> }>(response)
  return payload.learning
}

export interface GeneratedLearningExperience {
  learning: NonNullable<ProjectManifest["learning"]>
  sourceDossier: { scope: string; sourceBasis: string[]; assumptions: string[]; verificationNeeded: string[] }
  thematicConcept: { title: string; premise: string; learnerRole: string; guideCharacter: string; visualDirection: string; mechanics: Array<{ objective: string; interaction: string; feedback: string }> }
  videoPlan: Array<{ id: string; title: string; objective: string; narrationOutline: string; durationMinutes: number }>
  deliveryPlan: Array<{ id: string; mode: "online" | "teacher-clinic"; objective: string; videoId?: string; guidedActivity: string; independentPractice: string; transferTask: string; hints: [string,string,string]; feedback: string; evidence: string }>
  releaseGates: { sourceReview: "pending"; academicReview: "pending"; mediaQA: "pending"; teacherApproval: "pending" }
}
export async function generateLearningExperience(input: { prompt: string; sourceText?: string; language?: string }): Promise<GeneratedLearningExperience> {
  const response = await apiFetch('/api/ai/generate-experience', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  })
  const payload = await readJson<{ experience: GeneratedLearningExperience }>(response)
  return payload.experience
}


export async function synthesizeNarration(input: { text: string; voice?: string; style?: string }): Promise<AssetRecord> {
  const response = await apiFetch('/api/ai/tts', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  })
  const payload = await readJson<{ asset: AssetRecord; provider: string; model: string; voice: string }>(response)
  if (!payload.asset?.id) throw new Error('Gemini tidak mengembalikan referensi aset audio.')
  return payload.asset
}

export async function openPrivateAsset(id: string): Promise<string> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('ID aset tidak valid.')
  const response = await apiFetch('/api/assets?id=' + encodeURIComponent(id), { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) {
    const payload = await response.json().catch(() => ({})) as { error?: string }
    throw new Error(payload.error || 'Aset gagal dibuka (HTTP ' + response.status + ').')
  }
  const blob = await response.blob()
  if (!blob.size || !blob.type.startsWith('audio/')) throw new Error('Aset bukan audio yang dapat diputar.')
  return URL.createObjectURL(blob)
}


export async function synthesizeStoryboardVoiceover(input: { srtText: string; voice?: string }): Promise<AssetRecord> {
  const response = await apiFetch('/api/ai/voiceover', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  })
  const payload = await readJson<{ asset: AssetRecord; provider: string; model: string; voice: string; cueCount: number }>(response)
  if (!payload.asset?.id) throw new Error('Gemini tidak mengembalikan aset voiceover.')
  return payload.asset
}
