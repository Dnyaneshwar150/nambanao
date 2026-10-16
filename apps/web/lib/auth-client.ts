import { env } from "@repo/env/web";
import { phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Better Auth client for Owner login, talking to the API's /api/auth/* with cookies. Use
// `authClient.phoneNumber.sendOtp` / `.verify` to log in, `authClient.useSession()` (or
// `getSession()` outside React) to read who is logged in, and `authClient.signOut()` to log out.
// The useSession hook updates by itself after a verify or a sign-out.
export const authClient = createAuthClient({
  baseURL: env.NEXT_PUBLIC_SERVER_URL,
  fetchOptions: { credentials: "include" },
  plugins: [phoneNumberClient()],
});

// How long "Resend code" waits. Client-side only; the API rate-limits per IP.
export const RESEND_COOLDOWN_SECONDS = 30;

// Awaits a Better Auth client call and returns its error message, or undefined on success.
export async function authErrorOf(call: Promise<{ error: { message?: string } | null }>): Promise<string | undefined> {
  try {
    const { error } = await call;
    return error ? error.message || "Something went wrong. Please try again." : undefined;
  } catch {
    return "Couldn't reach the server. Please try again.";
  }
}
