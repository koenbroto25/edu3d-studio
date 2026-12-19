import path from "node:path";
import { mkdir } from "node:fs/promises";
import { createProjectManifest, validateProjectManifest } from "../../src/domain/project-manifest.ts";
import { manifestToRenderScenes } from "../../src/domain/manifest-to-render-scenes.ts";
import { RemotionRenderAdapter } from "./remotion-render-adapter.mjs";

const manifest = createProjectManifest({
  title: "Nilai Tempat — 3286, 7003, dan 10000",
  brief: "Demonstrasi nilai tempat dengan digit nol penjaga posisi yang tetap terlihat.",
  kind: "learning",
  language: "id",
  outputs: ["video"],
});
manifest.videoProduction = {
  scenes: [
    {
      id: "scene-3286",
      title: "Bilangan 3.286",
      background: "#f4f7fb",
      elements: [{
        id: "table-3286",
        kind: "place-value-table",
        columns: ["Ribuan", "Ratusan", "Puluhan", "Satuan"],
        rows: [{ label: "3286", values: ["3", "2", "8", "6"] }],
      }],
    },
    {
      id: "scene-7003",
      title: "Nol menjaga posisi pada 7.003",
      background: "#f4f7fb",
      elements: [{
        id: "table-7003",
        kind: "place-value-table",
        columns: ["Ribuan", "Ratusan", "Puluhan", "Satuan"],
        rows: [{ label: "7003", values: ["7", "0", "0", "3"] }],
      }],
    },
    {
      id: "scene-10000",
      title: "Bilangan 10.000",
      background: "#f4f7fb",
      elements: [{
        id: "table-10000",
        kind: "place-value-table",
        columns: ["Puluh ribu", "Ribuan", "Ratusan", "Puluhan", "Satuan"],
        rows: [{ label: "10000", values: ["1", "0", "0", "0", "0"] }],
      }],
    },
  ],
  timeline: [
    { sequenceIndex: 0, startMs: 0, durationMs: 5000, cueId: "cue-3286", sceneId: "scene-3286" },
    { sequenceIndex: 1, startMs: 5000, durationMs: 5000, cueId: "cue-7003", sceneId: "scene-7003" },
    { sequenceIndex: 2, startMs: 10000, durationMs: 5000, cueId: "cue-10000", sceneId: "scene-10000" },
  ],
};

const errors = validateProjectManifest(manifest);
if (errors.length) throw new Error(`Acceptance manifest invalid: ${errors.join(" ")}`);
const scenes = manifestToRenderScenes(manifest);
const output = path.resolve(process.argv[2] ?? "artifacts/nilai-tempat-acceptance.mp4");
await mkdir(path.dirname(output), { recursive: true });
const adapter = new RemotionRenderAdapter();
const result = await adapter.render({
  projectId: manifest.project.id,
  manifestRevision: manifest.revision,
  scenes,
}, { outputLocation: output });
process.stdout.write(`${JSON.stringify({ ...result, sceneCount: scenes.length, cues: scenes.map(({ cueId, elements }) => ({ cueId, text: elements.flatMap((element) => element.kind === "place-value-table" ? element.rows.flatMap((row) => [row.label, ...row.values]) : []) })) }, null, 2)}\n`);
