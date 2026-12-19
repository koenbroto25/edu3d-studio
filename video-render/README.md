# Edu3D Remotion renderer

This is an isolated Node.js rendering project. Remotion and its media dependencies
must not be imported by the Vite/browser application or by Vercel API functions.

## Boundary

- The application/domain layer validates the canonical Project Manifest and maps it
  through `manifestToRenderScenes()`.
- The render package accepts only the resulting `VideoRenderRequest` contract.
- `remotion-render-adapter.mjs` implements the Node-only concrete adapter.
- `renderer.mjs` bundles the Remotion composition and renders H.264 MP4 on a
  dedicated Node.js host.
- A future durable worker may invoke this package after AW-01 worker identity and
  lease/fencing acceptance. This package does not dispatch jobs, authenticate
  workers, write to production storage, or run automatically in Vercel Functions.

## Commands

From this directory:

- `npm install --no-audit --no-fund`
- `npm test`
- `npm run typecheck`
- `npm run build`
- `npx remotion browser ensure`
- `npm run render:acceptance`

The acceptance script constructs and validates a canonical manifest with the
pedagogical values 3286, 7003, and 10000, then calls the same pure manifest mapper
used by the application before rendering. It is intentionally separate from
production job dispatch and uses no paid provider or production storage.

All Remotion packages are pinned to the same exact version. The Remotion license
terms must be reviewed for the intended commercial deployment before release.
