# Edu3D AI Gateway and Storage

## Runtime

The browser app is Vite + React + Three.js. Protected Vercel Node Functions live under `api/`. Provider credentials and the machine token must remain server-side.

## Deployment environment

- `EDU3D_API_TOKEN`: required server-to-server token (at least 32 characters). A sensitive Vercel environment variable has been provisioned for all environments.
- `GEMINI_API_KEY`: Google AI Studio key; not yet supplied/configured.
- `BLOB_READ_WRITE_TOKEN`: Vercel automatically provisioned this when the private Blob store was connected to the project.
- Optional legacy fallback: `GOOGLE_API_KEY_1`.

Never put any of these values in Vite-prefixed variables, browser bundles, generated HTML, source control, or logs.

## Protected endpoints

All endpoints below require `Authorization: Bearer <EDU3D_API_TOKEN>` or `x-edu3d-api-token`.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/ai/models` | GET | Read the configured Google project's model catalog |
| `/api/ai/generate` | POST | Generate text with Gemini |
| `/api/ai/tts` | POST | Generate a single narration and persist its WAV asset |
| `/api/ai/voiceover` | POST | Parse SRT, group cues, synthesize narration, compose WAV timeline, persist output |
| `/api/assets` | POST | Store supported media in private Blob storage |
| `/api/assets?id=<uuid>` | GET | Retrieve an asset through the authenticated function |
| `/api/jobs` | POST | Create a durable production job |
| `/api/jobs` | GET | List up to 100 most recently updated job records |
| `/api/jobs?id=<uuid>` | GET | Read one durable job |
| `/api/jobs` | PATCH | Update a job stage/progress with conditional write |

### Voiceover request

```json
{
  "srtText": "1\\n00:00:00,000 --> 00:00:05,000\\nHalo siswa.",
  "model": "gemini-3.8-flash-lite-tts",
  "voice": "Charon"
}
```

The endpoint preserves absolute cue positions and pauses. It refuses overlapping narration or narration that exceeds its subtitle window; it never silently cuts words. To fit the Vercel Hobby function window, one request is limited to three narration groups and 48 seconds of processing time. Longer SRT files must be divided into smaller jobs.

## Private asset storage

The Vercel Blob store `edu3d-private-assets` is private, in Singapore (`sin1`), and connected to this project. Assets are stored with UUID-based paths. A JSON manifest records asset ID, filename, MIME type, size, SHA-256, timestamp, and generation metadata. Reads are authenticated by the function; private Blob URLs are never exposed as public download links.

Allowed upload types: WAV, MP3, PNG, JPEG, WebP, MP4. The generic asset endpoint has a 12 MB request limit.

## Persistent jobs

Job state is stored as private JSON objects with revision numbers. Updates use ETag conditional writes to reject concurrent stale writes. The API supports create, read, list, and update. This is durable job-state storage, not yet a background worker/queue: no asynchronous rendering worker has been deployed.

## Gemini model availability

The TTS model/voice allowlist was taken from the supplied CADAS Voice Studio source. The Google project must confirm that those models are available. No live Gemini request has passed until `GEMINI_API_KEY` is configured and smoke tests are run.

## External integrations not yet active

- Canva Connect: requires an app/client registration and OAuth authorization.
- MP4 rendering: requires a separately deployed rendering worker; Vercel Hobby functions are not used as a long-running video renderer.
- YouTube upload: requires OAuth client credentials and explicit authorization of the publishing channel.
- Browser/admin session authentication: current endpoints are machine-token protected. The machine token is never exposed to the browser. A user-facing session/auth layer must be added before connecting the browser UI directly to these APIs.

## Operational safety

- No secret is sent to the client.
- No unauthenticated asset or job reads.
- No public Blob storage.
- AI endpoints have request limits and execution deadlines.
- Serverless in-memory rate limiting is not claimed; add a shared limiter before allowing broad external access.
- Test and CI results are separate from live provider verification.
