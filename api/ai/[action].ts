import type { ApiRequest, ApiResponse } from "../_lib/http";
import { jsonError, queryParam } from "../_lib/http";
import generateLearning from "../../src/server/ai/generate-learning";
import generateProject from "../../src/server/ai/generate-project";
import generate from "../../src/server/ai/generate";
import models from "../../src/server/ai/models";
import regenerateSection from "../../src/server/ai/regenerate-section";
import tts from "../../src/server/ai/tts";
import voiceover from "../../src/server/ai/voiceover";

const handlers: Record<string, (req: ApiRequest, res: ApiResponse) => Promise<void>> = {
  "generate-learning": generateLearning,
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
  return selected(req, res);
}
