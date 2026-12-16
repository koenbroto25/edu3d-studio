import { belongsToWorkspace, type Principal } from "../authorization.js";

type ProjectManifestScope = {
  project?: {
    id?: unknown;
    workspaceId?: unknown;
  };
};

/** Match the project API's workspace boundary and bind the exact requested manifest ID. */
export function projectManifestBelongsToPrincipal(
  manifest: ProjectManifestScope,
  projectId: string,
  principal: Pick<Principal, "id" | "workspaceId">
): boolean {
  if (!manifest || typeof manifest !== "object" || !manifest.project || typeof manifest.project !== "object") return false;
  if (manifest.project.id !== projectId) return false;
  return belongsToWorkspace(manifest.project, {
    id: principal.id,
    role: "admin",
    workspaceId: principal.workspaceId
  });
}
