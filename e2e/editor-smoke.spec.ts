import { test, expect } from "@playwright/test"
import { createServer } from "node:http"
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, normalize } from "node:path"
import { createHash } from "node:crypto"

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
    const method = bytes.readUInt16LE(localOffset + 8)
    if (method !== 0) throw new Error("Expected STORE-compressed offline export")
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
      const types: Record<string, string> = { html: "text/html", js: "text/javascript", json: "application/json", glb: "model/gltf-binary", txt: "text/plain" }
      response.writeHead(200, { "content-type": types[extension || ""] || "application/octet-stream" })
      response.end(body)
    } catch {
      response.writeHead(404)
      response.end("Not found")
    }
  })
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()
  if (!address || typeof address === "string") throw new Error("Static test server did not bind a TCP port")
  return { server, origin: `http://127.0.0.1:${address.port}` }
}

async function mockThreeRuntime(page: import("@playwright/test").Page, useRealRuntime = false) {
  const threeStub = `/* Three.js test runtime */
export class Scene {}
export class Color {}
export class PerspectiveCamera { constructor(){this.position={fromArray(){}}} lookAt(){} }
export class WebGLRenderer { constructor(){throw new Error("WebGL tidak tersedia pada test runner")} }
export class Group {}
export class AmbientLight {}
export class PointLight {}
export class DirectionalLight {}
export class BoxGeometry {}
export class TorusGeometry {}
export class PlaneGeometry {}
export class SphereGeometry {}
export class MeshStandardMaterial {}
export class Mesh {}
export class HemisphereLight {}
export class Clock {}
export const MathUtils={clamp:(value,min,max)=>Math.max(min,Math.min(max,value))}
`
  const threeModule = useRealRuntime ? await readFile(new URL("../node_modules/three/build/three.module.js", import.meta.url)) : threeStub
  const threeCore = useRealRuntime ? await readFile(new URL("../node_modules/three/build/three.core.js", import.meta.url)) : '/* Three.js core */ export const REVISION = "182"'
  const loaderModule = useRealRuntime ? await readFile(new URL("../node_modules/three/examples/jsm/loaders/GLTFLoader.js", import.meta.url)) : "export class GLTFLoader {}"
  const bufferGeometryUtils = useRealRuntime
    ? await readFile(new URL("../node_modules/three/examples/jsm/utils/BufferGeometryUtils.js", import.meta.url))
    : "/* BufferGeometryUtils */ export function toCreasedNormals() {}"
  const license = useRealRuntime
    ? await readFile(new URL("../node_modules/three/LICENSE", import.meta.url), "utf8")
    : "MIT License\\nCopyright OpenJS Foundation and contributors."
  await page.route("https://cdn.jsdelivr.net/npm/three@0.182.0/**", async route => {
    const url = route.request().url()
    await route.fulfill({
      status: 200,
      contentType: url.endsWith("LICENSE") ? "text/plain" : "text/javascript",
      body: url.endsWith("three.module.js") ? threeModule
        : url.endsWith("three.core.js") ? threeCore
        : url.endsWith("GLTFLoader.js") ? loaderModule
        : url.endsWith("BufferGeometryUtils.js") ? bufferGeometryUtils
        : license
    })
  })
}

async function mockWorkspaceApi(page: import("@playwright/test").Page) {
  await page.route("**/api/**", async route => {
    const pathname = new URL(route.request().url()).pathname
    if (pathname === "/api/auth/session") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ authenticated: true, role: 'admin' }) })
      return
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(
      pathname === "/api/ai/generate-learning" ? {
        learning: {
          subject: "Science", grade: "Grade 7", curriculum: "", language: "en",
          objectives: ["Understand matter."],
          lessons: [{
            id: "lesson-1", title: "Matter", objectives: ["Describe matter."], content: "Matter has properties.",
            activities: [{
              id: "activity-1", type: "quiz", title: "Quick quiz", content: "Choose the answer.",
              questions: [{
                id: "question-1", type: "multiple-choice", prompt: "Which is matter?",
                options: ["Air", "An idea"], correctAnswer: "Air", explanation: "Air has mass and occupies space."
              }, {
                id: "question-1b", type: "short-answer", prompt: "What is matter?",
                correctAnswer: "Matter", explanation: "Matter has mass and occupies space."
              }]
            }]
          }],
          assessment: [{
            id: "question-2", type: "true-false", prompt: "Matter occupies space.",
            correctAnswer: "Benar", explanation: "Matter occupies space."
          }]
        }
      }
      : pathname === "/api/jobs" ? { jobs: [], cursor: null, hasMore: false }
      : pathname === "/api/assets" ? { assets: [], cursor: null, hasMore: false }
      : pathname === "/api/projects" ? { projects: [], cursor: null, hasMore: false }
      : {}
    ) })
  })
}

