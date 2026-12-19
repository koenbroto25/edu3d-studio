import path from "node:path";
import { mkdir } from "node:fs/promises";
import { createAcceptanceManifest } from "./acceptance-manifest.mjs";
import { RemotionRenderAdapter } from "./remotion-render-adapter.mjs";

const { manifest, scenes } = createAcceptanceManifest();
const output = path.resolve(process.argv[2] ?? "artifacts/nilai-tempat-acceptance.mp4");
await mkdir(path.dirname(output), { recursive: true });
const adapter = new RemotionRenderAdapter();
const result = await adapter.render({
  projectId: manifest.project.id,
  manifestRevision: manifest.revision,
  scenes,
}, { outputLocation: output });
process.stdout.write(`${JSON.stringify({
  ...result,
  sceneCount: scenes.length,
  cues: scenes.map(({ cueId, elements }) => ({
    cueId,
    text: elements.flatMap((element) => element.kind === "place-value-table"
      ? element.rows.flatMap((row) => [row.label, ...row.values])
      : []),
  })),
}, null, 2)}\n`);
