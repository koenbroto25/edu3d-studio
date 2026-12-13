# Edu3D AI Gateway

## Purpose

The AI Gateway is a server-side boundary between Edu3D orchestration and Google Gemini. It keeps provider credentials out of React, browser storage, generated HTML, and student-facing assets.

## Runtime

The project uses Vite for its browser application and Vercel Node Functions under `api/`. The API functions are separate from the Vite client bundle.

## Environment variables

Configure these in the Edu3D Vercel project (not in GitHub):

- `EDU3D_API_TOKEN`: required machine-to-machine bearer token, minimum 32 characters.
- `GEMINI_API_KEY`: Google AI Studio API key. For compatibility with the imported CADAS configuration, `GOOGLE_API_KEY_1` is accepted as a fallback.
- No actual key or token belongs in `.env`, source control, browser code, or logs.

## Endpoints

### GET /api/health

Returns a minimal service health response. It does not reveal key presence, model configuration, or secrets.


### GET /api/ai/models

Requires the same machine token. Reads the authenticated Google project's available model list and returns model IDs, display names, supported generation methods, and token limits. Use this endpoint to avoid hardcoding a stale text model name. The endpoint does not return the API key.

### POST /api/ai/generate

Requires `Authorization: Bearer <EDU3D_API_TOKEN>` or `x-edu3d-api-token`.

Request:

```json
{
  "model": "MODEL_ID_CONFIGURED_FOR_THE_PROJECT",
  "systemInstruction": "You are an instructional design assistant.",
  "prompt": "Create a grade 6 science lesson outline about the solar system.",
  "temperature": 0.4,
  "maxOutputTokens": 2048
}
```

The model ID is explicit so the backend does not silently bind the project to an outdated model name. The server validates the model identifier format and sends the request to Gemini `generateContent`.

### POST /api/ai/tts

Requires the same machine token.

Request:

```json
{
  "text": "Selamat datang di pembelajaran tata surya.",
  "model": "gemini-3.8-flash-lite-tts",
  "voice": "Charon",
  "style": "Warm, clear teacher narration."
}
```

Returns base64 audio and metadata. The TTS model and voice are allowlisted from the imported CADAS Voice Studio source. Availability must still be verified with the configured Google project before production use.

## Security boundaries

- Both AI endpoints reject requests without the machine token.
- API key is read only inside the server function.
- Prompt and narration payloads have hard character limits.
- Model and voice inputs are validated.
- Responses are marked `Cache-Control: no-store`.
- No automatic key rotation or fallback across multiple Google projects is implemented.
- Serverless in-memory rate limiting is intentionally not claimed. Add Vercel Firewall/rate limits or a persistent shared limiter before opening these endpoints to external callers.
- Use an authenticated backend caller. Never ship `EDU3D_API_TOKEN` to the browser or student HTML.

## Current limitations

- No persistent audio object storage or asset registry yet.
- No job queue, retries, billing ledger, usage metering, or admin model registry.
- TTS response returns audio as base64 JSON; conversion to stored WAV assets belongs to the next asset-storage milestone.
- The imported source's SRT timeline composition and WAV utilities have not yet been ported.
- Real API calls are not verified until a valid key is configured in Vercel and a controlled smoke test succeeds.
