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

export async function getAdminSession(): Promise<boolean> {
  const response = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' })
  const payload = await readJson<{ authenticated: boolean }>(response)
  return payload.authenticated
}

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

export async function createProductionJob(title: string): Promise<ProductionJob> {
  const response = await fetch('/api/jobs', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, metadata: { source: 'edu3d-workspace' } })
  })
  const payload = await readJson<JobResponse>(response)
  return payload.job
}

export async function listProductionJobs(cursor?: string): Promise<JobsResponse> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''
  const response = await fetch('/api/jobs' + query, {
    credentials: 'same-origin',
    cache: 'no-store'
  })
  return readJson<JobsResponse>(response)
}
