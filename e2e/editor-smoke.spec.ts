import { test, expect } from "@playwright/test"

test("opens the editor with an isolated authenticated API fixture", async ({ page }) => {
  await page.route("**/api/**", async route => {
    const url = new URL(route.request().url())
    if (url.pathname === "/api/auth/session") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ authenticated: true }) })
      return
    }
    if (url.pathname === "/api/jobs") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ jobs: [], cursor: null, hasMore: false }) })
      return
    }
    if (url.pathname === "/api/assets") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ assets: [], cursor: null, hasMore: false }) })
      return
    }
    if (url.pathname === "/api/projects") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ projects: [], cursor: null, hasMore: false }) })
      return
    }
    await route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "fixture_not_found" }) })
  })

  await page.goto("/")
  await expect(page.getByRole("heading", { name: /Dari materi menjadi/ })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Buat halaman HTML pertama" })).toBeVisible()
  await page.getByLabel("Nama proyek").fill("E2E Website Test")
  await page.getByLabel("Brief proyek").fill("Website pengujian browser dengan konten sederhana.")
  await expect(page.getByRole("button", { name: /Ekspor HTML mandiri/ })).toBeEnabled()
  await expect(page.getByRole("button", { name: /Ekspor website ZIP/ })).toBeEnabled()
  await expect(page.getByTitle("Pratinjau HTML hasil generator")).toBeVisible()
  const transformMode = page.getByLabel("Mode gizmo")
  await expect(transformMode).toHaveValue("translate")
  await transformMode.selectOption("rotate")
  await expect(transformMode).toHaveValue("rotate")
  await transformMode.selectOption("scale")
  await expect(transformMode).toHaveValue("scale")
})
