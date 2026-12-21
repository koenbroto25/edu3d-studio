import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"

const script = path.resolve("scripts/release-readiness-scorecard.mjs")
const headSha = "a".repeat(40)
function evidence() {
  const lanes = Object.fromEntries(["W1","W2","W3","W4","W5","W6","W7","W8"].map(lane => [lane, { status: "AUTOMATED-PASS", headSha, evidenceRef: `ci://${lane}/run/1`, evidenceDigest: "d".repeat(64) }]))
  return { headSha, ci: { headSha, jobs: { validate: "success", "browser-e2e": "success", "video-render": "success" } }, lanes, criticalHighDefects: 0 }
}

test("release scorecard CLI emits NOT-READY and nonzero exit for incomplete evidence", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "edu3d-scorecard-"))
  const input = path.join(directory, "evidence.json")
  const payload = evidence()
  delete payload.lanes.W8
  await writeFile(input, JSON.stringify(payload))
  try {
    const result = spawnSync(process.execPath, [script, input], { encoding: "utf8" })
    assert.equal(result.status, 1)
    assert.match(result.stdout, /NOT-READY/)
    assert.match(result.stdout, /W8/)
  } finally { await rm(directory, { recursive: true, force: true }) }
})

test("release scorecard CLI rejects a missing input path", () => {
  const result = spawnSync(process.execPath, [script], { encoding: "utf8" })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /Usage:/)
})
