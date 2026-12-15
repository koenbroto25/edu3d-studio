declare const process: { env: Record<string, string | undefined> };
import type { ApiRequest } from "./http.js";
import { header, secureEqual, sessionAuthorized, isSameOrigin, isLegacyAdminSessionEnabled } from "./http.js";
import { inspectNeonIdentityToken, type NeonAuthorizationState } from "./neon-auth.js";

export const DEFAULT_WORKSPACE_ID = "workspace:single-admin";
export const ADMIN_PRINCIPAL_ID = "principal:admin-bootstrap";
export const SERVICE_PRINCIPAL_ID = "principal:server-api-token";

export type Principal = { id: string; role: "admin" | "service"; workspaceId: string };

export function neonStateToPrincipal(state: NeonAuthorizationState): Principal | null {
  if (!state.identityVerified || !state.membershipActive || !state.userId || !state.workspaceId) return null;
  if (state.membershipRole !== "owner" && state.membershipRole !== "admin") return null;
  return { id: "user:" + state.userId, role: "admin", workspaceId: state.workspaceId };
}

export async function resolvePrincipal(req: ApiRequest): Promise<Principal | null> {
  const expected = process.env.EDU3D_API_TOKEN ?? "";
  const bearer = header(req, "authorization").replace(/^Bearer\s+/i, "");
  const supplied = header(req, "x-edu3d-api-token") || bearer;
  if (expected.length >= 32 && secureEqual(supplied, expected)) {
    return { id: SERVICE_PRINCIPAL_ID, role: "service", workspaceId: DEFAULT_WORKSPACE_ID };
  }
  if (bearer) {
    const principal = neonStateToPrincipal(await inspectNeonIdentityToken(bearer, header(req, "x-edu3d-workspace-id") || undefined));
    if (!principal) return null;
    const method = (req.method ?? "GET").toUpperCase();
    if (!["GET", "HEAD", "OPTIONS"].includes(method) && !isSameOrigin(req)) return null;
    return principal;
  }
  if (!isLegacyAdminSessionEnabled() || !await sessionAuthorized(req)) return null;
  const method = (req.method ?? "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && !isSameOrigin(req)) return null;
  return { id: ADMIN_PRINCIPAL_ID, role: "admin", workspaceId: DEFAULT_WORKSPACE_ID };
}

export function belongsToWorkspace(resource: { workspaceId?: unknown } | null | undefined, principal: Principal): boolean {
  const workspaceId = resource?.workspaceId;
  // Only genuinely legacy records (missing/null scope) inherit the single-admin workspace.
  // A present but malformed scope must fail closed rather than silently becoming default-owned.
  if (workspaceId === undefined || workspaceId === null) {
    return principal.workspaceId === DEFAULT_WORKSPACE_ID;
  }
  if (typeof workspaceId !== "string" || workspaceId.trim().length === 0) return false;
  return workspaceId === principal.workspaceId;
}

export function stampOwnership<T extends object>(resource: T, principal: Principal): T & { ownerId: string; workspaceId: string } {
  return { ...resource, ownerId: principal.id, workspaceId: principal.workspaceId } as T & { ownerId: string; workspaceId: string };
}
