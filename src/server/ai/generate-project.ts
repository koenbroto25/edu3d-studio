import type { ApiRequest, ApiResponse } from "../../../api/_lib/http";
import { fetchGemini, isSafeModelName, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http";
import { resolvePrincipal } from "../../../api/_lib/authorization";
import { createProjectManifest, validateProjectManifest, type ProjectKind } from "../../domain/project-manifest";
import { normalizeGeneratedPages } from "../../domain/ai-project-output";

const KINDS = new Set<ProjectKind>(["website", "landing-page", "portfolio", "catalog", "dashboard", "report", "learning", "interactive", "presentation", "custom"]);
const DEFAULT_MODEL = "gemini-2.5-flash";
const MAX_BRIEF = 8000;

type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
  promptFeedback?: { blockReason?: string };
};

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const body = readBody(req);
  if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const brief = typeof body.brief === "string" ? body.brief.trim() : "";
  const kind = typeof body.kind === "string" && KINDS.has(body.kind as ProjectKind) ? body.kind as ProjectKind : "custom";
  const language = typeof body.language === "string" && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(body.language) ? body.language : "id";
  const audience = typeof body.audience === "string" ? body.audience.trim().slice(0, 1000) : "";
  const requestedModel = typeof body.model === "string" && body.model.trim() ? body.model.trim() : DEFAULT_MODEL;
  if (!title || title.length > 120) return jsonError(res, 400, "Judul wajib diisi dan maksimal 120 karakter.");
  if (!brief || brief.length > MAX_BRIEF) return jsonError...[truncated]