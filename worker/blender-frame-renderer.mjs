import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";

const BLENDER_PATH = process.env.BLENDER_PATH || "/usr/bin/blender";
const WRAPPER = process.env.BLENDER_HEADLESS_WRAPPER || "xvfb-run";
const SCRIPT = resolve("worker/blender-scene-render.py");
const MAX_FRAMES = 18000;

function run(command, args, signal) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"], ...(signal ? { signal } : {}) });
    let stderr = "";
    child.stderr.on("data", chunk => { stderr = (stderr + chunk.toString()).slice(-12000); });
    child.once("error", error => reject(signal?.aborted ? new Error("RENDER_CANCELLED") : error));
    child.once("close", code => {
      if (signal?.aborted) reject(new Error("RENDER_CANCELLED"));
      else if (code === 0) resolvePromise();
      else reject(new Error("BLENDER_RENDER_EXIT_" + code + ": " + stderr.slice(-4000)));
    });
  });
}

export async function renderBlenderSceneFrames(scene, {
  width, height, fps, durationMs, outputDir, progress = async () => {}, signal
}) {
  if (!scene || !Array.isArray(scene.nodes) || scene.nodes.length > 500) throw new Error("INVALID_BLENDER_SCENE");
  if (scene.nodes.some(node => node.type === "gltf-model")) throw new Error("BLENDER_GLTF_IMPORT_NOT_IMPLEMENTED");
  const frameCount = Math.ceil(durationMs * fps / 1000);
  if (!Number.isSafeInteger(frameCount) || frameCount < 1 || frameCount > MAX_FRAMES) throw new Error("SCENE_FRAME_LIMIT");
  await mkdir(outputDir, { recursive: true, mode: 0o700 });
  const specPath = join(outputDir, "blender-scene.json");
  await writeFile(specPath, JSON.stringify({ ...scene, width, height, fps, frameCount, outputDir }), { mode: 0o600 });
  const prefix = ["-a", "-s", "-screen 0 1280x720x24", "env", "LIBGL_ALWAYS_SOFTWARE=1", BLENDER_PATH];
  await run(WRAPPER, [...prefix, "--background", "--python-exit-code", "17", "--python", SCRIPT, "--", specPath], signal);
  await progress(85);
  return frameCount;
}
