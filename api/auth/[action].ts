import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import {
  createSessionToken, getAdminPassword, header, isSameOrigin, isLegacyAdminSessionEnabled, jsonError,
  methodNotAllowed, queryParam, readBody, secureEqual, SESSION_COOKIE_NAME, SESSION_TTL_SECONDS,
  sessionAuthorized
} from "../_lib/http.js";
import { inspectNeonIdentityToken } from "../_lib/neon-auth.js";
import { neonStateToPrincipal } from "../_lib/authorization.js";

async function login(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  if (!isLegacyAdminSessionEnabled()) return jsonError(res, 410, "Login pemulihan admin lama dinonaktifkan. Gunakan Neon Auth.");
  if (!isSameOrigin(req)) return jsonError(res, 403, "Permintaan login harus berasal dari origin aplikasi.");
  const expected = getAdminPassword();
  if (expected.length < 16) return jsonError(res, 503, "Login admin belum dikonfigurasi. Atur EDU3D_ADMIN_PASSWORD di Vercel.");
  const body = readBody(req);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!secureEqual(password, expected)) return jsonError(res, 401, "Kredensial tidak valid.");
  try {
    const token = await createSessionToken();
    res.setHeader("Set-Cookie", SESSION_COOKIE_NAME + "=" + token + "; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=" + SESSION_TTL_SECONDS);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ authenticated: true, role: "admin", expiresIn: SESSION_TTL_SECONDS });
  } catch {
    return jsonError(res, 503, "Secret sesi belum dikonfigurasi. Atur EDU3D_SESSION_SECRET di Vercel.");
  }
}

async function logout(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  if (!isSameOrigin(req)) return jsonError(res, 403, "Permintaan logout harus berasal dari origin aplikasi.");
  res.setHeader("Set-Cookie", SESSION_COOKIE_NAME + "=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ authenticated: false });
}

async function session(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  try {
    const bearer = header(req, "authorization").replace(/^Bearer\\s+/i, "");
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

const handlers: Record<string, (req: ApiRequest, res: ApiResponse) => Promise<void>> = {
  login, logout, session
};

/** One Vercel function preserves the existing /api/auth/{login,logout,session} routes. */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const action = queryParam(req, "action");
  const selected = handlers[action];
  if (!selected) return jsonError(res, 404, "Endpoint autentikasi tidak ditemukan.");
  return selected(req, res);
}
