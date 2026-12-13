import { createInternalNeonAuth } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";
const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
const authInstance = authUrl ? createInternalNeonAuth(authUrl, { adapter: BetterAuthReactAdapter() }) : null;
function requireAuth() {
  if (!authInstance) throw new Error("Neon Auth belum dikonfigurasi. Atur VITE_NEON_AUTH_URL untuk mode trial.");
  return authInstance;
}
function throwAuthError(result: { error?: { message?: string } | null }) {
  if (result.error) throw new Error(result.error.message || "Permintaan autentikasi gagal.");
}
export function isNeonAuthConfigured(): boolean { return Boolean(authInstance); }
export async function getNeonAccessToken(): Promise<string | null> { return authInstance ? authInstance.getJWTToken() : null; }
export async function getNeonSession() {
  if (!authInstance) return null;
  const result = await authInstance.adapter.getSession(); throwAuthError(result); return result.data?.session ?? null;
}
export async function signUpNeon(email: string, password: string, name: string): Promise<void> {
  const result = await requireAuth().adapter.signUp.email({ email, password, name }); throwAuthError(result);
}
export async function signInNeon(email: string, password: string): Promise<void> {
  const result = await requireAuth().adapter.signIn.email({ email, password }); throwAuthError(result);
}
type EmailOtpClient = { emailOtp: {
  verifyEmail(input: { email: string; otp: string }): Promise<{ error?: { message?: string } | null }>;
  sendVerificationOtp(input: { email: string; type: "email-verification" }): Promise<{ error?: { message?: string } | null }>;
}};
function emailOtpClient(): EmailOtpClient { return requireAuth().adapter as unknown as EmailOtpClient; }
export async function verifyNeonEmailOtp(email: string, otp: string): Promise<void> {
  const result = await emailOtpClient().emailOtp.verifyEmail({ email, otp }); throwAuthError(result);
}
export async function resendNeonEmailOtp(email: string): Promise<void> {
  const result = await emailOtpClient().emailOtp.sendVerificationOtp({ email, type: "email-verification" }); throwAuthError(result);
}
export async function signOutNeon(): Promise<void> {
  if (!authInstance) return;
  const result = await authInstance.adapter.signOut(); throwAuthError(result);
}
