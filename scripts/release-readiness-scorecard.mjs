import { createHash } from "node:crypto"
import { readFile, realpath, stat } from "node:fs/promises"
import path from "node:path"
import { buildReleaseReadinessScorecard, REQUIRED_JOBS, REQUIRED_LANES } from "../src/domain/release-readiness-scorecard.mjs"

const inputArgument = process.argv[2]

async function verifyEvidenceArtifacts(evidence, baseDirectory) {
  const errors = []
  const verifiedArtifacts = []
  let root
  try { root = await realpath(baseDirectory) }
  catch { return { errors: ["Evidence bundle directory cannot be resolved."], verifiedArtifacts } }
  const entries = [
    ["CI", evidence?.ci],
    ...REQUIRED_LANES.map(lane => [lane, evidence?.lanes?.[lane]])
  ]
  for (const [label, entry] of entries) {
    if (!entry || typeof entry.evidencePath !== "string" || !entry.evidencePath.trim()
      || entry.evidencePath.startsWith("/") || /^[a-zA-Z]:[\\/]/.test(entry.evidencePath)
      || entry.evidencePath.split(/[\\/]/).includes("..")) continue
    try {
      const artifactPath = await realpath(path.resolve(root, entry.evidencePath))
      const relativePath = path.relative(root, artifactPath)
      if (!relativePath || relativePath === ".." || relativePath.startsWith(".." + path.sep) || path.isAbsolute(relativePath)) {
        errors.push(`${label} evidencePath resolves outside the evidence bundle.`)
        continue
      }
      const metadata = await stat(artifactPath)
      if (!metadata.isFile()) {
        errors.push(`${label} evidencePath is not a regular file.`)
        continue
      }
      const bytes = await readFile(artifactPath)
      const actualDigest = createHash("sha256").update(bytes).digest("hex")
      if (actualDigest !== String(entry.evidenceDigest).toLowerCase()) {
        errors.push(`${label} evidence SHA-256 does not match the artifact bytes.`)
        continue
      }
      let artifact
      try { artifact = JSON.parse(bytes.toString("utf8")) }
      catch {
        errors.push(`${label} evidence artifact is not valid JSON.`)
        continue
      }
      const commonValid = artifact?.schemaVersion === "edu3d.release-evidence.v1"
        && artifact.headSha === evidence.headSha
        && artifact.evidenceRef === entry.evidenceRef
      const laneValid = label === "CI"
        ? artifact.kind === "ci" && REQUIRED_JOBS.every(job => artifact.jobs?.[job] === "success")
        : artifact.kind === "lane" && artifact.lane === label && artifact.status === entry.status
      if (!commonValid || !laneValid) {
        errors.push(`${label} evidence metadata does not match the scorecard head, lane and claimed result.`)
        continue
      }
      verifiedArtifacts.push({ lane: label, evidencePath: entry.evidencePath, evidenceDigest: actualDigest })
    } catch {
      errors.push(`${label} evidence artifact is missing or unreadable.`)
    }
  }
  return { errors, verifiedArtifacts }
}

if (!inputArgument) {
  process.stderr.write("Usage: npm run scorecard:release -- <release-evidence.json>\n")
  process.exitCode = 2
} else {
  const inputPath = path.resolve(inputArgument)
  try {
    const evidence = JSON.parse(await readFile(inputPath, "utf8"))
    const report = buildReleaseReadinessScorecard(evidence)
    const artifactVerification = await verifyEvidenceArtifacts(evidence, path.dirname(inputPath))
    const errors = [...report.errors, ...artifactVerification.errors]
    const result = {
      ...report,
      result: errors.length ? "NOT-READY" : "TECHNICAL-READY",
      unresolvedCount: errors.length,
      errors,
      evidenceFile: inputPath,
      verifiedArtifacts: artifactVerification.verifiedArtifacts,
      digestPolicy: "SHA-256 is recomputed from every CI/W1-W8 evidence artifact; unsafe paths, missing files and mismatched bytes are rejected."
    }
    process.stdout.write(JSON.stringify(result, null, 2) + "\n")
    if (result.result !== "TECHNICAL-READY") process.exitCode = 1
  } catch (error) {
    process.stderr.write((error instanceof Error ? error.message : String(error)) + "\n")
    process.exitCode = 2
  }
}
