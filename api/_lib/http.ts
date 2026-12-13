declare const process: { env: Record<string, string | undefined> };

export type ApiRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
};
export type ApiResponse = {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(value: unknown): void;
  end(data?: Uint8Array | string): void;
};

export function header(req: ApiRequest, name: string): string {
  const key = Object.keys(req.headers).find((item) => item.toLowerCase() === name.toLowerCase());
  if (!key) return "";
  const value = req.headers[key];
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function queryParam(req: ApiRequest, name: string): string {
  const value = req.query?.[name];
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function secureEqual(left: string, right: string): boolean {
  if (!left || !right || left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i += 1) {
    difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return difference === 0;
}

export function authorized(req: ApiRequest): boolean {
  const expected = process.env.EDU3D_API_TOKEN ?? "";
  if (expected.length < 32) return false;
  const bearer = header(req, "authorization").replace(/^Bearer\s+/i, "");
  const supplied = header(req, "x-edu3d-api-token") || bearer;
  return secureEqual(supplied, expected);
}

export function methodNotAllowed(res: ApiResponse, allowed: string): void {
  res.setHeader("Allow", allowed);
  res.status(405).json({ error: "Method not allowed." });
}

export function readBody(req: ApiRequest): Record<string, unknown> | null {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) return null;
  return req.body as Record<string, unknown>;
}

export function jsonError(res: ApiResponse, status: number, message: string): void {
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json({ error: message });
}

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY?.trim()
    || process.env.GOOGLE_API_KEY_1?.trim()
    || "";
}

export function isSafeModelName(model: string): boolean {
  return /^(?:models\/)?[a-zA-Z0-9._-]{1,100}$/.test(model);
}
