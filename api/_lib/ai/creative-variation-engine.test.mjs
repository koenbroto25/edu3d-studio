import { test } from "node:test"
import assert from "node:assert/strict"
import { generateProfile, compareProfiles, regenerate, validateProfile, CreativeHistory, listDimensions, dimensionOptions } from "./creative-variation-engine.ts"

test("variation: same seed produces identical profiles", () => {
  const a = generateProfile(12345); const b = generateProfile(12345)
  assert.deepEqual(a.dimensions, b.dimensions)
  assert.equal(a.metadata.dimensionHash, b.metadata.dimensionHash)
})

test("variation: different seeds can produce different profiles", () => {
  const a = generateProfile(1); const b = generateProfile(2)
  const cmp = compareProfiles(a, b)
  assert.ok(cmp.similarity < 1.0)
  assert.ok(cmp.differences.length > 0)
})

test("variation: profile dimensions conform to allowed options", () => {
  const profile = generateProfile(42)
  for (const name of listDimensions()) assert.ok(dimensionOptions(name).includes(profile.dimensions[name]))
})

test("variation: validateProfile passes for a freshly generated profile", () => {
  const profile = generateProfile(99)
  const result = validateProfile(profile)
  assert.equal(result.ok, true)
})

test("variation: compareProfiles reports identical for same seed", () => {
  const a = generateProfile(7); const b = generateProfile(7)
  const cmp = compareProfiles(a, b)
  assert.equal(cmp.identical, true)
  assert.equal(cmp.similarity, 1.0)
})

test("variation: regenerate preserves unchanged dimensions from parent", () => {
  const parent = generateProfile(100)
  const child = regenerate(parent, ["colorTheme", "layout"], 999)
  for (const name of listDimensions()) {
    if (name === "colorTheme" || name === "layout") continue
    assert.equal(child.dimensions[name], parent.dimensions[name])
  }
  assert.equal(child.metadata.parentSeed, parent.seed)
  assert.deepEqual(child.metadata.regeneratedDimensions, ["colorTheme", "layout"])
})

test("variation: CreativeHistory records and lists profiles per project", () => {
  const history = new CreativeHistory()
  history.record("proj-a", generateProfile(1))
  history.record("proj-a", generateProfile(2))
  history.record("proj-b", generateProfile(1))
  assert.equal(history.size("proj-a"), 2)
  assert.equal(history.size("proj-b"), 1)
})

test("variation: CreativeHistory.findDuplicateByHash catches identical dimensions", () => {
  const history = new CreativeHistory()
  const original = generateProfile(50)
  history.record("proj", original)
  const sameDimensions = generateProfile(51, { overrides: original.dimensions })
  const dup = history.findDuplicateByHash("proj", sameDimensions)
  assert.ok(dup)
  assert.equal(dup.seed, original.seed)
})

test("variation: listDimensions returns all 10 required dimensions", () => {
  const names = listDimensions()
  const required = ["layout", "colorTheme", "typography", "animationStyle", "cameraMovement", "sceneComposition", "narrationStyle", "interactionStyle", "difficultyLevel", "learningApproach"]
  for (const r of required) assert.ok(names.includes(r))
  assert.equal(names.length, 10)
})

test("variation: seed influences creative fields, not learning facts", () => {
  const profile = generateProfile(123)
  const keys = Object.keys(profile.dimensions)
  for (const key of keys) assert.ok(!/fact|objective|answer|content|lesson/i.test(key))
})
