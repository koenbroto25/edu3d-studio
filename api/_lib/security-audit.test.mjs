import { test } from "node:test"
import assert from "node:assert/strict"
import { readdir, readFile, stat } from "node:fs/promises"
import { join } from "node:path"

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".mjs", ".js", ".json"])
const SKIP_DIRS = new Set(["node_modules", "dist", "test-results", ".git"])
function isTestFile(p) { return /\.test\.[mc]?js$/.test(p) || /\.test\.tsx?$/.test(p) }
const SECRET_PATTERNS = [
  /(?:API_KEY|SECRET|TOKEN|PASSWORD|PRIVATE_KEY|GOOGLE_API_KEY)\s*[:=]\s*["'`][A-Za-z0-9_\-]{32,}["'`]/i,
  /AIzaSy[A-Za-z0-9_\-]{33}/,
  /Bearer\s+[A-Za-z0-9_\-\.]{32,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/,
  /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@[^\s]+/i
]

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else if (entry.isFile()) {
      const ext = entry.name.slice(entry.name.lastIndexOf("."))
      if (SOURCE_EXTENSIONS.has(ext) && !isTestFile(full)) yield full
    }
  }
}

test("security: no hardcoded secrets in production source files", async () => {
  const violations = []
  for await (const file of walk(".")) {
    const content = await readFile(file, "utf8")
    for (const pattern of SECRET_PATTERNS) {
      const match = content.match(pattern)
      if (match) {
        const before = content.slice(Math.max(0, match.index - 50), match.index)
        if (/process\.env\./.test(before)) continue
        violations.push(`${file}: pattern matched "${match[0].slice(0, 40)}..."`)
      }
    }
  }
  assert.equal(violations.length, 0, `Hardcoded secret candidates found:\n${violations.join("\n")}`)
})

test("security: .env.example contains only placeholder values", async () => {
  const content = await readFile(".env.example", "utf8")
  const PLACEHOLDER = /XXXX|YOUR-|USER|PASSWORD|HOST|DATABASE|placeholder|example/i
  for (const pattern of SECRET_PATTERNS) {
    const matches = content.match(new RegExp(pattern.source, "g"))
    if (!matches) continue
    for (const m of matches) assert.ok(PLACEHOLDER.test(m), `.env.example contains suspicious value: ${m}`)
  }
})

test("security: prompt templates treat user content as untrusted", async () => {
  const { PROMPT_REGISTRY } = await import("./ai/prompt-registry.ts")
  for (const [id, prompt] of Object.entries(PROMPT_REGISTRY)) {
    const rendered = prompt.template({ subject: "x", grade: "x", language: "x", sourceText: "x", title: "x", brief: "x", audience: "x", content: "x", context: "x", targetLanguage: "x", segments: "x", sectionId: "x", current: "x", instruction: "x", cues: "[]" })
    const text = rendered.system + " " + rendered.user
    assert.ok(/untrusted/i.test(text), `Prompt ${id} does not declare user content as untrusted`)
  }
})

test("security: AI orchestrator never silently uses paid model", async () => {
  const { AiOrchestrator } = await import("./ai/ai-orchestrator.ts")
  const { MODEL_REGISTRY, markDeprecated } = await import("./ai/model-registry.ts")
  const origLite = MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus
  const origFlash = MODEL_REGISTRY["gemini-2.5-flash"].verificationStatus
  markDeprecated("gemini-3.5-flash-lite")
  markDeprecated("gemini-2.5-flash")
  try {
    const orch = new AiOrchestrator()
    const result = await orch.runTask({
      taskId: "lesson.generate",
      input: { subject: "S", grade: "G", language: "en", sourceText: "x" },
      projectId: "p",
      geminiAdapter: async () => { throw new Error("should not be called") }
    })
    assert.equal(result.ok, false)
    assert.equal(result.error.code, "model-unavailable")
  } finally {
    MODEL_REGISTRY["gemini-3.5-flash-lite"].verificationStatus = origLite
    MODEL_REGISTRY["gemini-2.5-flash"].verificationStatus = origFlash
  }
})

test("security: artifact manifest blob paths reject path traversal", async () => {
  const { validateArtifactManifest } = await import("./production/production-spec.ts")
  const badManifest = {
    specId: "s1", engineId: "motion-graphics",
    artifacts: [{ id: "a1", kind: "mp4", mimeType: "video/mp4", sizeBytes: 1000, sha256: "a".repeat(64), blobPath: "/workspaces/ws-1/renders/../../../etc/passwd", sourceRef: "s1" }],
    requiredArtifactKinds: ["mp4"],
    finalizedAt: new Date().toISOString()
  }
  const result = validateArtifactManifest(badManifest)
  assert.equal(result.ok, false)
  assert.ok(result.errors.some(e => e.code === "asset-external-not-allowed"))
})
