declare const process: { env: Record<string, string | undefined> };
import type { ApiRequest } from "./http.js";
import { header, secureEqual, sessionAuthorized, isSameOrigin, isLegacyAdminSessionEnabled } from "./http.js";
import { inspectNeonIdentityToken, type NeonAuthorizationState } from "./neon-auth.js";

export const DEFAULT_WORKSPACE_ID = "workspace:single-admin";
export const ADMIN_PRINCIPAL_ID = "principal:admin-bootstrap";
export const SERVICE_PRINCIPAL_ID = "principal:server-api-token";

export type PrincipalRole = "admin" | "author" | "reviewer" | "learner" | "service";
export type Principal = { id: string; role: PrincipalRole; workspaceId: string };
export type Capability =
  | "project:read" | "project:write" | "asset:read" | "asset:write"
  | "job:read" | "job:write" | "ai:read" | "ai:generate"
  | "review:read" | "review:submit" | "review:decide"
  | "publication:manage" | "learner:read";

const ROLE_CAPABILITIES: Record<PrincipalRole, ReadonlySet<Capability>> = {
  admin: new Set(["project:read","project:write","asset:read","asset:write","job:read","job:write","ai:read","ai:generate","review:read","review:submit","review:decide","publication:manage","learner:read"]),
  author: new Set(["project:read","project:write","asset:read","asset:write","job:read","job:write","ai:read","ai:generate","review:submit"]),
  reviewer: new Set(["review:read","review:decide"]),
  learner: new Set(["learner:read"]),
  service: new Set(["project:read","project:write","asset:read","asset:write","job:read","job:write"])
};

export function hasCapability(principal: Principal, capability: Capability): boolean {
  return ROLE_CAPABILITIES[principal.role].has(capability);
}

export function neonStateToPrincipal(state: NeonAuthorizationState): Principal | null {
  if (!state.identityVerified || !state.membershipActive || !state.userId || !state.workspaceId) return null;
  const roleByMembership: Record<string, PrincipalRole | null> = {
    owner: "admin", admin: "admin", editor: "author", reviewer: "reviewer", student: "learner", viewer: null
  };
  const role = roleByMembership[state.membershipRole ?? ""] ?? null;
  if (!role) return null;
  return { id: "user:" + state.userId, role, workspaceId: state.workspaceId };
}

export async function resolvePrincipal(req: ApiRequest): Promise<Principal | null> {
  const expected = process.env.EDU3D_API_TOKEN ?? "";
  const bearer = header(req, "authorization").replace(/^Bearer\s+/i, "");
  const supplied = header(req, "x-edu3d-api-token") || bearer;
  if (expected.length >= 32 && secureEqual(supplied, expected)) {
    return { id: SERVICE_PRINCIPAL_ID, role: "service", workspaceId: DEFAULT_WORKSPACE_ID };
  }
  if (bearer) {
    const principal = neonStateToPrincipal(await inspectNeonIdentityToken(bearer));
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
  const workspaceId = typeof resource?.workspaceId === "string" ? resource.workspaceId : DEFAULT_WORKSPACE_ID;
  return workspaceId === principal.workspaceId;
}

export function stampOwnership<T extends object>(resource: T, principal: Principal): T & { ownerId: string; workspaceId: string } {
  return { ...resource, ownerId: principal.id, workspaceId: principal.workspaceId } as T & { ownerId: string; workspaceId: string };
}

/** Enforce per-user ownership inside a shared workspace. Admin/service remain workspace-scoped. */
export function canAccessResource(resource: { workspaceId?: unknown; ownerId?: unknown } | null | undefined, principal: Principal): boolean {
  if (!belongsToWorkspace(resource, principal)) return false;
  if (principal.role === "admin" || principal.role === "service") return true;
  return principal.role === "author" && resource?.ownerId === principal.id;
}
