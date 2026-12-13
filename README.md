# Edu3D Studio — Independent Prototype

Edu3D is an independent prototype for comparing a Canva + Three.js learning-production workflow with the existing CADAS production workflow. Existing CADAS repositories remain untouched.

## Current implementation

- React + Vite + TypeScript frontend.
- Three.js interactive lesson scene, lesson preview, and quiz.
- Protected Vercel Node APIs for Gemini text and TTS.
- SRT parsing, cue grouping, transcript splitting, PCM/WAV conversion, and absolute timeline composition.
- Private Vercel Blob storage in Singapore with UUID asset paths and SHA-256 manifests.
- Protected asset upload/retrieval endpoints (3 MiB binary limit on JSON uploads to stay below Vercel's 4.5 MB function payload ceiling).
- Durable job records stored as private JSON objects with conditional ETag updates.
- GitHub Actions validation pipeline.

## Run and validate

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
```

Vercel API functions can be run locally with the Vercel CLI and server-only environment variables. Never expose `EDU3D_API_TOKEN`, `GEMINI_API_KEY`, or `BLOB_READ_WRITE_TOKEN` to the browser.

## Vercel

Project: `edu3d-studio`  
Repository: `koenbroto25/edu3d-studio`  
Production branch: `main`  
Private Blob store: `edu3d-private-assets` (Singapore)

## Remaining external dependencies

A Google Gemini API key is still required for live AI/TTS smoke tests. Canva Connect requires app registration and OAuth. MP4 rendering requires a separately deployed worker. YouTube publishing requires OAuth credentials and channel authorization. Browser-facing API access requires a user-session authentication layer; the machine token must remain server-side.

See [docs/AI_GATEWAY.md](docs/AI_GATEWAY.md) and [docs/ROADMAP.md](docs/ROADMAP.md).
