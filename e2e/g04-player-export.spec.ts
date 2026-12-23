import { test, expect } from "@playwright/test"
import { createServer } from "node:http"
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, normalize } from "node:path"
import { G04_CHAPTERS } from "../src/data/g04-course"
import { G04_MANUAL_SESSION_IDS } from "../src/data/g04-session-delivery-map"

function readStoredZipEntries(bytes: Buffer): Record<string, Buffer> {
  const end = bytes.length - 22
  if (bytes.readUInt32LE(end) !== 0x06054b50) throw new Error("ZIP end record not found")
  const count = bytes.readUInt16LE(end + 10)
  let cursor = bytes.readUInt32LE(end + 16)
  const files: Record<string, Buffer> = {}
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
    const contentLength = bytes.readUInt32LE(localOffset + 18)
    if (bytes.readUInt16LE(localOffset + 8) !== 0) throw new Error("Expected STORE-compressed offline export")
    const start = localOffset + 30 + localNameLength + localExtraLength
    files[name] = bytes.subarray(start, start + contentLength)
    cursor += 46 + nameLength + extraLength + commentLength
  }
  return files
}

async function serveDirectory(root: string) {
  const server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname)
      const relative = normalize(pathname).replace(/^([/\\\\]|\.\.(?:[/\\\\]|$))+/g, "")
      const path = join(root, relative || "index.html")
      const body = await readFile(path)
      const extension = path.split(".").pop()?.toLowerCase()
      const types: Record<string, string> = { html: "text/html", js: "text/javascript", json: "application/json", txt: "text/plain" }
      response.writeHead(200, { "content-type": types[extension || ""] || "application/octet-stream" })
      response.end(body)
    } catch {
      response.writeHead(404)
      response.end("Not found")
    }
  })
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()
  if (!address || typeof address === "string") throw new Error("Static G04 player server did not bind a TCP port")
  return { server, origin: `http://127.0.0.1:${address.port}` }
}

async function mockWorkspaceAndProjectApi(page: import("@playwright/test").Page, options: { failProjectWrites?: boolean } = {}) {
  const savedManifests = new Map<string, Record<string, any>>()
  const revisionSnapshots = new Map<string, Map<number, Record<string, any>>>()
  await page.route("**/api/**", async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.pathname === "/api/auth/session") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ authenticated: true, role: 'admin' }) })
      return
    }
    if (url.pathname === "/api/projects") {
      if (request.method() === "POST" || request.method() === "PATCH") {
        if (options.failProjectWrites) {
          await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Simulated private storage unavailable" }) })
          return
        }
        const payload = await request.postDataJSON() as { action?: string; id?: string; revision?: number; expectedRevision?: number; manifest?: Record<string, any> }
        if (payload.action === "restore_revision" && payload.id && Number.isInteger(payload.revision) && Number.isInteger(payload.expectedRevision)) {
          const current = savedManifests.get(payload.id)
          const snapshot = revisionSnapshots.get(payload.id)?.get(payload.revision!)
          if (!current || current.revision !== payload.expectedRevision || !snapshot) {
            await route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: "revision conflict or snapshot missing" }) })
            return
          }
          const history = revisionSnapshots.get(payload.id) ?? new Map<number, Record<string, any>>()
          history.set(current.revision, structuredClone(current))
          revisionSnapshots.set(payload.id, history)
          const restored = structuredClone(snapshot)
          restored.revision = current.revision + 1
          restored.project.updatedAt = "2026-12-23T12:00:00.000Z"
          savedManifests.set(payload.id, restored)
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ manifest: restored, restoredFromRevision: payload.revision }) })
          return
        }
        if (!payload.manifest) {
          await route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "manifest missing" }) })
          return
        }
        const prior = savedManifests.get(payload.manifest.project.id)
        if (request.method() === "PATCH" && prior) {
          const history = revisionSnapshots.get(payload.manifest.project.id) ?? new Map<number, Record<string, any>>()
          history.set(prior.revision, structuredClone(prior))
          revisionSnapshots.set(payload.manifest.project.id, history)
        }
        savedManifests.set(payload.manifest.project.id, structuredClone(payload.manifest))
        await route.fulfill({ status: request.method() === "POST" ? 201 : 200, contentType: "application/json", body: JSON.stringify({ manifest: payload.manifest }) })
        return
      }
      if (url.searchParams.has("id") && url.searchParams.get("history") === "1") {
        const id = url.searchParams.get("id") || ""
        const current = savedManifests.get(id)
        const snapshots = [...(revisionSnapshots.get(id)?.values() ?? [])]
        const revisions = [...snapshots, ...(current ? [current] : [])].sort((a, b) => b.revision - a.revision)
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ revisions }) })
        return
      }
      if (url.searchParams.has("id")) {
        const current = savedManifests.get(url.searchParams.get("id") || "")
        await route.fulfill(current
          ? { status: 200, contentType: "application/json", body: JSON.stringify({ manifest: current }) }
          : { status: 404, contentType: "application/json", body: JSON.stringify({ error: "not found" }) })
        return
      }
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ projects: [...savedManifests.values()], cursor: null, hasMore: false }) })
      return
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(url.pathname === "/api/jobs" ? { jobs: [], cursor: null, hasMore: false }
        : url.pathname === "/api/assets" ? { assets: [], cursor: null, hasMore: false } : {})
    })
  })
}

