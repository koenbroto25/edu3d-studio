import type { ApiRequest, ApiResponse } from "../../../api/_lib/http";
import { fetchGemini, jsonError, methodNotAllowed, readBody } from "../../../api/_lib/http";
import { resolvePrincipal, stampOwnership } from "../../../api/_lib/authorization";
import { persistPrivateAsset } from "../../../api/_lib/assets";
import { parseSrt, groupSrtCues } from "../../../api/_lib/srt";
import { base64ToBytes, composeTimedWavFiles, pcmBase64ToWav, wavDurationMs } from "../../../api/_lib/wav";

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
  ...[truncated]