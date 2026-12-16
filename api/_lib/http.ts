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

export const SESSION_COOKIE_NAME = "edu3d_session";
export const SESSION_TTL_SECONDS = 8 * 60 * 60;

// Legacy shared-password sessions are disabled unless an operator explicitly opts in.
export function isLegacyAdminSessionEnabled(): boolean {
  return process.env.EDU3D_ALLOW_LEGACY_ADMIN_SESSION === "true";
}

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

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function cookieValue(req: ApiRequest, name: string): string {
  const cookie = header(req, "cookie");
  for (const item of cookie.split(";")) {
    const separator = item.indexOf("=");
    if (separator < 0) continue;
    if (item.slice(0, separator).trim() === name) return item.slice(separator + 1).trim();
  }
  return "";
}

export function getAdminPassword(): string {
  return process.env.EDU3D_ADMIN_PASSWORD ?? "";
}

function getSessionSecret(): string {
  return process.env.EDU3D_SESSION_SECRET ?? "";
}

export function isSameOrigin(req: ApiRequest): boolean {
  const origin = header(req, "origin");
  const host = header(req, "x-forwarded-host") || header(req, "host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

export async function createSessionToken(now = Date.now()): Promise<string> {
  const secret = getSessionSecret();
  if (secret.length < 32) throw new Error("EDU3D_SESSION_SECRET must contain at least 32 characters.");
  const payload = new TextEncoder().encode(JSON.stringify({
    role: "admin",
    issuedAt: now,
    expiresAt: now + SESSION_TTL_SECONDS * 1000
  }));
  const encodedPayload = encodeBase64Url(payload);
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(encodedPayload)));
  return encodedPayload + "." + encodeBase64Url(signature);
}

export async function sessionAuthorized(req: ApiRequest, now = Date.now()): Promise<boolean> {
  const secret = getSessionSecret();
  if (secret.length < 32) return false;
  const token = cookieValue(req, SESSION_COOKIE_NAME);
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  try {
    const payloadBytes = decodeBase64Url(parts[0]);
    const signature = decodeBase64Url(parts[1]);
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
    );
    const signatureBuffer = signature.slice().buffer as ArrayBuffer;
    const signedPayload = new TextEncoder().encode(parts[0]);
    const valid = await crypto.subtle.verify("HMAC", key, signatureBuffer, signedPayload.buffer as ArrayBuffer);
    if (!valid) return false;
    const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      role?: string; issuedAt?: number; expiresAt?: number;
    };
    return payload.role === "admin"
      && typeof payload.issuedAt === "number"
      && payload.issuedAt <= now + 60_000
      && typeof payload.expiresAt === "number"
      && payload.expiresAt > now
      && payload.expiresAt - payload.issuedAt <= SESSION_TTL_SECONDS * 1000;
  } catch {
    return false;
  }
}

export async function authorized(req: ApiRequest): Promise<boolean> {
  const expected = process.env.EDU3D_API_TOKEN ?? "";
  if (expected.length >= 32) {
    const bearer = header(req, "authorization").replace(/^Bearer\s+/i, "");
    const supplied = header(req, "x-edu3d-api-token") || bearer;
    if (secureEqual(supplied, expected)) return true;
  }
  const session = isLegacyAdminSessionEnabled() && await sessionAuthorized(req);
  if (!session) return false;
  const method = (req.method ?? "GET").toUpperCase();
  return ["GET", "HEAD", "OPTIONS"].includes(method) || isSameOrigin(req);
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

// Collect every configured Google API key without exposing values to callers.
// Numeric suffixes are sorted so GOOGLE_API_KEY_2 follows GOOGLE_API_KEY_1,
// while missing numbers do not prevent later keys from being used.
export function getGeminiApiKeys(): string[] {
  return Object.entries(process.env)
    .filter(([name, value]) => /^GOOGLE_API_KEY(?:_\d+)?$/.test(name) && typeof value === "string" && value.trim().length > 0)
    .sort(([a], [b]) => {
      const number = (name: string) => {
        const match = name.match(/^GOOGLE_API_KEY(?:_(\d+))?$/);
        return match?.[1] ? Number(match[1]) : 0;
      };
      return number(a) - number(b);
    })
    .map(([, value]) => (value ?? "").trim());
}

let geminiKeyCursor = 0;
const geminiKeyCooldownUntil = new Map<string, number>();

function retryAfterMs(response: Response, now: number): number {
  const value = response.headers.get("retry-after");
  if (value) {
    const seconds = Number(value);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, 15 * 60 * 1000);
    const date = Date.parse(value);
    if (Number.isFinite(date)) return Math.max(0, Math.min(date - now, 15 * 60 * 1000));
  }
  return response.status === 429 ? 60_000 : 15_000;
}

async function isQuotaFailure(response: Response): Promise<boolean> {
  if (response.status === 429) return true;
  if (response.status !== 403) return false;
  try {
    const body = await response.clone().text();
    return /RESOURCE_EXHAUSTED|rateLimitExceeded|quotaExceeded|userRateLimitExceeded/i.test(body);
  } catch {
    return false;
  }
}

// Round-robin selection is atomic within one Node.js runtime. Vercel may run
// multiple isolated instances, so this in-memory cursor/cooldown is best-effort
// across instances; globally coordinated rotation requires a shared store.
export async function fetchGemini(input: string, init: RequestInit = {}): Promise<Response> {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) throw new Error("No Google API keys are configured.");
  const now = Date.now();
  const start = geminiKeyCursor % keys.length;
  geminiKeyCursor = (start + 1) % keys.length;
  const eligible = keys
    .map((apiKey, index) => ({ apiKey, index, cooldownUntil: geminiKeyCooldownUntil.get(apiKey) ?? 0 }))
    .filter((entry) => entry.cooldownUntil <= now)
    .sort((a, b) => ((a.index - start + keys.length) % keys.length) - ((b.index - start + keys.length) % keys.length));
  if (eligible.length === 0) {
    throw new Error("All configured Google API keys are temporarily cooling down. Retry later.");
  }

  let lastResponse: Response | undefined;
  let lastError: unknown;
  for (const { apiKey } of eligible) {
    const headers = new Headers(init.headers);
    headers.set("x-goog-api-key", apiKey);
    try {
      const response = await fetch(input, { ...init, headers });
      if (response.status === 401 || await isQuotaFailure(response)) {
        const cooldown = response.status === 401 ? 5 * 60 * 1000 : retryAfterMs(response, Date.now());
        geminiKeyCooldownUntil.set(apiKey, Date.now() + cooldown);
        lastResponse = response;
        continue;
      }
      if ([500, 502, 503, 504].includes(response.status)) {
        lastResponse = response;
        continue;
      }
      // Permission/model errors and ordinary request errors are not key failures.
      return response;
    } catch (error) {
      lastError = error;
    }
  }
  if (lastResponse) return lastResponse;
  throw lastError instanceof Error ? lastError : new Error("All eligible Google API keys failed.");
}

export function isSafeModelName(model: string): boolean {
  return /^(?:models\/)?[a-zA-Z0-9._-]{1,100}$/.test(model);
}
