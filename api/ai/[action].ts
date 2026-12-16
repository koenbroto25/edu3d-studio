import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import { jsonError, queryParam } from "../_lib/http.js";
import generateLearning from "../../src/server/ai/generate-learning.js";
import generateProject from "../../src/server/ai/generate-project.js";
import generate from "../../src/server/ai/generate.js";
import models from "../../src/server/ai/models.js";
import regenerateSection from "../../src/server/ai/regenerate-section.js";
import tts from "../../src/server/ai/tts.js";
import voiceover from "../../src/server/ai/voiceover.js";
import generateExperience from "../../src/server/ai/generate-experience.js";
import generatePipeline from "../../src/server/ai/generate-pipeline.js";

const handlers: Record<string, (req: ApiRequest, res: ApiResponse) => Promise<void>> = {
  "generate-learning": generateLearning,
  "generate-experience": generateExperience,
  "generate-project": generateProject,
  "generate-pipeline": generatePipeline,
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
  return selected(req, res);
}
