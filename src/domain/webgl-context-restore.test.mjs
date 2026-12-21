import test from "node:test"
import assert from "node:assert/strict"
import { createWebGLContextRestoreController } from "./webgl-context-restore.ts"

const LOST_MESSAGE = "Konteks WebGL terputus. Menunggu pemulihan browser…"
const RESTORED_MESSAGE = "WebGL pulih."

function createRendererDouble({ withResetState = true } = {}) {
  const calls = { resetState: 0, setSize: [], loops: [] }
  const renderer = {
    setSize(width, height) { calls.setSize.push([width, height]) },
    setAnimationLoop(callback) { calls.loops.push(callback) },
    isContextLost: () => false
  }
  if (withResetState) {
    renderer.resetState = function resetState() { calls.resetState += 1 }
  }
  return { renderer, calls }
}

function createSceneDouble(objects) {
  return {
    traverse(callback) {
      for (const object of objects) callback(object)
    }
  }
}

function createTextureDouble() {
  return { isTexture: true, needsUpdate: false }
}

function createMaterialDouble(extra = {}) {
  return { needsUpdate: false, ...extra }
}

function createHarness({ objects = [], withResetState = true } = {}) {
  const { renderer, calls } = createRendererDouble({ withResetState })
  const counters = { suspended: 0, resumed: 0, resized: 0, restoreCycles: [] }
  const statusMessages = []
  const controller = createWebGLContextRestoreController({
    renderer,
    scene: createSceneDouble(objects),
    suspendLoop: () => { counters.suspended += 1 },
    resumeLoop: () => { counters.resumed += 1 },
    resize: () => { counters.resized += 1 },
    onStatus: message => statusMessages.push(message),
    onRestoreCycle: restoreCount => counters.restoreCycles.push(restoreCount)
  })
  const fakeEvent = { preventDefault() { this.defaultPrevented = true }, defaultPrevented: false }
  return { controller, calls, counters, statusMessages, fakeEvent }
}

test("context lost preventDefaults, suspends the loop once and reports the waiting status", () => {
  const { controller, counters, statusMessages, fakeEvent } = createHarness()
  controller.handleContextLost(fakeEvent)
  assert.equal(fakeEvent.defaultPrevented, true)
  assert.equal(counters.suspended, 1)
  assert.equal(counters.resumed, 0)
  assert.deepEqual(statusMessages, [LOST_MESSAGE])
  assert.equal(controller.isAwaitingRestore(), true)
})

test("duplicate loss events while awaiting restoration suspend the loop only once", () => {
  const { controller, counters, fakeEvent } = createHarness()
  controller.handleContextLost(fakeEvent)
  controller.handleContextLost({ preventDefault() {} })
  assert.equal(counters.suspended, 1)
  assert.equal(controller.isAwaitingRestore(), true)
})

test("restore without a preceding loss is ignored entirely", () => {
  const { controller, calls, counters, statusMessages } = createHarness()
  controller.handleContextRestored()
  assert.equal(calls.resetState, 0)
  assert.equal(counters.resized, 0)
  assert.equal(counters.resumed, 0)
  assert.deepEqual(statusMessages, [])
  assert.equal(controller.getRestoreCount(), 0)
})

test("restore rebuilds GPU-owned bookkeeping and resumes rendering exactly once", () => {
  const texture = createTextureDouble()
  const material = createMaterialDouble({ map: texture })
  const arrayTexture = createTextureDouble()
  const arrayMaterial = createMaterialDouble({ envMap: arrayTexture })
  const { controller, calls, counters, statusMessages, fakeEvent } = createHarness({
    objects: [
      { material },
      { material: [arrayMaterial] },
      { /* groups and lights carry no material */ }
    ]
  })
  controller.handleContextLost(fakeEvent)
  controller.handleContextRestored()
  assert.equal(calls.resetState, 1)
  assert.equal(material.needsUpdate, true)
  assert.equal(texture.needsUpdate, true)
  assert.equal(arrayMaterial.needsUpdate, true)
  assert.equal(arrayTexture.needsUpdate, true)
  assert.equal(counters.resized, 1)
  assert.equal(counters.resumed, 1)
  assert.equal(counters.suspended, 1)
  assert.deepEqual(statusMessages, [LOST_MESSAGE, RESTORED_MESSAGE])
  assert.deepEqual(counters.restoreCycles, [1])
  assert.equal(controller.getRestoreCount(), 1)
  assert.equal(controller.isAwaitingRestore(), false)
})

test("repeated loss/restore cycles resume rendering once per cycle without duplicate loops", () => {
  const { controller, counters, statusMessages, fakeEvent } = createHarness()
  controller.handleContextLost(fakeEvent)
  controller.handleContextRestored()
  controller.handleContextLost({ preventDefault() {} })
  controller.handleContextRestored()
  assert.equal(counters.suspended, 2)
  assert.equal(counters.resumed, 2)
  assert.equal(counters.restoreCycles.length, 2)
  assert.deepEqual(counters.restoreCycles, [1, 2])
  assert.deepEqual(statusMessages, [LOST_MESSAGE, RESTORED_MESSAGE, LOST_MESSAGE, RESTORED_MESSAGE])
})

test("renderer without resetState still completes the restore cycle", () => {
  const material = createMaterialDouble()
  const { controller, counters, statusMessages, fakeEvent } = createHarness({
    objects: [{ material }],
    withResetState: false
  })
  controller.handleContextLost(fakeEvent)
  controller.handleContextRestored()
  assert.equal(material.needsUpdate, true)
  assert.equal(counters.resumed, 1)
  assert.deepEqual(statusMessages, [LOST_MESSAGE, RESTORED_MESSAGE])
})

test("non-object materials are skipped without throwing", () => {
  const { controller, counters, fakeEvent } = createHarness({
    objects: [
      { material: null },
      { material: 42 },
      { material: [null, undefined] }
    ]
  })
  controller.handleContextLost(fakeEvent)
  controller.handleContextRestored()
  assert.equal(counters.resumed, 1)
  assert.equal(controller.getRestoreCount(), 1)
})

test("restore marks textures nested in shader uniforms and cyclic material metadata", () => {
  const nestedTexture = createTextureDouble()
  const sharedTexture = createTextureDouble()
  const cyclicMetadata = { nested: [{ value: nestedTexture }, sharedTexture] }
  cyclicMetadata.self = cyclicMetadata
  const material = createMaterialDouble({
    uniforms: { uDiffuse: { value: [nestedTexture] }, uShared: { value: sharedTexture } },
    userData: cyclicMetadata
  })
  const { controller, fakeEvent, counters } = createHarness({ objects: [{ material }] })

  controller.handleContextLost(fakeEvent)
  controller.handleContextRestored()

  assert.equal(material.needsUpdate, true)
  assert.equal(nestedTexture.needsUpdate, true)
  assert.equal(sharedTexture.needsUpdate, true)
  assert.equal(counters.resumed, 1)
  assert.equal(controller.getRestoreCount(), 1)
})
