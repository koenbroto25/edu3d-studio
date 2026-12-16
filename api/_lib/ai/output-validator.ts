/**
 * Structured Output Validator — validates AI-generated text against a SchemaContract.
 * Never executes JavaScript contained in responses.
 */
import type { SchemaContract } from "./task-registry.js"

export type ValidationErrorCode = "malformed" | "empty" | "truncated" | "unexpected-fields" | "schema-violation" | "wrong-kind"
export type ValidationError = { code: ValidationErrorCode; message: string; path: string }
export type ValidationResult = { success: boolean; value?: unknown; errors: ValidationError[]; rawTextLength: number; truncationSignals: string[] }

export function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value) }

function detectTruncation(rawText: string, finishReason?: string | null): string[] {
  const signals: string[] = []
  if (finishReason && finishReason !== "STOP" && finishReason !== "stop") signals.push(`finishReason=${finishReason}`)
  const trimmed = rawText.trim()
  const lastChar = trimmed[trimmed.length - 1]
  if (lastChar === "{" || lastChar === "[" || lastChar === "," || lastChar === ":") signals.push(`unclosed-${lastChar === "{" || lastChar === "[" ? "container" : "token"}`)
  let inString = false; let escaped = false
  for (let i = 0; i < trimmed.length; i += 1) { const ch = trimmed[i]; if (escaped) { escaped = false; continue } if (ch === "\\") { escaped = true; continue } if (ch === '"') inString = !inString }
  if (inString) signals.push("unclosed-string")
  return signals
}

