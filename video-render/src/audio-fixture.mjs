import { pcmBase64ToWav } from "../../api/_lib/wav.ts";

export function makeToneWav(durationMs = 800, frequencyHz = 440, sampleRate = 24000) {
  if (!Number.isFinite(durationMs) || durationMs <= 0 || durationMs > 10000) throw new Error("Durasi fixture audio tidak valid.");
  if (!Number.isFinite(frequencyHz) || frequencyHz < 40 || frequencyHz > 4000) throw new Error("Frekuensi fixture audio tidak valid.");
  const samples = Math.floor(durationMs * sampleRate / 1000);
  const pcm = new Uint8Array(samples * 2);
  const view = new DataView(pcm.buffer);
  for (let index = 0; index < samples; index += 1) {
    const envelope = Math.min(1, index / 240, (samples - index) / 240);
    const value = Math.round(Math.sin(2 * Math.PI * frequencyHz * index / sampleRate) * 0.12 * Math.max(0, envelope) * 32767);
    view.setInt16(index * 2, value, true);
  }
  let binary = "";
  for (let index = 0; index < pcm.length; index += 0x8000) {
    binary += String.fromCharCode(...pcm.subarray(index, index + 0x8000));
  }
  return pcmBase64ToWav(btoa(binary), sampleRate, 1, 16);
}
