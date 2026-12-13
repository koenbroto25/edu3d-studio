# Edu3D Studio — Independent Prototype

Edu3D is a separate prototype for comparing a Canva + Three.js learning-production workflow with the existing CADAS production workflow. Existing CADAS repositories remain untouched.

## Current prototype scope

- React + Vite + TypeScript frontend.
- Three.js interactive solar-system scene.
- Shared scene manifest for lesson and scene metadata.
- Student lesson preview and knowledge-check quiz.
- Protected Vercel Node API functions under `api/`.
- Initial Gemini AI Gateway endpoints for text generation and TTS, adapted from the uploaded CADAS Voice Studio source.
- Local demo orchestration contract; persistent jobs are not implemented yet.

## Run locally

```bash
npm install
npm run dev
```

The Vite frontend runs independently. To test Vercel API functions locally, use the Vercel CLI and configure the server-only environment variables in an ignored local env file.

## Validate

```bash
npm test
npm run typecheck
npm run build
```

The API helper tests use Node's built-in test runner and do not require a live Gemini key.

## AI Gateway

See [docs/AI_GATEWAY.md](docs/AI_GATEWAY.md).

Required Vercel environment variables:

- `EDU3D_API_TOKEN`: private machine-to-machine token, minimum 32 characters.
- `GEMINI_API_KEY`: Google AI Studio API key. The legacy `GOOGLE_API_KEY_1` name is accepted as a fallback.

Never commit `.env`, `.env.local`, API keys, automation tokens, or Vercel bypass secrets. Never expose the gateway token or provider key to browser code or student HTML.

The TTS endpoint is adapted from the CADAS Voice Studio ZIP. It has not yet been verified against a live Google API project. The TTS model/voice allowlist is source-derived and requires a live smoke test before production use.

## Not production-ready yet

Persistent project/job storage, asset registry/object storage, queue workers, SRT voiceover timeline rendering, Canva ingestion, MP4 rendering, YouTube OAuth upload, admin usage controls, and end-to-end QA are not implemented.
