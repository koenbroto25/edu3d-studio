import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import {
  createSessionToken, getAdminPassword, isSameOrigin, isLegacyAdminSessionEnabled, jsonError, methodNotAllowed,
  readBody, secureEqual, SESSION_COOKIE_NAME, SESSION_TTL_SECONDS
} from "../_lib/http.js";

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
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
