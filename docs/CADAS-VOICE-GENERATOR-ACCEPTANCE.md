# CADAS Voice Generator — internal Edu3D subsystem and RV-04D/E acceptance plan

**Date:** 19 December 2026  
**Branch:** main only  
**Purpose:** establish repeatable real spoken narration generation and import into the RV-04 Remotion pipeline.

## Owner architecture decision — internal subsystem

CADAS Voice Generator is to be integrated as a first-party subsystem inside this Edu3D repository. It is not a separately deployed application, external service dependency, or manually operated companion app. Port the required CADAS capabilities and reusable logic; do not embed or run the original Next.js application.

All lifecycle artifacts must be owned and managed by Edu3D:
- source lesson text/script and cue metadata;
- generated or imported SRT;
- voice/model/style configuration and generation run manifest;
- generated WAV clips and composed narration WAV;
- validation reports, hashes, and import mapping to canonical manifest cue IDs;
- rendered output references and QA evidence.

Use a repository-owned audio workspace/artifact contract with explicit local development and CI paths. Production persistence, if later required, must use Edu3D's existing authenticated/private asset boundary; it must not introduce a second storage system, queue, or worker. The local/CI acceptance path must never write to production Blob or Neon.

The subsystem should expose reusable internal modules and UI/API entry points in Edu3D. The original CADAS UI/framework may be used as a reference, but its Next.js runtime, deployment, and external URL must not be runtime dependencies. Port SRT/WAV/TTS logic after source review, retaining attribution/license obligations and removing all CADAS-specific secrets/configuration.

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

### CADAS-00 — repository-native subsystem boundary
- Define an Edu3D-owned module boundary (for example `src/server/audio/` plus the existing UI/API integration points) and a repository-owned artifact layout for scripts, SRT, WAV, manifests, and QA reports.
- Port only required CADAS logic into this repository after reviewing the source archive; do not depend on a separate CADAS deployment or runtime.
- Make local generation and CI acceptance operate entirely within this repository's workspace. Keep production persistence behind the existing Edu3D private asset API.
- Add tests proving that generated SRT/WAV/manifests remain associated with the same project and manifest revision and that temporary/local acceptance does not invoke production storage.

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
| Existing server TTS/voiceover source | IMPLEMENTED — NOT PROVIDER-VERIFIED | `src/server/ai/tts.ts`, `src/server/ai/voiceover.ts`; currently writes private Blob |
| Local synthetic WAV → MP4 timeline | CI-VERIFIED | RV-04 exact-head artifact and ffprobe/RMS evidence in roadmap |
| CADAS source-parity / provider contract | IN PROGRESS | Original archive/license still requires direct inspection; existing Edu3D endpoint remains unverified |
| Project/revision-bound dry-run planner | IMPLEMENTED — CI PENDING | `src/server/audio/cadas-generator.ts`; stable cue IDs and source hashes |
| Local WAV artifact workspace | NOT IMPLEMENTED | Dry-run JSON exists; WAV writer and local resolver integration pending |
| Human playback acceptance | NOT STARTED | Requires isolated generated spoken WAV and review |
| RV-05 worker integration | BLOCKED BY AW-01 | Separate hard dependency |

**Current decision:** RV-04 remains engineering-complete for synthetic/local audio synchronization only. Real narration acceptance remains open. Do not upgrade the status based on synthetic tones or the presence of TTS source code.


## Repository-native acceptance criteria

The subsystem is not accepted until all of the following are demonstrated:
1. A user can create or provide lesson narration text inside Edu3D.
2. Edu3D can create/validate SRT cues and retain cue IDs/timestamps.
3. The internal generator can produce repeated voice segments using one approved voice/model/style configuration.
4. WAV clips and the composed narration WAV are created in Edu3D's managed artifact workspace and are addressable by project/revision metadata.
5. A project can preview/review the audio and regenerate a selected cue/group without losing unrelated cue mappings.
6. The same artifacts can be passed directly to RV-04's local/injected WAV resolver without manual export/import between applications.
7. CI can run deterministic mock tests without paid provider calls; a separate explicitly authorized live-provider acceptance verifies actual speech and human playback.
8. No runtime call to the old CADAS deployment, no second queue/storage system, no production writes during local acceptance, and no secrets committed to Git.

**Architecture acceptance:** CADAS is considered successfully absorbed only when Edu3D owns the full SRT → TTS → WAV → cue mapping → Remotion handoff lifecycle. Merely retaining an adapter that calls an external CADAS app is not sufficient.


## Implementation update — 19 December 2026

The first Edu3D-native CADAS subsystem foundation is now present:
- `src/server/audio/cadas-generator.ts`: validates an SRT input and profile, binds stable cue IDs to a project/revision, computes SHA-256 hashes, groups cues and returns a provider-free run plan.
- `src/server/audio/cadas-dry-run.mjs`: local CLI writes a plan JSON to a caller-selected path using exclusive-create semantics; it makes no provider request and performs no production storage write.
- `src/server/audio/cadas-generator.test.mjs`: covers project/revision binding, stable cue order/hashes, malformed SRT, profile validation and timestamp validation.
- Root test script now includes the new subsystem tests.

