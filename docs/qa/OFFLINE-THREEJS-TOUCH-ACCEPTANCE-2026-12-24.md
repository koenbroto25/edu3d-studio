# Offline, Three.js and touch acceptance — 24 December 2026

## CI evidence

GitHub Actions CI #2180, exact code SHA `9966aa4eb76e2d8e440a1951d1b82a7a5b5d1869`:
- Browser E2E: 22/22 PASS.
- `e2e/editor-smoke.spec.ts` now exports a portable website ZIP using the actual pinned Three.js runtime, not a test stub.
- The ZIP runtime manifest is checked against byte size and SHA-256 for each bundled runtime file.
- The extracted website and scene viewer are opened from a local static server; the browser records no failed requests and no requests to external origins.
- Chromium software WebGL initializes the bundled scene and renders a visible canvas.
- WebGL context loss and restoration acceptance passes.
- Mobile emulation uses a 390×844 viewport, device scale factor 2, `isMobile=true`, and `hasTouch=true`; a touch event is received and the layout has no horizontal overflow.

## Acceptance disposition

| Area | Result |
|---|---|
| Learner-safe standalone HTML / no answer-key leakage | PASS |
| Portable website ZIP / actual bundled Three.js | PASS |
| Offline local reopen / no external network dependency | PASS |
| Software WebGL scene initialization and canvas | PASS |
| WebGL context restoration | PASS |
| Mobile viewport and touch emulation | PASS |
| Physical Android/iOS GPU WebGL | PENDING — external device acceptance |

CI uses Chromium software WebGL/SwiftShader and browser touch emulation. This is useful repeatable automation but is not equivalent to a physical GPU/device run. No physical Android or iOS device was available in this execution; hardware-specific acceptance must remain pending until evidence from an actual device is attached.

Deployment remains NOT_DEPLOYED.
