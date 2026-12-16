import { test } from "node:test"
import assert from "node:assert/strict"
import handler from "./generate-pipeline.ts"

const TOKEN = "edu3d-pipeline-test-token-with-32-characters"

function makeResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    status(code) { this.statusCode = code; return this },
    setHeader(name, value) { this.headers[name] = value },
    json(value) { this.body = value },
    end() {}
  }
}

test("pipeline endpoint rejects methods other than POST", async () => {
  const res = makeResponse()
  await handler({ method: "GET", headers: {} }, res)
  assert.equal(res.statusCode, 405)
  assert.equal(res.headers.Allow, "POST")
})

test("pipeline endpoint requires an authorized principal", async () => {
  const previous = process.env.EDU3D_API_TOKEN
  delete process.env.EDU3D_API_TOKEN
  try {
    const res = makeResponse()
    await handler({ method: "POST", headers: {}, body: { title: "X", brief: "Y" } }, res)
    assert.equal(res.statusCode, 401)
  } finally {
    if (previous === undefined) delete process.env.EDU3D_API_TOKEN
    else process.env.EDU3D_API_TOKEN = previous
  }
})

test("pipeline endpoint validates input and restricts to verified free models", async () => {
  const previous = process.env.EDU3D_API_TOKEN
  process.env.EDU3D_API_TOKEN = TOKEN
  try {
    const invalidTitle = makeResponse()
    await handler({ method: "POST", headers: { authorization: `Bearer ${TOKEN}` }, body: { title: "", brief: "Brief" } }, invalidTitle)
    assert.equal(invalidTitle.statusCode, 400)

    const paidModel = makeResponse()
    await handler({ method: "POST", headers: { authorization: `Bearer ${TOKEN}` }, body: { title: "Test", brief: "Brief", model: "gemini-2.5-pro" } }, paidModel)
    assert.equal(paidModel.statusCode, 400)

    const incompleteLearning = makeResponse()
    await handler({ method: "POST", headers: { authorization: `Bearer ${TOKEN}` }, body: { title: "Test", brief: "Brief", kind: "learning" } }, incompleteLearning)
    assert.equal(incompleteLearning.statusCode, 400)

    const badStage = makeResponse()
    await handler({ method: "POST", headers: { authorization: `Bearer ${TOKEN}` }, body: { title: "Test", brief: "Brief", regenerate: ["publish"] } }, badStage)
    assert.equal(badStage.statusCode, 400)
  } finally {
    if (previous === undefined) delete process.env.EDU3D_API_TOKEN
    else process.env.EDU3D_API_TOKEN = previous
  }
})

test("pipeline endpoint bounds UTF-8 brief bytes before model execution", async () => {
  const previous = process.env.EDU3D_API_TOKEN
  process.env.EDU3D_API_TOKEN = TOKEN
  try {
    const res = makeResponse()
    await handler({ method: "POST", headers: { authorization: `Bearer ${TOKEN}` }, body: { title: "Test", brief: "é".repeat(7000) } }, res)
    assert.equal(res.statusCode, 413)
  } finally {
    if (previous === undefined) delete process.env.EDU3D_API_TOKEN
    else process.env.EDU3D_API_TOKEN = previous
  }
})

test("pipeline endpoint bounds combined learning brief and source text", async () => {
  const previous = process.env.EDU3D_API_TOKEN
  process.env.EDU3D_API_TOKEN = TOKEN
  try {
    const res = makeResponse()
    await handler({ method: "POST", headers: { authorization: `Bearer ${TOKEN}` }, body: { title: "Test", brief: "Explain matter.", kind: "learning", subject: "Science", grade: "Grade 7", sourceText: "x".repeat(12_001) } }, res)
    assert.equal(res.statusCode, 413)
  } finally {
    if (previous === undefined) delete process.env.EDU3D_API_TOKEN
    else process.env.EDU3D_API_TOKEN = previous
  }
})

test("pipeline endpoint enforces bounded request size", async () => {
  const previous = process.env.EDU3D_API_TOKEN
  process.env.EDU3D_API_TOKEN = TOKEN
  try {
    const res = makeResponse()
    await handler({ method: "POST", headers: { authorization: `Bearer ${TOKEN}` }, body: { title: "Test", brief: "B", previous: { plan: "x".repeat(270_000) } } }, res)
    assert.equal(res.statusCode, 413)
  } finally {
    if (previous === undefined) delete process.env.EDU3D_API_TOKEN
    else process.env.EDU3D_API_TOKEN = previous
  }
})