This is a **foundation, not a completed voice generator**. Actual CADAS source parity, local WAV writing, provider synthesis, clip regeneration, UI and Remotion hand-off remain open. The original ZIP and its license must be inspected before a faithful port is claimed.


## CADAS credential readiness checkpoint — 19 December 2026

- Owner-provided GitHub repository-settings screenshot shows a repository secret named `GEMINI_API_KEY` listed as recently updated. This verifies the **secret name is configured in repository settings**, but does not reveal or validate its value, prove workflow access, prove provider quota/model access, or establish successful TTS generation.
- The secret value was not read, requested, printed, copied, or added to source control. It must be injected only into a dedicated, manually dispatched live-test job after the provider adapter and local artifact path are implemented and reviewed.
- The normal `ci.yml` workflow must remain free of this secret. No live TTS request is triggered by push, pull request, or routine regression CI. The live acceptance remains limited to the one owner-authorized short test; additional paid requests require separate approval.
- Current main observed during this checkpoint: `b1b379e7291df016485622ad6a604bb59aa2bdf1`. The original CADAS ZIP is present in the repository, but this GitHub file-access path returned it as base64 text and did not provide a verified extraction of its internal source/license. Therefore CADAS-00 is still blocked on direct archive inspection; no source-parity port or live provider workflow is claimed in this checkpoint.
- No workflow was dispatched, no Gemini request was made, no production storage/database write occurred, and no Vercel deployment was performed.


## Implementation update — source archive and local generator — 19 December 2026

The owner-uploaded ZIP was inspected (38 entries). No explicit LICENSE/COPYING file was included, so the original implementation was not copied verbatim and its separate Next.js runtime was not imported. Edu3D now has an independent native implementation based on the observed functional behavior and documented Gemini Interactions API contract:
- `src/server/audio/cadas-generate-local.mjs`: local SRT parsing/grouping, Gemini request, strict WAV validation, timeline composition, cue-group WAV export, manifest/checksums and QA report.
- `fixtures/cadas/gemini-smoke.srt`: one short Indonesian smoke fixture.
- `.github/workflows/cadas-gemini-smoke.yml`: manual-only, explicit confirmation, one fixed short run, secret passed only to the generation step, seven-day artifact retention.
- `src/server/audio/cadas-generate-local.test.mjs`: fail-closed when no key is present and rejects output paths outside the local workspace.
- `docs/CADAS-SOURCE-AUDIT.md`: archive/license and implementation decision.

All generated files are written under `.local/cadas-runs/<run-id>`; no production Blob, Neon, queue, worker, or Vercel endpoint is used. The generator does not retry ambiguous paid requests and does not truncate speech to fit an SRT cue.

**Live speech limitation:** the manual workflow has not been dispatched in this session because the connected GitHub interface does not expose a workflow-dispatch action. The repository secret value is intentionally inaccessible. Thus real WAV generation and playback review remain NOT VERIFIED; no live TTS success is claimed. The one-shot workflow is ready for manual execution on main.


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


## Real CADAS WAV → Remotion visual integration — 20 December 2026

The owner confirmed that the Gemini cue WAV and composed narration WAV are valid. The prior MP4 contained audio only because it was deliberately generated as an FFmpeg mux smoke test, not from a Remotion composition; it was not a production video acceptance artifact.

Edu3D now has a dedicated Remotion integration slice that consumes the already-generated WAV artifact and pairs it with one deterministic place-value scene from the canonical ProjectManifest. It validates the manifest, binds the audio asset to a six-second cue, renders through the existing Remotion adapter, and checks that the final MP4 contains H.264 video plus AAC narration with matching duration, decodable non-silent audio, and an extractable frame.

Manual workflow: `.github/workflows/cadas-real-voice-remotion.yml`, source run ID `50498965582`. It downloads the existing WAV artifact; it does not call Gemini or receive the API secret. Exact-head CI and manual workflow execution remain pending. This is a one-scene integration proof, not full multi-cue lesson acceptance or RV-05 worker/release acceptance.


## Remotion real-voice workflow result — 20 December 2026

Workflow 50515586449 completed SUCCESS on source commit `87f6808ad9f6d3aad8fd849bc0274292026e635d`. All render and verifier steps passed. Artifact ID: `17320358621`.

The resulting MP4 is a real Remotion visual scene plus the previously owner-reviewed Gemini narration, not an audio-only MP4. FFprobe confirms H.264 1920×1080 at 30fps for 6.000s and AAC mono 24kHz for 6.000s; both start at zero. Source/composed narration hash: `84e72189122d159baa1ba48b64d4b5401b4e3ab2c087e87c25eed376e8949d32`. MP4 SHA-256: `e12fc8418b6fd43c9b8cc70a56548a85713e82a6fbb008930422590bc238e337`. The 2-second frame was extracted and visually inspected; the correct place-value title, column labels and digits appear. The render made no additional Gemini request and no production storage writes.

This verifies one scene/one cue. Full multi-cue/multi-scene lesson acceptance and human final MP4 sign-off remain open. RV-05 is still blocked by AW-01.