test("G04 chapter load, save/reopen, nine-player ZIP export and revision-scoped learner progress", async ({ page }) => {
  await mockWorkspaceAndProjectApi(page)
  await page.goto("/")

  const chapterM03 = G04_CHAPTERS.find(chapter => chapter.code === "G04-M03")!
  const chapterM05 = G04_CHAPTERS.find(chapter => chapter.code === "G04-M05")!
  await page.locator("#g04-chapter-select").selectOption("G04-M03")
  await page.getByRole("button", { name: "Muat bab G04 yang dipilih" }).click()
  await expect(page.getByRole("status").filter({ hasText: "Materi G04-M03 dimuat dari katalog CADAS" })).toBeVisible()
  const firstSourceCard = page.locator(".source-editor-card").first()
  await expect(firstSourceCard).toBeVisible()
  await firstSourceCard.getByLabel("Nama sumber").fill("CADAS M03 — Raw Materials (reviewed)")
  await firstSourceCard.getByLabel("URI / lokasi sumber").fill("https://example.com/cadas/m03/raw-materials")
  for (const lesson of chapterM03.experience.learning.lessons) {
    await expect(page.getByText(lesson.title, { exact: true }).first()).toBeVisible()
  }

  const title = page.getByLabel("Nama proyek")
  await expect(title).toHaveValue(chapterM03.studentTitle)
  await page.getByRole("button", { name: /Simpan proyek privat/ }).click()
  await expect(page.getByRole("status").filter({ hasText: "Tersimpan · revision 1" })).toBeVisible()
  await expect(page.locator(".project-library-item")).toHaveCount(1)

  await page.getByRole("button", { name: "+ Proyek baru" }).click()
  await page.locator("#g04-chapter-select").selectOption("G04-M05")
  await page.getByRole("button", { name: "Muat bab G04 yang dipilih" }).click()
  await expect(page.getByRole("status").filter({ hasText: "Materi G04-M05 dimuat dari katalog CADAS" })).toBeVisible()
  await page.getByRole("button", { name: /Simpan proyek privat/ }).click()
  await expect(page.getByRole("status").filter({ hasText: "Tersimpan · revision 1" })).toBeVisible()
  await expect(page.locator(".project-library-item")).toHaveCount(2)

  const m03Project = page.locator(".project-library-item").filter({ hasText: chapterM03.studentTitle })
  const m05Project = page.locator(".project-library-item").filter({ hasText: chapterM05.studentTitle })
  await m03Project.getByRole("button", { name: "Buka" }).click()
  await expect(page.getByRole("status").filter({ hasText: "Proyek dibuka · revision 1" })).toBeVisible()
  await expect(page.getByLabel("Materi CADAS Matematika Kelas 4")).toHaveValue("G04-M03")
  const reopenedSourceCard = page.locator(".source-editor-card").first()
  await expect(reopenedSourceCard.getByLabel("Nama sumber")).toHaveValue("CADAS M03 — Raw Materials (reviewed)")
  await expect(reopenedSourceCard.getByLabel("URI / lokasi sumber")).toHaveValue("https://example.com/cadas/m03/raw-materials")
  await m05Project.getByRole("button", { name: "Buka" }).click()
  await expect(page.getByLabel("Materi CADAS Matematika Kelas 4")).toHaveValue("G04-M05")
  await m03Project.getByRole("button", { name: "Buka" }).click()
  await expect(page.getByLabel("Materi CADAS Matematika Kelas 4")).toHaveValue("G04-M03")

  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: /Ekspor website ZIP/ }).click()
  const download = await downloadPromise
  const archivePath = await download.path()
  expect(archivePath).toBeTruthy()
  const entries = readStoredZipEntries(await readFile(archivePath!))

  const playerPaths = G04_CHAPTERS.map(chapter => `student-players/${chapter.code}/index.html`)
  for (const path of playerPaths) expect(entries[path], path).toBeTruthy()
  const exportedIndexHtml = entries["index.html"].toString("utf8")
  const exportedRevision = exportedIndexHtml.match(/<meta name="edu3d-manifest-revision" content="([0-9]+)">/)?.[1]
  expect(exportedRevision).toBeTruthy()
  const m03PlayerHtml = entries["student-players/G04-M03/index.html"].toString("utf8")
  expect(m03PlayerHtml).toContain("PRATINJAU — BELUM DISETUJUI UNTUK LEARNER")
  expect(m03PlayerHtml.match(/<meta name="edu3d-manifest-revision" content="([0-9]+)">/)?.[1]).toBe(exportedRevision)
  const onlineIds = G04_CHAPTERS.flatMap(chapter => chapter.experience.deliveryPlan.filter(session => session.mode === "online").map(session => session.id))
  expect(onlineIds).toHaveLength(36)
  for (const chapter of G04_CHAPTERS) {
    const path = `student-players/${chapter.code}/index.html`
    const html = entries[path].toString("utf8")
    if (chapter.code === "G04-M07") {
      expect(html).not.toContain("G04-M07-Q07")
      expect(html).not.toContain("Sebuah bangun ruang memiliki 6 bidang persegi sama besar")
    }
    const chapterOnlineIds = chapter.experience.deliveryPlan.filter(session => session.mode === "online").map(session => session.id)
    for (const sessionId of chapterOnlineIds) expect(html).toContain(`data-session-id="${sessionId}"`)
    for (const manualId of G04_MANUAL_SESSION_IDS) expect(html).not.toContain(manualId)
    expect(html).not.toMatch(/correctAnswer|teacherFollowUp|Kunci jawaban guru/)
  }
  expect(onlineIds.every(id => G04_CHAPTERS.some(chapter => entries[`student-players/${chapter.code}/index.html`].toString("utf8").includes(`data-session-id="${id}"`)))).toBe(true)

  const root = await mkdtemp(join(tmpdir(), "edu3d-g04-players-"))
  let server: Awaited<ReturnType<typeof serveDirectory>> | undefined
  try {
    for (const [path, bytes] of Object.entries(entries)) {
      const destination = join(root, path)
      await mkdir(join(destination, ".."), { recursive: true })
      await writeFile(destination, bytes)
    }
    server = await serveDirectory(root)
    const externalRequests: string[] = []
    page.on("request", request => {
      if (new URL(request.url()).origin !== server!.origin) externalRequests.push(request.url())
    })
    await page.goto(`${server.origin}/student-players/G04-M03/index.html`)
    const firstSession = page.locator(".learning-session").first()
    const hintDetails = firstSession.locator(".session-hints")
    const hintSummary = hintDetails.locator("summary")
    await hintSummary.focus()
    await page.keyboard.press("Enter")
    await expect(hintDetails).toHaveAttribute("open", "")
    await page.keyboard.press("Enter")
    await expect(hintDetails).not.toHaveAttribute("open")
    await expect(firstSession.locator(".session-progress-status")).toHaveAttribute("aria-live", "polite")
    await expect(page.locator(".learning-session")).toHaveCount(chapterM03.experience.deliveryPlan.filter(session => session.mode === "online").length)
    const answer = firstSession.locator('[data-response="guided"]')
    await answer.fill("Saya membandingkan nilai tempat terlebih dahulu.")
    await firstSession.locator('[data-response="independent"]').fill("Saya menguji dengan contoh kedua.")
    await firstSession.locator('[data-response="transfer"]').fill("Strategi ini tetap berlaku pada konteks berbeda.")
    await firstSession.locator(".session-mark-complete").click()
    await expect(firstSession.locator(".session-progress-status")).toContainText("Sesi ditandai selesai")
    const projectId = await page.locator('meta[name="edu3d-project-id"]').getAttribute("content")
    const revision = await page.locator('meta[name="edu3d-manifest-revision"]').getAttribute("content")
    expect(projectId).toBeTruthy()
    expect(revision).toBe(exportedRevision)
    expect(Number(revision)).toBeGreaterThan(0)
    const progressKey = `edu3d:learner-progress:v1:${projectId}:r${revision}`
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), progressKey)).toContain("Saya membandingkan")
    await page.reload()
    await expect(firstSession.locator('[data-response="guided"]')).toHaveValue("Saya membandingkan nilai tempat terlebih dahulu.")
    await expect(firstSession.locator(".session-mark-complete")).toHaveText("Sesi selesai · batalkan status")
    const hints = firstSession.locator(".session-hints li")
    await firstSession.locator(".session-hints summary").click()
    await expect(hints).toHaveCount(3)
    await expect(hints.nth(0)).toBeVisible()
    await expect(hints.nth(1)).toBeHidden()
    await firstSession.locator(".session-hint-next").click()
    await expect(hints.nth(1)).toBeVisible()
    await page.reload()
    await firstSession.locator(".session-hints summary").click()
    await expect(hints.nth(1)).toBeVisible()
    await firstSession.locator(".session-reset").click()
    await expect(firstSession.locator('[data-response="guided"]')).toHaveValue("")
    await expect(firstSession.locator(".session-mark-complete")).toBeDisabled()
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), progressKey)).not.toContain(chapterM03.experience.deliveryPlan[0].id)
    const otherRevisionKey = `edu3d:learner-progress:v1:${projectId}:r${Number(revision) + 1}`
    await page.evaluate(({ key, sessionId }) => localStorage.setItem(key, JSON.stringify({ [sessionId]: { responses: { guided: "JAWABAN-REVISI-LAIN" }, hintsRevealed: 3, completed: true } })), { key: otherRevisionKey, sessionId: chapterM03.experience.deliveryPlan[0].id })
    await page.reload()
    await expect(firstSession.locator('[data-response="guided"]')).toHaveValue("")
    await expect(firstSession.locator(".session-mark-complete")).toBeDisabled()
    await page.evaluate(() => Object.defineProperty(window, "localStorage", { configurable: true, value: { getItem() { throw new DOMException("Blocked", "SecurityError") }, setItem() { throw new DOMException("Blocked", "SecurityError") } } }))
    await firstSession.locator('[data-response="guided"]').fill("Jawaban sementara saat penyimpanan diblokir.")
    await expect(firstSession.locator(".session-progress-status")).toContainText("Penyimpanan lokal tidak tersedia")
    await page.setViewportSize({ width: 375, height: 812 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect(externalRequests).toEqual([])
  } finally {
    if (server) await new Promise<void>(resolve => server!.server.close(() => resolve()))
    await rm(root, { recursive: true, force: true })
  }
})

