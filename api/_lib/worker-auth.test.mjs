import test from "node:test"
import assert from "node:assert/strict"
import { createEnvironmentWorkerAuthenticator, createEnvironmentTaskOperatorAuthenticator } from "./worker-auth.ts"

const tokenA = "worker-a-secret-with-at-least-32-characters"
const tokenB = "worker-b-secret-with-at-least-32-characters"

test("worker auth is disabled unless the explicit feature flag is enabled", async () => {
  const auth = createEnvironmentWorkerAuthenticator({
    EDU3D_WORKER_TOKEN: tokenA, EDU3D_WORKER_ID: "worker-a", EDU3D_WORKER_WORKSPACE_ID: "workspace:a"
  })
  assert.equal(await auth(tokenA), null)
})

test("single-worker environment credentials derive identity and workspace on the server", async () => {
  const auth = createEnvironmentWorkerAuthenticator({
    EDU3D_WORKER_ENABLED: "true", EDU3D_WORKER_TOKEN: tokenA,
    EDU3D_WORKER_ID: "worker-a", EDU3D_WORKER_WORKSPACE_ID: "workspace:a"
  })
  assert.deepEqual(await auth(tokenA), { workerId: "worker-a", workspaceId: "workspace:a" })
  assert.equal(await auth("wrong-token"), null)
})

test("credential registry supports two independent worker identities", async () => {
  const auth = createEnvironmentWorkerAuthenticator({
    EDU3D_WORKER_ENABLED: "true",
    EDU3D_WORKER_CREDENTIALS_JSON: JSON.stringify([
      { token: tokenA, workerId: "worker-a", workspaceId: "workspace:a" },
      { token: tokenB, workerId: "worker-b", workspaceId: "workspace:a" }
    ])
  })
  assert.deepEqual(await auth(tokenA), { workerId: "worker-a", workspaceId: "workspace:a" })
  assert.deepEqual(await auth(tokenB), { workerId: "worker-b", workspaceId: "workspace:a" })
})

test("malformed, duplicate or weak worker credential registries fail closed", async () => {
  for (const registry of [
    "{not-json",
    JSON.stringify([{ token: tokenA, workerId: "worker-a", workspaceId: "workspace:a" }, { token: tokenB, workerId: "worker-a", workspaceId: "workspace:a" }]),
    JSON.stringify([{ token: tokenA, workerId: "worker-a", workspaceId: "workspace:a" }, { token: tokenA, workerId: "worker-b", workspaceId: "workspace:a" }]),
    JSON.stringify([{ token: "short", workerId: "worker-a", workspaceId: "workspace:a" }])
  ]) {
    const auth = createEnvironmentWorkerAuthenticator({ EDU3D_WORKER_ENABLED: "true", EDU3D_WORKER_CREDENTIALS_JSON: registry })
    assert.equal(await auth(tokenA), null)
  }
})

const operatorToken = "operator-secret-with-at-least-32-characters"

test("task operator authentication has a separate explicit feature flag and workspace scope", async () => {
  const auth = createEnvironmentTaskOperatorAuthenticator({
    EDU3D_TASK_OPERATOR_ENABLED: "true",
    EDU3D_TASK_OPERATOR_TOKEN: operatorToken,
    EDU3D_TASK_OPERATOR_ID: "operator-a",
    EDU3D_TASK_OPERATOR_WORKSPACE_ID: "workspace:a"
  })
  assert.deepEqual(await auth(operatorToken), { operatorId: "operator-a", workspaceId: "workspace:a" })
  assert.equal(await auth(tokenA), null)
  const disabled = createEnvironmentTaskOperatorAuthenticator({
    EDU3D_TASK_OPERATOR_TOKEN: operatorToken,
    EDU3D_TASK_OPERATOR_ID: "operator-a",
    EDU3D_TASK_OPERATOR_WORKSPACE_ID: "workspace:a"
  })
  assert.equal(await disabled(operatorToken), null)
})

test("operator registry rejects duplicate identities and malformed entries", async () => {
  const registries = [
    "{bad-json",
    JSON.stringify([
      { token: operatorToken, operatorId: "operator-a", workspaceId: "workspace:a" },
      { token: tokenB, operatorId: "operator-a", workspaceId: "workspace:b" }
    ]),
    JSON.stringify([{ token: "short", operatorId: "operator-a", workspaceId: "workspace:a" }])
  ]
  for (const registry of registries) {
    const auth = createEnvironmentTaskOperatorAuthenticator({
      EDU3D_TASK_OPERATOR_ENABLED: "true",
      EDU3D_TASK_OPERATOR_CREDENTIALS_JSON: registry
    })
    assert.equal(await auth(operatorToken), null)
  }
})
