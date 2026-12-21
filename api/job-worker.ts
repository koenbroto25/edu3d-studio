import { get, put } from "@vercel/blob"
import {
  createEnvironmentTaskOperatorAuthenticator,
  createEnvironmentWorkerAuthenticator
} from "./_lib/worker-auth.js"
import { createJobWorkerHandler } from "./_lib/job-worker.js"

declare const process: { env: Record<string, string | undefined> }

const handler = createJobWorkerHandler({
  blob: { get, put },
  authenticateWorker: createEnvironmentWorkerAuthenticator(process.env),
  authenticateOperator: createEnvironmentTaskOperatorAuthenticator(process.env)
})

export default handler
