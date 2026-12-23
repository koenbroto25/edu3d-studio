import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import { jsonError, queryParam } from "../_lib/http.js";
import { hasCapability, resolvePrincipal } from "../_lib/authorization.js";
import generateLearning from "../../src/server/ai/generate-learning.js";
import generateProject from "../../src/server/ai/generate-project.js";
import generate from "../../src/server/ai/generate.js";
import models from "../../src/server/ai/models.js";
import regenerateSection from "../../src/server/ai/regenerate-section.js";
import tts from "../../src/server/ai/tts.js";
import voiceover from "../../src/server/ai/voiceover.js";
import generateExperience from "../../src/server/ai/generate-experience.js";

const handlers: Record<string, (req: ApiRequest, res: ApiResponse) => Promise<void>> = {
  "generate-learning": generateLearning,
  "generate-experience": generateExperience,
  "generate-project": generateProject,
  generate,
  models,
  "regenerate-section": regenerateSection,
  tts,
  voiceover,
};

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const action = queryParam(req, "action");
  const selected = handlers[action];
  if (!selected) return jsonError(res, 404, "Endpoint AI tidak ditemukan.");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const capability = action === "models" ? "ai:read" : "ai:generate";
  if (!hasCapability(principal, capability)) return jsonError(res, 403, "Akses AI tidak diizinkan untuk role ini.");
  return selected(req, res);
}