test("opens the editor with an isolated authenticated API fixture", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  await expect(page.getByRole("heading", { name: /Dari materi menjadi/ })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Buat halaman HTML pertama" })).toBeVisible()
  await page.getByLabel("Nama proyek").fill("E2E Website Test")
  await page.getByLabel("Brief proyek").fill("Website pengujian browser dengan konten sederhana.")
  await expect(page.getByRole("button", { name: /Ekspor HTML konten mandiri/ })).toBeEnabled()
  await expect(page.getByRole("button", { name: /Ekspor website ZIP/ })).toBeEnabled()
  await expect(page.getByTitle("Pratinjau HTML hasil generator")).toBeVisible()
  const transformMode = page.getByLabel("Mode gizmo")
  await expect(transformMode).toHaveValue("translate")
  await transformMode.selectOption("rotate")
  await expect(transformMode).toHaveValue("rotate")
  await transformMode.selectOption("scale")
  await expect(transformMode).toHaveValue("scale")
})


test("persists scene inspector transforms across an editor reload", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  const positionX = page.getByLabel("Posisi X")
  const rotationY = page.getByRole("spinbutton", { name: "Rotasi Y", exact: true })
  const scaleZ = page.getByLabel("Skala Z")
  await positionX.fill("2.5")
  await rotationY.fill("1.2")
  await scaleZ.fill("1.8")
  await expect(positionX).toHaveValue("2.5")
  await expect(rotationY).toHaveValue("1.2")
  await expect(scaleZ).toHaveValue("1.8")

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  expect(saved).toBeTruthy()
  expect(saved.nodes[0].position[0]).toBe(2.5)
  expect(saved.nodes[0].rotation[1]).toBe(1.2)
  expect(saved.nodes[0].scale[2]).toBe(1.8)

  await page.reload()
  await expect(page.getByLabel("Posisi X")).toHaveValue("2.5")
  await expect(page.getByRole("spinbutton", { name: "Rotasi Y", exact: true })).toHaveValue("1.2")
  await expect(page.getByLabel("Skala Z")).toHaveValue("1.8")
})

test("restores the editor WebGL context after a context-loss event", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  const canvas = page.locator(".scene-canvas canvas")
  await expect(canvas).toBeVisible()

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
  await expect(page.locator(".scene-runtime-status")).toHaveText("WebGL pulih.")
})

