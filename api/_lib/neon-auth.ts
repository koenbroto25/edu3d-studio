import { Pool } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
declare const process: { env: Record<string, string | undefined> };

export const EDU3D_WORKSPACE_ID = "1fd74cb7-94af-4b1e-947a-34953af91f08";
export type NeonIdentity = { userId: string; email: string | null };
export type NeonAuthorizationState = {
  identityVerified: boolean; userId: string | null; membershipActive: boolean;
  membershipRole: string | null; workspaceId: string | null; authorizationAvailable: boolean;
};
type MembershipRow = { workspaceId: string; role: string; status: string };
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let cachedJwks: JWTVerifyGetKey | null = null;
let cachedJwksUrl = "";

export async function verifyNeonJwt(token: string, jwks: JWTVerifyGetKey, issuer: string): Promise<NeonIdentity | null> {
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer, algorithms: ["EdDSA"], requiredClaims: ["sub", "exp"], clockTolerance: 5
    });
    if (typeof payload.sub !== "string" || !UUID_PATTERN.test(payload.sub)) return null;
    return { userId: payload.sub, email: typeof payload.email === "string" ? payload.email : null };
  } catch { return null; }
}

export async function verifyNeonIdentityToken(token: string): Promise<NeonIdentity | null> {
  const baseUrl = process.env.NEON_AUTH_BASE_URL ?? process.env.VITE_NEON_AUTH_URL ?? "";
  const jwksUrl = process.env.NEON_AUTH_JWKS_URL ?? "";
  const issuer = process.env.NEON_AUTH_ISSUER ?? baseUrl;
  if (!baseUrl || !jwksUrl || !issuer) return null;
  try {
    if (!cachedJwks || cachedJwksUrl !== jwksUrl) {
      cachedJwks = createRemoteJWKSet(new URL(jwksUrl)); cachedJwksUrl = jwksUrl;
    }
    return await verifyNeonJwt(token, cachedJwks, issuer);
  } catch { return null; }
}

let authzPool: Pool | undefined;
function getAuthzPool(): Pool {
  const connectionString = process.env.EDU3D_AUTHZ_DATABASE_URL ?? "";
  if (!connectionString) throw new Error("EDU3D_AUTHZ_DATABASE_URL is required for isolated Neon Auth membership lookup.");
  if (!authzPool) authzPool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5_000, idleTimeoutMillis: 10_000 });
  return authzPool;
}

async function loadWorkspaceMembership(userId: string): Promise<MembershipRow | null> {
  const workspaceId = process.env.EDU3D_WORKSPACE_ID ?? EDU3D_WORKSPACE_ID;
  const client = await getAuthzPool().connect();
  let began = false;
  try {
    await client.query("BEGIN");
    began = true;
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    const result = await client.query(
      `SELECT wm.workspace_id::text AS "workspaceId", wm.role, wm.status
       FROM public.workspace_memberships AS wm
       INNER JOIN public.workspaces AS w ON w.id = wm.workspace_id
       WHERE wm.user_id = $1::uuid AND wm.workspace_id = $2::uuid
         AND wm.status = 'active' AND w.status = 'active'
       LIMIT 1`,
      [userId, workspaceId]
    ) as { rows?: MembershipRow[] };
    await client.query("COMMIT");
    return result.rows?.[0] ?? null;
  } catch (error) {
    if (began) {
      try { await client.query("ROLLBACK"); } catch { /* preserve original error */ }
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function inspectNeonIdentityToken(token: string): Promise<NeonAuthorizationState> {
  const identity = await verifyNeonIdentityToken(token);
  if (!identity) return {
    identityVerified: false, userId: null, membershipActive: false, membershipRole: null,
    workspaceId: null, authorizationAvailable: Boolean(process.env.DATABASE_URL || process.env.NEON_DATABASE_URL)
  };
  try {
    const membership = await loadWorkspaceMembership(identity.userId);
    return {
      identityVerified: true, userId: identity.userId, membershipActive: membership?.status === "active",
      membershipRole: membership?.role ?? null, workspaceId: membership?.workspaceId ?? null, authorizationAvailable: true
    };
  } catch {
    return {
      identityVerified: true, userId: identity.userId, membershipActive: false, membershipRole: null,
      workspaceId: null, authorizationAvailable: false
    };
  }
}
