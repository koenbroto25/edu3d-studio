# Creative Variation Engine

**Status:** IMPLEMENTED + TESTED  
**Module:** `api/_lib/ai/creative-variation-engine.ts`

## 10 Variation Dimensions
layout, colorTheme, typography, animationStyle, cameraMovement, sceneComposition, narrationStyle, interactionStyle, difficultyLevel, learningApproach.

## Key Design
- **Deterministic seed** (mulberry32 PRNG): same seed → same dimension choices.
- **Seed influences ONLY creative framing** (colors, layout, camera moves) — never learning facts, objectives, or assessment answers.
- **VariationProfile**: seed + dimensions + metadata (dimensionHash, parentSeed, regeneratedDimensions, generatedAt).
- **CreativeHistory**: in-memory per-project store with findDuplicate (similarity threshold) and findDuplicateByHash (catches same-dimensions-different-seed).
- **regenerate()**: surgical — only changes listed dimensions, preserving others from parent. Unchanged assets don't need re-rendering.
- **validateProfile()**: checks every dimension value is in allowed option set + dimensionHash matches re-derived hash.

## Test Coverage
`creative-variation-engine.test.mjs`: 19 tests. All PASS.
