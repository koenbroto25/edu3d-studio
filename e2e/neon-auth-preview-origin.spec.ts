import { test, expect } from "@playwright/test"

const PREVIEW_ORIGIN = "https://edu3d-studio-6jmwg1kk0-apphubsite.vercel.app"
const NEON_AUTH_BASE = "https://ep-autumn-waterfall-bi4i5s53.neonauth.c-5.ap-southeast-1.aws.neon.tech/edu3d/auth"

test("actual Vercel Preview origin can reach Neon Auth session and sign-in endpoints with credentials", async ({ browser }) => {
  const context = await browser.newContext()
  const page = await context.newPage()
  try {
    await page.goto(PREVIEW_ORIGIN, { waitUntil: "domcontentloaded", timeout: 45_000 })
    const result = await page.evaluate(async (authBase) => {
      const session = await fetch(authBase + "/get-session", {
        method: "GET",
        credentials: "include",
        cache: "no-store"
      })
      // Empty credentials intentionally exercise the real POST CORS preflight
      // without creating an account or attempting a real sign-in.
      const signIn = await fetch(authBase + "/sign-in/email", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({})
      })
      return { sessionStatus: session.status, signInStatus: signIn.status }
    }, NEON_AUTH_BASE)
    expect(result.sessionStatus).toBe(200)
    expect(result.signInStatus).toBeGreaterThanOrEqual(400)
    expect(result.signInStatus).toBeLessThan(500)
  } finally {
    await context.close()
  }
})
