export type JobStage =
  | 'draft' | 'storyboard' | 'scene' | 'audio' | 'html'
  | 'video' | 'quality-check' | 'youtube' | 'released'

export interface ProductionJob {
  id: string
  title: string
  stage: JobStage
  progress: number
  notes: string[]
}

// Local demo contract. Replace with authenticated backend calls later.
export async function createPrototypeJob(title: string): Promise<ProductionJob> {
  return {
    id: `demo-${Date.now()}`,
    title,
    stage: 'draft',
    progress: 5,
    notes: ['Job dibuat dalam mode demo; belum disimpan ke server.'],
  }
}