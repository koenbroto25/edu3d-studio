import { buildG04ContentQualityReport } from "../src/domain/g04-content-quality-report.mjs"

const report = buildG04ContentQualityReport()
process.stdout.write(JSON.stringify(report, null, 2) + "\n")
if (report.overallStatus === "STRUCTURE-FAIL") process.exitCode = 1
