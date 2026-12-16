/**
 * Creative Variation Engine — deterministic, reproducible variation profiles.
 * Seed influences ONLY creative framing, never learning facts.
 */
export type VariationDimensions = {
  layout: "grid" | "stacked" | "split" | "magazine"
  colorTheme: "warm" | "cool" | "mono" | "vibrant" | "pastel"
  typography: "serif" | "sans" | "mono" | "display"
  animationStyle: "subtle" | "lively" | "kinetic" | "minimal"
  cameraMovement: "orbit" | "dolly" | "static" | "flythrough"
  sceneComposition: "centered" | "rule-of-thirds" | "symmetric" | "dynamic"
  narrationStyle: "formal" | "conversational" | "storytelling" | "instructional"
  interactionStyle: "guided" | "exploratory" | "linear" | "branching"
  difficultyLevel: "beginner" | "intermediate" | "advanced" | "mixed"
  learningApproach: "visual" | "auditory" | "kinesthetic" | "reading-writing" | "multimodal"
}

export type DimensionName = keyof VariationDimensions

export type VariationMetadata = {
  dimensionHash: string
  parentSeed?: number
  regeneratedDimensions?: DimensionName[]
  generatedAt: string
}

export type VariationProfile = {
  seed: number
  dimensions: VariationDimensions
  metadata: VariationMetadata
}

export type DimensionDiff = { dimension: DimensionName; from: string; to: string }
export type ProfileComparison = { similarity: number; identical: boolean; differences: DimensionDiff[] }

const DIMENSION_OPTIONS: Record<DimensionName, string[]> = {
  layout: ["grid", "stacked", "split", "magazine"],
  colorTheme: ["warm", "cool", "mono", "vibrant", "pastel"],
  typography: ["serif", "sans", "mono", "display"],
  animationStyle: ["subtle", "lively", "kinetic", "minimal"],
  cameraMovement: ["orbit", "dolly", "static", "flythrough"],
  sceneComposition: ["centered", "rule-of-thirds", "symmetric", "dynamic"],
  narrationStyle: ["formal", "conversational", "storytelling", "instructional"],
  interactionStyle: ["guided", "exploratory", "linear", "branching"],
  difficultyLevel: ["beginner", "intermediate", "advanced", "mixed"],
  learningApproach: ["visual", "auditory", "kinesthetic", "reading-writing", "multimodal"]
}

const DIMENSION_NAMES = Object.keys(DIMENSION_OPTIONS) as DimensionName[]

function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return function next(): number {
    state = (state + 0x6D2B79F5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pickDimension<T extends string>(rng: () => number, options: readonly T[]): T {
  return options[Math.floor(rng() * options.length) % options.length]
}

function fingerprint(value: string): string {
  let h1 = 0x811c9dc5
  for (let i = 0; i < value.length; i += 1) { h1 ^= value.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) }
  return (h1 >>> 0).toString(16).padStart(8, "0")
}

function dimensionsHash(d: VariationDimensions): string {
  return fingerprint(DIMENSION_NAMES.map(name => `${name}=${d[name]}`).join("|"))
}

export type GenerateProfileOptions = {
  overrides?: Partial<VariationDimensions>
  parent?: VariationProfile
  regenerate?: DimensionName[]
}

export function generateProfile(seed: number, options: GenerateProfileOptions = {}): VariationProfile {
  const rng = mulberry32(seed)
  const dimensions: Record<string, string> = {}
  for (const name of DIMENSION_NAMES) {
    if (options.parent && options.regenerate && !options.regenerate.includes(name)) { dimensions[name] = options.parent.dimensions[name]; continue }
    if (options.overrides && name in options.overrides) { dimensions[name] = options.overrides[name]!; continue }
    dimensions[name] = pickDimension(rng, DIMENSION_OPTIONS[name])
  }
  const fullDimensions = dimensions as unknown as VariationDimensions
  const regenerated = options.parent && options.regenerate ? options.regenerate : undefined
  return { seed, dimensions: fullDimensions, metadata: { dimensionHash: dimensionsHash(fullDimensions), parentSeed: options.parent?.seed, regeneratedDimensions: regenerated, generatedAt: new Date().toISOString() } }
}

export function compareProfiles(a: VariationProfile, b: VariationProfile): ProfileComparison {
  const differences: DimensionDiff[] = []
  let sameCount = 0
  for (const name of DIMENSION_NAMES) { const from = a.dimensions[name]; const to = b.dimensions[name]; if (from === to) sameCount += 1; else differences.push({ dimension: name, from, to }) }
  return { similarity: sameCount / DIMENSION_NAMES.length, identical: differences.length === 0, differences }
}

export class CreativeHistory {
  private profiles = new Map<string, VariationProfile[]>()
  record(projectId: string, profile: VariationProfile): void { const list = this.profiles.get(projectId) ?? []; list.push(profile); this.profiles.set(projectId, list) }
  list(projectId: string): VariationProfile[] { return [...(this.profiles.get(projectId) ?? [])] }
  findDuplicate(projectId: string, candidate: VariationProfile, threshold = 1.0): VariationProfile | undefined {
    const list = this.profiles.get(projectId) ?? []
    for (const existing of list) { if (existing.seed === candidate.seed) continue; if (compareProfiles(existing, candidate).similarity >= threshold) return existing }
    return undefined
  }
  findBySeed(projectId: string, seed: number): VariationProfile | undefined { return (this.profiles.get(projectId) ?? []).find(p => p.seed === seed) }
  findDuplicateByHash(projectId: string, candidate: VariationProfile): VariationProfile | undefined {
    const list = this.profiles.get(projectId) ?? []
    for (const existing of list) { if (existing.seed === candidate.seed) continue; if (existing.metadata.dimensionHash === candidate.metadata.dimensionHash) return existing }
    return undefined
  }
  clear(projectId: string): void { this.profiles.delete(projectId) }
  size(projectId: string): number { return this.profiles.get(projectId)?.length ?? 0 }
}

export function regenerate(parent: VariationProfile, regenerateDimensions: DimensionName[], newSeed: number, overrides?: Partial<VariationDimensions>): VariationProfile {
  return generateProfile(newSeed, { parent, regenerate: regenerateDimensions, overrides })
}

export function validateProfile(profile: VariationProfile): { ok: boolean; violations: string[] } {
  const violations: string[] = []
  for (const name of DIMENSION_NAMES) { const value = profile.dimensions[name]; if (!DIMENSION_OPTIONS[name].includes(value)) violations.push(`Dimension ${name} has invalid value ${value}`) }
  const expectedHash = dimensionsHash(profile.dimensions)
  if (profile.metadata.dimensionHash !== expectedHash) violations.push("dimensionHash does not match re-derived hash")
  return { ok: violations.length === 0, violations }
}

export function listDimensions(): DimensionName[] { return [...DIMENSION_NAMES] }
export function dimensionOptions(name: DimensionName): readonly string[] { return DIMENSION_OPTIONS[name] }
