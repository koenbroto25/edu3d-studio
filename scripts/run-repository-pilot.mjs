import { readFile, access } from "node:fs/promises";
import { constants } from "node:fs";

const root = new URL("../", import.meta.url);
const project = "projects/cadas-g04-m01-numeria/";
const results = [];
const read = async path => readFile(new URL(path, root), "utf8");
const exists = async path => { try { await access(new URL(path, root), constants.R_OK); return true; } catch { return false; } };
const check = (lane, id, passed, detail) => results.push({ lane, id, passed: Boolean(passed), detail });
const studentFiles = ["student/index.html", "student/o1.html", "student/o2.html", "student/o3.html", "student/game-practice.html"];

let manifest;
try {
  manifest = JSON.parse(await read(project + "project-manifest.json"));
  check("A-manifest", "manifest-json", true, "Manifest parses as JSON.");
} catch (error) {
  check("A-manifest", "manifest-json", false, "Manifest could not be parsed.");
}
if (manifest) {
  const pageRoutes = manifest.content?.pages ?? [];
  const routeMap = { "/": "student/index.html", "/o1": "student/o1.html", "/o2": "student/o2.html", "/o3": "student/o3.html", "/game-practice": "student/game-practice.html" };
  const routesPresent = Object.keys(routeMap).every(route => pageRoutes.some(page => page.path === route));
  const filesPresent = await Promise.all(Object.values(routeMap).map(file => exists(project + file))).then(values => values.every(Boolean));
  check("A-manifest", "route-artifact-integrity", routesPresent && filesPresent,
    "Five manifest routes map to five checked-in student HTML files.");
  check("A-manifest", "project-identity", manifest.project?.id === "cadas-g04-m01-numeria" && manifest.project?.language === "id",
    "Project identity and Indonesian language metadata are present.");
  check("B-academic", "lesson-delivery-alignment", manifest.learning?.lessons?.length === 3
    && manifest.learningExperience?.learning?.lessons?.length === 3
    && manifest.learningExperience?.deliveryPlan?.filter(item => item.mode === "online").length === 3,
    "Three online lessons align across learning and delivery structures.");
  const gates = manifest.learningExperience?.releaseGates ?? {};
  check("B-academic", "release-gates-fail-closed", ["sourceReview", "academicReview", "mediaQA", "teacherApproval"].every(key => gates[key] === "pending"),
    "Source, academic, media and teacher gates remain pending.");
  check("B-academic", "no-public-assessment-key", Array.isArray(manifest.learning?.assessment) && manifest.learning.assessment.length === 0,
    "Public assessment array contains no answer key.");
  const sourceIds = (manifest.sources ?? []).map(source => source.id);
  check("B-academic", "official-curriculum-sources-pinned", sourceIds.includes("official-book") && sourceIds.includes("curriculum-guide"),
    "Official Grade IV textbook and 2025 Phase A–F Mathematics guide are pinned in the manifest.");
}
const html = await Promise.all(studentFiles.map(async file => ({ file, source: await read(project + file).catch(() => "") })));
check("C-ux", "all-student-pages-present", html.every(item => item.source.length > 500), "Landing, three sessions and game pages are present.");
check("C-ux", "language-and-mobile-metadata", html.every(item => /<html[^>]*lang=["']id["']/i.test(item.source) && /name=["']viewport["']/i.test(item.source)),
  "Every student page declares Indonesian language and viewport metadata.");
check("C-ux", "session-and-game-inputs", html.filter(item => !item.file.endsWith("index.html")).every(item => /<(input|textarea|select)\b/i.test(item.source)),
  "All session and game pages expose student interaction controls.");
check("D-security", "answer-key-isolation", html.every(item => !/(?:answerKey|correctAnswers|answer[_-]key\s*[:=])/i.test(item.source)),
  "No obvious answer-key arrays or assignments are present in student HTML.");
check("D-security", "local-only-progress", html.filter(item => !item.file.endsWith("index.html")).every(item => /localStorage/.test(item.source)),
  "Student session/game progress uses browser-local storage.");
const teacherPack = await read(project + "teacher/teacher-pack.md").catch(() => "");
const teacherTest = await read(project + "teacher/teacher-test.md").catch(() => "");
check("B-academic", "teacher-materials-present", teacherPack.length > 500 && teacherTest.length > 300,
  "Teacher pack and teacher test materials are present.");
const qa = await read(project + "qa/PRODUCTION-PROOF.md").catch(() => "");
check("B-academic", "academic-discrepancy-recorded", /source discrepancy/i.test(qa) && /confirmation remains pending|confirmation.*pending/i.test(qa),
  "Packaging discrepancy is documented as awaiting owner/academic confirmation.");
check("G-product-proof", "source-audit-and-limitations", /Academic and source audit/i.test(qa)
  && /browser-local storage only/i.test(qa) && /not a scored game engine/i.test(qa),
  "Official curriculum audit, local-only student data and non-scored game limitation are explicit.");
const game = html.find(item => item.file.endsWith("game-practice.html"))?.source ?? "";
check("G-product-proof", "place-value-hint-clarity", /kolom puluhan/i.test(game),
  "The Game Practice tens-place hint names the exact place-value column.");
const orchestrator = await read("api/_lib/orchestration.ts").catch(() => "");
const orchestrationTests = await read("api/_lib/orchestration.test.mjs").catch(() => "");
check("E-orchestrator", "kernel-and-recovery-tests", /resumeEdu3dPilot/.test(orchestrator) && /run\.resumed/.test(orchestrator)
  && /resumes interrupted pilot/.test(orchestrationTests), "DAG kernel, persisted plan and checkpoint recovery are present and tested.");
check("E-orchestrator", "planner-and-provider-tests", await exists("api/_lib/orchestration-planner.ts")
  && await exists("api/_lib/gemini-provider.ts") && await exists("api/_lib/orchestration-planner.test.mjs"),
  "Gemini planner, mock-first provider and planner validation tests are present.");
const workflow = await read(".github/workflows/ci.yml").catch(() => "");
const pkg = JSON.parse(await read("package.json"));
check("F-ci", "ci-gates-present", /Dependency security gate/.test(workflow) && /API helper tests/.test(workflow)
  && /browser-e2e:/.test(workflow) && pkg.scripts?.typecheck && pkg.scripts?.["test:e2e"],
  "Dependency audit, API tests, typecheck, build and browser E2E are configured.");

const lanes = [...new Set(results.map(item => item.lane))].map(lane => ({
  lane, passed: results.filter(item => item.lane === lane && item.passed).length,
  total: results.filter(item => item.lane === lane).length
}));
const report = { schemaVersion: "1.0.0", pilot: "edu3d-real-repository", mode: "read-only", generatedAt: new Date().toISOString(),
  status: results.every(item => item.passed) ? "passed" : "failed", lanes, checks: results };
process.stdout.write(JSON.stringify(report, null, 2) + "\n");
if (report.status !== "passed") process.exitCode = 1;
