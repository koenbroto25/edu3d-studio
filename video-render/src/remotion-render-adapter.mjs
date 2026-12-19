import { randomUUID } from "node:crypto";
import path from "node:path";
import { renderVideoRequest } from "./renderer.mjs";

/**
 * Node-only concrete adapter. It implements the same render(request) shape as
 * the domain VideoRenderAdapter while keeping filesystem/Remotion concerns out
 * of the Vite and Vercel Function bundles.
 */
export class RemotionRenderAdapter {
  constructor({ outputDirectory = "artifacts/renders", render = renderVideoRequest } = {}) {
    if (typeof render !== "function") throw new TypeError("render must be a function");
    this.outputDirectory = path.resolve(outputDirectory);
    this.renderImplementation = render;
  }

  async render(request, options = {}) {
    if (!request || typeof request.projectId !== "string" || !request.projectId.trim()) {
      throw new TypeError("projectId is required");
    }
    if (!Number.isInteger(request.manifestRevision) || request.manifestRevision < 1) {
      throw new TypeError("manifestRevision must be a positive integer");
    }
    const safeProjectId = request.projectId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80) || "project";
    const outputLocation = options.outputLocation
      ? path.resolve(options.outputLocation)
      : path.join(this.outputDirectory, `${safeProjectId}-r${request.manifestRevision}-${randomUUID()}.mp4`);
    return this.renderImplementation(request, outputLocation);
  }
}
