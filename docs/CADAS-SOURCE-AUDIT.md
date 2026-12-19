# CADAS source archive audit — 19 December 2026

## Input inspected
- Owner-uploaded archive: `cadas-voice-studio-main(1).zip`
- 38 ZIP entries, 32,126 bytes.
- Inspected: README, package manifest, Gemini adapter, model/voice configuration, SRT parser/grouping, text segmentation, WAV helpers, TTS and voiceover routes, tests, and environment example.

## License and reuse decision
- The archive contains no `LICENSE`, `COPYING`, or other explicit license file.
- The README points to external central documentation but does not grant a code reuse license.
- Therefore this repository does not copy the original CADAS source files verbatim or import its Next.js runtime/dependencies. The new Edu3D module is an independent implementation based on the required behavior and documented provider contract. No credentials or environment values from the archive are used.
- Reuse of original CADAS source code can be reconsidered if the rights holder supplies an explicit license or confirms ownership and permission in writing.

## Source behavior findings
- Original CADAS implements authenticated TTS and SRT voiceover routes, cue grouping, WAV merging/timeline composition, PCM wrapping, a mock provider, voice/model configuration, and SHA-256 response metadata.
- Its Gemini adapter uses the Interactions endpoint with `x-goog-api-key`, model, input text annotations, audio response format, and voice configuration.
- Its sample environment defaults to mock and contains placeholder key slots only; no real key was present in the archive.
- The archive's TTS defaults include Gemini 3.8 Flash TTS / Flash-Lite TTS and prebuilt voices such as Charon.

## Edu3D implementation
- `src/server/audio/cadas-generate-local.mjs` is a repository-native, local-only generator using the Gemini Interactions API contract and existing CADAS-compatible SRT/WAV behavior.
- It validates SRT, groups nearby cues, performs bounded sequential generation (maximum three groups), validates PCM 16-bit mono 24 kHz WAV, composes the absolute timeline without truncation, and writes cue WAVs, composed WAV, manifest, and QA report.
- Output path is constrained to `.local/cadas-runs/<run-id>`. The generator has no Blob, Neon, production API, queue, or worker dependency.
- Ambiguous provider timeouts are not retried automatically.
- `.github/workflows/cadas-gemini-smoke.yml` is manually dispatched only and requires an explicit `yes` confirmation. It exposes `GEMINI_API_KEY` only to the one generation step and uploads the local WAV evidence as a short-lived artifact.
- Routine `ci.yml` does not receive the Gemini secret and never makes paid TTS calls.

## Acceptance boundary
The one-shot workflow has been added but has not been dispatched from this session. Therefore no real speech WAV, provider response, cost, or human playback result is claimed yet. The workflow is ready for a single short owner-authorized request. The resulting artifact must be listened to and reviewed before CADAS-07 / RV-04E can be accepted.
