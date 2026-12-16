import test from "node:test";
import assert from "node:assert/strict";
import { MockGeminiProvider, LiveGeminiProvider } from "./gemini-provider.ts";

test("mock Gemini provider returns deterministic provider-free output", async () => {
  const result = await new MockGeminiProvider().generate({ model: "mock-gemini", prompt: "Build a lesson", maxOutputTokens: 100 });
  assert.equal(result.provider, "mock");
  assert.equal(result.tokensUsed, 0);
  assert.equal(JSON.parse(result.text).mock, true);
});
test("live Gemini provider is blocked unless explicitly enabled", async () => {
  const provider = new LiveGeminiProvider(false);
  await assert.rejects(() => provider.generate({ model: "gemini-2.5-flash", prompt: "test", maxOutputTokens: 100 }), /disabled by policy/);
});
test("live Gemini provider validates model, prompt and output budget before transport", async () => {
  const provider = new LiveGeminiProvider(true);
  await assert.rejects(() => provider.generate({ model: "../secret", prompt: "test", maxOutputTokens: 100 }), /Invalid Gemini model/);
  await assert.rejects(() => provider.generate({ model: "gemini-2.5-flash", prompt: "", maxOutputTokens: 100 }), /Prompt is empty/);
  await assert.rejects(() => provider.generate({ model: "gemini-2.5-flash", prompt: "test", maxOutputTokens: 9000 }), /maxOutputTokens/);
});
