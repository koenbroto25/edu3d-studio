/**
 * Usage & Quota Accounting — in-memory ledger with cache, idempotency, circuit breaker.
 */
export type ProviderStatus = "success" | "client-error" | "quota" | "auth" | "transient" | "timeout" | "validation" | "empty"
export type UsageRecord = { traceId: string; taskId: string; projectId: string; model: string; promptId: string; promptVersion: number; timestamp: number; inputTokens: number | null; outputTokens: number | null; latencyMs: number; retryCount: number; providerStatus: ProviderStatus; estimatedCostMicros: number; finishReason: string | null; cached: boolean }
export type UsageLimits = { maxRecordsPerProjectPerWindow: number; windowMs: number; maxCostMicrosPerProjectPerWindow: number }
const DEFAULT_LIMITS: UsageLimits = { maxRecordsPerProjectPerWindow: 200, windowMs: 3600000, maxCostMicrosPerProjectPerWindow: 1000000 }
export type CacheEntry = { traceId: string; value: unknown; storedAt: number; expiresAt: number }
export type CircuitState = "closed" | "open" | "half-open"
export type CircuitBreaker = { taskId: string; state: CircuitState; consecutiveFailures: number; openedAt: number | null; coolDownMs: number }

declare const process: { env: Record<string, string | undefined> }

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input)
  const cryptoApi = (globalThis as unknown as { crypto?: { subtle?: { digest(algorithm: string, data: Uint8Array): Promise<ArrayBuffer> } } }).crypto
  if (cryptoApi && cryptoApi.subtle) {
    const hashBuffer = await cryptoApi.subtle.digest("SHA-256", data)
    const bytes = new Uint8Array(hashBuffer)
    let hex = ""
    for (let i = 0; i < bytes.length; i += 1) hex += bytes[i].toString(16).padStart(2, "0")
    return hex
  }
  let h1 = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) { h1 ^= input.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) }
  return (h1 >>> 0).toString(16).padStart(8, "0")
}

export class UsageLedger {
  private records: UsageRecord[] = []
  private cache = new Map<string, CacheEntry>()
  private cacheOrder: string[] = []
  private circuits = new Map<string, CircuitBreaker>()
  private idempotency = new Map<string, CacheEntry>()
  private limits: UsageLimits

  constructor(limits: UsageLimits = DEFAULT_LIMITS) { this.limits = limits }

  record(entry: UsageRecord): void {
    this.records.push(entry)
    if (this.records.length > 5000) this.records.splice(0, this.records.length - 5000)
    if (entry.cached) return
    if (entry.providerStatus === "success") this.markCircuitSuccess(entry.taskId)
    else this.markCircuitFailure(entry.taskId)
  }

  canProjectProceed(projectId: string, now = Date.now()): boolean {
    const windowStart = now - this.limits.windowMs
    let count = 0; let cost = 0
    for (const record of this.records) { if (record.projectId !== projectId || record.timestamp < windowStart) continue; count += 1; cost += record.estimatedCostMicros }
    if (count >= this.limits.maxRecordsPerProjectPerWindow || cost >= this.limits.maxCostMicrosPerProjectPerWindow) return false
    return true
  }

  projectRollup(projectId: string, now = Date.now()): { records: number; successCount: number; failureCount: number; totalInputTokens: number; totalOutputTokens: number; totalCostMicros: number } {
    const windowStart = now - this.limits.windowMs
    let records = 0; let successCount = 0; let failureCount = 0; let totalInputTokens = 0; let totalOutputTokens = 0; let totalCostMicros = 0
    for (const record of this.records) {
      if (record.projectId !== projectId || record.timestamp < windowStart) continue
      records += 1
      if (record.cached) continue
      if (record.providerStatus === "success") successCount += 1; else failureCount += 1
      if (record.inputTokens) totalInputTokens += record.inputTokens
      if (record.outputTokens) totalOutputTokens += record.outputTokens
      totalCostMicros += record.estimatedCostMicros
    }
    return { records, successCount, failureCount, totalInputTokens, totalOutputTokens, totalCostMicros }
  }

