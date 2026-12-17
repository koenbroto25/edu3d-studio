import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const directory = process.env.ORCHESTRATOR_LOG_DIR;
if (!directory) throw new Error("ORCHESTRATOR_LOG_DIR is required.");
await mkdir(directory, { recursive: true });
const files = (await readdir(directory)).filter(name => name.endsWith(".log"));
const categories = [
  ["security", /secret|credential|unauthorized|forbidden|answer.?key|privacy|rls/i],
  ["dependency", /npm audit|vulnerabilit|npm err!.*(install|audit)|peer dep/i],
  ["provider-quota", /429|resource_exhausted|rate.?limit|quota/i],
  ["timeout", /timed? ?out|timeout|deadline exceeded/i],
  ["typecheck", /tsc|typescript|type error|typecheck/i],
  ["test", /not ok \d|assertionerror|playwright.*failed|test failed|\bfail(ed|ure)\b/i],
  ["build", /vite.*error|build failed|could not resolve/i]
];
const redact = value => value
  .replace(/Bearer\s+[^\s]+/gi, "Bearer [REDACTED]")
  .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_GOOGLE_KEY]")
  .replace(/gh[pousr]_[A-Za-z0-9_]{20,}/g, "[REDACTED_GITHUB_TOKEN]")
  .replace(/((?:api[_-]?key|password|credential|secret|access[_-]?token)\s*[:=]\s*)[^\s,;]+/gi, "$1[REDACTED]");
const failures = [];
for (const file of files) {
  const content = await readFile(join(directory, file), "utf8");
  const lines = content.split(/\r?\n/);
  // Ignore passing TAP lines and ordinary test names mentioning failure/quota.
  // Only explicit failed assertions, command errors, or vulnerability findings
  // can produce a triage category.
  const failureLines = lines.filter(line =>
    /^\\s*not ok \\d+\\b/i.test(line)
    || /^\\s*(?:npm ERR!|Error:|error:|\\[ERROR\\])/i.test(line)
    || (/^\\s*(?:found \\d+ vulnerabilities|\\d+ vulnerabilities)/i.test(line)
      && !/found 0 vulnerabilities/i.test(line))
  );
  if (!failureLines.length) continue;
  const failureText = failureLines.join("\\n");
  const category = categories.find(([, pattern]) => pattern.test(failureText))?.[0] ?? "unknown";
  failures.push({
    source: file,
    category,
    suggestedWorker: ({
      security: "security-review",
      dependency: "dependency-review",
      "provider-quota": "provider-ops",
      timeout: "runtime-review",
      typecheck: "typescript-repair",
      test: "test-repair",
      build: "build-repair",
      unknown: "human-triage"
    })[category],
    sample: redact(failureLines.slice(-3).join(" | ")).slice(0, 500)
  });
}
const summary = {
  schemaVersion: "1.0.0",
  generatedAt: new Date().toISOString(),
  status: failures.length ? "failures-detected" : "no-failure-markers",
  filesScanned: files.length,
  failures
};
await writeFile(join(directory, "failure-summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
process.stdout.write(JSON.stringify(summary, null, 2) + "\n");
