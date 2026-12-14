import type { ApiRequest, ApiResponse } from "../../../api/_lib/http";
import { fetchGemini, isSafeModelName, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http";
import { resolvePrincipal } from "../../../api/_lib/authorization";
import { normalizeGeneratedPages } from "../../domain/ai-project-output";

type GeminiResponse = { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; promptFeedback?: { blockReason?: string } };
const allowedTypes = new Set(["hero", "heading", "paragraph", "list", "callout"]);

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const body = readBody(req);
  if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");

  const projectTitle = typeof body.projectTitle === "string" ? body.projectTitle.trim().slice(0, 120) : "";
  const brief = typeof body.brief === "string" ? body.brief.trim().slice(0, 8000) : "";
  const audience = typeof body.audience === "string" ? body.audience.trim().slice(0, 1000) : "";
  const pageTitle = typeof body.pageTitle === "string" ? body.pageTitle.trim().slice(0, 160) : "";
  const instruction = typeof body.instruction === "string" ? body.instruction.trim().slice(0, 1000) : "";
  const section = body.section && typeof body.section === "object" && !Array.isArray(body.section)
    ? body.section as Record<string, unknown> : null;

  if (!projectTitle || !brief || !pageTitle || !section || !allowedTypes.has(String(section.type))) {
    return jsonError(res, 400, "Project, brief, halaman, dan section yang valid wajib diisi.");
  }
  const requestedModel = typeof body.model === "string" && body.model.trim() ? body.model.trim() : "gemini-2.5-flash";
  if (!isSafeModelName(requestedModel)) return jsonError(res, 400, "Nama model tidak valid.");
...[truncated]