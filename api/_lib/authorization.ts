declare const process: { env: Record<string, string | undefined> };

import type { ApiRequest } from "./http.ts";
import { header, secureEqual, sessionAuthorized, isSameOrigin } from "./http.ts";

/**
 * Current deployment intentionally supports one administrator workspace.
 * These stable IDs are server-owned; never accept them from request payloads.
 * Replace the bootstrap principal mapping only when a verified user/workspace
 * identity provider is introduced and every resource route is migrated.
 */
export const DEFAULT_WORKSPACE_ID = "workspace:single-admin";
export const ADMIN_PRINCIPAL_ID = "principal:admin-bootstrap";
export const SERVICE_PRINCIPAL_ID = "principal:server-api-token";

export type Principal = {
  id: string;
  role: "admin" | "service";
  workspaceId: string;
};

export async function resolvePrincipal(req: ApiRequest): Promise<Principal | null> {
  const expected = process.env.EDU3D_API_TOKEN ?? "";
  if (expected.length >= 32) {
    const bearer = header(req, "authorization").replace(/^Bearer\s+/i, "");
    const supplied = header(req, "x-edu3d-api-token") || bearer;
    if (secureEqual(supplied, expected)) {
      return { id: SERVICE_PRINCIPAL_ID, role: "service", workspaceId: DEFAULT_WORKSPACE_ID };
    }
  }

  if (!await sessionAuthorized(req)) return null;
  const method = (req.method ?? "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && !isSameOrigin(req)) return null;
  return { id: ADMIN_PRINCIPAL_ID, role: "admin", workspaceId: DEFAULT_WORKSPACE_ID };
}

export function belongsToWorkspace(
  resource: { workspaceId?: unknown } | null | undefined,
  principal: Principal
): boolean {
  // Records created before workspace scoping are treated as belonging to the
  // only existing administrator workspace. This fallback must be removed
  // before introducing any non-admin principal.
  const workspaceId = typeof resource?.workspaceId === "string"
    ? resource.workspaceId
    : DEFAULT_WORKSPACE_ID;
  return workspaceId === principal.workspaceId;
}

export function stampOwnership<T extends object>(
  resource: T,
  principal: Principal
): T & { ownerId: string; workspaceId: string } {
  return { ...resource, ownerId: principal.id, workspaceId: principal.workspaceId } as T & { ownerId: string; workspaceId: string };
}
