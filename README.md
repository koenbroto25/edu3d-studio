# Edu3D Studio

Edu3D Studio is an AI-assisted production workspace for creating **web experiences, learning content, interactive 3D scenes, and video storyboards** from project briefs and source materials. It is designed as a multi-purpose creator platform, not a subject-specific learning app or a one-file HTML utility.

## Product direction

- **Universal HTML Generator:** websites, landing pages, microsites, portfolios, catalogs, dashboards, documentation, and reports.
- **Learning Content Generator:** lessons, worksheets, quizzes, question banks, learning activities, simulations, and games across subjects, grade levels, curricula, and languages.
- **Three.js Scene Studio:** manifest-driven scenes, primitive geometry, lights, transforms, materials, private GLB imports, and interactive preview.
- **Video Studio:** storyboard shots, duration, scene association, narration, and a future durable MP4 render pipeline.
- **Publishing & integrations:** YouTube OAuth/upload, Canva where supported by approved APIs, AI providers, private storage, and extensible adapters.

A versioned Project Manifest is the canonical source for page content, 3D scenes, storyboard, assets, and output targets.

## Current implementation snapshot

The main branch currently includes:
- React + Vite + TypeScript application with Neon Auth email/password + OTP verification, server-verified JWTs, and database-backed workspace membership checks; the legacy HMAC administrator session remains recovery-only.
- Project Manifest v1 validation, private Blob project persistence, revision history, and an authenticated legacy-job migration endpoint.
- HTML Studio page/section editing, ordering, local draft recovery, undo, sandbox preview, standalone HTML export, and a multi-file static website ZIP exporter.
- Server-side Gemini structured page generation, targeted section regeneration, and a structured learning-artifact generator for lessons, learning activities, and assessment questions. Live provider operation is not assumed from source code alone.
- Manifest-driven Three.js scene rendering, scene editor controls, private GLB asset upload/loading, material and camera controls, and WebGL context status handling.
- Storyboard timeline editing with shot duration, scene association, and narration; generated learning lessons can also be rendered as HTML pages without exposing answer keys.
- Private asset and production-job APIs.

## Verification boundaries

Keep these states separate:
1. **Implemented:** source code exists.
2. **CI verified:** automated tests, typecheck, and build pass.
3. **Browser verified:** actual browser interaction and rendering pass.
4. **Live verified:** real provider/storage operation succeeds with configured credentials.
5. **Deployed:** a production deployment is confirmed.

The current repository CI covers automated tests, TypeScript, and Vite build. A green CI run does not prove live Blob storage, Gemini, GLB runtime, YouTube, Canva, MP4 rendering, or production deployment. The MP4 worker, YouTube OAuth/upload, Canva connection, multi-user workspace, and browser E2E remain release gaps until implemented and independently verified.

## Development

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
```

Keep API keys, session secrets, administrator passwords, OAuth tokens, and storage credentials server-side. Never expose them through VITE_* variables, browser storage, or generated public HTML.

## Hosting and repository

- Repository: https://github.com/koenbroto25/edu3d-studio
- Production source branch: main
- Hosting target: Vercel project edu3d-studio
- Private object storage: Vercel Blob (Singapore)

## Documentation

- [Product & delivery roadmap](docs/ROADMAP.md)
- [CADAS Numeria release proof](docs/CADAS_G04_M01_RELEASE_PROOF.md)
- [Internal release proof ledger](docs/RELEASE_PROOF.md)
- [Patch approval setup and rollback runbook](docs/PATCH_APPROVAL_SETUP.md)
- [Target architecture](docs/ARCHITECTURE.md)
- [AI gateway and integration operations](docs/AI_GATEWAY.md)

Existing CADAS repositories are separate and must remain untouched.

## Trial authentication and authorization

The trial frontend uses the maintained `@neon/auth` SDK for email/password sign-up and sign-in, email OTP verification, and session token retrieval. The API validates Managed Auth JWT signatures against the configured JWKS endpoint and checks the active workspace membership in PostgreSQL before granting workspace access.

### Required environment

Copy `.env.example` to `.env.local` and configure `VITE_NEON_AUTH_URL`, server-only `NEON_AUTH_BASE_URL`, `NEON_AUTH_ISSUER`, `NEON_AUTH_JWKS_URL`, and `DATABASE_URL`. Never expose the database connection string through a `VITE_` variable. `EDU3D_WORKSPACE_ID` defaults to the provisioned trial workspace.

The current API deliberately admits only active `owner` and `admin` memberships. Other roles remain denied until capability-level RBAC is implemented. A verified identity without active membership is not an authenticated workspace administrator. New registrations never receive automatic admin privileges.

The original HMAC administrator login remains a recovery path while Neon Auth acceptance is completed. Legacy resources without workspace ownership remain in the legacy single-admin scope until a separately reviewed, idempotent ownership backfill is completed.

### Trial status

The Neon Auth project and single `main` database branch are provisioned. Browser auth and server JWT/membership enforcement are implemented and locally tested. Live OTP delivery, real user sign-up, actual JWT issuer confirmation, runtime database connectivity, and Super Admin membership bootstrap remain acceptance gates. Do not deploy or promote through Vercel until trial acceptance passes and the owner explicitly approves deployment.
