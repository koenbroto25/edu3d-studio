# CADAS Voice Generator — RV-04D/E acceptance plan

**Date:** 19 December 2026  
**Branch:** main only  
**Purpose:** establish repeatable real spoken narration generation and import into the RV-04 Remotion pipeline.

## Current verified state

- `src/server/ai/tts.ts` exposes authenticated single-text TTS and persists generated WAV bytes through `persistPrivateAsset`.
- `src/server/ai/voiceover.ts` accepts SRT, parses and groups cues, synthesizes groups sequentially, composes a timed WAV, then persists it through private Blob.
- Current voiceover limits: 30,000 SRT characters, at most 60 cues, at most 3 groups, 48-second overall synthesis deadline, and no automatic truncation when generated speech exceeds the subtitle window.
- `api/_lib/wav.ts` composes PCM 16-bit WAV clips. `video-render/src/audio-timeline.mjs` maps local WAV assets to manifest cue IDs and frame offsets.
- RV-04 CI currently proves synthetic-tone WAV composition, MP4 muxing and cue-offset detection. It does **not** prove real spoken narration or CADAS export compatibility.

## Critical provider contract finding

The current TTS adapters call `https://generativelanguage.googleapis.com/v1beta/interactions` with an API-key header and an Interactions-style request body. The current official Gemini 3.8 TTS documentation inspected on 19 December 2026 describes `generateContent` / `streamGenerateContent` with `responseModalities: ["AUDIO"]`, `speechConfig.voiceConfig.voice`, and complete WAV output for unary generation. The official documented REST examples use the Vertex AI `aiplatform.googleapis.com` model endpoint and OAuth bearer authentication.

Therefore, the current adapter request/endpoint/auth combination is **not yet verified against the documented Gemini 3.8 TTS contract**. Do not mark live TTS as working until this mismatch is resolved and tested. Do not silently change provider/authentication semantics or copy credentials from CADAS.

## Required implementation sequence

### CADAS-01 — provider contract
- Select and document the supported provider path: Gemini Developer API if the chosen TTS model is available there, or Vertex AI Gemini TTS with its required project/location/OAuth configuration.
- Keep credentials server-side. Never expose keys/tokens to Vite/browser bundles, logs, generated artifacts, or repository files.
- Add a provider adapter with explicit request/response types, timeout, bounded retry, quota handling, and sanitized errors.
- Validate response MIME/RIFF/WAVE structure, PCM encoding, sample rate, channel count, duration, and non-empty audio bytes.
- Do not assume the same voice identifier guarantees deterministic identical prosody; test voice consistency across multiple generated segments.

### CADAS-02 — repeatable local generation
- Add an isolated local command that reads a supplied SRT or text fixture and writes generated WAV files plus a manifest under a caller-selected local output directory.
- This command must not call `persistPrivateAsset`, Vercel Blob, Neon, production APIs, or the durable worker.
- Support a bounded batch of cue groups, sequential requests by default, a stable model/voice/style configuration, retry only for transient failures, and a run manifest recording model, voice, source cue IDs, source text hashes, durations, output hashes, and timestamps.
- Never retry a non-idempotent paid request automatically after an ambiguous timeout unless the provider response state is known; surface the uncertainty to the operator.
- Provide a dry-run mode that validates SRT, cue grouping and expected request count without calling the provider.

### CADAS-03 — real WAV import
- Use a local/injected asset resolver to map cue IDs to generated WAV files.
- Preserve the canonical manifest cue IDs and absolute timestamps.
- Reject missing, corrupt, unsupported, overlapping, too-short and too-long clips. Never truncate narration silently.
- Normalize only when explicitly specified and testable; preserve source WAV files and hashes.

### CADAS-04 — repeated-generation acceptance
- First live run: one short Indonesian narration, one approved model/voice/style, one provider request, local output only.
- Second run: multiple cue groups from one SRT using the same model/voice/style, local output only.
- Verify every output is valid WAV, duration fits its cue window, cue order and IDs are preserved, and repeated segments sound acceptably consistent on human playback.
- Record request count, response status, latency, file sizes, SHA-256, WAV metadata, and human review outcome. Do not claim deterministic audio byte equality across runs.
- Only after the first two gates pass, run the resulting WAVs through RV-04 Remotion import/mux and verify ffprobe plus decoded cue offsets.

## Safety and operational boundaries

- No Vercel deployment, no production Blob write/read, no Neon mutation, no worker dispatch, no new branch, and no publishing.
- One owner-authorized short provider request is permitted for the initial live test. Further paid/live requests require separate explicit approval after reviewing the first result and expected request count.
- If the needed provider credentials are not available in an isolated test environment, stop and report the missing configuration. Do not attempt to retrieve secrets from GitHub/Vercel or copy them from the CADAS archive.
- The user must provide or approve the narration text. Human playback review is required before accepting spoken narration.

## Acceptance status

| Gate | Status | Evidence |
|---|---|---|
| Existing server TTS/voiceover source | IMPLEMENTED | `src/server/ai/tts.ts`, `src/server/ai/voiceover.ts` |
| Local synthetic WAV → MP4 timeline | CI-VERIFIED | RV-04 exact-head artifact and ffprobe/RMS evidence in roadmap |
| Official Gemini 3.8 provider contract | NOT VERIFIED | Existing endpoint/body/auth differ from current official examples |
| Repeatable local real TTS generator | NOT IMPLEMENTED | No isolated local generator command or test |
| Real CADAS-compatible WAV import | NOT VERIFIED | No real spoken WAV acceptance fixture |
| Human playback acceptance | NOT STARTED | Requires generated local WAV and review |
| RV-05 worker integration | BLOCKED BY AW-01 | Separate hard dependency |

**Current decision:** RV-04 remains engineering-complete for synthetic/local audio synchronization only. Real narration acceptance remains open. Do not upgrade the status based on synthetic tones or the presence of TTS source code.
