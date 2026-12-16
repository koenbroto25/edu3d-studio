import { spawnSync } from "node:child_process";
import { stat } from "node:fs/promises";
import { resolve } from "node:path";

const output = process.env.EDU3D_BLENDER_ACCEPTANCE_OUTPUT || "/tmp/edu3d-blender-acceptance.mp4";
const script = resolve("worker/blender-render-acceptance.py");
const blender = process.env.BLENDER_PATH || "/usr/bin/blender";
const wrapper = process.env.BLENDER_HEADLESS_WRAPPER || "xvfb-run";
const ffprobe = process.env.FFPROBE_PATH || "ffprobe";

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", timeout: 10 * 60 * 1000, maxBuffer: 4 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + " failed (" + result.status + "): " + (result.stderr || "").slice(-6000));
  return result.stdout;
}

const blenderPrefix = ["-a", "-s", "-screen 0 1280x720x24", "env", "LIBGL_ALWAYS_SOFTWARE=1", blender];
const version = run(wrapper, [...blenderPrefix, "--version"]).split("\n")[0];
run(wrapper, [...blenderPrefix, "--background", "--python-exit-code", "17", "--python", script]);
const probe = JSON.parse(run(ffprobe, ["-v", "error", "-show_entries", "format=format_name,duration,size:stream=codec_name,codec_type,width,height,r_frame_rate", "-of", "json", output]));
const file = await stat(output);
const video = probe.streams?.find(stream => stream.codec_type === "video");
if (!video || video.codec_name !== "h264" || video.width !== 640 || video.height !== 360 || file.size < 1024) {
  throw new Error("BLENDER_ACCEPTANCE_INVALID_MP4");
}
console.log(JSON.stringify({
  status: "PASS",
  engine: "Blender",
  blenderVersion: version,
  outputBytes: file.size,
  format: probe.format?.format_name,
  durationSeconds: probe.format?.duration,
  videoCodec: video.codec_name,
  resolution: video.width + "x" + video.height,
  frameRate: video.r_frame_rate,
  blendFileCreated: true
}));