function stripFences(text: string): string { const trimmed = text.trim(); const fenceMatch = trimmed.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```\s*$/); if (fenceMatch) return fenceMatch[1].trim(); return trimmed }

export function validateOutput(rawText: string, schema: SchemaContract, options: { finishReason?: string | null } = {}): ValidationResult {
  const text = stripFences(rawText ?? "")
  const rawTextLength = text.length
  const truncationSignals = detectTruncation(text, options.finishReason)
  if (!text) return { success: false, errors: [{ code: "empty", message: "AI returned no text.", path: "$" }], rawTextLength: 0, truncationSignals }
  let parsed: unknown
  try { parsed = JSON.parse(text) } catch (error) {
    if (truncationSignals.length) return { success: false, errors: [{ code: "truncated", message: `AI output appears truncated (${truncationSignals.join(", ")}). Original parse error: ${error instanceof Error ? error.message : String(error)}`, path: "$" }], rawTextLength, truncationSignals }
    return { success: false, errors: [{ code: "malformed", message: `AI output is not valid JSON: ${error instanceof Error ? error.message : String(error)}`, path: "$" }], rawTextLength, truncationSignals }
  }
  const errors: ValidationError[] = []
  validateNode(parsed, schema, "$", errors)
  if (errors.length) return { success: false, errors, rawTextLength, truncationSignals }
  return { success: true, value: parsed, errors: [], rawTextLength, truncationSignals }
}

function validateNode(value: unknown, schema: SchemaContract, path: string, errors: ValidationError[]): void {
  if (schema.required && (value === undefined || value === null)) { errors.push({ code: "schema-violation", message: `Missing required value at ${path}`, path }); return }
  if (value === undefined || value === null) return
  switch (schema.kind) {
    case "string":
      if (typeof value !== "string") { errors.push({ code: "schema-violation", message: `Expected string at ${path}, got ${typeof value}`, path }); return }
      if (schema.minLength !== undefined && value.length < schema.minLength) errors.push({ code: "schema-violation", message: `String at ${path} shorter than minLength ${schema.minLength}`, path })
      if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push({ code: "schema-violation", message: `String at ${path} exceeds maxLength ${schema.maxLength}`, path })
      if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push({ code: "schema-violation", message: `String at ${path} does not match pattern ${schema.pattern}`, path })
      return
    case "integer":
      if (typeof value !== "number" || !Number.isInteger(value)) { errors.push({ code: "schema-violation", message: `Expected integer at ${path}, got ${typeof value}`, path }); return }
      if (schema.min !== undefined && value < schema.min) errors.push({ code: "schema-violation", message: `Integer at ${path} below min ${schema.min}`, path })
      if (schema.max !== undefined && value > schema.max) errors.push({ code: "schema-violation", message: `Integer at ${path} exceeds max ${schema.max}`, path })
      return
    case "number":
      if (typeof value !== "number" || !Number.isFinite(value)) { errors.push({ code: "schema-violation", message: `Expected number at ${path}, got ${typeof value}`, path }); return }
      if (schema.min !== undefined && value < schema.min) errors.push({ code: "schema-violation", message: `Number at ${path} below min ${schema.min}`, path })
      if (schema.max !== undefined && value > schema.max) errors.push({ code: "schema-violation", message: `Number at ${path} exceeds max ${schema.max}`, path })
      return
    case "boolean":
      if (typeof value !== "boolean") errors.push({ code: "schema-violation", message: `Expected boolean at ${path}, got ${typeof value}`, path })
      return
    case "enum":
      if (typeof value !== "string") { errors.push({ code: "schema-violation", message: `Expected enum string at ${path}, got ${typeof value}`, path }); return }
      if (!schema.values || !schema.values.includes(value)) errors.push({ code: "schema-violation", message: `Value at ${path} not in enum ${JSON.stringify(schema.values)}`, path })
      return
    case "array":
      if (!Array.isArray(value)) { errors.push({ code: "schema-violation", message: `Expected array at ${path}, got ${typeof value}`, path }); return }
      if (schema.minItems !== undefined && value.length < schema.minItems) errors.push({ code: "schema-violation", message: `Array at ${path} has fewer than minItems ${schema.minItems}`, path })
      if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push({ code: "schema-violation", message: `Array at ${path} exceeds maxItems ${schema.maxItems}`, path })
      if (schema.items) for (let i = 0; i < value.length; i += 1) validateNode(value[i], schema.items, `${path}[${i}]`, errors)
      return
    case "object":
      if (!isRecord(value)) { errors.push({ code: "schema-violation", message: `Expected object at ${path}, got ${typeof value}`, path }); return }
      if (schema.properties) for (const [key, subSchema] of Object.entries(schema.properties)) { const sub = schema.properties![key]; if (sub) validateNode((value as Record<string, unknown>)[key], sub, `${path}.${key}`, errors) }
      if (schema.strict) { const known = new Set(Object.keys(schema.properties ?? {})); const unknown = Object.keys(value).filter(key => !known.has(key)); if (unknown.length) errors.push({ code: "unexpected-fields", message: `Unexpected fields at ${path}: ${unknown.join(", ")}`, path }) }
      return
    case "union":
      if (!schema.options) return
      for (const option of schema.options) { const optionErrors: ValidationError[] = []; validateNode(value, option, path, optionErrors); if (optionErrors.length === 0) return }
      errors.push({ code: "schema-violation", message: `Value at ${path} matches none of the union options`, path })
      return
  }
}

export function sanitizeOutput(value: unknown, schema: SchemaContract): unknown { return sanitizeNode(value, schema) }
function sanitizeNode(value: unknown, schema: SchemaContract): unknown {
  if (value === undefined || value === null) return value
  if (schema.kind === "array" && Array.isArray(value) && schema.items) return value.map(item => sanitizeNode(item, schema.items!))
  if (schema.kind === "object" && isRecord(value)) {
    const known = schema.properties ? Object.keys(schema.properties) : []
    const result: Record<string, unknown> = {}
    for (const key of known) { if (key in value) { const subSchema = schema.properties![key]; if (subSchema) result[key] = sanitizeNode((value as Record<string, unknown>)[key], subSchema) } }
    if (!schema.strict) for (const [key, val] of Object.entries(value)) { if (!(key in result)) result[key] = val }
    return result
  }
  return value
}