test("renders the bundled Three.js scene with Chromium software WebGL", async ({ page }) => {
  await mockWorkspaceApi(page)
  await mockThreeRuntime(page, true)
  await page.goto("/")
  await page.getByLabel("Nama proyek").fill("Software WebGL Acceptance")
  await page.getByLabel("Brief proyek").fill("Render the bundled Three.js scene using Chromium software WebGL.")
  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: /Ekspor website ZIP/ }).click()
  const download = await downloadPromise
  const archivePath = await download.path()
  expect(archivePath).toBeTruthy()
  const entries = readStoredZipEntries(await readFile(archivePath!))
  const root = await mkdtemp(join(tmpdir(), "edu3d-webgl-"))
  let server: Awaited<ReturnType<typeof serveDirectory>> | undefined
  try {
    for (const [path, bytes] of Object.entries(entries)) {
      const destination = join(root, path)
      await mkdir(join(destination, ".."), { recursive: true })
      await writeFile(destination, bytes)
    }
    server = await serveDirectory(root)
    const failedRequests: string[] = []
    const externalRequests: string[] = []
    const runtimeErrors: string[] = []
    page.on("requestfailed", request => failedRequests.push(`${request.url()} · ${request.failure()?.errorText ?? "request failed"}`))
    page.on("pageerror", error => runtimeErrors.push(`pageerror: ${error.message}`))
    page.on("console", message => {
      if (message.type() === "error") runtimeErrors.push(`console: ${message.text()}`)
    })
    page.on("response", response => {
      if (response.status() >= 400) runtimeErrors.push(`HTTP ${response.status()}: ${response.url()}`)
    })
    page.on("request", request => {
      if (new URL(request.url()).origin !== server!.origin) externalRequests.push(request.url())
    })
    await page.goto(`${server.origin}/index.html`)
    await page.getByRole("link", { name: /Buka visualisasi 3D/ }).click()
    await expect(page).toHaveURL(/\/scene\/viewer\.html$/)
    try {
      await expect(page.getByRole("status")).toContainText("Scene siap", { timeout: 15000 })
    } catch (error) {
      throw new Error(`Three.js viewer did not initialize. Runtime diagnostics: ${runtimeErrors.join(" | ") || "No browser console/page errors captured."}`, { cause: error })
    }
    const canvas = page.locator("#viewport canvas")
    await expect(canvas).toBeVisible()
    expect(await canvas.evaluate(element => (element as HTMLCanvasElement).width)).toBeGreaterThan(0)
    expect(await canvas.evaluate(element => (element as HTMLCanvasElement).height)).toBeGreaterThan(0)
    expect(failedRequests).toEqual([])
    expect(externalRequests).toEqual([])
  } finally {
    if (server) await new Promise<void>(resolve => server!.server.close(() => resolve()))
    await rm(root, { recursive: true, force: true })
  }
})
test("exports a learner-safe offline practice package without grading keys", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  await page.getByLabel("Nama proyek").fill("Learning Practice Browser Test")
  await page.getByLabel("Jenis output").selectOption("learning")
  await page.getByLabel("Brief proyek").fill("A short lesson with a multiple-choice practice and a true-false check.")
  await page.getByLabel("Mata pelajaran").fill("Science")
  await page.getByLabel("Jenjang / kelas").fill("Grade 7")
  await page.getByRole("button", { name: /Buat materi belajar dengan AI/ }).click()
  await expect(page.getByText("Materi belajar dibuat: 1 pelajaran, 1 soal asesmen. Periksa sebelum menyimpan.")).toBeVisible()

  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: /Ekspor HTML konten mandiri/ }).click()
  const download = await downloadPromise
  const downloadedPath = await download.path()
  expect(downloadedPath).toBeTruthy()
  const html = await readFile(downloadedPath!, "utf8")
  expect(html).toContain("LATIHAN MANDIRI")
  expect(html).toContain("Which is matter?")
  expect(html).not.toContain("/api/")
  expect(html).not.toMatch(/correctAnswer|data-answer|data-explanation/)
  expect(html).not.toContain("Teacher-only explanation")

  const root = await mkdtemp(join(tmpdir(), "edu3d-learning-"))
  let server: Awaited<ReturnType<typeof serveDirectory>> | undefined
  try {
    await writeFile(join(root, "index.html"), html)
    server = await serveDirectory(root)
    const externalRequests: string[] = []
    page.on("request", request => {
      if (new URL(request.url()).origin !== server!.origin) externalRequests.push(request.url())
    })
    await page.goto(`${server.origin}/index.html`)
    const questions = page.locator(".practice-question")
    await expect(questions).toHaveCount(3)
    await page.locator('input[name="q-1"]').fill("Matter")
    await page.getByRole("radio", { name: "Benar" }).check()
    await page.getByRole("button", { name: "Selesai mengerjakan" }).click()
    await expect(page.getByRole("status")).toContainText("Latihan selesai")
    for (let index = 0; index < 3; index += 1) {
      await expect(questions.nth(index).locator(".practice-feedback")).toBeEmpty()
    }
    await page.setViewportSize({ width: 375, height: 812 })
    await expect(questions.first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect(externalRequests).toEqual([])
  } finally {
    if (server) await new Promise<void>(resolve => server!.server.close(() => resolve()))
    await rm(root, { recursive: true, force: true })
  }
})
test("exports a portable website and opens its bundled Three.js viewer without internet", async ({ page }) => {
  await mockWorkspaceApi(page)
  // Use the actual pinned Three.js runtime; the exported package must not depend on a stub.
  await mockThreeRuntime(page, true)
  await page.goto("/")
  await page.getByLabel("Nama proyek").fill("Offline ZIP Acceptance")
  await page.getByLabel("Brief proyek").fill("A static site and 3D scene that must work without external network access.")
  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: /Ekspor website ZIP/ }).click()
  const download = await downloadPromise
  const archivePath = await download.path()
  expect(archivePath).toBeTruthy()
  const entries = readStoredZipEntries(await readFile(archivePath!))
  expect(entries["index.html"]?.toString()).toContain("Offline ZIP Acceptance")
  expect(entries["index.html"]?.toString()).toContain("scene/viewer.html")
  expect(entries["README.txt"]?.toString()).toContain("localhost")
  expect(entries["scene/scene-manifest.json"]).toBeTruthy()
  expect(entries["scene/viewer.html"]?.toString()).toContain("../vendor/three.module.js")
  expect(entries["vendor/three.module.js"]?.toString()).toContain("Three.js")
  expect(entries["vendor/three.core.js"]?.toString()).toContain("REVISION")
  expect(entries["vendor/three.core.js"]?.toString()).toContain("'182'")
  expect(entries["vendor/GLTFLoader.js"]?.toString()).toContain("GLTFLoader")
  expect(entries["utils/BufferGeometryUtils.js"]?.toString()).toContain("BufferGeometryUtils")
  expect(entries["vendor/THREE-LICENSE.txt"]?.toString()).toContain("MIT License")
  const runtimeManifest = JSON.parse(entries["scene/runtime-manifest.json"].toString())
  for (const runtime of runtimeManifest.runtimeFiles as Array<{ path: string; sizeBytes: number; sha256: string }>) {
    const bytes = entries[runtime.path]
    expect(bytes).toBeTruthy()
    expect(bytes.byteLength).toBe(runtime.sizeBytes)
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(runtime.sha256)
  }

  const root = await mkdtemp(join(tmpdir(), "edu3d-export-"))
  let server: Awaited<ReturnType<typeof serveDirectory>> | undefined
  try {
    for (const [path, bytes] of Object.entries(entries)) {
      const destination = join(root, path)
      await mkdir(join(destination, ".."), { recursive: true })
      await writeFile(destination, bytes)
    }
    server = await serveDirectory(root)
    const failedRequests: string[] = []
    const externalRequests: string[] = []
    page.on("requestfailed", request => failedRequests.push(request.url()))
    page.on("request", request => {
      if (new URL(request.url()).origin !== server!.origin) externalRequests.push(request.url())
    })
    await page.goto(`${server.origin}/index.html`)
    await expect(page.locator("h1", { hasText: "Offline ZIP Acceptance" })).toBeVisible()
    await page.getByRole("link", { name: /Buka visualisasi 3D/ }).click()
    await expect(page).toHaveURL(/\/scene\/viewer\.html$/)
    await expect(page.getByRole("status")).toContainText("Scene siap", { timeout: 15000 })
    const canvas = page.locator("#viewport canvas")
    await expect(canvas).toBeVisible()
    expect(await canvas.evaluate(element => (element as HTMLCanvasElement).width)).toBeGreaterThan(0)
    expect(await canvas.evaluate(element => (element as HTMLCanvasElement).height)).toBeGreaterThan(0)
    expect(failedRequests).toEqual([])
    expect(externalRequests).toEqual([])
  } finally {
    if (server) await new Promise<void>(resolve => server!.server.close(() => resolve()))
    await rm(root, { recursive: true, force: true })
  }
})

