# Edu3D Architecture

## Principles

- Edu3D is an independent prototype; existing CADAS repositories are not modified.
- ChatGPT is the orchestration interface; a persistent Edu3D backend will become the source of truth for jobs and assets.
- `scene-manifest.json` is the canonical contract for interactive HTML and video rendering.
- Canva remains the visual typography/asset authoring tool; Three.js owns interactive 3D runtime.
- Gemini credentials stay server-side in Vercel Environment Variables.

## Pipeline target

1. Curriculum and source evidence.
2. Learning design and storyboard.
3. Scene manifest generation.
4. Three.js scene assembly.
5. AI narration through the Gemini TTS adapter.
6. Interactive HTML player generation.
7. MP4 rendering from the same manifest.
8. Academic, visual, audio, accessibility, and mobile QA.
9. YouTube OAuth upload after release approval.
10. Insert a verified YouTube URL into released HTML.

## Backend boundary

- Vercel Node Functions in `api/` provide protected server-side AI endpoints.
- `/api/ai/generate` calls Gemini `generateContent` for text-oriented tasks.
- `/api/ai/tts` adapts the CADAS Voice Studio Gemini Interactions TTS request.
- `/api/health` provides non-sensitive service health.
- `EDU3D_API_TOKEN` protects machine-to-machine calls; it must never be included in frontend bundles.
- `GEMINI_API_KEY` is read only by server functions.

## Planned persistent services

- PostgreSQL: projects, jobs, scene manifests, assets, QA results, and releases.
- Private object storage: source assets, WAV audio, generated HTML, and video artifacts.
- Worker queue: TTS batches, voiceover timeline, rendering, transcoding, thumbnails, and audit.
- Asset registry: checksum, MIME type, duration, ownership, and provenance.
- ChatGPT actions: narrow, permissioned job and asset operations; no secrets in chat or browser.

YouTube URL is only added after upload returns a real video ID and privacy state is verified. The current prototype does not upload videos.
