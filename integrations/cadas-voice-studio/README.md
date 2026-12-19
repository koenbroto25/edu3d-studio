# CADAS Voice Studio — source reference for Edu3D's internal generator

CADAS Voice Studio is a source/reference implementation to be selectively absorbed into Edu3D Studio. The target is a **repository-native CADAS Voice Generator subsystem**, not a separately deployed application.

## Architecture decision

- Do not run or embed the original Next.js app as a separate runtime.
- Do not call `cadas-voice-studio.vercel.app` or any external CADAS deployment at runtime.
- Port the required provider, text segmentation, SRT, WAV composition, voice configuration, and generation workflow into Edu3D's own modules and UI/API.
- Edu3D owns the full artifact lifecycle: lesson script, SRT, voice/model/style configuration, generated WAV clips, composed narration WAV, run manifest, checksums, QA report, project/revision association, and handoff to Remotion.
- Keep the local/CI acceptance workspace inside the repository's managed workspace. Do not write local acceptance output to production Blob or Neon.
- If production persistence is later enabled, use Edu3D's existing authenticated/private asset boundary. Do not introduce a second storage system, queue, or worker.
- Preserve license/attribution obligations when porting source. Never copy provider keys, `.env`, `.env.local`, automation tokens, or Vercel bypass secrets.

## Existing Edu3D code to reuse and evolve

- `/api/ai/tts` — authenticated single-text TTS adapter in `src/server/ai/tts.ts`.
- `/api/ai/voiceover` — authenticated SRT-to-voiceover adapter in `src/server/ai/voiceover.ts`.
- `api/_lib/srt.ts` — SRT parser/grouping.
- `api/_lib/wav.ts` — PCM WAV validation, duration calculation, and timed composition.
- `video-render/src/audio-timeline.mjs` — canonical manifest cue to injected local WAV mapping.

These are starting components, not proof that the end-to-end subsystem is accepted. Existing server adapters currently persist through private Blob; local acceptance must use an isolated repository workspace instead.

## Provider readiness

The existing adapters call the Gemini Interactions endpoint. Their endpoint, request schema and authentication have not yet been verified against the currently documented Gemini TTS `generateContent` contract. Do not treat source presence as proof of live provider readiness.

## Acceptance

Follow [CADAS Voice Generator acceptance plan](../../docs/CADAS-VOICE-GENERATOR-ACCEPTANCE.md). Acceptance requires the full Edu3D-owned flow:

`lesson text → SRT/cue timeline → repeated TTS generation → WAV clips → composed WAV → cue mapping → Remotion render`

CI must cover deterministic mock generation without paid calls. Actual spoken narration requires an explicitly authorized isolated provider test and human playback review. No separate CADAS deployment, production storage writes, or manual cross-app file transfer may be required.
