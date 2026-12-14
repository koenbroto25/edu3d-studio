import type { ApiRequest, ApiResponse } from "../../../api/_lib/http.js";
import { fetchGemini, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http.js";
import { resolvePrincipal, stampOwnership } from "../../../api/_lib/authorization.js";
import { persistPrivateAsset } from "../../../api/_lib/assets.js";
import { parseSrt, groupSrtCues } from "../../../api/_lib/srt.js";
import { base64ToBytes, composeTimedWavFiles, pcmBase64ToWav, wavDurationMs } from "../../../api/_lib/wav.js";

const MODELS = new Set(["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"]);
const VOICES = new Set(["Kore","Zephyr","Puck","Charon","Fenrir","Leda","Orus","Aoede","Callirrhoe","Autonoe","Enceladus","Iapetus","Umbriel","Algieba","Despina","Erinome","Algenib","Rasalgethi","Laomedeia","Achernar","Alnilam","Schedar","Gacrux","Pulcherrima","Achird","Zubenelgenubi","Vindemiatrix","Sadachbia","Sadaltager","Sulafat"]);

type AudioPart = { type?: string; data?: string; mime_type?: string; mimeType?: string };
type InteractionsResponse = { output_audio?: AudioPart; steps?: Array<{ type?: string; content?: AudioPart[] }> };

async function synthesize(text: string, model: string, voice: string, deadline: number): Promise<Uint8Array> {
  const remaining = deadline - Date.now();
  if (remaining < 1500) throw new Error("Batas waktu produksi voiceover hampir habis. Pecah job menjadi bagian lebih kecil.");
  const response = await fetchGemini("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      input: [{ type: "user_input", content: [{ type: "text", text,
        annotations: [{ type: "speech_metadata", style: "Warm, clear, friendly teacher voice. Natural moderate pace. Read the transcript verbatim without summarizing, translating, adding, or omitting words." }]
      }] }],
      response_format: { type: "audio" },
      generation_config: { speech_config: [{ voice }] }
    }),
    signal: AbortSignal.timeout(Math.min(20000, remaining - 500)),
    cache: "no-store"
  });
  if (!response.ok) {
    console.error("[edu3d][gemini.voiceover] provider request rejected", { status: response.status, model });
    throw new Error(response.status === 429
      ? "Layanan audio sedang mencapai batas penggunaan."
      : "Layanan audio tidak dapat memproses permintaan.");
  }
  const result = await response.json() as InteractionsResponse;
  const fallback = (result.steps ?? []).filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? []).find((part) => part.type === "audio" && part.data);
  const audio = result.output_audio?.data ? result.output_audio : fallback;
  if (!audio?.data) throw new Error("Gemini tidak mengembalikan payload audio.");
  const mime = (audio.mime_type ?? audio.mimeType ?? "").toLowerCase();
  const raw = base64ToBytes(audio.data);
  if (raw.length >= 44 && String.fromCharCode(...raw.subarray(0,4)) === "RIFF") return raw;
  if (mime.includes("l16") || mime.includes("pcm")) return pcmBase64ToWav(audio.data, 24000, 1, 16);
  throw new Error("Format audio Gemini tidak dikenali (" + (mime || "unknown") + ").");
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  const principal = await resolvePrincipal(req);
  if (!principal) return jsonError(res, 401, "Unauthorized.");
  const body = readBody(req);
  if (!body) return jsonError(res, 400, "Request body harus berupa JSON object.");
  const srtText = typeof body.srtText === "string" ? body.srtText : "";
  const model = typeof body.model === "string" ? body.model : "gemini-3.8-flash-lite-tts";
  const voice = typeof body.voice === "string" ? body.voice : "Charon";
  if (!srtText.trim()) return jsonError(res, 400, "Isi subtitle SRT belum diberikan.");
  if (srtText.length > 30000) return jsonError(res, 413, "File SRT terlalu panjang.");
  if (!MODELS.has(model)) return jsonError(res, 400, "Model TTS tidak didukung.");
  if (!VOICES.has(voice)) return jsonError(res, 400, "Voice TTS tidak dikenal.");

  let cues;
  try { cues = parseSrt(srtText); } catch (error) {
    return jsonError(res, 400, error instanceof Error ? error.message : "SRT tidak valid.");
  }
  if (cues.length > 60) return jsonError(res, 413, "Maksimal 60 cue untuk satu job.");
  const groups = groupSrtCues(cues, 8000);
  if (groups.length > 3) return jsonError(res, 413, "SRT menghasilkan lebih dari 3 blok narasi. Pecah menjadi beberapa job agar aman dari batas waktu server.");
  const deadline = Date.now() + 48000;
  const clips: Array<{ startMs: number; wav: Uint8Array }> = [];
  try {
    for (const group of groups) {
      const wav = await synthesize(group.text, model, voice, deadline);
      const duration = wavDurationMs(wav);
      const available = group.endMs - group.startMs - 150;
      if (duration > available) {
        return jsonError(res, 422, "Narasi pada blok " + group.startMs + "–" + group.endMs + " ms lebih panjang dari ruang subtitle. Audio tidak dipotong otomatis.");
      }
      clips.push({ startMs: group.startMs, wav });
    }
    const totalDurationMs = cues[cues.length - 1].endMs;
    const wav = composeTimedWavFiles(clips, totalDurationMs);
    const asset = await persistPrivateAsset(wav, "audio/wav", "edu3d-voiceover-" + Date.now() + ".wav", stampOwnership({
      source: "gemini-srt-voiceover",
      model, voice, cueCount: cues.length, groupCount: groups.length, durationMs: totalDurationMs
    }, principal));
    res.setHeader("Cache-Control", "no-store");
    res.status(201).json({
      asset,
      provider: "gemini",
      model,
      voice,
      cueCount: cues.length,
      groupCount: groups.length,
      durationMs: totalDurationMs
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Produksi voiceover gagal.";
    // Include "batas penggunaan" so the sanitized Indonesian rate-limit message
    // is correctly classified as 429 rather than falling through to 502.
    return jsonError(res, /429|RESOURCE_EXHAUSTED|rate.?limit|quota|batas penggunaan/i.test(message) ? 429 : 502, message);
  }
}
