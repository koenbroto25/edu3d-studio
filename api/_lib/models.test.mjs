import test from "node:test";
import assert from "node:assert/strict";
import handler from "../../src/server/ai/models.ts";

const TOKEN = "edu3d-test-token-with-at-least-32-characters";

function responseRecorder() {
  const state = { statusCode: 200, body: undefined, headers: {} };
  return {
    state,
    status(code) { state.statusCode = code; return this; },
    setHeader(name, value) { state.headers[name] = value; },
    json(value) { state.body = value; },
    end() {}
  };
}

async function withEnvironment(run) {
  const previous = {
    token: process.env.EDU3D_API_TOKEN,
    key: process.env.GOOGLE_API_KEY_1
  };
  const originalFetch = globalThis.fetch;
  process.env.EDU3D_API_TOKEN = TOKEN;
  process.env.GOOGLE_API_KEY_1 = "unit-test-google-key";
  try { await run(originalFetch); }
  finally {
    globalThis.fetch = originalFetch;
    if (previous.token === undefined) delete process.env.EDU3D_API_TOKEN;
    else process.env.EDU3D_API_TOKEN = previous.token;
    if (previous.key === undefined) delete process.env.GOOGLE_API_KEY_1;
    else process.env.GOOGLE_API_KEY_1 = previous.key;
  }
}

test("model discovery accepts a continuation token and returns the next page token", async () => {
  await withEnvironment(async () => {
    const requested = [];
    globalThis.fetch = async (url) => {
      requested.push(new URL(url).searchParams.get("pageToken"));
      return new Response(JSON.stringify({
        models: [{ name: "models/gemini-next", displayName: "Gemini Next" }],
        nextPageToken: "page-three"
      }), { status: 200 });
    };
    const res = responseRecorder();
    await handler({ method: "GET", headers: { authorization: "Bearer " + TOKEN }, query: { pageToken: "page-two" } }, res);
    assert.equal(res.state.statusCode, 200);
    assert.deepEqual(requested, ["page-two", "page-three"]);
    assert.equal(res.state.body.models[0].name, "models/gemini-next");
    assert.equal(res.state.body.nextPageToken, null);
    assert.equal(res.state.headers["Cache-Control"], "no-store");
  });
});

test("model discovery follows bounded pages, de-duplicates names and terminates repeated tokens", async () => {
  await withEnvironment(async () => {
    const requested = [];
    globalThis.fetch = async (url) => {
      const token = new URL(url).searchParams.get("pageToken") ?? "";
      requested.push(token);
      const page = requested.length;
      return new Response(JSON.stringify({
        models: [{ name: "models/shared" }, { name: "models/page-" + page }],
        nextPageToken: page === 1 ? "repeat-me" : "repeat-me"
      }), { status: 200 });
    };
    const res = responseRecorder();
    await handler({ method: "GET", headers: { authorization: "Bearer " + TOKEN } }, res);
    assert.equal(res.state.statusCode, 200);
    assert.deepEqual(requested, ["", "repeat-me"]);
    assert.equal(res.state.body.models.filter((model) => model.name === "models/shared").length, 1);
    assert.equal(res.state.body.nextPageToken, null);
  });
});

test("model discovery rejects oversized continuation tokens before provider access", async () => {
  await withEnvironment(async () => {
    let calls = 0;
    globalThis.fetch = async () => { calls += 1; return new Response("{}", { status: 200 }); };
    const res = responseRecorder();
    await handler({ method: "GET", headers: { authorization: "Bearer " + TOKEN }, query: { pageToken: "x".repeat(4097) } }, res);
    assert.equal(res.state.statusCode, 400);
    assert.equal(calls, 0);
  });
});

test("model discovery redacts provider error bodies", async () => {
  await withEnvironment(async () => {
    globalThis.fetch = async () => new Response("private-provider-diagnostic-secret", { status: 403 });
    const res = responseRecorder();
    await handler({ method: "GET", headers: { authorization: "Bearer " + TOKEN } }, res);
    assert.equal(res.state.statusCode, 502);
    assert.doesNotMatch(JSON.stringify(res.state.body), /private-provider-diagnostic-secret/);
  });
});

test("model discovery requires authentication", async () => {
  const res = responseRecorder();
  await handler({ method: "GET", headers: {} }, res);
  assert.equal(res.state.statusCode, 401);
});
