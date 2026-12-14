import type { ApiRequest, ApiResponse } from "./_lib/http.js";
import { methodNotAllowed } from "./_lib/http.js";

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== "GET") return methodNotAllowed(res, "GET");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    service: "edu3d-studio-api",
    status: "ok",
    aiGateway: "protected",
    timestamp: new Date().toISOString()
  });
}
