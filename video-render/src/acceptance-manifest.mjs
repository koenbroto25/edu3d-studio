import { createProjectManifest, validateProjectManifest } from "../../src/domain/project-manifest.ts";
import { manifestToRenderScenes } from "../../src/domain/manifest-to-render-scenes.ts";

const examples = [
  ...[
    { label: "3286", columns: ["Ribuan", "Ratusan", "Puluhan", "Satuan"], values: ["3", "2", "8", "6"] },
    { label: "7003", columns: ["Ribuan", "Ratusan", "Puluhan", "Satuan"], values: ["7", "0", "0", "3"] },
    { label: "10000", columns: ["Puluh ribu", "Ribuan", "Ratusan", "Puluhan", "Satuan"], values: ["1", "0", "0", "0", "0"] },
  ].map((item, index) => ({
    pattern: "place-value-table",
    title: `Nilai tempat ${item.label}`,
    element: { id: `place-value-${index + 1}`, kind: "place-value-table", columns: item.columns, rows: [{ label: item.label, values: item.values }] },
  })),
  ...[
    { firstAddend: 8, secondAddend: 5, bridge: 2, remainder: 3, target: 10, sum: 13 },
    { firstAddend: 17, secondAddend: 5, bridge: 3, remainder: 2, target: 20, sum: 22 },
    { firstAddend: 28, secondAddend: 6, bridge: 2, remainder: 4, target: 30, sum: 34 },
  ].map((item, index) => ({
    pattern: "make-ten",
    title: `Strategi melengkapi puluhan ${index + 1}`,
    element: { id: `make-ten-${index + 1}`, kind: "make-ten", ...item },
  })),
  ...[
    { rows: 2, columns: 3, label: "2 baris × 3 kolom = 6" },
    { rows: 3, columns: 4, label: "3 baris × 4 kolom = 12" },
    { rows: 4, columns: 5, label: "4 baris × 5 kolom = 20" },
  ].map((item, index) => ({
    pattern: "array-grid",
    title: `Array dan pengelompokan ${index + 1}`,
    element: { id: `array-grid-${index + 1}`, kind: "array-grid", ...item },
  })),
  ...[
    { start: 0, end: 10, step: 1, markers: [{ value: 3, label: "3" }, { value: 8, label: "8" }] },
    { start: 0, end: 20, step: 2, markers: [{ value: 6, label: "6" }, { value: 14, label: "14" }] },
    { start: -10, end: 10, step: 5, markers: [{ value: -5, label: "-5" }, { value: 5, label: "5" }] },
  ].map((item, index) => ({
    pattern: "number-line",
    title: `Garis bilangan ${index + 1}`,
    element: { id: `number-line-${index + 1}`, kind: "number-line", ...item },
  })),
  ...[
    { bars: [{ label: "Senin", value: 3 }, { label: "Selasa", value: 5 }, { label: "Rabu", value: 2 }], unit: " buku" },
    { bars: [{ label: "Merah", value: 8 }, { label: "Biru", value: 4 }, { label: "Hijau", value: 6 }], unit: " siswa" },
    { bars: [{ label: "A", value: 12 }, { label: "B", value: 9 }, { label: "C", value: 15 }], unit: " poin" },
  ].map((item, index) => ({
    pattern: "bar-chart",
    title: `Diagram batang ${index + 1}`,
    element: { id: `bar-chart-${index + 1}`, kind: "bar-chart", ...item },
  })),
];

export function createAcceptanceManifest() {
  const manifest = createProjectManifest({
    title: "RV-03 — lima pola visual edukasi",
    brief: "Acceptance deterministik untuk lima komponen visual reusable, masing-masing dengan tiga variasi props.",
    kind: "learning",
    language: "id",
    outputs: ["video"],
  });

  manifest.videoProduction = {
    scenes: examples.map((example, index) => ({
      id: `rv03-scene-${index + 1}`,
      title: example.title,
      background: "#f4f7fb",
      elements: [example.element],
    })),
    timeline: examples.map((example, index) => ({
      sequenceIndex: index,
      startMs: index * 5000,
      durationMs: 5000,
      cueId: `rv03-cue-${index + 1}`,
      sceneId: `rv03-scene-${index + 1}`,
    })),
  };

  const errors = validateProjectManifest(manifest);
  if (errors.length) throw new Error(`Acceptance manifest invalid: ${errors.join(" ")}`);
  const scenes = manifestToRenderScenes(manifest);
  return { manifest, scenes, examples };
}
