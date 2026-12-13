# Edu3D Studio — Prototype

Independent prototype for comparing Edu3D with CADAS. Existing CADAS repositories remain untouched.

## Current prototype scope
- React + Vite + TypeScript
- Three.js interactive solar-system scene
- Shared scene manifest for lesson and scene metadata
- Student lesson preview and knowledge-check quiz
- Audio integration placeholder for the CADAS Voice Studio source ZIP
- Local demo orchestration contract (not yet connected to persistent backend or ChatGPT actions)

## Run locally
```bash
npm install
npm run dev
``

## Validate
```bash
npm run typecheck
npm run build
``

## Audio integration
Place the reviewed CADAS Voice Studio source under `integrations/cadas-voice-studio/`. Audit dependencies, license, runtime, endpoints, and security first. Never commit secrets, tokens, API keys, or `.env` files.

## Not production-ready yet
Authentication, persistent job storage, worker queue, Canva ingestion, MP4 rendering, YouTube OAuth upload, and automated QA are not implemented.