test("shows a recoverable save error and does not add a phantom project when private storage is unavailable", async ({ page }) => {
  await mockWorkspaceAndProjectApi(page, { failProjectWrites: true })
  await page.goto("/")
  await page.locator("#g04-chapter-select").selectOption("G04-M03")
  await page.getByRole("button", { name: "Muat bab G04 yang dipilih" }).click()
  await expect(page.getByRole("status").filter({ hasText: "Materi G04-M03 dimuat dari katalog CADAS" })).toBeVisible()
  await page.getByRole("button", { name: /Simpan proyek privat/ }).click()
  await expect(page.getByRole("alert")).toContainText("Simulated private storage unavailable")
  await expect(page.locator(".project-library-item")).toHaveCount(0)
  await expect(page.getByRole("button", { name: /Simpan proyek privat/ })).toBeEnabled()
})

test("restores an earlier project revision as a new revision without deleting history", async ({ page }) => {
  await mockWorkspaceAndProjectApi(page)
  await page.goto("/")
  const chapter = G04_CHAPTERS.find(item => item.code === "G04-M03")!
  await page.locator("#g04-chapter-select").selectOption("G04-M03")
  await page.getByRole("button", { name: "Muat bab G04 yang dipilih" }).click()
  await page.getByRole("button", { name: /Simpan proyek privat/ }).click()
  await expect(page.getByRole("status").filter({ hasText: "Tersimpan · revision 1" })).toBeVisible()
  const title = page.getByLabel("Nama proyek")
  await title.fill("Temporary revision title")
  await page.getByRole("button", { name: /Simpan revisi proyek/ }).click()
  await expect(page.getByRole("status").filter({ hasText: "Tersimpan · revision 2" })).toBeVisible()
  await page.getByRole("button", { name: "Pulihkan sebagai revisi baru" }).click()
  await expect(page.getByRole("status").filter({ hasText: "dipulihkan sebagai revision baru 3" })).toBeVisible()
  await expect(title).toHaveValue(chapter.studentTitle)
  await expect(page.getByText("Revision 2", { exact: false })).toBeVisible()
})
