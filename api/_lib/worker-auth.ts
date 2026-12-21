import { secureEqual } from "./http.js"

export type ConfiguredWorkerIdentity = { workerId: string; workspaceId: string }
type WorkerCredential = ConfiguredWorkerIdentity & { token: string }
type Environment = Record<string, string | undefined>

const WORKER_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,119}$/

function validCredential(value: unknown): value is WorkerCredential {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return typeof item.token === "string" && item.token.length >= 32
    && typeof item.workerId === "string" && WORKER_ID_PATTERN.test(item.workerId)
    && typeof item.workspaceId === "string" && item.workspaceId.length > 0 && item.workspaceId.length <= 128
}

/**
 * Resolves worker identities only from server environment configuration.
 * A malformed credential registry disables every worker rather than falling
 * back to a partial or ambiguous identity map.
 */
export function createEnvironmentWorkerAuthenticator(environment: Environment) {
  return async (credential: string): Promise<ConfiguredWorkerIdentity | null> => {
    if (environment.EDU3D_WORKER_ENABLED !== "true" || typeof credential !== "string" || !credential) return null

    let configured: WorkerCredential[] = []
    const registry = environment.EDU3D_WORKER_CREDENTIALS_JSON
    if (registry !== undefined && registry !== "") {
      try {
        const parsed: unknown = JSON.parse(registry)
        if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 20 || !parsed.every(validCredential)) return null
        configured = parsed
      } catch {
        return null
      }
    } else {
      const single = {
        token: environment.EDU3D_WORKER_TOKEN ?? "",
        workerId: environment.EDU3D_WORKER_ID ?? "",
        workspaceId: environment.EDU3D_WORKER_WORKSPACE_ID ?? ""
      }
      if (!validCredential(single)) return null
      configured = [single]
    }

    const workerIds = configured.map(item => item.workerId)
    const tokens = configured.map(item => item.token)
    if (new Set(workerIds).size !== workerIds.length || new Set(tokens).size !== tokens.length) return null

    const matched = configured.find(item => secureEqual(credential, item.token))
    return matched ? { workerId: matched.workerId, workspaceId: matched.workspaceId } : null
  }
}

export type ConfiguredTaskOperatorIdentity = { operatorId: string; workspaceId: string }
type TaskOperatorCredential = ConfiguredTaskOperatorIdentity & { token: string }

function validOperatorCredential(value: unknown): value is TaskOperatorCredential {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return typeof item.token === "string" && item.token.length >= 32
    && typeof item.operatorId === "string" && WORKER_ID_PATTERN.test(item.operatorId)
    && typeof item.workspaceId === "string" && item.workspaceId.length > 0 && item.workspaceId.length <= 128
}

/** Operator actions are separately gated and never share the worker credential namespace. */
export function createEnvironmentTaskOperatorAuthenticator(environment: Environment) {
  return async (credential: string): Promise<ConfiguredTaskOperatorIdentity | null> => {
    if (environment.EDU3D_TASK_OPERATOR_ENABLED !== "true" || typeof credential !== "string" || !credential) return null
    let configured: TaskOperatorCredential[] = []
    const registry = environment.EDU3D_TASK_OPERATOR_CREDENTIALS_JSON
    if (registry !== undefined && registry !== "") {
      try {
        const parsed: unknown = JSON.parse(registry)
        if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 20 || !parsed.every(validOperatorCredential)) return null
        configured = parsed
      } catch {
        return null
      }
    } else {
      const single = {
        token: environment.EDU3D_TASK_OPERATOR_TOKEN ?? "",
        operatorId: environment.EDU3D_TASK_OPERATOR_ID ?? "",
        workspaceId: environment.EDU3D_TASK_OPERATOR_WORKSPACE_ID ?? ""
      }
      if (!validOperatorCredential(single)) return null
      configured = [single]
    }
    const operatorIds = configured.map(item => item.operatorId)
    const tokens = configured.map(item => item.token)
    if (new Set(operatorIds).size !== operatorIds.length || new Set(tokens).size !== tokens.length) return null
    const matched = configured.find(item => secureEqual(credential, item.token))
    return matched ? { operatorId: matched.operatorId, workspaceId: matched.workspaceId } : null
  }
}
