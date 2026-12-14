import type { ApiRequest, ApiResponse } from "../../../api/_lib/http.js";
import { fetchGemini, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http.js";
import { resolvePrincipal, stampOwnership } from "../../../api/_lib/authorization.js";
import { persistPrivateAsset } from "../../../api/_lib/assets.js";
import { base64ToBytes, pcmBase64ToWav, wavDurationMs } from "../../../api/_lib/wav.js";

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
  if (!TTS_MODELS.has(model)) return jsonError(res, 400, "Model TTS tidak termasuk allowlist.");
  if (!TTS_VOICES.has(voice)) return jsonError(res, 400, "Voice TTS tidak dikenal.");
  if (style.length > 500) return jsonError(res, 400, "Instruksi gaya suara terlalu panjang.");

  try {
    const response = await fetchGemini("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        input: [{
          type: "user_input",
          content: [{
            type: "text",
            text,
            annotations: [{
              type: "speech_metadata",
              style: style || "Warm, clear, friendly teacher voice. Natural moderate pace. Read the transcript verbatim without summarizing, translating, adding, or omitting words."
            }]
          }]
        }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice }] }
      }),
      signal: AbortSignal.timeout(45000),
      cache: "no-store"
    });

    if (!response.ok) {
      const status = response.status === 429 ? 429 : response.status >= 500 ? 502 : 400;
      console.error("[edu3d][gemini.tts] provider request rejected", { status: response.status, model });
      return jsonError(res, status, response.status === 429
        ? "Layanan audio sedang mencapai batas penggunaan. Coba kembali nanti."
        : "Layanan audio tidak dapat memproses permintaan. Periksa konfigurasi server atau coba kembali.");
    }

    const result = await response.json() as InteractionsResponse;
    const fallback = (result.steps ?? [])
      .filter((step) => step.type === "model_output")
      .flatMap((step) => step.content ?? [])
      .find((part) => part.type === "audio" && part.data);
    const audio = result.output_audio?.data ? result.output_audio : fallback;
    if (!audio?.data) return jsonError(res, 502, "Gemini tidak mengembalikan payload audio.");

    const mimeType = (audio.mime_type ?? audio.mimeType ?? "audio/wav").toLowerCase();
    if (!/^(audio\/wav|audio\/x-wav|audio\/l16|audio\/pcm)$/.test(mimeType)) {
      return jsonError(res, 502, "Format audio Gemini tidak didukung: " + mimeType);
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(audio.data)) {
      return jsonError(res, 502, "Payload audio Gemini bukan base64 yang valid.");
    }
    const raw = base64ToBytes(audio.data);
    const wav = raw.length >= 44 && String.fromCharCode(...raw.subarray(0,4)) === "RIFF"
      ? raw
      : (mimeType.includes("l16") || mimeType.includes("pcm"))
        ? pcmBase64ToWav(audio.data, 24000, 1, 16)
        : null;
    if (!wav) return jsonError(res, 502, "Audio Gemini bukan WAV atau PCM yang didukung.");
    const asset = await persistPrivateAsset(wav, "audio/wav", "edu3d-tts-" + Date.now() + ".wav", stampOwnership({
      source: "gemini-tts",
      model,
      voice,
      durationMs: Math.round(wavDurationMs(wav)),
      textCharacters: text.length
    }, principal));
    res.setHeader("Cache-Control", "no-store");
    res.status(201).json({ asset, mimeType: "audio/wav", model, voice, provider: "gemini" });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Produksi audio melewati batas waktu 45 detik."
      : "Produksi audio atau penyimpanan gagal. Periksa konfigurasi server dan coba kembali.";
    jsonError(res, 502, message);
  }
}
