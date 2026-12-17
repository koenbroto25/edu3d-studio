import { test, expect } from "@playwright/test"

async function mockWorkspaceApi(page: import("@playwright/test").Page) {
  await page.route("**/api/**", async route => {
    const pathname = new URL(route.request().url()).pathname
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(
        pathname === "/api/auth/session" ? { authenticated: true }
        : pathname === "/api/jobs" ? { jobs: [], cursor: null, hasMore: false }
        : pathname === "/api/assets" ? { assets: [], cursor: null, hasMore: false }
        : pathname === "/api/projects" ? { projects: [], cursor: null, hasMore: false }
        : {}
      )
    })
  })
}

test("rebuilds scene rendering observably after a WebGL context restore", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  const canvas = page.locator(".scene-canvas canvas")
  await expect(canvas).toBeVisible()
  await expect(page.locator(".scene-canvas")).toHaveAttribute("data-webgl-restore-count", "0")

  const recovery = await canvas.evaluate(async element => {
    const target = element as HTMLCanvasElement
    const gl = target.getContext("webgl2") ?? target.getContext("webgl")
    const extension = gl?.getExtension("WEBGL_lose_context")
    if (!gl || !extension) return { supported: false, lost: false, restored: false }

    const waitFor = (eventName: "webglcontextlost" | "webglcontextrestored") => new Promise<boolean>(resolve => {
      const timeout = window.setTimeout(() => resolve(false), 5000)
      target.addEventListener(eventName, () => {
        window.clearTimeout(timeout)
        resolve(true)
      }, { once: true })
    })

    const lostEvent = waitFor("webglcontextlost")
    extension.loseContext()
    const lost = await lostEvent
    if (!lost) return { supported: true, lost: false, restored: false }
    extension.restoreContext()
    const restored = await waitFor("webglcontextrestored")
    return { supported: true, lost: true, restored }
  })

  if (!recovery.supported || !recovery.lost) {
    test.skip(true, "WEBGL_lose_context or the context-loss event is unavailable in this renderer; real-device acceptance remains a release gate.")
  }
  if (!recovery.restored) {
    await expect(page.locator(".scene-runtime-status")).toHaveText("Konteks WebGL terputus. Menunggu pemulihan browser…")
    test.skip(true, "Chromium software WebGL did not emit a restoration event; real-device recovery acceptance remains open.")
  }

  await expect(page.locator(".scene-canvas")).toHaveAttribute("data-webgl-restore-count", "1")
  await expect(page.locator(".scene-canvas canvas")).toHaveCount(1)
  await expect(page.locator(".scene-runtime-status")).toHaveText("WebGL pulih.")
})
