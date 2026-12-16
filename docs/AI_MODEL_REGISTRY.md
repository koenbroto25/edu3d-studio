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

The default candidate `gemini-3.5-flash-lite` is marked `candidate` (not `verified`) because live API verification requires owner credentials. The resolver never selects an unverified candidate implicitly and rejects it when explicitly requested until a successful live `/models` verification marks it `verified`. While the candidate remains unverified, the task registry selects the verified free fallback `gemini-2.5-flash`; no paid model is selected silently.
