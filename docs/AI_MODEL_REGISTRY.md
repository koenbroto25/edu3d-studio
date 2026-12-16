# AI Model Registry

**Module:** `api/_lib/ai/model-registry.ts`  
**Status:** IMPLEMENTED + TESTED

## Models (4)

| Model ID | Paid | Status | Verification | Max Output Tokens |
|---|---|---|---|---|
| gemini-3.5-flash-lite | No | active | candidate | 8192 |
| gemini-2.5-flash | No | active | verified | 8192 |
| gemini-2.0-flash | No | active | verified | 8192 |
| gemini-2.5-pro | Yes | active | verified | 8192 |

## Key Rule

**No silent paid fallback.** `resolveModel()` enforces:
1. requestedModel must be in task.allowedModels
2. paid models require caller `explicitPaidOptIn=true`
3. deprecated models are rejected
4. when default is unavailable, free fallbacks are tried first; paid fallbacks require opt-in

The default candidate `gemini-3.5-flash-lite` is marked `candidate` (not `verified`) because live API verification requires owner credentials. The orchestrator accepts candidate models as defaults — if the live API rejects the model ID, the caller gets a structured error (never a silent paid fallback).
