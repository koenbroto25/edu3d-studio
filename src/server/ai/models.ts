import type { ApiRequest, ApiResponse } from "../../../api/_lib/http.js";
import { fetchGemini, jsonError, methodNotAllowed } from "../../../api/_lib/http.js";
import { resolvePrincipal } from "../../../api/_lib/authorization.js";

type GeminiModel = {
  name?: string;
  displayName?: string;
  description?: string;
  supportedGenerationMethods?: string[];
  inputTokenLimit?: number;
  outputTokenLimit?: number;
};

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  try {
    const response = await fetchGemini("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000", {
      method: "GET",
      headers: {},
      signal: AbortSignal.timeout(30000),
      cache: "no-store"
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 500);
      return jsonError(res, response.status === 429 ? 429 : 502, "Daftar model Gemini gagal dimuat (" + response.status + "): " + detail);
    }
    const payload = await response.json() as { models?: GeminiModel[]; nextPageToken?: string };
    const models = (payload.models ?? []).map((model) => ({
      name: model.name ?? "",
      displayName: model.displayName ?? model.name ?? "",
      description: model.description ?? "",
      supportedGenerationMethods: model.supportedGenerationMethods ?? [],
      inputTokenLimit: model.inputTokenLimit ?? null,
      outputTokenLimit: model.outputTokenLimit ?? null
    })).filter((model) => model.name);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ models, nextPageToken: payload.nextPageToken ?? null });
  } catch {
    jsonError(res, 502, "Tidak dapat mengambil daftar model Gemini.");
  }
}
