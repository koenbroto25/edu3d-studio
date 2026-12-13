# CADAS Voice Studio adapter source

The uploaded CADAS Voice Studio archive was reviewed as source material. Edu3D does not run the original Next.js application inside its Vite frontend.

The first server-side adapter is implemented at:

- `/api/ai/tts` — protected Gemini TTS endpoint
- `/api/_lib/http.ts` — shared server authentication and request helpers

The original WAV/SRT utilities are not copied wholesale yet. They should be ported as framework-independent modules when the persistent asset registry and voiceover timeline worker are implemented.

Never copy `.env`, `.env.local`, provider keys, automation tokens, or Vercel bypass secrets from CADAS into this repository.
