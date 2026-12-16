declare const process: { env: Record<string, string | undefined> };

import { discoverGeminiKeyEntries, getSharedGeminiKeyPool } from "./gemini-key-pool.js";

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
  return discoverGeminiKeyEntries().map((entry) => entry.key);
}

// Extract a non-secret model name from a Gemini URL for pool telemetry only.
function geminiModelFromUrl(input: string): string | undefined {
  const match = input.match(/\/models\/([A-Za-z0-9._-]+)(?::[A-Za-z]+)?/);
  return match?.[1];
}

/*
 * Send a Gemini request through the project-aware round-robin key pool.
 *
 * Each attempt selects the next eligible key. 429 cools down the key and its
 * whole project quota domain (sibling keys in that project are skipped for
 * the window); 401/403 quarantines only the offending key; 5xx/network
 * failures apply a bounded per-key backoff cooldown. The retry budget is
 * bounded per request and never sleeps, so request latency is not blocked.
 * When every key is ineligible the last provider response (if any) is
 * returned to the caller unchanged.
 */
export async function fetchGemini(input: string, init: RequestInit = {}): Promise<Response> {
  const pool = getSharedGeminiKeyPool();
  if (pool.configuredSize() === 0) throw new Error("No Google API keys are configured.");
  const maxAttempts = pool.maxAttempts();
  let lastResponse: Response | undefined;
  let lastError: unknown;
  let sentAny = false;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const entry = pool.acquire();
    if (!entry) {
      if (pool.isPaused()) throw new Error("Gemini key pool is paused by the operator.");
      pool.recordRetryExhausted();
      break;
    }
    const headers = new Headers(init.headers);
    headers.set("x-goog-api-key", entry.key);
    try {
      const response = await fetch(input, { ...init, headers });
      sentAny = true;
      const status = response.status;
      const model = geminiModelFromUrl(input);
      if (status === 429) {
        pool.reportQuota(entry.id, { model });
        lastResponse = response;
        continue;
      }
      if (status === 401) {
        pool.reportAuth(entry.id, { model });
        lastResponse = response;
        continue;
      }
      if (status === 403) {
        // Google may return 403 for quota exhaustion, invalid credentials, or
        // model/project permission errors. Only retry the first two classes;
        // a model-access denial must not quarantine a healthy API key.
        const errorText = await response.clone().text().catch(() => "");
        if (/RESOURCE_EXHAUSTED|quotaExceeded|rateLimitExceeded|userRateLimitExceeded|QUOTA_EXCEEDED|RATE_LIMIT_EXCEEDED/i.test(errorText)) {
          pool.reportQuota(entry.id, { model });
          lastResponse = response;
          continue;
        }
        if (/API_KEY_INVALID|API_KEY_EXPIRED|API_KEY_REVOKED|INVALID_API_KEY|UNAUTHENTICATED|invalid api key|api key not valid/i.test(errorText)) {
          pool.reportAuth(entry.id, { model });
          lastResponse = response;
          continue;
        }
        pool.reportClientError(entry.id, { model });
        return response;
      }
      if (status >= 500) {
        pool.reportTransient(entry.id, { model });
        lastResponse = response;
        continue;
      }
      if (status >= 400) {
        pool.reportClientError(entry.id, { model });
        return response;
      }
      pool.reportSuccess(entry.id, { model });
      return response;
    } catch (error) {
      pool.reportTransient(entry.id, {});
      lastError = error;
    }
  }
  if (lastResponse) return lastResponse;
  if (lastError instanceof Error) throw lastError;
  if (!sentAny) throw new Error("No eligible Google API keys are currently available.");
  throw new Error("All configured Google API keys failed.");
}

export function isSafeModelName(model: string): boolean {
  return /^(?:models\/)?[a-zA-Z0-9._-]{1,100}$/.test(model);
}