test("drags the translate gizmo and persists the resulting scene transform", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  await page.getByLabel("Objek aktif").selectOption("sun")
  const positionX = page.getByLabel("Posisi X")
  await expect(positionX).toHaveValue("0")
  const canvas = page.locator(".scene-canvas canvas")
  await expect(canvas).toBeVisible()
  const bounds = await canvas.boundingBox()
  expect(bounds).toBeTruthy()

  // The selected Sun is at the scene origin. The X translate handle projects
  // horizontally to the right of the gizmo origin in the default camera view.
  const originX = bounds!.x + bounds!.width / 2
  const originY = bounds!.y + bounds!.height / 2
  let moved = 0
  // Probe a bounded set around the projected X axis. Re-selecting the node
  // reattaches the gizmo after any pointer attempt that misses its hit zone.
  for (const side of [1, -1]) {
    for (const xOffset of [14, 22, 30, 38, 46, 54]) {
      for (const yOffset of [-20, -10, 0, 10, 20]) {
        if (Math.abs(moved) > 0.1) break
        await page.getByLabel("Objek aktif").selectOption("sun")
        await page.mouse.move(originX + side * xOffset, originY + yOffset)
        await page.mouse.down()
        await page.mouse.move(originX + side * (xOffset + 32), originY + yOffset, { steps: 6 })
        await page.mouse.up()
        await page.waitForTimeout(80)
        moved = Number(await positionX.inputValue())
      }
      if (Math.abs(moved) > 0.1) break
    }
    if (Math.abs(moved) > 0.1) break
  }

  expect(Math.abs(moved), "A real pointer drag on the translate gizmo must change the selected node's X position").toBeGreaterThan(0.1)
  await expect.poll(async () => Number(await positionX.inputValue()), { timeout: 8000 }).toBeGreaterThan(0.1)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  const sun = saved?.nodes?.find((node: { id: string }) => node.id === "sun")
  expect(sun?.position?.[0]).toBeGreaterThan(0.1)

  await page.reload()
  await page.getByLabel("Objek aktif").selectOption("sun")
  await expect(page.getByLabel("Posisi X")).not.toHaveValue("0")
  const reloaded = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  expect(reloaded?.nodes?.find((node: { id: string }) => node.id === "sun")?.position?.[0]).toBeGreaterThan(0.1)
})

test("drags the scale gizmo and persists the resulting scene transform", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  await page.getByLabel("Mode gizmo").selectOption("scale")
  await page.getByLabel("Objek aktif").selectOption("sun")
  const scaleX = page.getByLabel("Skala X")
  await expect(scaleX).toHaveValue("1")
  const canvas = page.locator(".scene-canvas canvas")
  await expect(canvas).toBeVisible()
  const bounds = await canvas.boundingBox()
  expect(bounds).toBeTruthy()
  const originX = bounds!.x + bounds!.width / 2
  const originY = bounds!.y + bounds!.height / 2
  let scale = 1
  for (const side of [1, -1]) {
    for (const xOffset of [14, 22, 30, 38, 46, 54]) {
      for (const yOffset of [-20, -10, 0, 10, 20]) {
        if (Math.abs(scale - 1) > 0.1) break
        await page.getByLabel("Objek aktif").selectOption("sun")
        await page.mouse.move(originX + side * xOffset, originY + yOffset)
        await page.mouse.down()
        await page.mouse.move(originX + side * (xOffset + 32), originY + yOffset, { steps: 6 })
        await page.mouse.up()
        await page.waitForTimeout(80)
        scale = Number(await scaleX.inputValue())
      }
      if (Math.abs(scale - 1) > 0.1) break
    }
    if (Math.abs(scale - 1) > 0.1) break
  }
  expect(Math.abs(scale - 1), "A real pointer drag on the scale gizmo must change the selected node's X scale").toBeGreaterThan(0.1)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  expect(saved?.nodes?.find((node: { id: string }) => node.id === "sun")?.scale?.[0]).not.toBe(1)

  await page.reload()
  await page.getByLabel("Objek aktif").selectOption("sun")
  await expect(page.getByLabel("Skala X")).not.toHaveValue("1")
  const reloaded = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  expect(reloaded?.nodes?.find((node: { id: string }) => node.id === "sun")?.scale?.[0]).not.toBe(1)
})

