/**
 * AI Model Registry — centralized catalog of Gemini models with allowlist enforcement.
 * Never silently falls back to a paid model.
 */
import { assertTask } from "./task-registry.js"

export type ModelCapability = "text-generation" | "text-classification" | "structured-output" | "translation" | "safety-review" | "pedagogy" | "scene-design" | "video-planning"
export type ModelVerificationStatus = "verified" | "candidate" | "deprecated" | "unverified"
export type ModelDefinition = { id: string; displayName: string; capabilities: ModelCapability[]; paid: boolean; status: "active" | "disabled"; verificationStatus: ModelVerificationStatus; maxInputTokens: number; maxOutputTokens: number; note?: string }

export const MODEL_REGISTRY: Record<string, ModelDefinition> = {
  "gemini-3.5-flash-lite": { id: "gemini-3.5-flash-lite", displayName: "Gemini 3.5 Flash Lite (free candidate)", capabilities: ["text-generation", "text-classification", "structured-output", "translation", "safety-review", "pedagogy", "scene-design", "video-planning"], paid: false, status: "active", verificationStatus: "candidate", maxInputTokens: 1048576, maxOutputTokens: 8192, note: "Default free-tier candidate. Must be verified against live /models before being marked verified." },
  "gemini-2.5-flash": { id: "gemini-2.5-flash", displayName: "Gemini 2.5 Flash (known-good free fallback)", capabilities: ["text-generation", "text-classification", "structured-output", "translation", "safety-review", "pedagogy", "scene-design", "video-planning"], paid: false, status: "active", verificationStatus: "verified", maxInputTokens: 1048576, maxOutputTokens: 8192, note: "Currently used by handlers; admissible as fallback when flash-lite is unavailable." },
  "gemini-2.0-flash": { id: "gemini-2.0-flash", displayName: "Gemini 2.0 Flash (free)", capabilities: ["text-generation", "text-classification", "structured-output", "translation", "safety-review", "pedagogy", "scene-design", "video-planning"], paid: false, status: "active", verificationStatus: "verified", maxInputTokens: 1048576, maxOutputTokens: 8192 },
  "gemini-2.5-pro": { id: "gemini-2.5-pro", displayName: "Gemini 2.5 Pro (paid)", capabilities: ["text-generation", "text-classification", "structured-output", "translation", "safety-review", "pedagogy", "scene-design", "video-planning"], paid: true, status: "active", verificationStatus: "verified", maxInputTokens: 2097152, maxOutputTokens: 8192, note: "Paid model. Only admissible when caller passes explicitPaidOptIn AND task lists it in allowedFallbackModels." }
}

export function getModel(id: string): ModelDefinition | undefined { return MODEL_REGISTRY[id] }
export function isRegistered(id: string): boolean { return Boolean(MODEL_REGISTRY[id]) }
export function isPaid(id: string): boolean { return Boolean(MODEL_REGISTRY[id]?.paid) }
export function isDisabled(id: string): boolean { return Boolean(MODEL_REGISTRY[id] && MODEL_REGISTRY[id].status === "disabled") }
export function listModels(): ModelDefinition[] { return Object.values(MODEL_REGISTRY) }
export function markVerified(id: string, atIso: string): void { const m = MODEL_REGISTRY[id]; if (!m) return; m.verificationStatus = "verified"; m.note = `Verified by live /models response at ${atIso}.` }
export function markDeprecated(id: string): void { const m = MODEL_REGISTRY[id]; if (!m) return; m.verificationStatus = "deprecated" }

export type ModelResolution = { ok: boolean; model?: ModelDefinition; reason?: string; path?: "default" | "requested" | "fallback" }

export function resolveModel(taskId: string, options: { requestedModel?: string; explicitPaidOptIn?: boolean } = {}): ModelResolution {
  const task = assertTask(taskId)
  const { requestedModel, explicitPaidOptIn } = options
  if (requestedModel) {
    if (!task.allowedModels.includes(requestedModel)) return { ok: false, reason: `Model ${requestedModel} is not allowed for task ${taskId}` }
    const model = getModel(requestedModel)
    if (!model) return { ok: false, reason: `Model ${requestedModel} is not registered` }
    if (model.status === "disabled") return { ok: false, reason: `Model ${requestedModel} is disabled`, path: "requested" }
    if (model.paid && !explicitPaidOptIn) return { ok: false, reason: `Model ${requestedModel} is paid; caller must pass explicitPaidOptIn=true` }
    if (model.verificationStatus !== "verified") return { ok: false, reason: `Model ${requestedModel} has not passed live verification`, path: "requested" }
    return { ok: true, model, path: "requested" }
  }
  const defaultModel = getModel(task.defaultModel)
  if (!defaultModel) return { ok: false, reason: `Default model ${task.defaultModel} for task ${taskId} is not registered` }
  if (defaultModel.status === "active" && defaultModel.verificationStatus === "verified") return { ok: true, model: defaultModel, path: "default" }
  for (const fallbackId of task.allowedFallbackModels) {
    const fallback = getModel(fallbackId)
    if (!fallback || fallback.status === "disabled" || fallback.verificationStatus !== "verified") continue
    if (fallback.paid && !explicitPaidOptIn) continue
    return { ok: true, model: fallback, path: "fallback" }
  }
  return { ok: false, reason: `Default model ${task.defaultModel} is unavailable and no admissible fallback exists for task ${taskId}` }
}

export function assertRegistryIntegrity(): { ok: boolean; violations: string[] } {
  const violations: string[] = []
  for (const [id, model] of Object.entries(MODEL_REGISTRY)) { if (id !== model.id) violations.push(`Model registry key ${id} does not match id ${model.id}`) }
  return { ok: violations.length === 0, violations }
}
