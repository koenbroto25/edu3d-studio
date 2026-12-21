import { readFile } from "node:fs/promises"
import path from "node:path"
import { buildReleaseReadinessScorecard } from "../src/domain/release-readiness-scorecard.mjs"

const inputArgument = process.argv[2]
if (!inputArgument) {
  process.stderr.write("Usage: npm run scorecard:release -- <release-evidence.json>\n")
  process.exitCode = 2
} else {
  const inputPath = path.resolve(inputArgument)
  try {
    const evidence = JSON.parse(await readFile(inputPath, "utf8"))
    const report = buildReleaseReadinessScorecard(evidence)
    const output = { ...report, evidenceFile: inputPath, digestPolicy: "SHA-256 format is checked; artifact bytes are not fetched or independently re-hashed by this offline CLI." }
    process.stdout.write(JSON.stringify(output, null, 2) + "\n")
    if (report.result !== "TECHNICAL-READY") process.exitCode = 1
  } catch (error) {
    process.stderr.write((error instanceof Error ? error.message : String(error)) + "\n")
    process.exitCode = 2
  }
}
