#!/usr/bin/env node
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { prepareCadasVoiceRun } from "./cadas-generator.ts";

function arg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : "";
}

const input = arg("--srt");
const output = arg("--out");
const projectId = arg("--project");
const revisionId = arg("--revision");
if (!input || !output || !projectId || !revisionId) {
  process.stderr.write("Usage: node --experimental-strip-types --experimental-loader ./api/_lib/ts-source-loader.mjs src/server/audio/cadas-dry-run.mjs --srt <file.srt> --out <plan.json> --project <id> --revision <id>\n");
  process.exitCode = 2;
} else {
  const srtText = await readFile(resolve(input), "utf8");
  const plan = prepareCadasVoiceRun({ projectId, revisionId, srtText });
  const destination = resolve(output);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, JSON.stringify(plan, null, 2) + "\n", { flag: "wx" });
  process.stdout.write(JSON.stringify({
    status: "DRY_RUN_READY",
    projectId: plan.projectId,
    revisionId: plan.revisionId,
    cueCount: plan.cueCount,
    groupCount: plan.groupCount,
    sourceSha256: plan.sourceSha256,
    output: destination,
    providerRequests: 0,
    productionStorageWrites: 0
  }, null, 2) + "\n");
}
