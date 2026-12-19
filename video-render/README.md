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
- `npm run test:snapshots`

The acceptance script constructs and validates a canonical manifest with the
pedagogical values 3286, 7003, and 10000, then calls the same pure manifest mapper
used by the application before rendering. It is intentionally separate from
production job dispatch and uses no paid provider or production storage.

All Remotion packages are pinned to the same exact version. The Remotion license
terms must be reviewed for the intended commercial deployment before release.


## RV-03 acceptance fixture

The fixture contains three five-second sequences: 3286 (four place-value columns),
7003 (both internal zero placeholders are visible), and 10000 (five columns). The
snapshot runner renders the first, middle and last frame of every sequence. Exact
text equality is checked between canonical manifest element props and the props
passed into Remotion; it intentionally does not use OCR.


## RV-03 reusable scene acceptance

The RV-03 fixture covers five deterministic visual patterns with three representative prop sets each: place-value table, make-ten/split-and-bridge, array/grouping, number line, and bar chart. CI renders all 15 manifest scenes into one acceptance MP4 and captures first/middle/last frames for every scene (45 PNGs). The snapshot gate asserts exact source element props, checks visible text/number values represented by those props without OCR, and fails unless every required pattern has exactly three fixture cases.

The make-ten contract is an addition bridge decomposition. It validates the identities firstAddend + bridge = target, bridge + remainder = secondAddend, and target + remainder = sum.


## RV-04 audio integration acceptance

The renderer accepts an optional local, pre-composed WAV path as `audioTrackPath`. When supplied, it renders the deterministic video first and then muxes the WAV as an AAC audio stream using FFmpeg; a mux failure fails the render and does not leave a video-only file reported as complete. Audio cue IDs and absolute offsets are derived from the canonical manifest's `audioAssetId`, `startMs` and `durationMs` fields. The isolated acceptance script attaches deterministic synthetic PCM WAV clips to all 15 visual cues, composes one timeline track with the existing WAV helper, and verifies the resulting MP4 with ffprobe. This is local synthetic acceptance only: it does not call Gemini, read/write production Blob storage, or activate the durable worker.

Commands: `npm run render:audio-acceptance` and `npm run verify:audio-acceptance` (FFmpeg/ffprobe must be installed).
