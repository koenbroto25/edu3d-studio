import type { ApiRequest, ApiResponse } from "../../../api/_lib/http.js";
import { fetchGemini, isSafeModelName, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http.js";
import { resolvePrincipal } from "../../../api/_lib/authorization.js";

const MAX_PROMPT_CHARS = 24000;
const MAX_SYSTEM_CHARS = 6000;

type GeminiGenerateResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
};

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  if (!await resolvePrincipal(req)) return jsonError(res, 401, "Unauthorized.");
  const body = readBody(req);
  if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const systemInstruction = typeof body.systemInstruction === "string" ? body.systemInstruction.trim() : "";
  const requestedModel = typeof body.model === "string" ? body.model.trim() : "";
  if (!prompt) return jsonError(res, 400, "Prompt wajib diisi.");
  if (prompt.length > MAX_PROMPT_CHARS) return jsonError(res, 413, "Prompt melewati batas 24.000 karakter.");
  if (systemInstruction.length > MAX_SYSTEM_CHARS) return jsonError(res, 413, "System instruction melewati batas 6.000 karakter.");
  if (!isSafeModelName(requestedModel)) return jsonError(res, 400, "Nama model tidak valid.");
  const model = requestedModel.replace(/^models\//, "");

  const temperature = typeof body.temperature === "number" && Number.isFinite(body.temperature)
    ? Math.min(2, Math.max(0, body.temperature)) : 0.4;
  const maxOutputTokens = typeof body.maxOutputTokens === "number" && Number.isFinite(body.maxOutputTokens)
    ? Math.min(8192, Math.max(64, Math.floor(body.maxOutputTokens))) : 2048;

  try {
    const response = await fetchGemini(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature, maxOutputTokens }
        }),
        signal: AbortSignal.timeout(45000),
        cache: "no-store"
      }
    );

    if (!response.ok) {
      const status = response.status === 429 ? 429 : response.status >= 500 ? 502 : 400;
      console.error("[edu3d][gemini.generate] provider request rejected", { status: response.status, model });
      return jsonError(res, status, response.status === 429
        ? "Layanan AI sedang mencapai batas penggunaan. Coba kembali nanti."
        : "Layanan AI tidak dapat memproses permintaan. Periksa konfigurasi server atau coba kembali.");
    }

    const result = await response.json() as GeminiGenerateResponse;
    const text = (result.candidates ?? [])
      .flatMap((candidate) => candidate.content?.parts ?? [])
      .map((part) => part.text ?? "")
      .filter(Boolean)
      .join("\n")
      .trim();

    if (!text) {
      return jsonError(res, 502, result.promptFeedback?.blockReason
        ? "Permintaan diblokir oleh kebijakan keselamatan model."
        : "Gemini tidak mengembalikan teks.");
    }

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      model,
      text,
      finishReason: result.candidates?.[0]?.finishReason ?? null
    });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Permintaan Gemini melewati batas waktu 45 detik."
      : "Koneksi ke Gemini gagal. Periksa konfigurasi server dan coba kembali.";
    jsonError(res, 502, message);
  }
}
