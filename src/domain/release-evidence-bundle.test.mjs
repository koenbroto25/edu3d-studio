import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { createReleaseEvidenceBundle } from "../../scripts/generate-release-evidence.mjs"

const unitTests = [
  "automated G04 audit covers all nine chapters",
  "G04 thematic plan covers all nine chapters",
  "G04 quality report is deterministic",
  "all G04 chapters have pinned source dossiers",
  "report preserves source-confidence boundaries",
  "writes lease transitions inside the existing private job record",
  "two writers using one ETag cannot both commit a lease generation",
  "expired lease is recovered after runtime restart",
  "CAS enforces maxConcurrent against the same persisted job snapshot",
  "worker failure is persisted and retries are bounded by the task attempt limit",
  "RV-05 bounded simulation runs a dependency-gated DAG with one retry and terminal idempotency",
  "context lost preventDefaults",
  "restore marks textures nested in shader uniforms and cyclic material metadata",
  "disposes nested GLTF mesh geometry, material and texture resources"
]
const browserTests = [
  "Admin can save a private project revision, start a new project, and reopen the saved source context",
  "Admin recovers from a transient private-save failure without creating a phantom revision",
  "editor remains keyboard-reachable and horizontally contained at a narrow viewport",
  "exports a learner-safe offline practice package without grading keys",
  "G04 chapter load, save/reopen, nine-player ZIP export and revision-scoped learner progress",
  "shows a recoverable save error and does not add a phantom project",
  "restores the editor WebGL context after a context-loss event",
  "rebuilds scene rendering observably after a WebGL context restore",
  "renders the bundled Three.js scene with Chromium software WebGL"
]

async function fixture() {
  const root = await mkdtemp(path.join(tmpdir(), "edu3d-release-evidence-"))
  const inputDirectory = path.join(root, "input")
  const outputDirectory = path.join(root, "output")
  for (const directory of ["validate", "browser", "video"]) await mkdir(path.join(inputDirectory, directory), { recursive: true })
  await writeFile(path.join(inputDirectory, "validate", "unit-tests.log"),
    unitTests.map((name, index) => `ok ${index + 1} - ${name}`).join("\n")
      + `\n# tests ${unitTests.length}\n# pass ${unitTests.length}\n# fail 0\n# cancelled 0\n# skipped 0\n`)
  await writeFile(path.join(inputDirectory, "validate", "g04-content-quality-report.json"), JSON.stringify({
    reportType: "edu3d-g04-content-quality",
    reportVersion: "1.1.0",
    overallStatus: "AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS",
    totals: {
      chapterCount: 9, structuralPassCount: 9, crosswalkVerifiedCount: 3,
      sourceMappedOnlyCount: 6, itemContentUnverifiedCount: 9, answerKeyIsolationPassCount: 9
    }
  }))
  await writeFile(path.join(inputDirectory, "browser", "browser-tests.log"),
    browserTests.map((name, index) => `✓ ${index + 1} [chromium] › ${name}`).join("\n") + `\n${browserTests.length} passed (2.0s)\n`)
  for (const name of ["nilai-tempat-acceptance.mp4", "rv-04-audio-acceptance.mp4", "ffprobe.json", "rv04-ffprobe.json", "rv04-audio-track.wav"]) {
    await writeFile(path.join(inputDirectory, "video", name), Buffer.from(`fixture:${name}`))
  }
  for (const name of ["first.png", "middle.png", "last.png"]) await writeFile(path.join(inputDirectory, "video", name), Buffer.from(name))
  return { root, inputDirectory, outputDirectory }
}

test("release evidence generator verifies W1-W8 sources and creates exact-head scorecard metadata", async () => {
  const f = await fixture()
  try {
    const result = await createReleaseEvidenceBundle({
      inputDirectory: f.inputDirectory,
      outputDirectory: f.outputDirectory,
      headSha: "a".repeat(40),
      runUrl: "https://github.com/koenbroto25/edu3d-studio/actions/runs/123",
      repositoryRoot: process.cwd()
    })
    assert.equal(result.result.result, "STRUCTURE-VALID")
    assert.equal(result.scorecard.lanes.W1.status, "AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS")
    assert.equal(result.scorecard.lanes.W8.status, "BOUNDED-ORCHESTRATION-PASS")
    assert.equal(result.scorecard.criticalHighDefects, 0)
  } finally {
    await rm(f.root, { recursive: true, force: true })
  }
})

test("release evidence generator refuses skipped tests and missing RV-05 acceptance evidence", async () => {
  const f = await fixture()
  try {
    const unitPath = path.join(f.inputDirectory, "validate", "unit-tests.log")
    await writeFile(unitPath, (await import("node:fs/promises")).readFile(unitPath, "utf8").then(text => text.replace("# skipped 0", "# skipped 1")))
    await assert.rejects(() => createReleaseEvidenceBundle({
      inputDirectory: f.inputDirectory,
      outputDirectory: f.outputDirectory,
      headSha: "b".repeat(40),
      runUrl: "https://github.com/koenbroto25/edu3d-studio/actions/runs/123",
      repositoryRoot: process.cwd()
    }), /without skips/)
  } finally {
    await rm(f.root, { recursive: true, force: true })
  }
})
