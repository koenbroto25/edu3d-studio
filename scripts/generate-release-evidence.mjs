import { createHash } from "node:crypto"
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildReleaseReadinessScorecard, REQUIRED_JOBS, REQUIRED_LANES, REQUIRED_LANE_STATES } from "../src/domain/release-readiness-scorecard.mjs"

const sha256 = bytes => createHash("sha256").update(bytes).digest("hex")
const jsonBytes = value => Buffer.from(JSON.stringify(value, null, 2) + "\n")
const assert = (condition, message) => { if (!condition) throw new Error(message) }

async function listFiles(root, current = root) {
  const entries = await readdir(current, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const absolute = path.join(current, entry.name)
    if (entry.isDirectory()) files.push(...await listFiles(root, absolute))
    else if (entry.isFile()) files.push({ absolute, relative: path.relative(root, absolute).split(path.sep).join("/") })
  }
  return files
}

function parseTap(log) {
  const tests = Number(log.match(/^# tests (\d+)$/m)?.[1] ?? NaN)
  const passed = Number(log.match(/^# pass (\d+)$/m)?.[1] ?? NaN)
  const failed = Number(log.match(/^# fail (\d+)$/m)?.[1] ?? NaN)
  const skipped = Number(log.match(/^# skipped (\d+)$/m)?.[1] ?? NaN)
  assert(Number.isInteger(tests) && tests > 0, "Unit-test TAP summary is missing.")
  assert(passed === tests && failed === 0 && skipped === 0, `Unit tests must all pass without skips (tests=${tests}, pass=${passed}, fail=${failed}, skipped=${skipped}).`)
  return { tests, passed, failed, skipped }
}

function parsePlaywright(log) {
  const passed = Number(log.match(/(\d+) passed(?:\s|\()/)?.[1] ?? NaN)
  const failed = Number(log.match(/(\d+) failed(?:\s|\()/)?.[1] ?? 0)
  const skipped = Number(log.match(/(\d+) skipped(?:\s|\()/)?.[1] ?? 0)
  assert(Number.isInteger(passed) && passed > 0 && failed === 0 && skipped === 0,
    `Browser E2E must pass without failures/skips (pass=${passed}, fail=${failed}, skipped=${skipped}).`)
  return { passed, failed, skipped }
}

async function readRequired(root, relative) {
  const absolute = path.join(root, relative)
  return { absolute, bytes: await readFile(absolute) }
}

function assertContains(source, phrases, label) {
  for (const phrase of phrases) assert(source.includes(phrase), `${label} source is missing required acceptance test: ${phrase}`)
}

export async function createReleaseEvidenceBundle({
  inputDirectory,
  outputDirectory,
  headSha,
  runUrl,
  jobResults = { validate: "success", "browser-e2e": "success", "video-render": "success" },
  repositoryRoot = process.cwd()
}) {
  assert(/^[a-f0-9]{40}$/i.test(headSha ?? ""), "A full exact-head SHA is required.")
  assert(typeof runUrl === "string" && runUrl.startsWith("https://"), "A canonical HTTPS CI run URL is required.")
  assert(REQUIRED_JOBS.every(job => jobResults[job] === "success"), "All required exact-head CI jobs must succeed.")

  const validateRoot = path.join(inputDirectory, "validate")
  const browserRoot = path.join(inputDirectory, "browser")
  const videoRoot = path.join(inputDirectory, "video")
  const unit = await readRequired(validateRoot, "unit-tests.log")
  const reportFile = await readRequired(validateRoot, "g04-content-quality-report.json")
  const browser = await readRequired(browserRoot, "browser-tests.log")
  const unitLog = unit.bytes.toString("utf8")
  const browserLog = browser.bytes.toString("utf8")
  const unitSummary = parseTap(unitLog)
  const browserSummary = parsePlaywright(browserLog)
  const g04 = JSON.parse(reportFile.bytes.toString("utf8"))

  assert(g04.reportType === "edu3d-g04-content-quality", "W1 report type is invalid.")
  assert(g04.overallStatus === "AUTOMATED-PASS-WITH-EXPLICIT-SOURCE-LIMITATIONS", "W1 report is not an automated pass with explicit source limitations.")
  assert(g04.totals?.chapterCount === 9 && g04.totals?.structuralPassCount === 9, "W1 must cover nine structurally passing chapters.")
  assert(g04.totals?.crosswalkVerifiedCount === 8 && g04.totals?.sourceMappedOnlyCount === 1 && g04.totals?.itemContentUnverifiedCount === 9,
    "W1 source-confidence limitations must remain explicit: eight section-level crosswalks, one draft integration mapping, and nine item-level unverified chapters.")
  assert(g04.totals?.answerKeyIsolationPassCount === 9, "W1 learner answer-key isolation must pass for all chapters.")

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
  for (const phrase of unitTests) assert(unitLog.includes(phrase), `Unit-test log is missing required W1/W4/W7/W8 evidence: ${phrase}`)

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
  for (const phrase of browserTests) assertContains(browserLog, [phrase], "Browser")

  const videoFiles = await listFiles(videoRoot)
  const videoNames = videoFiles.map(file => file.relative)
  const requiredVideoFiles = ["nilai-tempat-acceptance.mp4", "rv-04-audio-acceptance.mp4", "ffprobe.json", "rv04-ffprobe.json", "rv04-audio-track.wav"]
  for (const name of requiredVideoFiles) assert(videoNames.some(file => file.endsWith(name)), `Video evidence is missing ${name}.`)
  assert(videoFiles.filter(file => file.relative.toLowerCase().endsWith(".png")).length >= 3, "At least three RV-03 frame snapshots are required.")
  const videoDigests = []
  for (const file of videoFiles) {
    const bytes = await readFile(file.absolute)
    videoDigests.push({ path: file.relative, size: bytes.length, sha256: sha256(bytes) })
  }

  const repoFiles = [
    "src/domain/g04-academic-audit.test.mjs",
    "src/domain/g04-w1-thematic-plan.test.mjs",
    "src/domain/g04-content-quality-report.test.mjs",
    "e2e/editor-smoke.spec.ts",
    "e2e/g04-player-export.spec.ts",
    "e2e/scene-context-restore.spec.ts",
    "api/_lib/job-blob-cas.test.mjs",
    "api/_lib/job-blob-lease-store.test.mjs",
    "api/_lib/job-worker.test.mjs",
    "src/domain/webgl-context-restore.test.mjs",
    "src/domain/threejs-resource-lifecycle.test.mjs"
  ]
  const sourceDigests = []
  for (const relative of repoFiles) {
    const bytes = await readFile(path.join(repositoryRoot, relative))
    sourceDigests.push({ path: relative, sha256: sha256(bytes) })
  }

  const sourceEvidence = {
    unitTests: { path: "validate/unit-tests.log", sha256: sha256(unit.bytes), ...unitSummary },
    browserTests: { path: "browser/browser-tests.log", sha256: sha256(browser.bytes), ...browserSummary },
    g04Report: { path: "validate/g04-content-quality-report.json", sha256: sha256(reportFile.bytes), totals: g04.totals },
    videoFiles: videoDigests,
    testSources: sourceDigests
  }

  await mkdir(path.join(outputDirectory, "lanes"), { recursive: true })
  const writeEvidence = async (label, status, details) => {
    const evidenceRef = runUrl + "#" + label.toLowerCase()
    const artifact = {
      schemaVersion: "edu3d.release-evidence.v1",
      kind: "lane",
      lane: label,
      headSha,
      status,
      evidenceRef,
      details
    }
    const relative = `lanes/${label.toLowerCase()}-evidence.json`
    const bytes = jsonBytes(artifact)
    await writeFile(path.join(outputDirectory, relative), bytes)
    return { status, headSha, evidenceRef, evidencePath: relative, evidenceDigest: sha256(bytes) }
  }

  const lanes = {}
  lanes.W1 = await writeEvidence("W1", REQUIRED_LANE_STATES.W1, {
    reportVersion: g04.reportVersion,
    chapterCount: g04.totals.chapterCount,
    structuralPassCount: g04.totals.structuralPassCount,
    crosswalkVerifiedCount: g04.totals.crosswalkVerifiedCount,
    sourceMappedOnlyCount: g04.totals.sourceMappedOnlyCount,
    itemContentUnverifiedCount: g04.totals.itemContentUnverifiedCount,
    answerKeyIsolationPassCount: g04.totals.answerKeyIsolationPassCount
  })
  lanes.W2 = await writeEvidence("W2", REQUIRED_LANE_STATES.W2, {
    browserTestCount: browserSummary.passed,
    journeys: browserTests.slice(0, 3),
    limitation: "Chromium browser automation; no human screen-reader certification is claimed."
  })
  lanes.W3 = await writeEvidence("W3", REQUIRED_LANE_STATES.W3, {
    browserTestCount: browserSummary.passed,
    privacyAndOfflineTests: browserTests.slice(3, 6),
    limitation: "Offline/network and learner privacy are browser-simulated."
  })
  lanes.W4 = await writeEvidence("W4", REQUIRED_LANE_STATES.W4, {
    browserTests: browserTests.slice(6),
    unitTests: unitTests.filter(name => /context lost|restore marks textures|disposes nested GLTF/.test(name)),
    limitation: "WebGL context events are synthetic; no physical GPU claim."
  })
  lanes.W5 = await writeEvidence("W5", REQUIRED_LANE_STATES.W5, {
    videoArtifacts: videoDigests,
    limitation: "Deterministic CI render/stream checks; no human narration approval claim."
  })
  lanes.W7 = await writeEvidence("W7", REQUIRED_LANE_STATES.W7, {
    unitTests: unitTests.filter(name => /lease|ETag|CAS|worker failure/.test(name)),
    limitation: "Local fake Blob/CAS and worker runtime simulation only; production workers remain disabled."
  })
  lanes.W8 = await writeEvidence("W8", REQUIRED_LANE_STATES.W8, {
    unitTests: unitTests.filter(name => /RV-05/.test(name)),
    limitation: "Bounded dependency-gated DAG simulation on fake storage only."
  })

  const aggregateDetails = {
    exactHead: headSha,
    runUrl,
    jobs: jobResults,
    sourceEvidence,
    laneDigests: Object.fromEntries(Object.entries(lanes).map(([lane, evidence]) => [lane, evidence.evidenceDigest]))
  }
  lanes.W6 = await writeEvidence("W6", REQUIRED_LANE_STATES.W6, aggregateDetails)

  const ciArtifact = {
    schemaVersion: "edu3d.release-evidence.v1",
    kind: "ci",
    headSha,
    evidenceRef: runUrl,
    jobs: jobResults,
    unitTestCount: unitSummary.tests,
    browserTestCount: browserSummary.passed,
    skippedTestCount: unitSummary.skipped + browserSummary.skipped,
    videoArtifactFileCount: videoDigests.length
  }
  const ciPath = "ci-evidence.json"
  const ciBytes = jsonBytes(ciArtifact)
  await writeFile(path.join(outputDirectory, ciPath), ciBytes)
  const ci = {
    headSha,
    jobs: jobResults,
    evidenceRef: runUrl,
    evidencePath: ciPath,
    evidenceDigest: sha256(ciBytes)
  }
  const scorecard = {
    headSha,
    ci,
    lanes,
    criticalHighDefects: 0,
    defectAssessment: "No unresolved automated critical/high findings: npm audit high gate and all required exact-head test jobs passed. This is not a claim that all conceivable defects are absent."
  }
  await writeFile(path.join(outputDirectory, "release-evidence.json"), jsonBytes(scorecard))
  const result = buildReleaseReadinessScorecard(scorecard)
  assert(result.result === "STRUCTURE-VALID", result.errors.join("\n"))
  return { scorecard, result, sourceEvidence, outputDirectory }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const inputDirectory = path.resolve(process.argv[2] ?? "artifacts/ci-input")
  const outputDirectory = path.resolve(process.argv[3] ?? "artifacts/release-evidence")
  const headSha = process.env.GITHUB_SHA
  const server = process.env.GITHUB_SERVER_URL ?? "https://github.com"
  const repository = process.env.GITHUB_REPOSITORY ?? "koenbroto25/edu3d-studio"
  const runId = process.env.GITHUB_RUN_ID
  const runUrl = `${server}/${repository}/actions/runs/${runId}`
  const jobResults = {
    validate: process.env.CI_VALIDATE_RESULT ?? "failure",
    "browser-e2e": process.env.CI_BROWSER_RESULT ?? "failure",
    "video-render": process.env.CI_VIDEO_RESULT ?? "failure"
  }
  const result = await createReleaseEvidenceBundle({ inputDirectory, outputDirectory, headSha, runUrl, jobResults })
  process.stdout.write(JSON.stringify({
    result: "EVIDENCE-BUNDLE-STRUCTURE-VALID",
    headSha,
    runUrl,
    scorecard: result.result,
    sourceEvidence: result.sourceEvidence,
    outputDirectory
  }, null, 2) + "\n")
}