test("drags the rotate gizmo and persists the resulting scene transform", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.goto("/")
  await page.getByLabel("Mode gizmo").selectOption("rotate")
  await page.getByLabel("Objek aktif").selectOption("sun")
  const rotationZ = page.getByRole("spinbutton", { name: "Rotasi Z", exact: true })
  await expect(rotationZ).toHaveValue("0")
  const canvas = page.locator(".scene-canvas canvas")
  await expect(canvas).toBeVisible()
  const bounds = await canvas.boundingBox()
  expect(bounds).toBeTruthy()
  const originX = bounds!.x + bounds!.width / 2
  const originY = bounds!.y + bounds!.height / 2
  let rotation = 0
  for (const radiusX of [24, 34, 44, 54, 64]) {
    for (const radiusY of [-42, -28, -14, 0, 14, 28, 42]) {
      for (const direction of [-1, 1]) {
        if (Math.abs(rotation) > 0.1) break
        await page.getByLabel("Objek aktif").selectOption("sun")
        const startX = originX + radiusX
        const startY = originY + radiusY
        await page.mouse.move(startX, startY)
        await page.mouse.down()
        const horizontal = Math.abs(radiusY) > radiusX * 0.65
        await page.mouse.move(
          startX + (horizontal ? direction * 28 : 0),
          startY + (horizontal ? 0 : direction * 28),
          { steps: 6 }
        )
        await page.mouse.up()
        await page.waitForTimeout(80)
        rotation = Number(await rotationZ.inputValue())
      }
      if (Math.abs(rotation) > 0.1) break
    }
    if (Math.abs(rotation) > 0.1) break
  }
  expect(Math.abs(rotation), "A real pointer drag on the rotate gizmo must change the selected node's Z rotation").toBeGreaterThan(0.1)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  expect(Math.abs(saved?.nodes?.find((node: { id: string }) => node.id === "sun")?.rotation?.[2] ?? 0)).toBeGreaterThan(0.1)

  await page.reload()
  await page.getByLabel("Objek aktif").selectOption("sun")
  await expect(page.getByRole("spinbutton", { name: "Rotasi Z", exact: true })).not.toHaveValue("0")
  const reloaded = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  expect(Math.abs(reloaded?.nodes?.find((node: { id: string }) => node.id === "sun")?.rotation?.[2] ?? 0)).toBeGreaterThan(0.1)
})

function createMinimalGlbFixture(): Buffer {
  const positions = Buffer.alloc(36)
  const vertices = [-0.6, -0.5, 0, 0.6, -0.5, 0, 0, 0.7, 0]
  vertices.forEach((value, index) => positions.writeFloatLE(value, index * 4))
  const json = Buffer.from(JSON.stringify({
    asset: { version: "2.0", generator: "Edu3D browser acceptance fixture" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: positions.length }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: positions.length }],
    accessors: [{
      bufferView: 0, componentType: 5126, count: 3, type: "VEC3",
      min: [-0.6, -0.5, 0], max: [0.6, 0.7, 0]
    }]
  }), "utf8")
  const jsonChunk = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 0x20)])
  const totalLength = 12 + 8 + jsonChunk.length + 8 + positions.length
  const glb = Buffer.alloc(totalLength)
  glb.writeUInt32LE(0x46546c67, 0)
  glb.writeUInt32LE(2, 4)
  glb.writeUInt32LE(totalLength, 8)
  glb.writeUInt32LE(jsonChunk.length, 12)
  glb.writeUInt32LE(0x4e4f534a, 16)
  jsonChunk.copy(glb, 20)
  const binaryHeader = 20 + jsonChunk.length
  glb.writeUInt32LE(positions.length, binaryHeader)
  glb.writeUInt32LE(0x004e4942, binaryHeader + 4)
  positions.copy(glb, binaryHeader + 8)
  return glb
}

