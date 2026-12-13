# Edu3D AI Gateway and Storage

## Runtime

The browser app is Vite + React + Three.js. Protected Vercel Node Functions live under `api/`. Provider credentials and the machine token must remain server-side.

## Deployment environment

- `EDU3D_API_TOKEN`: required server-to-server token (at least 32 characters). A sensitive Vercel environment variable is provisioned for Production, Preview, and Development.
- `GEMINI_API_KEY`: preferred Google AI Studio key name.
- `GOOGLE_API_KEY_1`: optional legacy fallback read by the server when `GEMINI_API_KEY` is absent. Vercel's environment inventory contains a sensitive Production entry with this name; its value was not read or exposed during the audit.
- `BLOB_READ_WRITE_TOKEN`: Vercel-managed token for the connected private Blob store.

Never put any of these values in Vite-prefixed variables, browser bundles, generated HTML, source control, or logs. A configured variable entry is not proof that its value is valid; live Gemini smoke tests remain required.

## Protected endpoints

All current protected endpoints require `Authorization: Bearer <EDU3D_API_TOKEN>` or `x-edu3d-api-token`. This is machine-to-machine authentication only. Do not send the token from a browser.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/ai/models` | GET | Read the configured Google project's model catalog |
| `/api/ai/generate` | POST | Generate text with Gemini |
| `/api/ai/tts` | POST | Generate a single narration and persist its WAV asset |
| `/api/ai/voiceover` | POST | Parse SRT, group cues, synthesize narration, compose WAV timeline, persist output |
| `/api/assets` | POST | Store supported media in private Blob storage |
| `/api/assets?id=<uuid>` | GET | Retrieve an asset through the authenticated function |
| `/api/jobs` | POST | Create a durable production job |
| `/api/jobs` | GET | List a page of up to 100 recently listed job records |
| `/api/jobs?cursor=<opaque-cursor>` | GET | Continue job listing using the returned cursor |
| `/api/jobs?id=<uuid>` | GET | Read one job |
| `/api/jobs` | PATCH | Update a job stage/progress with conditional write |

Job list responses include `jobs`, `cursor`, and `hasMore`. Clients should continue only when `hasMore` is true and pass the returned cursor unchanged.

### Voiceover request

```json
{
  "srtText": "1\\n00:00:00,000 --> 00:00:05,000\\nHalo siswa.",
  "model": "gemini-3.8-flash-lite-tts",
  "voice": "Charon"
}
```

The endpoint preserves absolute cue positions and pauses. It refuses overlapping narration or narration that exceeds its subtitle window; it never silently cuts words. To fit the Vercel function execution window, one request is limited to three narration groups and 48 seconds of processing time. Longer SRT files must be divided into smaller jobs.

## Private asset storage

The Vercel Blob store `edu3d-private-assets` is private, in Singapore (`sin1`), and connected to this project. Assets are stored with UUID-based paths. A JSON manifest records asset ID, filename, MIME type, size, SHA-256, timestamp, and generation metadata. Reads are authenticated by the function; private Blob URLs are never exposed as public download links.

Allowed upload types: WAV, MP3, PNG, JPEG, WebP, MP4. The generic JSON/Base64 upload endpoint accepts at most 3 MiB of decoded binary data. Base64 expansion plus JSON overhead is kept below the Vercel Functions 4.5 MB request-body ceiling. Larger files require a future authenticated direct-to-Blob upload flow; do not increase this limit on the JSON endpoint.

## Persistent jobs

Job state is stored as private JSON objects with revision numbers. Updates use ETag conditional writes to reject concurrent stale writes. The API supports create, read, cursor-paginated list, and update. This is durable job-state storage, not yet a background worker/queue: no asynchronous rendering worker has been deployed.

## Gemini model availability

The TTS model/voice allowlist was taken from the supplied CADAS Voice Studio source. The Google project must confirm that those models are available. No live Gemini request is considered verified until a protected text-generation and TTS smoke test succeeds against the configured Google project.

## External integrations not yet active

- Canva Connect: requires an app/client registration and OAuth authorization.
- MP4 rendering: requires a separately deployed rendering worker; Vercel Functions are not used as a long-running video renderer.
- YouTube upload: requires OAuth client credentials and explicit authorization of the publishing channel.
- Browser/admin session authentication: current endpoints are machine-token protected. The machine token is never exposed to the browser. A user-facing session/auth layer must be implemented before connecting the browser UI directly to these APIs.
- The current frontend's production-job creation remains a local demo; it does not yet call the protected job API.

## Operational safety

- No secret is sent to the client.
- No unauthenticated asset or job reads.
- No public Blob storage.
- AI endpoints have request limits and execution deadlines.
- Serverless in-memory rate limiting is not claimed; add a shared limiter before allowing broad external access.
- CI results, deployment readiness, and live provider verification are separate acceptance checks.
