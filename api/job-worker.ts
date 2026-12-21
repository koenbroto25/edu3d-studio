import { get, put } from "@vercel/blob"
import { secureEqual } from "./_lib/http.js"
import { createJobWorkerHandler } from "./_lib/job-worker.js"

declare const process: { env: Record<string, string | undefined> }

const handler = createJobWorkerHandler({
  blob: { get, put },
  authenticateWorker: async credential => {
    if (process.env.EDU3D_WORKER_ENABLED !== "true") return null
    const expected = process.env.EDU3D_WORKER_TOKEN ?? ""
    const workerId = process.env.EDU3D_WORKER_ID ?? ""
    const workspaceId = process.env.EDU3D_WORKER_WORKSPACE_ID ?? ""
    if (expected.length < 32 || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,119}$/.test(workerId)
      || !workspaceId || workspaceId.length > 128 || !secureEqual(credential, expected)) return null
    return { workerId, workspaceId }
  }
})

export default handler
