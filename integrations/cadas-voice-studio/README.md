# CADAS Voice Studio adapter source

The CADAS Voice Studio archive is retained as source/reference material. Edu3D does not embed or run the original Next.js app inside its Vite frontend.

## Current Edu3D integration

- `/api/ai/tts` — authenticated single-text TTS adapter in `src/server/ai/tts.ts`.
- `/api/ai/voiceover` — authenticated SRT-to-voiceover adapter in `src/server/ai/voiceover.ts`; parses cue timestamps, groups text, synthesizes each group, composes timed PCM WAV, and stores the result in private Blob.
- `api/_lib/srt.ts` — framework-independent SRT parser/grouping.
- `api/_lib/wav.ts` — PCM WAV validation, duration calculation, and timed composition.
- `video-render/src/audio-timeline.mjs` — maps canonical manifest cue IDs and timestamps to injected local WAV assets for the isolated Remotion renderer.

## Important distinction

The RV-04 CI fixture uses synthetic PCM tones. It verifies WAV composition, MP4 audio muxing and timeline offsets; it is not spoken narration and does not prove that CADAS exports import successfully.

The existing server adapters call the Gemini Interactions endpoint. Their endpoint, request schema and authentication have not yet been verified against the currently documented Gemini 3.8 TTS `generateContent` contract. Do not treat the existence of these adapters as proof of live provider readiness.

## Repeatable real narration acceptance

Follow [CADAS Voice Generator acceptance plan](../../docs/CADAS-VOICE-GENERATOR-ACCEPTANCE.md). It defines the provider-contract correction, isolated local generation (no Blob/Neon/production writes), repeated cue-group generation, WAV validation, manifest cue mapping and human playback gates.

A live provider request must run only in an isolated environment with an explicitly approved test budget. Do not use the production TTS/voiceover endpoint for acceptance because it persists to private Blob.

## Credential hygiene

Never copy `.env`, `.env.local`, provider keys, automation tokens, or Vercel bypass secrets from CADAS into this repository. Keep provider credentials server-side and out of logs, browser bundles and artifacts.
