declare const process: { env: Record<string, string | undefined> };
import { get, head, put } from "@vercel/blob";
import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { jsonError, methodNotAllowed, queryParam, readBody } from "./_lib/http.js";
import { resolvePrincipal, belongsToWorkspace, type Principal } from "./_lib/authorization.js";
import { BlobRunStore, type PrivateRunBlobPort } from "./_lib/orchestration-store.js";
import { runEdu3dPilot, resumeEdu3dPilot, type RunRecord, type RunStore } from "./_lib/orchestration.js";

export interface OrchestrationRouteStore extends RunStore {
  read(runId: string): Promise<RunRecord | null>;
}
export interface OrchestrationRouteDependencies {
  enabled: boolean;
  resolvePrincipal: (req: ApiRequest) => Promise<Principal | null>;
  createStore: () => OrchestrationRouteStore;
}
export function createOrchestrationHandler(deps: OrchestrationRouteDependencies) {
  return async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
    if (!deps.enabled) return jsonError(res, 404, "Orchestrator is not enabled.");
    const principal = await deps.resolvePrincipal(req);
    if (!principal) return jsonError(res, 401, "Unauthorized.");
    if (req.method === "GET") {
      const id = queryParam(req, "id");
      if (!id) return jsonError(res, 400, "Run ID wajib diisi.");
      try {
        const run = await deps.createStore().read(id);
        if (!run || !belongsToWorkspace(run, principal)) return jsonError(res, 404, "Run tidak ditemukan.");
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ run });
      } catch {
        return jsonError(res, 502, "Run gagal dibaca dari private storage.");
      }
    }
    if (req.method === "POST") {
      if (principal.role !== "admin") return jsonError(res, 403, "Admin approval is required to start an orchestration run.");
      const body = readBody(req);
      const store = deps.createStore();
      const ownedStore: RunStore = {
        async create(record) {
          record.ownerId = principal.id; record.workspaceId = principal.workspaceId;
          await store.create(record);
        },
        async save(record) {
          record.ownerId = principal.id; record.workspaceId = principal.workspaceId;
          await store.save(record);
        }
      };
      try {
        if (body?.action === "pilot") {
          const run = await runEdu3dPilot(ownedStore);
          res.setHeader("Cache-Control", "no-store");
          return res.status(201).json({ run });
        }
        if (body?.action === "resume") {
          const runId = typeof body.runId === "string" ? body.runId : "";
          if (!runId) return jsonError(res, 400, "Run ID wajib diisi untuk resume.");
          const existing = await store.read(runId);
          if (!existing || !belongsToWorkspace(existing, principal) || existing.ownerId !== principal.id) {
            return jsonError(res, 404, "Run tidak ditemukan atau bukan milik pemiliknya.");
          }
          const run = await resumeEdu3dPilot(existing, ownedStore);
          res.setHeader("Cache-Control", "no-store");
          return res.status(200).json({ run });
        }
        return jsonError(res, 400, "Action yang tersedia: pilot atau resume.");
      } catch {
        return jsonError(res, 502, "Orchestration pilot gagal dijalankan atau dipulihkan.");
      }
    }
    return methodNotAllowed(res, "GET, POST");
  };
}

const blobPort = { get, head, put } as unknown as PrivateRunBlobPort;
const handler = createOrchestrationHandler({
  enabled: process.env.EDU3D_ORCHESTRATOR_ENABLED === "true",
  resolvePrincipal,
  createStore: () => new BlobRunStore(blobPort)
});
export default handler;
