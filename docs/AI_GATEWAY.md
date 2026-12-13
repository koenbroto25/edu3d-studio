# Edu3D AI Gateway and Storage

## Runtime

The browser app is Vite + React + Three.js. Protected Vercel Node Functions live under `api/`. Provider credentials and the machine token must remain server-side.

## Deployment environment

- `EDU3D_API_TOKEN`: required server-to-server token (at least 32 characters). A sensitive Vercel environment variable is provisioned for Production, Preview, and Development.
- `EDU3D_ADMIN_PASSWORD`: administrator password for the browser login; configure a unique value of at least 16 characters in Vercel.
- `EDU3D_SESSION_SECRET`: HMAC signing secret for browser sessions; configure a random value of at least 32 characters. Never reuse the machine token.
- `GOOGLE_API_KEY_1`, `GOOGLE_API_KEY_2`, ...: server-side Google Gemini API key pool. The application automatically discovers every non-empty variable matching `GOOGLE_API_KEY_<number>`, sorts by numeric suffix, rotates the starting key between requests, and retries the next key on authentication errors, quota responses, transient provider errors, and network failures. Gaps in numbering are supported; no key values are returned to the client or written to logs.
- `BLOB_READ_WRITE_TOKEN`: Vercel-managed token for the connected private Blob store.

Never put any of these values in Vite-prefixed variables, browser bundles, generated HTML, source control, or logs. A configured variable entry is not proof that its value is valid; live Gemini smoke tests remain required.

## Protected endpoints

Protected AI, job, and asset endpoints accept either the server-to-server `EDU3D_API_TOKEN` or a signed administrator session cookie. The machine token must never be sent from a browser. The login endpoint issues an HttpOnly, Secure, SameSite=Strict cookie with an eight-hour lifetime; state-changing session requests require a same-origin Origin header. The current account model is a single administrator, not a multi-role user system.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/ai/models` | GET | Read the configured Google project's model catalog |
| `/api/ai/generate` | POST | Generate text with Gemini |
| `/api/ai/tts` | POST | Generate a single narration and persist its WAV asset |
| `/api/ai/voiceover` | POST | Parse SRT, group cues, synthesize narration, compose WAV timeline, persist output |
| `/api/assets` | POST | Store supported media in private Blob storage (maximum 3 MiB decoded binary) |
| `/api/assets` | GET | List a page of private asset manifests |
| `/api/assets?cursor=<opaque-cursor>` | GET | Continue asset listing using the returned cursor |
| `/api/assets?id=<uuid>` | GET | Retrieve an asset through the authenticated function |
| `/api/auth/login` | POST | Verify the configured administrator password and issue a signed session cookie |
| `/api/auth/session` | GET | Check whether the current browser has an administrator session |
| `/api/auth/logout` | POST | Clear the administrator session cookie |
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

The TTS model/voice allowlist was taken from the supplied CADAS Voice Studio source. The Google project must confirm that those models are available. The Vercel Production environment inventory currently contains 152 numbered Google API key variables. Inventory presence does not prove that every stored value is valid or that all keys have Gemini API access. No live Gemini request is considered verified until a protected text-generation and TTS smoke test succeeds against the configured Google project and key pool.

## External integrations not yet active

- Canva Connect: requires an app/client registration and OAuth authorization.
- MP4 rendering: requires a separately deployed rendering worker; Vercel Functions are not used as a long-running video renderer.
- YouTube upload: requires OAuth client credentials and explicit authorization of the publishing channel.
- Multi-role authentication and permissions: only the single-administrator session is implemented. Teacher, editor, and student roles still require a role model and authorization tests.
- Asset browsing UI: private asset APIs exist, but a user-facing asset library remains to be built.

## Operational safety

- No secret is sent to the client.
- No unauthenticated asset or job reads.
- No public Blob storage.
- AI endpoints have request limits and execution deadlines.
- Serverless in-memory rate limiting is not claimed; add a shared limiter before allowing broad external access.
- CI results, deployment readiness, and live provider verification are separate acceptance checks.
