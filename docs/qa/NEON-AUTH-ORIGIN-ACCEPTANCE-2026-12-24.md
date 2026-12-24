# Neon Auth origin and browser CORS acceptance — 24 December 2026

## Configuration change

The Neon Auth Better Auth trusted-origin allowlist was updated with exact origins:
- `https://edu3d-studio-6jmwg1kk0-apphubsite.vercel.app` — the Preview deployment that previously reported CORS.
- `https://edu3d-studio-git-main-apphubsite.vercel.app` — stable main branch alias.

The existing public app origin `https://edu3d-studio.vercel.app` remains trusted. No wildcard origin was added and origin checks were not disabled.

The Neon Auth configuration was read back after the update and confirmed both Preview origins are present.

## Browser and endpoint evidence

CI #2180 browser suite, exact code SHA `9966aa4eb76e2d8e440a1951d1b82a7a5b5d1869`, included `e2e/neon-auth-origin.spec.ts`:
- Navigate to public app origin `https://edu3d-studio.vercel.app`.
- Credentialed GET `/get-session` against Neon Auth.
- Credentialed POST `/sign-in/email` with an intentionally empty payload to trigger the real JSON CORS preflight without creating an account.
- Both requests completed in the browser; GET returned 200 and POST returned a client-side 4xx response rather than a browser CORS/network failure.
- Browser E2E suite result: 22/22 PASS.

The Preview and public app `/api/auth/session` endpoints were separately fetched and each returned HTTP 200 with an unauthenticated response.

## Limitations

The Preview deployment has Vercel access protection. The GitHub Actions browser runner was redirected to Vercel SSO when it tried to open that exact Preview URL, so the credentialed browser test was run against the publicly accessible app origin instead. The exact Preview origin is nevertheless present in Neon Auth trusted origins. A real user login, OTP verification and refresh/logout flow were not attempted because no test-user credentials were supplied.

Deployment remains NOT_DEPLOYED; no Production deployment was performed.
