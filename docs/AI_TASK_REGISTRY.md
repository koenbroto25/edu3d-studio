# AI Task Registry

**Module:** `api/_lib/ai/task-registry.ts`  
**Status:** IMPLEMENTED + TESTED

## Tasks (11)

| Task ID | Default Model | Output | Cache |
|---|---|---|---|
| lesson.generate | gemini-3.5-flash-lite | LearningArtifact | SHORT_CACHE |
| lesson.rewrite | gemini-3.5-flash-lite | { content } | NO_CACHE |
| brief.classify | gemini-3.5-flash-lite | { kind, confidence } | SHORT_CACHE |
| storyboard.generate | gemini-3.5-flash-lite | Shot[] | NO_CACHE |
| scene.generate | gemini-3.5-flash-lite | SceneDescription | NO_CACHE |
| html.structure.generate | gemini-3.5-flash-lite | { pages[] } | NO_CACHE |
| assessment.generate | gemini-3.5-flash-lite | Question[] | NO_CACHE |
| subtitle.generate | gemini-3.5-flash-lite | Cue[] | NO_CACHE |
| translation.generate | gemini-3.5-flash-lite | { segments[] } | NO_CACHE |
| video.shotplan.generate | gemini-3.5-flash-lite | Shot[] | NO_CACHE |
| content.review | gemini-3.5-flash-lite | { verdict, findings[] } | NO_CACHE |

Every task also pins: capabilities, input/output SchemaContract, allowedModels, allowedFallbackModels (strict subset), promptId+version, maxInputBytes, maxOutputTokens, timeoutMs, retryPolicy, quotaClass, costClass, paidModelRequiresExplicitOptIn.
