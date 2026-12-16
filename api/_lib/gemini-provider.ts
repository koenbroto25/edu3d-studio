import { fetchGemini, isSafeModelName } from "./http.js";

export interface GeminiGenerateInput {
  model: string;
  prompt: string;
  systemInstruction?: string;
  maxOutputTokens: number;
}
export interface GeminiGenerateResult { model: string; text: string; tokensUsed: number; provider: "mock" | "gemini"; }
export interface GeminiProvider { generate(input: GeminiGenerateInput, signal?: AbortSignal): Promise<GeminiGenerateResult>; }

export class MockGeminiProvider implements GeminiProvider {
  async generate(input: GeminiGenerateInput): Promise<GeminiGenerateResult> {
    const model = input.model || "mock-gemini";
    return {
      model, provider: "mock", tokensUsed: 0,
      text: JSON.stringify({ mock: true, title: "Edu3D dry-run output", promptLength: input.prompt.length })
    };
  }
}

/** Live provider is unusable unless explicitly enabled by the caller's approval gate. */
export class LiveGeminiProvider implements GeminiProvider {
  private readonly enabled: boolean;
  constructor(enabled: boolean) { this.enabled = enabled; }
  async generate(input: GeminiGenerateInput, signal?: AbortSignal): Promise<GeminiGenerateResult> {
    if (!this.enabled) throw new Error("Live Gemini provider is disabled by policy.");
    if (!isSafeModelName(input.model)) throw new Error("Invalid Gemini model.");
    if (!input.prompt.trim() || input.prompt.length > 20000) throw new Error("Prompt is empty or exceeds the provider limit.");
    if (!Number.isInteger(input.maxOutputTokens) || input.maxOutputTokens < 1 || input.maxOutputTokens > 8192) {
      throw new Error("maxOutputTokens must be between 1 and 8192.");
    }
    const model = input.model.replace(/^models\//, "");
    const response = await fetchGemini(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(input.systemInstruction ? { systemInstruction: { parts: [{ text: input.systemInstruction }] } } : {}),
          contents: [{ role: "user", parts: [{ text: input.prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: input.maxOutputTokens }
        }),
        signal: signal ?? AbortSignal.timeout(60000),
        cache: "no-store"
      }
    );
    if (!response.ok) throw new Error("Gemini request failed with HTTP " + response.status + ".");
    const payload = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: { totalTokenCount?: number };
    };
    const text = (payload.candidates ?? []).flatMap(item => item.content?.parts ?? []).map(part => part.text ?? "").filter(Boolean).join("\n").trim();
    if (!text) throw new Error("Gemini returned an empty response.");
    return { model, text, tokensUsed: Math.max(0, Math.floor(payload.usageMetadata?.totalTokenCount ?? 0)), provider: "gemini" };
  }
}
