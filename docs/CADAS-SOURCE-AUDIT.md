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


## Live Gemini one-shot result — workflow 50498965582 (19 December 2026)

- Manual workflow run: **SUCCESS**, run ID `50498965582`, run number 1, event `workflow_dispatch`, commit `80492bc6aff56000ed4ff0c06dd0b77665408308`. Job `one-shot-tts`: SUCCESS. URL: https://github.com/koenbroto25/edu3d-studio/actions/runs/50498965582.
- Artifact: `cadas-gemini-smoke-50498965582`, artifact ID `17313524800`, 381,813 bytes, downloaded and inspected. Contains `group-001.wav`, `narration.wav`, `manifest.json`, and `qa-report.json`.
- Run metadata: Gemini Interactions, model `gemini-3.8-flash-lite-tts`, voice `Charon`, one Indonesian cue, one group, exactly **one provider request**. No retries were performed.
- Cue WAV: 229,040 bytes, 4.610 s, PCM signed 16-bit little-endian, mono, 24,000 Hz; SHA-256 `30790c6677b75ad7b9c200beaaca99292ba90e51759fc107b7278ba550ed3a2c`.
- Composed WAV: 288,044 bytes, 6.000 s, PCM signed 16-bit little-endian, mono, 24,000 Hz; SHA-256 `84e72189122d159baa1ba48b64d4b5401b4e3ab2c087e87c25eed376e8949d32`. The clip is aligned at 0 ms and the composed file retains the 6-second SRT timeline. Checksums match the manifest.
- Automated QA report: PASS for SRT parsing, RIFF/WAV, PCM format, cue order, no truncation, duration, local-only output and zero production storage writes. ffprobe independently confirms stream metadata. Audio peak measured at -1.3 dBFS and mean at -17.4 dBFS.
- Local mux smoke test: generated a six-second H.264 640x360 30fps + AAC mono 24 kHz MP4 using the exact `narration.wav`; ffprobe confirms both streams and duration 6.000 s. This is a local FFmpeg mux check, **not** a full Remotion manifest render acceptance.
- **Acceptance remains OPEN for human playback.** The QA manifest records `reviewedByHuman: false`. No claim is made about pronunciation, naturalness, or transcript fidelity until a person listens to the audio.
- No Vercel deployment, production Blob/Neon write, durable worker dispatch, or external publishing occurred.


---

## G04 source inventory verification — 20 December 2026

The public source repository saintmi/cadas-video-production, path production/chapters/mathematics/sd, was inspected through its GitHub Contents API. All nine chapter directories exist. Each directory contains chapter.json, raw-materials.md, references.md, and thematic-concept.md. The 27 files referenced by the Edu3D chapter seed are present on the source repository main branch at the time of inspection.

The SHA values below pin the exact three source files referenced by each Edu3D chapter record. This is **file-presence and provenance verification**, not a declaration that every lesson statement has passed an independent teacher/curriculum review.

| Chapter | raw-materials.md | references.md | thematic-concept.md |
|---|---|---|---|
| G04-M01 | fb151efb5d95a5df71c811ce445f7c2c59fe9c1d | b08b510f00f5d7df3ae901f10631e019ed2a8a3b | 92320abd57837ab85ac01ad89ddc651620106df6 |
| G04-M02 | d9e2219f6a1d6de44fcd18aeaf7db6c416d21cfd | 434f09a2ff8a0fa4d4127ab3ff35f2f633e69289 | e2f37dfb2a9601f0ff188f7d38c6597c824d9283 |
| G04-M03 | 3d8ac2ff6ce9c7b63b136ff0a3949dc2ead78101 | eefcba4f1d497b49e4a186686a736b24ecd9fa64 | 2d1ea0e420ef999b10a65257195de117388c9a6d |
| G04-M04 | af4a0aac471c20529aaa6188c9d7e5b95341376a | 00f77f3e5b42cb1812ad772415d0a099e026989e | b23ee300c043380c7c47b4dbc96e3c48760308b7 |
| G04-M05 | f54788747ac204f9fc976a4ccb1dc1b6b30e03c1 | 9d116a32d889e4f9ffc7d4520464f4d03d7bea95 | 7c33ffa2012abd54cb84a7d806d6604ca7bb7d44 |
| G04-M06 | f45638c0e107138c600edd88dcddcc7ba8204029 | 88a637070d59ff3a1464d696ce4a731a3c9ef394 | d8af1e37bdd7655725b05f3254f043e886631002 |
| G04-M07 | 5c529bc5466b1ccde046cf9c226b8a8599ac8bd4 | 40ee80a1c8b5edccc0a039f0b806e4772ddcf642 | a25cf98e1ba1af61c5b07d2a970a25fc62867de1 |
| G04-M08 | c6033507ad96ffedca02b1b0bed9154ba482c721 | 1f7761887a9d62d860b4497e694b448d3c6e0e2e | af6c70393ab39c3e4c327f0340806678a425605f |
| G04-M09 | 25fad29421b7abfc00317eabc3b9a7a2402a1c2b | 5c9e00e5f9596bc018ee6eafff6774d396033ec9 | 8ae729d52d296c6f352c24313f20109f84a197b0 |

Edu3D source confidence remains conservative: G04-M01 and G04-M02 retain crosswalk-verified for their mapping scope; G04-M03 through G04-M09 remain draft-from-mapping. All nine chapter release gates still require source review, academic review, media QA and teacher approval. Source-file presence is not a substitute for those sign-offs.
