import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import { header, jsonError, methodNotAllowed, sessionAuthorized, isLegacyAdminSessionEnabled } from "../_lib/http.js";
import { inspectNeonIdentityToken } from "../_lib/neon-auth.js";
import { neonStateToPrincipal } from "../_lib/authorization.js";
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  try {
    const bearer = header(req, "authorization").replace(/^Bearer\s+/i, "");
    if (bearer) {
      const state = await inspectNeonIdentityToken(bearer), principal = neonStateToPrincipal(state);
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ authenticated: Boolean(principal), role: principal?.role ?? null,
        identityVerified: state.identityVerified, membershipActive: state.membershipActive,
        membershipRole: state.membershipRole, authorizationAvailable: state.authorizationAvailable });
      return;
    }
    const authenticated = isLegacyAdminSessionEnabled() && await sessionAuthorized(req);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ authenticated, role: authenticated ? "admin" : null,
      identityVerified: false, membershipActive: false, authorizationAvailable: true });
  } catch { return jsonError(res, 500, "Status sesi tidak dapat diperiksa."); }
}
