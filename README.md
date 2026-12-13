# Edu3D Studio — Independent Prototype

Edu3D is an independent prototype for comparing a Canva + Three.js learning-production workflow with the existing CADAS production workflow. Existing CADAS repositories remain untouched.

## Current implementation

- React + Vite + TypeScript frontend.
- Three.js interactive lesson scene, lesson preview, and quiz.
- Signed single-administrator browser login using an HttpOnly, Secure, SameSite=Strict cookie.
- Frontend production-job creation and job history connected to protected server APIs.
- Private asset library with upload/list/download and a 3 MiB JSON upload cap.
- Editable Scene Manifest JSON with structural validation before a job is created.
- Protected Vercel Node APIs for Gemini text and TTS.
- SRT parsing, cue grouping, transcript splitting, PCM/WAV conversion, and absolute timeline composition.
- Private Vercel Blob storage in Singapore with UUID asset paths and SHA-256 manifests.
- Protected asset upload/retrieval endpoints (3 MiB binary limit on JSON uploads to stay below Vercel's 4.5 MB function payload ceiling).
- Durable job records stored as private JSON objects with conditional ETag updates and cursor pagination.
- GitHub Actions validation pipeline.

## Run and validate

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
```

Vercel API functions can be run locally with the Vercel CLI and server-only environment variables. Never expose `EDU3D_API_TOKEN`, `EDU3D_SESSION_SECRET`, `EDU3D_ADMIN_PASSWORD`, all `GOOGLE_API_KEY_*` variables, or `BLOB_READ_WRITE_TOKEN` to the browser.

## Vercel

Project: `edu3d-studio`  
Repository: `koenbroto25/edu3d-studio`  
Production branch: `main`  
Private Blob store: `edu3d-private-assets` (Singapore)

## Remaining external dependencies and product work

- Set a unique `EDU3D_ADMIN_PASSWORD` (at least 16 characters) in Vercel to enable administrator login. The session signing secret is provisioned separately.
- At least one valid `GOOGLE_API_KEY_*` value is required. The server discovers all numbered keys and rotates/fails over across them for authentication, quota, and transient provider failures. Live text/TTS smoke tests are still required before claiming AI integration is operational.
- Multi-role permissions, visual storyboard timeline editor, and a standalone interactive HTML exporter remain to be implemented.
- Canva Connect requires app registration and OAuth.
- MP4 rendering requires a separately deployed worker.
- YouTube publishing requires OAuth credentials and explicit channel authorization.

See [docs/AI_GATEWAY.md](docs/AI_GATEWAY.md) and [docs/ROADMAP.md](docs/ROADMAP.md).
