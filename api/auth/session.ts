import type { ApiRequest, ApiResponse } from "../_lib/http";
import { jsonError, methodNotAllowed, sessionAuthorized } from "../_lib/http";

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  try {
    const authenticated = await sessionAuthorized(req);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ authenticated, role: authenticated ? "admin" : null });
  } catch {
    return jsonError(res, 500, "Status sesi tidak dapat diperiksa.");
  }
}
