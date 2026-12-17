/**
 * AI Generation Orchestrator — ties together task, model, prompt, validator,
 * usage ledger, and the Gemini key pool.
 */
import { assertTask, getTask } from "./task-registry.js"
import { resolveModel } from "./model-registry.js"
import { renderPrompt } from "./prompt-registry.js"
import { validateOutput } from "./output-validator.js"
import { UsageLedger, estimateCostMicros, type UsageRecord, type ProviderStatus } from "./usage-accounting.js"

export type AiRunResult = {
  traceId: string; ok: boolean; taskId: string; model: string; value?: unknown;
  error?: { code: string; message: string }; cached: boolean; latencyMs: number; retryCount: number; finishReason: string | null
}

export type GeminiAdapter = (input: { endpoint: string; init: RequestInit; timeoutMs: number; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; body: unknown; finishReason: string | null }>

export type RunAiTaskOptions = {
  taskId: string; input: Record<string, unknown>; projectId: string;
  idempotencyKey?: string; explicitPaidOptIn?: boolean; requestedModel?: string;
  variationSeed?: number; geminiAdapter?: GeminiAdapter; signal?: AbortSignal
}

const FALLBACK_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models"

export function randomUUID(): string {
  const cryptoApi = (globalThis as unknown as { crypto?: { randomUUID?: () => string; getRandomValues?: <T extends ArrayBufferView>(array: T) => T } }).crypto
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID()
  if (cryptoApi && cryptoApi.getRandomValues) {
    const bytes = new Uint8Array(16); cryptoApi.getRandomValues(bytes)
    bytes[6] = (bytes[6] & 0x0f) | 0x40; bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex: string[] = []
    for (let i = 0; i < bytes.length; i += 1) hex.push(bytes[i].toString(16).padStart(2, "0"))
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`
  }
  return `id-${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 14)}`
}

export class AiOrchestrator {
  private ledger: UsageLedger
  constructor(ledger?: UsageLedger) { this.ledger = ledger ?? new UsageLedger() }
  getUsageLedger(): UsageLedger { return this.ledger }

  async runTask(options: RunAiTaskOptions): Promise<AiRunResult> {
    const start = Date.now()
    const traceId = randomUUID()
    const { taskId, input, projectId, idempotencyKey, explicitPaidOptIn, requestedModel, variationSeed } = options

    const task = getTask(taskId)
    if (!task) return this.failure(traceId, taskId, requestedModel ?? "", start, 0, "unknown-task", `Unknown AI task: ${taskId}`, false)

    if (!this.ledger.allowRequest(taskId)) return this.failure(traceId, taskId, requestedModel ?? task.defaultModel, start, 0, "circuit-open", `Circuit breaker is open for task ${taskId}`, false)
    if (!this.ledger.canProjectProceed(projectId)) return this.failure(traceId, taskId, requestedModel ?? task.defaultModel, start, 0, "quota-exhausted", `Project ${projectId} has exceeded its rolling-window quota`, false)

    const modelResolution = resolveModel(taskId, { requestedModel, explicitPaidOptIn })
    if (!modelResolution.ok || !modelResolution.model) return this.failure(traceId, taskId, requestedModel ?? task.defaultModel, start, 0, "model-unavailable", modelResolution.reason ?? "Model resolution failed", false)
    const model = modelResolution.model
    if (options.signal?.aborted) return this.failure(traceId, taskId, model.id, start, 0, "cancelled", "AI task was cancelled before provider execution.", false)

    if (idempotencyKey) {
      const cached = this.ledger.idempotencyGet(idempotencyKey)
      if (cached) { const now = Date.now(); this.ledger.record(this.buildRecord(traceId, task.id, projectId, model.id, task.promptId, task.promptVersion, 0, 0, now - start, 0, "success", 0, null, true)); return { traceId, ok: true, taskId, model: model.id, value: cached.value, cached: true, latencyMs: now - start, retryCount: 0, finishReason: null } }
    }

    if (task.cachePolicy.enabled) {
      const cached = await this.ledger.cacheGet(task.id, input, model.id, task.promptVersion)
      if (cached) { const now = Date.now(); this.ledger.record(this.buildRecord(traceId, task.id, projectId, model.id, task.promptId, task.promptVersion, 0, 0, now - start, 0, "success", 0, null, true)); if (idempotencyKey) this.ledger.idempotencyPut(idempotencyKey, cached.value, traceId, task.cachePolicy.ttlMs); return { traceId, ok: true, taskId, model: model.id, value: cached.value, cached: true, latencyMs: now - start, retryCount: 0, finishReason: null } }
    }

    let systemInstruction: string; let userPrompt: string
    try {
      const promptVars: Record<string, string | number | boolean | string[]> = { ...(input as Record<string, unknown>) as Record<string, string | number | boolean | string[]> }
      if (variationSeed !== undefined) promptVars.variationSeed = variationSeed
      const rendered = renderPrompt(task.promptId, task.promptVersion, promptVars)
      systemInstruction = rendered.system; userPrompt = rendered.user
    } catch (error) { return this.failure(traceId, taskId, model.id, start, 0, "prompt-error", error instanceof Error ? error.message : String(error), false) }

    const inputBytes = new TextEncoder().encode(userPrompt).length
    if (inputBytes > task.maxInputBytes) return this.failure(traceId, taskId, model.id, start, 0, "input-oversize", `Input ${inputBytes}B exceeds max ${task.maxInputBytes}B`, false)

    const adapter = options.geminiAdapter ?? defaultGeminiAdapter
    const maxAttempts = task.retryPolicy.maxAttempts
    let lastError: { code: string; message: string } | null = null
    let retryCount = 0
    let providerStatus: ProviderStatus = "transient"
    let finishReason: string | null = null

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      if (options.signal?.aborted) return this.failure(traceId, taskId, model.id, start, retryCount, "cancelled", "AI task was cancelled.", false)
      if (attempt > 0) retryCount = attempt
      const endpoint = `${FALLBACK_ENDPOINT}/${encodeURIComponent(model.id)}:generateContent`
      const body = { systemInstruction: { parts: [{ text: systemInstruction }] }, contents: [{ role: "user", parts: [{ text: userPrompt }] }], generationConfig: { temperature: 0.35, maxOutputTokens: task.maxOutputTokens, responseMimeType: "application/json" } }
      let providerResponse
      try { providerResponse = await adapter({ endpoint, init: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, timeoutMs: task.timeoutMs, signal: options.signal }) }
      catch (error) { if (options.signal?.aborted) return this.failure(traceId, taskId, model.id, start, retryCount, "cancelled", "AI provider request was aborted.", false); providerStatus = "transient"; lastError = { code: "provider-error", message: error instanceof Error ? error.message : String(error) }; continue }
      if (options.signal?.aborted) return this.failure(traceId, taskId, model.id, start, retryCount, "cancelled", "AI provider request was cancelled.", false)
      if (!providerResponse.ok) {
        if (providerResponse.status === 429) providerStatus = "quota"
        else if (providerResponse.status === 401 || providerResponse.status === 403) providerStatus = "auth"
        else if (providerResponse.status >= 500) providerStatus = "transient"
        else providerStatus = "client-error"
        lastError = { code: providerStatus, message: `Provider returned HTTP ${providerResponse.status}` }
        if (providerStatus === "auth" || providerStatus === "client-error") break
        continue
      }
      finishReason = providerResponse.finishReason
      const text = extractText(providerResponse.body)
      if (!text) { providerStatus = "empty"; lastError = { code: "empty", message: "Provider returned empty text" }; if (task.retryPolicy.retryOn.includes("empty")) continue; break }
      const validation = validateOutput(text, task.outputSchema, { finishReason })
      if (!validation.success) {
        const code = validation.errors[0]?.code ?? "validation"
        providerStatus = "validation"
        lastError = { code, message: validation.errors.map(e => `${e.path}: ${e.message}`).join("; ") }
        if (task.retryPolicy.retryOn.includes(code as "validation" | "truncated" | "empty")) continue
        break
      }
      providerStatus = "success"
      const inputTokens = estimateTokens(systemInstruction + userPrompt)
      const outputTokens = estimateTokens(text)
      const costMicros = estimateCostMicros(model.id, inputTokens, outputTokens)
      const now = Date.now()
      this.ledger.record(this.buildRecord(traceId, task.id, projectId, model.id, task.promptId, task.promptVersion, inputTokens, outputTokens, now - start, retryCount, providerStatus, costMicros, finishReason, false))
      if (task.cachePolicy.enabled) await this.ledger.cachePut(task.id, input, model.id, task.promptVersion, validation.value, traceId, task.cachePolicy.ttlMs, task.cachePolicy.maxEntries)
      if (idempotencyKey) this.ledger.idempotencyPut(idempotencyKey, validation.value, traceId, task.cachePolicy.enabled ? task.cachePolicy.ttlMs : 60000)
      return { traceId, ok: true, taskId, model: model.id, value: validation.value, cached: false, latencyMs: now - start, retryCount, finishReason }
    }

    const now = Date.now()
    this.ledger.record(this.buildRecord(traceId, task.id, projectId, model.id, task.promptId, task.promptVersion, 0, 0, now - start, retryCount, providerStatus, 0, finishReason, false))
    return this.failure(traceId, taskId, model.id, start, retryCount, lastError?.code ?? "exhausted", lastError?.message ?? "All retries exhausted", false)
  }

  private failure(traceId: string, taskId: string, model: string, start: number, retryCount: number, code: string, message: string, cached: boolean): AiRunResult {
    return { traceId, ok: false, taskId, model, error: { code, message }, cached, latencyMs: Date.now() - start, retryCount, finishReason: null }
  }

  private buildRecord(traceId: string, taskId: string, projectId: string, model: string, promptId: string, promptVersion: number, inputTokens: number, outputTokens: number, latencyMs: number, retryCount: number, providerStatus: ProviderStatus, estimatedCostMicros: number, finishReason: string | null, cached: boolean): UsageRecord {
    return { traceId, taskId, projectId, model, promptId, promptVersion, timestamp: Date.now(), inputTokens: inputTokens || null, outputTokens: outputTokens || null, latencyMs, retryCount, providerStatus, estimatedCostMicros, finishReason, cached }
  }
}

function extractText(body: unknown): string {
  if (!body || typeof body !== "object") return ""
  const candidates = (body as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }).candidates ?? []
  return candidates.flatMap(c => c.content?.parts ?? []).map(p => p.text ?? "").filter(Boolean).join("\n").trim()
}

function estimateTokens(text: string): number { return Math.ceil(text.length / 4) }

const defaultGeminiAdapter: GeminiAdapter = async ({ endpoint, init, timeoutMs, signal }) => {
  const { fetchGemini } = await import("../http.js")
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal
  const response = await fetchGemini(endpoint, { ...init, signal: requestSignal })
  const body = await response.json().catch(() => ({}))
  const finishReason = (body as { candidates?: Array<{ finishReason?: string }> })?.candidates?.[0]?.finishReason ?? null
  return { ok: response.ok, status: response.status, body, finishReason }
}
