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

Product completion and curriculum-content approval are separate tracks. Initial learning materials are pilot/work-in-progress content; M03/M09/Q07 and item-level academic review continue after product completion and do not block the application release. The application must provide functioning human review, versioning, approval, audit, and publication controls, and must prevent unapproved content from being published to learners. A green CI run does not prove live Blob storage, Gemini, GLB runtime, YouTube, Canva, MP4 rendering, or production deployment.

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


## PRODUCT-FIRST RELEASE POLICY — 23 December 2026

**Authority:** this policy is the current product-release decision and supersedes older roadmap, status, acceptance, and release-report wording that treats unfinished academic-content review as a product-release blocker.

### Decision

Edu3D Studio is finalized as a product independently of whether every lesson, question, answer key, or curriculum crosswalk has already received final human academic approval. The immediate objective is to finish the application and its operational workflows first. Initial curriculum/material records are pilot or working content used to exercise the application; they are not represented as a complete, fully approved student curriculum.

### Two independent completion tracks

1. **Product completion (release track):** application capabilities, role-based workflows, authentication/authorization, project and workspace lifecycle, content authoring and revision, human review/approval, publication controls, learner-safe delivery, 3D/media workflows, reliability, security, accessibility, and exact-head engineering evidence. Product gates are judged against observable product acceptance criteria.
2. **Content assurance (continuous operations track):** source crosswalks, curriculum interpretation, item-level correctness, distractor quality, answer keys, lesson completeness, and human academic sign-off. These may continue after product completion and may receive new items indefinitely.

### Release-gate rules

- M03 scope reconciliation, M09 integration mapping, M07 Q07 review, the 21 alignment review signals, and item-level review of the nine G04 chapters are CONTENT BACKLOG, not product-release blockers.
- Preserve their honest content states (DRAFT, REVIEW_REQUIRED, HOLD, UNVERIFIED, or equivalent). Do not silently promote unreviewed content to approved.
- A content record that is not approved must not be published to learners where approval is required. The application must enforce and visibly communicate this state.
- The human-review lifecycle itself is a product requirement: draft/submission, reviewer assignment or queue, comments, requested changes, resubmission, approval/rejection, version history, audit trail, and controlled publication/unpublication must work according to the product's role model.
- A new or revised content item needing review after launch does not reopen product finalization. It remains an ordinary content-operations task.
- A defect in the application's review, permission, versioning, audit, or publication controls remains a product defect and can block product acceptance. A factual or pedagogical defect confined to an individual content item does not.
- Do not mark academic content as verified merely to obtain a green release scorecard. Product readiness and content approval must be reported separately.

### Required product acceptance

The product track must demonstrate end-to-end workflows for Admin and other supported roles: sign-in and access control; user/role/workspace management; project creation, save, reopen and recovery; content create/edit/version/review/approval; source and asset management; learner-safe publication and access; HTML/3D/video creation and export; progress/data isolation where applicable; error handling; and security/privacy controls. Automated CI is necessary evidence, not a substitute for product workflows that have not actually been exercised.

### Reporting vocabulary

Report three independent statuses:
- PRODUCT: IN_PROGRESS, ACCEPTANCE_PENDING, or FINAL based only on product criteria.
- CONTENT: CONTINUOUS_REVIEW with per-item approval states; never use this to downgrade a finalized product.
- DEPLOYMENT: NOT_DEPLOYED until a separately authorized deployment is actually completed and verified.

A technical CI scorecard such as TECHNICAL-READY is engineering evidence, not by itself a declaration that the complete product has passed every user-facing acceptance journey. Conversely, incomplete content review is not evidence that the product is unfinished.

### Execution priority

1. Close product-critical implementation and acceptance gaps.
2. Verify the review/approval/publication lifecycle and prevent unapproved material from reaching learners.
3. Run regression and exact-HEAD CI on the final documentation/code SHA.
4. Update roadmap, status matrix, master implementation plan, release report, architecture and QA contracts consistently.
5. Continue M03/M09/Q07 and other academic reviews as post-product content operations.

No deployment, production data/storage mutation, live worker activation, paid provider call, OAuth publication, or external publishing is authorized by this policy. Deployment remains a separate explicit decision.