  taskRollup(taskId: string): { records: number; successCount: number; failureCount: number; cacheHits: number } {
    let records = 0; let successCount = 0; let failureCount = 0; let cacheHits = 0
    for (const record of this.records) { if (record.taskId !== taskId) continue; records += 1; if (record.cached) cacheHits += 1; else if (record.providerStatus === "success") successCount += 1; else failureCount += 1 }
    return { records, successCount, failureCount, cacheHits }
  }

  private async cacheKey(taskId: string, input: unknown, model: string, promptVersion: number): Promise<string> {
    const inputHash = (await sha256Hex(JSON.stringify(input))).slice(0, 32)
    return `${taskId}:${model}:v${promptVersion}:${inputHash}`
  }

  async cacheGet(taskId: string, input: unknown, model: string, promptVersion: number, now = Date.now()): Promise<{ traceId: string; value: unknown } | null> {
    const key = await this.cacheKey(taskId, input, model, promptVersion)
    const entry = this.cache.get(key)
    if (!entry) return null
    if (entry.expiresAt < now) { this.cache.delete(key); this.cacheOrder = this.cacheOrder.filter(item => item !== key); return null }
    this.cacheOrder = this.cacheOrder.filter(item => item !== key); this.cacheOrder.push(key)
    return { traceId: entry.traceId, value: entry.value }
  }

  async cachePut(taskId: string, input: unknown, model: string, promptVersion: number, value: unknown, traceId: string, ttlMs: number, maxEntries: number, now = Date.now()): Promise<void> {
    if (ttlMs <= 0 || maxEntries <= 0) return
    const key = await this.cacheKey(taskId, input, model, promptVersion)
    if (this.cache.has(key)) this.cacheOrder = this.cacheOrder.filter(item => item !== key)
    this.cache.set(key, { traceId, value, storedAt: now, expiresAt: now + ttlMs })
    this.cacheOrder.push(key)
    while (this.cacheOrder.length > maxEntries) { const oldest = this.cacheOrder.shift(); if (oldest) this.cache.delete(oldest) }
  }

  idempotencyGet(key: string, now = Date.now()): { traceId: string; value: unknown } | null {
    if (!key) return null
    const entry = this.idempotency.get(key)
    if (!entry) return null
    if (entry.expiresAt < now) { this.idempotency.delete(key); return null }
    return { traceId: entry.traceId, value: entry.value }
  }

  idempotencyPut(key: string, value: unknown, traceId: string, ttlMs: number, now = Date.now()): void {
    if (!key || ttlMs <= 0) return
    this.idempotency.set(key, { traceId, value, storedAt: now, expiresAt: now + ttlMs })
  }

  private markCircuitSuccess(taskId: string): void {
    const circuit = this.circuits.get(taskId)
    if (!circuit) return
    circuit.state = "closed"; circuit.consecutiveFailures = 0; circuit.openedAt = null
  }

  private markCircuitFailure(taskId: string): void {
    let circuit = this.circuits.get(taskId)
    if (!circuit) { circuit = { taskId, state: "closed", consecutiveFailures: 0, openedAt: null, coolDownMs: 30000 }; this.circuits.set(taskId, circuit) }
    circuit.consecutiveFailures += 1
    if (circuit.consecutiveFailures >= 5 && circuit.state !== "open") { circuit.state = "open"; circuit.openedAt = Date.now() }
  }

  circuitState(taskId: string, now = Date.now()): CircuitState {
    const circuit = this.circuits.get(taskId)
    if (!circuit) return "closed"
    if (circuit.state === "open" && circuit.openedAt && now - circuit.openedAt >= circuit.coolDownMs) circuit.state = "half-open"
    return circuit.state
  }

  allowRequest(taskId: string, now = Date.now()): boolean { return this.circuitState(taskId, now) !== "open" }

  recordsSnapshot(): UsageRecord[] { return [...this.records] }
  cacheSize(): number { return this.cache.size }
  reset(): void { this.records = []; this.cache.clear(); this.cacheOrder = []; this.circuits.clear(); this.idempotency.clear() }
}

export function estimateCostMicros(model: string, inputTokens: number, outputTokens: number): number {
  if (model === "gemini-2.5-pro") return Math.ceil((inputTokens / 1000000) * 1250 + (outputTokens / 1000000) * 5000)
  return 0
}
