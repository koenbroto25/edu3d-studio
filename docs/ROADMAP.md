# Roadmap

## P0 — Demonstrator
- [x] React/Vite shell and Three.js scene
- [x] Lesson preview and quiz
- [x] Shared scene manifest example
- [x] Node test runner and API helper tests
- [ ] Browser interaction and accessibility tests

## P0.5 — Protected AI gateway
- [x] Gemini text generation endpoint
- [x] Gemini TTS endpoint
- [x] Google model discovery endpoint
- [x] Server-side token authorization
- [x] Sensitive API token provisioned in Vercel
- [ ] Configure Google Gemini API key
- [ ] Verify live text and TTS requests against the Google project

## P1 — Narration and persistent assets
- [x] Port SRT parsing and cue grouping
- [x] Port transcript splitting
- [x] Port PCM/WAV conversion and timed WAV composition
- [x] Protected SRT-to-voiceover endpoint
- [x] Private Vercel Blob store in Singapore
- [x] Private asset upload/read API and SHA-256 manifests
- [x] Persistent production-job records with conditional updates
- [ ] End-to-end Gemini voiceover test after API key configuration
- [x] Admin login UI and persistent job list UI
- [x] Private asset listing and upload UI (3 MiB JSON upload cap)

## P2 — Learning content pipeline
- [ ] Curriculum evidence schema and source citations
- [x] Scene Manifest JSON editor and structural validator
- [ ] Visual storyboard editor with scene/timeline controls
- [ ] Canva Connect OAuth and import/export
- [ ] Self-contained interactive HTML exporter
- [ ] Mobile and accessibility acceptance

## P3 — Video and release
- [ ] Deploy a separate asynchronous MP4 render worker
- [ ] Audio/subtitle composition in the render worker
- [ ] QA and approval workflow
- [ ] YouTube OAuth and upload
- [ ] Verify uploaded video URL before embedding it into lesson HTML

## P4 — Orchestration
- [x] Durable job state primitive
- [ ] Background queue/worker, retries, and resume
- [x] Single-admin signed browser session with same-origin mutation checks
- [ ] Multi-role permissions for Admin, Editor, Teacher, and Student
- [ ] Audit log and usage metering
- [ ] Rate limiting and quota controls

## Acceptance gates
- Academic source traceability complete.
- HTML and MP4 derive from the same Scene Manifest.
- Audio output is verified and registered in private storage.
- Mobile playback and accessibility checks pass.
- YouTube upload is confirmed before embedding its URL.
- No provider secret appears in browser bundles or student-facing assets.
- CI passes and live integrations pass independent smoke tests.
