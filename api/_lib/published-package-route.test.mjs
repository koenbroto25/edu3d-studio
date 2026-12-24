import test from "node:test";
import assert from "node:assert/strict";
import handler from "../published-package.ts";

function response() {
  return {
    statusCode: 0,
    headers: {},
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    json(value) { this.body = value; },
    end() {}
  };
}

test("published-package route loads and rejects anonymous access before storage or database work", async () => {
  const res = response();
  await handler({ method: "GET", headers: {}, url: "/api/published-package" }, res);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { error: "Unauthorized." });
});

test("published-package route rejects unsupported methods before authorization", async () => {
  const res = response();
  await handler({ method: "POST", headers: {}, url: "/api/published-package" }, res);
  assert.equal(res.statusCode, 405);
  assert.deepEqual(res.body, { error: "Method not allowed." });
});
