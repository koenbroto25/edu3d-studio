import { test, expect } from "@playwright/test"

async function mockWorkspaceApi(page: import("@playwright/test").Page) {
  await page.route("**/api/**", async route => {
    const pathname = new URL(route.request().url()).pathname
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(
        pathname === "/api/auth/session" ? { authenticated: true, role: 'admin' }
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
  // Software WebGL can initialize more slowly under concurrent CI workers.
  await expect(canvas).toBeVisible({ timeout: 15_000 })
  await expect(page.locator(".scene-canvas")).toHaveAttribute("data-webgl-restore-count", "0")

  const recovery = await canvas.evaluate(element => {
    const target = element as HTMLCanvasElement
    const lostEvent = new Event("webglcontextlost", { cancelable: true })
    target.dispatchEvent(lostEvent)
    const waitingStatus = document.querySelector(".scene-runtime-status")?.textContent ?? ""
    const restoredEvent = new Event("webglcontextrestored")
    target.dispatchEvent(restoredEvent)
    return {
      lossWasPrevented: lostEvent.defaultPrevented,
      waitingStatus,
      restoreCount: document.querySelector(".scene-canvas")?.getAttribute("data-webgl-restore-count")
    }
  })

  expect(recovery.lossWasPrevented).toBe(true)
  expect(recovery.waitingStatus).toBe("Konteks WebGL terputus. Menunggu pemulihan browser…")
  expect(recovery.restoreCount).toBe("1")

  await expect(page.locator(".scene-canvas")).toHaveAttribute("data-webgl-restore-count", "1")
  await expect(page.locator(".scene-canvas canvas")).toHaveCount(1)
  await expect(page.locator(".scene-runtime-status")).toHaveText("WebGL pulih.")
})
