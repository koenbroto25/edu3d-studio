import type { ApiRequest, ApiResponse } from "../../../api/_lib/http.js";
import { fetchGemini, jsonError, methodNotAllowed, queryParam } from "../../../api/_lib/http.js";
import { resolvePrincipal } from "../../../api/_lib/authorization.js";

type GeminiModel = {
  name?: string;
  displayName?: string;
  description?: string;
  supportedGenerationMethods?: string[];
  inputTokenLimit?: number;
  outputTokenLimit?: number;
};

const MODEL_LIST_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_MODEL_PAGES = 5;

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");

  const requestedPageToken = queryParam(req, "pageToken");
  if (requestedPageToken.length > 4096) return jsonError(res, 400, "Token paginasi tidak valid.");

  try {
    const models = new Map<string, {
      name: string;
      displayName: string;
      description: string;
      supportedGenerationMethods: string[];
      inputTokenLimit: number | null;
      outputTokenLimit: number | null;
    }>();
    const seenTokens = new Set<string>();
    let pageToken: string | undefined = requestedPageToken || undefined;
    let nextPageToken: string | null = null;

    for (let page = 0; page < MAX_MODEL_PAGES; page += 1) {
      const url = new URL(MODEL_LIST_URL);
      url.searchParams.set("pageSize", "1000");
      if (pageToken) url.searchParams.set("pageToken", pageToken);
      const response = await fetchGemini(url.toString(), {
        method: "GET",
        headers: {},
        signal: AbortSignal.timeout(30000),
        cache: "no-store"
      });
      if (!response.ok) {
        // Provider response bodies are intentionally not returned to clients:
        // they may contain internal diagnostic or account information.
        return jsonError(res, response.status === 429 ? 429 : 502,
          "Daftar model Gemini gagal dimuat dari provider.");
      }
      const payload = await response.json() as { models?: GeminiModel[]; nextPageToken?: string };
      for (const model of payload.models ?? []) {
        if (!model.name || models.has(model.name)) continue;
        models.set(model.name, {
          name: model.name,
          displayName: model.displayName ?? model.name,
          description: model.description ?? "",
          supportedGenerationMethods: model.supportedGenerationMethods ?? [],
          inputTokenLimit: model.inputTokenLimit ?? null,
          outputTokenLimit: model.outputTokenLimit ?? null
        });
      }
      const token = typeof payload.nextPageToken === "string" ? payload.nextPageToken : "";
      nextPageToken = token || null;
      if (!token) {
        nextPageToken = null;
        break;
      }
      if (seenTokens.has(token) || token === requestedPageToken) {
        nextPageToken = null;
        break;
      }
      seenTokens.add(token);
      pageToken = token;
    }

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ models: [...models.values()], nextPageToken });
  } catch {
    jsonError(res, 502, "Tidak dapat mengambil daftar model Gemini.");
  }
}
