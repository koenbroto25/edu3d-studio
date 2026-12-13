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


import { readFile } from "node:fs/promises"

function readStoredZipTextEntries(bytes: Buffer): Record<string, string> {
  const end = bytes.length - 22
  if (bytes.readUInt32LE(end) !== 0x06054b50) throw new Error("ZIP end record not found")
  const count = bytes.readUInt16LE(end + 10)
  let cursor = bytes.readUInt32LE(end + 16)
  const files: Record<string, string> = {}
  for (let index = 0; index < count; index += 1) {
    if (bytes.readUInt32LE(cursor) !== 0x02014b50) throw new Error("ZIP central directory entry not found")
    const nameLength = bytes.readUInt16LE(cursor + 28)
    const extraLength = bytes.readUInt16LE(cursor + 30)
    const commentLength = bytes.readUInt16LE(cursor + 32)
    const localOffset = bytes.readUInt32LE(cursor + 42)
    const name = bytes.subarray(cursor + 46, cursor + 46 + nameLength).toString("utf8")
    if (bytes.readUInt32LE(localOffset) !== 0x04034b50) throw new Error("ZIP local file header not found")
    const localNameLength = bytes.readUInt16LE(localOffset + 26)
    const localExtraLength = bytes.readUInt16LE(localOffset + 28)
    const compressedSize = bytes.readUInt32LE(localOffset + 18)
    const method = bytes.readUInt16LE(localOffset + 8)
    if (method !== 0) throw new Error("Expected STORE-compressed offline export")
    const start = localOffset + 30 + localNameLength + localExtraLength
    files[name] = bytes.subarray(start, start + compressedSize).toString("utf8")
    cursor += 46 + nameLength + extraLength + commentLength
  }
  return files
}

test("downloads the website ZIP and opens its extracted HTML without network access", async ({ page }) => {
  await page.route("**/api/**", async route => {
    const pathname = new URL(route.request().url()).pathname
    if (pathname === "/api/auth/session") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ authenticated: true }) })
      return
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(
      pathname === "/api/jobs" ? { jobs: [], cursor: null, hasMore: false }
      : pathname === "/api/assets" ? { assets: [], cursor: null, hasMore: false }
      : pathname === "/api/projects" ? { projects: [], cursor: null, hasMore: false }
      : {}
    ) })
  })

  await page.goto("/")
  await page.getByLabel("Nama proyek").fill("Offline ZIP Acceptance")
  await page.getByLabel("Brief proyek").fill("A static site that must open offline.")
  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: /Ekspor website ZIP/ }).click()
  const download = await downloadPromise
  const archivePath = await download.path()
  expect(archivePath).toBeTruthy()
  const entries = readStoredZipTextEntries(await readFile(archivePath!))
  expect(entries["index.html"]).toContain("Offline ZIP Acceptance")
  expect(entries["README.txt"]).toContain("Open index.html")

  const failedRequests: string[] = []
  page.on("requestfailed", request => failedRequests.push(request.url()))
  await page.setContent(entries["index.html"])
  await expect(page.getByRole("heading", { name: "Offline ZIP Acceptance" })).toBeVisible()
  expect(failedRequests).toEqual([])
  expect(entries["index.html"]).not.toMatch(/<script(?:\\s|>)/i)
})
