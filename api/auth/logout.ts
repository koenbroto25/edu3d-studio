import type { ApiRequest, ApiResponse } from "../_lib/http.js";
import { isSameOrigin, jsonError, methodNotAllowed, SESSION_COOKIE_NAME } from "../_lib/http.js";

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "POST") return methodNotAllowed(res, "POST");
  if (!isSameOrigin(req)) return jsonError(res, 403, "Permintaan logout harus berasal dari origin aplikasi.");
  res.setHeader("Set-Cookie", SESSION_COOKIE_NAME + "=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ authenticated: false });
}
