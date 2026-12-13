# Edu3D Studio

Edu3D Studio is an AI-assisted production studio for generating **HTML/web experiences, learning materials, interactive 3D experiences, and videos** from natural-language briefs and source materials. It is a multi-purpose creator platform—not a subject-specific learning app and not a one-file HTML utility.

## Product direction

- **Universal HTML Generator:** websites, landing pages, microsites, portfolios, catalogs, dashboards, documentation, interactive reports, and web apps.
- **Learning Content Generator:** lessons, worksheets, question banks, quizzes, activities, simulations, vocabulary practice, learning games, and teacher/student experiences across subjects and curricula.
- **Three.js 3D Engine:** manifest-driven scenes, procedural/imported assets, geometry, materials, lighting, cameras, animations, interactions, and responsive optimization.
- **Video Generator:** storyboard-driven video with scene animation, camera movement, narration, audio, subtitles, transitions, and MP4 rendering.
- **Publishing & integrations:** YouTube OAuth/upload, Canva where supported by its APIs, AI providers, private storage, and extensible tool adapters.

One canonical, versioned Project Manifest is intended to drive HTML, 3D, and video outputs so they stay consistent.

## Current repository baseline

The present codebase is an early prototype with:
- React + Vite + TypeScript frontend.
- Basic hardcoded Three.js solar-system demonstration (not a generic manifest-driven engine).
- Sample lesson manifest and structural validation.
- Protected server-side Gemini text/TTS/model routes and bounded WAV voiceover composition.
- Private Blob-backed asset APIs and durable job records.
- Single-administrator session authentication.

Product targets not yet demonstrated as complete include universal HTML compilation/export, generic AI learning-content workflows, visual storyboard/editor, manifest-driven Three.js scene construction, dedicated MP4 render workers, YouTube OAuth/upload, Canva authorization, and multi-role workspaces. See [docs/ROADMAP.md](docs/ROADMAP.md).

## Development

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
```

Keep API keys, session secrets, admin passwords, OAuth refresh tokens, and storage credentials server-side. Never expose them through `VITE_*` variables or generated public assets.

## Hosting and repository

- Repository: [koenbroto25/edu3d-studio](https://github.com/koenbroto25/edu3d-studio)
- Production source branch: `main`
- Hosting: Vercel project `edu3d-studio`
- Private object storage: Vercel Blob (Singapore)

## Documentation

- [Product & delivery roadmap](docs/ROADMAP.md)
- [Target architecture](docs/ARCHITECTURE.md)
- [AI gateway and integration operations](docs/AI_GATEWAY.md)

Existing CADAS repositories are separate and must remain untouched.
