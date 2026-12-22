import test from "node:test"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"

const script = path.resolve("scripts/release-readiness-scorecard.mjs")
const headSha = "a".repeat(40)
const digest = bytes => createHash("sha256").update(bytes).digest("hex")
const requiredStates = {
  W1: "AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS",
  W2: "ACCESSIBILITY-UX-PASS",
  W3: "PRIVACY-OFFLINE-PASS",
  W4: "RUNTIME-LIFECYCLE-PASS",
  W5: "MEDIA-QA-PASS",
  W6: "EVIDENCE-AGGREGATED",
  W7: "SIMULATED-PASS",
  W8: "BOUNDED-ORCHESTRATION-PASS"
}
function evidence() {
  const lanes = Object.fromEntries(["W1","W2","W3","W4","W5","W6","W7","W8"].map(lane => {
    const evidenceRef = `https://github.com/koenbroto25/edu3d-studio/actions/runs/1#${lane}`
    return [lane, { status: requiredStates[lane], headSha, evidenceRef, evidencePath: `${lane}-evidence.json`, evidenceDigest: "" }]
  }))
  return {
    headSha,
    ci: { headSha, jobs: { validate: "success", "browser-e2e": "success", "video-render": "success" }, evidenceRef: "https://github.com/koenbroto25/edu3d-studio/actions/runs/1", evidencePath: "ci-evidence.json", evidenceDigest: "" },
    lanes,
    criticalHighDefects: 0
  }
}
async function writeBundle(directory, payload) {
  const entries = [["CI", payload.ci], ...Object.entries(payload.lanes ?? {})]
  for (const [label, entry] of entries) {
    if (!entry?.evidencePath || entry.evidencePath.split(/[\\/]/).includes("..")) continue
    const artifact = label === "CI"
      ? { schemaVersion: "edu3d.release-evidence.v1", kind: "ci", headSha: payload.headSha, evidenceRef: entry.evidenceRef, jobs: entry.jobs }
      : { schemaVersion: "edu3d.release-evidence.v1", kind: "lane", lane: label, headSha: payload.headSha, status: entry.status, evidenceRef: entry.evidenceRef }
    const bytes = Buffer.from(JSON.stringify(artifact))
    await writeFile(path.join(directory, entry.evidencePath), bytes)
    entry.evidenceDigest = digest(bytes)
  }
  const input = path.join(directory, "evidence.json")
  await writeFile(input, JSON.stringify(payload))
  return input
}

test("release scorecard CLI emits NOT-READY and nonzero exit for incomplete evidence", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "edu3d-scorecard-"))
  const payload = evidence()
  delete payload.lanes.W8
  const input = await writeBundle(directory, payload)
  try {
    const result = spawnSync(process.execPath, [script, input], { encoding: "utf8" })
    assert.equal(result.status, 1)
    assert.match(result.stdout, /NOT-READY/)
    assert.match(result.stdout, /W8/)
  } finally { await rm(directory, { recursive: true, force: true }) }
})

test("release scorecard CLI verifies exact-head CI and W1-W8 artifact bytes and metadata", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "edu3d-scorecard-"))
  const input = await writeBundle(directory, evidence())
  try {
    const result = spawnSync(process.execPath, [script, input], { encoding: "utf8" })
    assert.equal(result.status, 0, result.stderr + result.stdout)
    const report = JSON.parse(result.stdout)
    assert.equal(report.result, "TECHNICAL-READY")
    assert.equal(report.verifiedArtifacts.length, 9)
  } finally { await rm(directory, { recursive: true, force: true }) }
})

test("release scorecard CLI rejects evidence bytes changed after the digest was recorded", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "edu3d-scorecard-"))
  const payload = evidence()
  const input = await writeBundle(directory, payload)
  await writeFile(path.join(directory, payload.lanes.W3.evidencePath), "tampered evidence")
  try {
    const result = spawnSync(process.execPath, [script, input], { encoding: "utf8" })
    assert.equal(result.status, 1)
    assert.match(result.stdout, /W3 evidence SHA-256 does not match/)
    assert.match(result.stdout, /NOT-READY/)
  } finally { await rm(directory, { recursive: true, force: true }) }
})

test("release scorecard CLI rejects artifact metadata that claims a different head", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "edu3d-scorecard-"))
  const payload = evidence()
  const input = await writeBundle(directory, payload)
  const artifactPath = path.join(directory, payload.lanes.W2.evidencePath)
  const wrongHead = { schemaVersion: "edu3d.release-evidence.v1", kind: "lane", lane: "W2", headSha: "b".repeat(40), status: requiredStates.W2, evidenceRef: payload.lanes.W2.evidenceRef }
  const bytes = Buffer.from(JSON.stringify(wrongHead))
  await writeFile(artifactPath, bytes)
  payload.lanes.W2.evidenceDigest = digest(bytes)
  await writeFile(input, JSON.stringify(payload))
  try {
    const result = spawnSync(process.execPath, [script, input], { encoding: "utf8" })
    assert.equal(result.status, 1)
    assert.match(result.stdout, /W2 evidence metadata does not match/)
    assert.match(result.stdout, /NOT-READY/)
  } finally { await rm(directory, { recursive: true, force: true }) }
})

test("release scorecard CLI rejects parent traversal in evidence paths", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "edu3d-scorecard-"))
  const payload = evidence()
  payload.lanes.W2.evidencePath = "../outside.txt"
  const input = await writeBundle(directory, payload)
  try {
    const result = spawnSync(process.execPath, [script, input], { encoding: "utf8" })
    assert.equal(result.status, 1)
    assert.match(result.stdout, /safe relative evidencePath/)
    assert.match(result.stdout, /NOT-READY/)
  } finally { await rm(directory, { recursive: true, force: true }) }
})

test("release scorecard CLI rejects a missing input path", () => {
  const result = spawnSync(process.execPath, [script], { encoding: "utf8" })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /Usage:/)
})
