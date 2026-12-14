import type { ApiRequest, ApiResponse } from "../../../api/_lib/http";
import { fetchGemini, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http";
import { resolvePrincipal, stampOwnership } from "../../../api/_lib/authorization";
import { persistPrivateAsset } from "../../../api/_lib/assets";
import { base64ToBytes, pcmBase64ToWav, wavDurationMs } from "../../../api/_lib/wav";

const TTS_MODELS = new Set(["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"]);
const TTS_VOICES = new Set([
  "Kore", "Zephyr", "Puck", "Charon", "Fenrir", "Leda", "Orus", "Aoede",
  "Callirrhoe", "Autonoe", "Enceladus", "Iapetus", "Umbriel", "Algieba",
  "Despina", "Erinome", "Algenib", "Rasalgethi", "Laomedeia", "Achernar",
  "Alnilam", "Schedar", "Gacrux", "Pulcherrima", "Achird", "Zubenelgenubi",
  "Vindemiatrix", "Sadachbia", "Sadaltager", "Sulafat"
]);

type AudioPart = { type?: string; data?: string; mime_type?: string; mimeType?: string };
type InteractionsResponse = {
  output_audio?: AudioPart;
  steps?: Array<{ type?: string; content?: AudioPart[] }>;
};

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const body = readBody(req);
  if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const model = typeof body.model === "string" ? body.model : "gemini-3.8-flash-lite-tts";
  const voice = typeof body.voice === "string" ? body.voice : "Charon";
  const style = typeof body.style === "string" ? body.style.trim() : "";
  if (!text) return jsonError(res, 400, "Naskah narasi wajib diisi.");
  if (text.length > 12000) return jsonError(res, 413, "Naskah melewati batas 12.000 karakter.");
  if (!TTS_MODELS.has(model)) return jsonError(res, 400, "Model TT...[truncated]