test("imports a GLB asset through the editor and loads it with the real GLTFLoader", async ({ page }) => {
  await mockWorkspaceApi(page)
  await mockThreeRuntime(page, true)
  const glb = createMinimalGlbFixture()
  await page.route("**/api/assets*", async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === "POST") {
      const body = request.postDataJSON() as { filename?: string; contentType?: string; base64?: string }
      expect(body.filename).toBe("acceptance-triangle.glb")
      expect(body.contentType).toBe("model/gltf-binary")
      expect(Buffer.from(body.base64 ?? "", "base64").equals(glb)).toBe(true)
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          asset: {
            id: "fixture-glb", filename: "acceptance-triangle.glb",
            contentType: "model/gltf-binary", sizeBytes: glb.length,
            sha256: "fixture-sha256", createdAt: "2026-12-13T00:00:00.000Z"
          }
        })
      })
      return
    }
    if (request.method() === "GET" && url.searchParams.get("id") === "fixture-glb") {
      await route.fulfill({
        status: 200,
        contentType: "model/gltf-binary",
        headers: { "x-asset-id": "fixture-glb" },
        body: glb
      })
      return
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ assets: [], cursor: null, hasMore: false }) })
  })

  await page.goto("/")
  await page.getByLabel("Nama proyek").fill("GLB Offline Export Acceptance")
  await page.getByLabel("Brief proyek").fill("Import, edit, save, export and render a bundled GLB without external network access.")
  const glbLoaded = page.waitForResponse(response => {
    const url = new URL(response.url())
    return response.request().method() === "GET" && url.pathname === "/api/assets" && url.searchParams.get("id") === "fixture-glb"
  })
  await page.getByLabel(/Impor model GLB/).setInputFiles({
    name: "acceptance-triangle.glb",
    mimeType: "model/gltf-binary",
    buffer: glb
  })
  const response = await glbLoaded
  expect(response.ok()).toBe(true)
  expect(Buffer.from(await response.body()).equals(glb)).toBe(true)
  await expect(page.getByLabel("Objek aktif")).toContainText("acceptance-triangle.glb")
  await page.waitForTimeout(300)
  await expect(page.locator(".scene-runtime-status")).toHaveText("")
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  const imported = saved?.nodes?.find((node: { name: string }) => node.name === "acceptance-triangle.glb")
  expect(imported?.type).toBe("gltf-model")
  expect(imported?.assetId).toBe("fixture-glb")
  expect(saved.assetIds).toContain("fixture-glb")

  // Edit the imported node, then export the full site bundle and verify the
  // GLB binary, manifest URI, and SHA-256 all travel together.
  await page.getByLabel("Posisi X").fill("1.5")
  await expect(page.getByLabel("Posisi X")).toHaveValue("1.5")
  const edited = await page.evaluate(() => JSON.parse(localStorage.getItem("edu3d:scene:v1") || "null"))
  expect(edited.nodes.find((node: { name: string }) => node.name === "acceptance-triangle.glb")?.position?.[0]).toBe(1.5)

  const downloadPromise = page.waitForEvent("download")
  await page.getByRole("button", { name: /Ekspor website ZIP/ }).click()
  const download = await downloadPromise
  const archivePath = await download.path()
  expect(archivePath).toBeTruthy()
  const entries = readStoredZipEntries(await readFile(archivePath!))
  const bundledGlb = entries["scene/assets/fixture-glb.glb"]
  expect(bundledGlb).toBeTruthy()
  expect(bundledGlb.equals(glb)).toBe(true)
  const exportedScene = JSON.parse(entries["scene/scene-manifest.json"].toString())
  const exportedNode = exportedScene.nodes.find((node: { name: string }) => node.name === "acceptance-triangle.glb")
  expect(exportedNode.assetUri).toBe("assets/fixture-glb.glb")
  expect(exportedNode.position[0]).toBe(1.5)
  const assetsManifest = JSON.parse(entries["scene/assets-manifest.json"].toString())
  expect(assetsManifest.assets[0].sha256).toBe(createHash("sha256").update(glb).digest("hex"))

  // Open the extracted package with no external network. The offline viewer
  // must fetch the bundled GLB and finish loading it with the bundled loader.
  const root = await mkdtemp(join(tmpdir(), "edu3d-glb-offline-"))
  let server: Awaited<ReturnType<typeof serveDirectory>> | undefined
  try {
    for (const [path, bytes] of Object.entries(entries)) {
      const destination = join(root, path)
      await mkdir(join(destination, ".."), { recursive: true })
      await writeFile(destination, bytes)
    }
    server = await serveDirectory(root)
    const failedRequests: string[] = []
    const externalRequests: string[] = []
    page.on("requestfailed", request => failedRequests.push(request.url()))
    page.on("request", request => {
      if (new URL(request.url()).origin !== server!.origin) externalRequests.push(request.url())
    })
    await page.goto(`${server.origin}/index.html`)
    await page.getByRole("link", { name: /Buka visualisasi 3D/ }).click()
    await expect(page).toHaveURL(/\/scene\/viewer\.html$/)
    await expect(page.getByRole("status")).toContainText("Scene siap", { timeout: 15000 })
    await expect(page.locator("#viewport canvas")).toBeVisible()
    expect(failedRequests).toEqual([])
    expect(externalRequests).toEqual([])
  } finally {
    if (server) await new Promise<void>(resolve => server!.server.close(() => resolve()))
    await rm(root, { recursive: true, force: true })
  }
})


