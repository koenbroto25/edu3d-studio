# Roadmap

## P0 — Local demonstrator
- [x] React/Vite shell
- [x] Three.js orbit scene
- [x] Sample learning checkpoint
- [x] Shared scene manifest example
- [x] Audio integration placeholder
- [x] API helper unit tests (Node test runner)
- [x] SRT parsing and subtitle cue grouping port
- [x] Transcript splitting utility port
- [ ] Browser interaction and accessibility tests

## P0.5 — Protected AI gateway
- [x] Server-side Gemini text generation endpoint
- [x] Server-side TTS adapter based on CADAS Voice Studio source
- [x] Server-side model discovery endpoint
- [x] Machine-token authorization and request limits
- [x] Environment variable template without credentials
- [ ] Configure encrypted deployment environment variables
- [ ] Verify live Gemini text and TTS calls against the configured project
- [ ] Add shared rate limiting and usage metering

## P1 — Content pipeline
- [ ] Curriculum evidence schema
- [ ] Storyboard editor and scene manifest validator
- [ ] Canva asset import/export contract
- [ ] Port and test WAV parsing, conversion, and timed composition
- [ ] Implement protected SRT-to-voiceover timeline endpoint
- [ ] Export self-contained HTML package

## P2 — Video and release
- [ ] Persistent audio/image asset storage and registry
- [ ] MP4 render worker
- [ ] Audio/subtitle composition
- [ ] QA and approval workflow
- [ ] YouTube OAuth and upload E2E
- [ ] Inject verified YouTube URL into HTML

## P3 — ChatGPT orchestration
- [ ] Persistent backend and job queue
- [ ] Permissioned actions for create/status/approve/release
- [ ] Audit log and retry/resume support

## Acceptance gates
- Academic source traceability complete.
- HTML and MP4 derive from the same manifest.
- Audio output verified and registered in persistent storage.
- Mobile playback and accessibility checks pass.
- YouTube upload confirmed before embedding its URL.
- No provider secret is present in browser bundles, generated HTML, or student-facing assets.
