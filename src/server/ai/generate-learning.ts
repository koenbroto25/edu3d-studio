import type { ApiRequest, ApiResponse } from "../../../api/_lib/http";
import { fetchGemini, isSafeModelName, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http";
import { resolvePrincipal } from "../../../api/_lib/authorization";
import { normalizeGeneratedLearning } from "../../domain/ai-project-output";
import { createProjectManifest, validateProjectManifest } from "../../domain/project-manifest";

type GeminiResponse = { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; promptFeedback?: { blockReason?: string } };

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const body = readBody(req);
  if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
  const brief = typeof body.brief === "string" ? body.brief.trim().slice(0, 8000) : "";
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 120) : "";
  const grade = typeof body.grade === "string" ? body.grade.trim().slice(0, 120) : "";
  const curriculum = typeof body.curriculum === "string" ? body.curriculum.trim().slice(0, 120) : "";
  const audience = typeof body.audience === "string" ? body.audience.trim().slice(0, 1000) : "";
  const language = typeof body.language === "string" && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(body.language) ? body.language : "id";
  const requestedModel = typeof body.model === "string" && body.model.trim() ? body.model.trim() : "gemini-2.5-flash";
  if (!title || !brief || !subject || !grade) return jsonError(res, 400, "Judul, brief, mata pelajaran, dan jenjang wajib diisi.");
  if (!isSafeModelName(requestedModel)) return jsonError(res, 400, "Nama model tidak valid.");
  const model = requestedM...[truncated]