test("editor remains keyboard-reachable and horizontally contained at a narrow viewport", async ({ page }) => {
  await mockWorkspaceApi(page)
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/")

  await expect(page.getByLabel("Nama proyek")).toBeVisible()
  await expect(page.getByLabel("Brief proyek")).toBeVisible()
  await expect(page.getByRole("button", { name: /Ekspor HTML konten mandiri/ })).toBeVisible()

  await page.keyboard.press("Tab")
  const hasKeyboardFocus = await page.evaluate(() => {
    const active = document.activeElement
    return Boolean(active && active !== document.body && active.tabIndex >= 0)
  })
  expect(hasKeyboardFocus, "Tab must move focus to an interactive control").toBe(true)

  const unnamedButtons = await page.locator("button:visible").evaluateAll(buttons =>
    buttons
      .filter(button => !(button.getAttribute("aria-label") || button.getAttribute("title") || button.textContent || "").trim())
      .map(button => button.outerHTML.slice(0, 240))
  )
  expect(unnamedButtons, "visible icon-only buttons need an accessible name").toEqual([])

  const unnamedControls = await page.locator("input:not([type=hidden]):visible, textarea:visible, select:visible").evaluateAll(controls =>
    controls
      .filter(control => {
        const element = control as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        return !((element.getAttribute("aria-label") || "").trim()
          || (element.getAttribute("aria-labelledby") || "").trim()
          || element.labels?.length)
      })
      .map(control => (control as HTMLElement).outerHTML.slice(0, 240))
  )
  expect(unnamedControls, "visible form controls must have an associated label or ARIA name").toEqual([])

  const overflow = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    offenders: [...document.querySelectorAll("body *")]
      .map(element => {
        const rect = element.getBoundingClientRect()
        return {
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === "string" ? element.className : "",
          text: (element.textContent || "").trim().slice(0, 70),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth
        }
      })
      .filter(item => item.right > window.innerWidth + 1 || item.left < -1)
      .sort((a, b) => b.right - a.right)
      .slice(0, 12)
  }))
  expect(overflow.documentWidth <= overflow.viewport,
    `the editor must not introduce horizontal overflow at 375px: ${JSON.stringify(overflow)}`).toBe(true)

  for (const viewport of [{ width: 360, height: 800 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport)
    await expect(page.getByLabel("Nama proyek")).toBeVisible()
    await expect(page.getByLabel("Brief proyek")).toBeVisible()
    const dimensions = await page.evaluate(() => ({ viewport: window.innerWidth, documentWidth: document.documentElement.scrollWidth }))
    expect(dimensions.documentWidth <= dimensions.viewport,
      `the editor must remain horizontally contained at ${viewport.width}px: ${JSON.stringify(dimensions)}`).toBe(true)
  }
})


test("Admin can save a private project revision, start a new project, and reopen the saved source context", async ({ page }) => {
  await mockWorkspaceApi(page)
  let storedManifest: Record<string, any> | null = null
  const revisions: Record<string, any>[] = []
  await page.route("**/api/projects**", async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === "POST" || request.method() === "PATCH") {
      const body = request.postDataJSON() as { manifest?: Record<string, any> }
      if (!body.manifest) {
        await route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "manifest required" }) })
        return
      }
      const nextRevision = (storedManifest?.revision ?? 0) + 1
      storedManifest = { ...body.manifest, revision: nextRevision }
      revisions.push(structuredClone(storedManifest))
      await route.fulfill({ status: request.method() === "POST" ? 201 : 200, contentType: "application/json", body: JSON.stringify({ manifest: storedManifest }) })
      return
    }
    if (request.method() === "GET" && url.searchParams.has("id")) {
      if (url.searchParams.get("history") === "1") {
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ revisions }) })
        return
      }
      if (!storedManifest || storedManifest.project.id !== url.searchParams.get("id")) {
        await route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "project not found" }) })
        return
      }
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ manifest: storedManifest }) })
      return
    }
    const projects = storedManifest ? [{ project: storedManifest.project, revision: storedManifest.revision }] : []
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ projects, cursor: null, hasMore: false }) })
  })

  await page.goto("/")
  await page.getByLabel("Nama proyek").fill("Admin Teacher Save Reopen Acceptance")
  await page.getByLabel("Brief proyek").fill("Acceptance flow for private project persistence and source restoration.")
  await page.getByLabel("Raw material / referensi (opsional)").fill("Sumber referensi uji: konsep pecahan dan representasi visual.")
  await page.getByRole("button", { name: /Simpan proyek privat/ }).click()
  await expect(page.getByRole("status").filter({ hasText: /Tersimpan · revision 1/ })).toBeVisible()
  await expect(page.locator("strong").filter({ hasText: "Admin Teacher Save Reopen Acceptance" })).toBeVisible()
  expect(storedManifest?.sources?.[0]?.text).toContain("konsep pecahan")

  await page.getByRole("button", { name: "+ Proyek baru" }).click()
  await expect(page.getByLabel("Nama proyek")).toHaveValue("")
  await expect(page.getByLabel("Brief proyek")).toHaveValue("")

  const projectCard = page.locator(".project-library-item").filter({ hasText: "Admin Teacher Save Reopen Acceptance" })
  await projectCard.getByRole("button", { name: "Buka" }).click()
  await expect(page.getByLabel("Nama proyek")).toHaveValue("Admin Teacher Save Reopen Acceptance")
  await expect(page.getByLabel("Brief proyek")).toHaveValue("Acceptance flow for private project persistence and source restoration.")
  await expect(page.getByLabel("Isi sumber")).toHaveValue("Sumber referensi uji: konsep pecahan dan representasi visual.")
  await expect(page.getByRole("status").filter({ hasText: /Proyek dibuka · revision 1/ })).toBeVisible()
  expect(revisions).toHaveLength(1)
})

