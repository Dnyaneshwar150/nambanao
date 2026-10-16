import { env } from "@repo/env/web";
import { phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/client";

// Better Auth client for Owner login, talking to the API's /api/auth/* with cookies. Use
// `authClient.phoneNumber.sendOtp` / `.verify` to log in and `authClient.getSession()` to read
// who is logged in.
export const authClient = createAuthClient({
  baseURL: env.NEXT_PUBLIC_SERVER_URL,
  fetchOptions: { credentials: "include" },
  plugins: [phoneNumberClient()],
});