test("Admin recovers from a transient private-save failure without creating a phantom revision", async ({ page }) => {
  await mockWorkspaceApi(page)
  let failWrites = true
  let storedManifest: Record<string, any> | null = null
  await page.route("**/api/projects**", async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === "POST" || request.method() === "PATCH") {
      if (failWrites) {
        await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Simulated transient private-storage outage" }) })
        return
      }
      const body = request.postDataJSON() as { manifest?: Record<string, any> }
      if (!body.manifest) {
        await route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "manifest required" }) })
        return
      }
      storedManifest = { ...body.manifest, revision: 1 }
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ manifest: storedManifest }) })
      return
    }
    if (url.searchParams.has("id") && url.searchParams.get("history") === "1") {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ revisions: storedManifest ? [storedManifest] : [] }) })
      return
    }
    if (url.searchParams.has("id")) {
      await route.fulfill(storedManifest
        ? { status: 200, contentType: "application/json", body: JSON.stringify({ manifest: storedManifest }) }
        : { status: 404, contentType: "application/json", body: JSON.stringify({ error: "project not found" }) })
      return
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({
      projects: storedManifest ? [{ project: storedManifest.project, revision: storedManifest.revision }] : [],
      cursor: null,
      hasMore: false
    }) })
  })

  await page.goto("/")
  await page.getByLabel("Nama proyek").fill("Admin Save Recovery")
  await page.getByLabel("Brief proyek").fill("Recover cleanly after a temporary private storage error.")
  await page.getByRole("button", { name: /Simpan proyek privat/ }).click()
  await expect(page.getByRole("alert")).toContainText("Simulated transient private-storage outage")
  await expect(page.locator(".project-library-item")).toHaveCount(0)
  expect(storedManifest).toBeNull()

  failWrites = false
  await page.getByRole("button", { name: /Simpan proyek privat/ }).click()
  await expect(page.getByRole("status").filter({ hasText: /Tersimpan · revision 1/ })).toBeVisible()
  await expect(page.locator(".project-library-item")).toContainText("Admin Save Recovery")
  expect(storedManifest?.revision).toBe(1)
})

test("fails closed when an authenticated session has no verified application role", async ({ page }) => {
  await page.route("**/api/**", async route => {
    const pathname = new URL(route.request().url()).pathname
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(
      pathname === "/api/auth/session" ? { authenticated: true } : {}
    ) })
  })
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Akses workspace ditahan" })).toBeVisible()
  await expect(page.getByLabel("Nama proyek")).toHaveCount(0)
})

test("reviewer session opens only the assigned review queue, not the project editor", async ({ page }) => {
  await page.route("**/api/**", async route => {
    const pathname = new URL(route.request().url()).pathname
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(
      pathname === "/api/auth/session" ? { authenticated: true, role: "reviewer" }
        : pathname === "/api/reviews" ? { reviews: [] } : {}
    ) })
  })
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Antrean review" })).toBeVisible()
  await expect(page.getByLabel("Nama proyek")).toHaveCount(0)
})


test("supports touch pointer input on a narrow mobile viewport without horizontal overflow", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  })
  const page = await context.newPage()
  try {
    await mockWorkspaceApi(page)
    await mockThreeRuntime(page)
    await page.goto("/")
    const canvas = page.locator(".scene-canvas canvas")
    await expect(canvas).toBeVisible()
    const bounds = await canvas.boundingBox()
    expect(bounds).toBeTruthy()
    const projectName = page.getByLabel("Nama proyek")
    const inputBounds = await projectName.boundingBox()
    expect(inputBounds).toBeTruthy()
    await page.evaluate(() => {
      document.addEventListener("pointerdown", event => {
        (window as Window & { __edu3dLastPointerType?: string }).__edu3dLastPointerType = event.pointerType
      }, { capture: true, once: true })
    })
    await page.touchscreen.tap(inputBounds!.x + inputBounds!.width / 2, inputBounds!.y + inputBounds!.height / 2)
    await expect(projectName).toBeFocused()
    await expect.poll(() => page.evaluate(() => (window as Window & { __edu3dLastPointerType?: string }).__edu3dLastPointerType)).toBe("touch")
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  } finally {
    await context.close()
  }
})
