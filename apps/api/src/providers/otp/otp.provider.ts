import { env } from "@repo/env/server";
import { createTwilioVerifyProvider } from "./twilio-verify.otp-provider.js";

// Result of checking a code: right, wrong (may retry), or no longer checkable (expired, used up
// or never sent), which needs a new code.
export type OtpCheckResult = "approved" | "wrong" | "expired";

// Anything that can deliver a one-time code to a phone and later check it. The OTP service
// depends only on this, so swapping providers (MSG91, an in-house generator over plain SMS, …)
// is one new file implementing it plus the line below. Phones are E.164 (+919876543210).
export type OtpProvider = {
  name: string;
  // Generates a fresh code and texts it to `to`. Throws an AppError when it can't be sent.
  start(to: string): Promise<void>;
  // Checks `code` against the newest code sent to `to`.
  check(to: string, code: string): Promise<OtpCheckResult>;
};

// The app's OTP provider, built once at startup.
export const otpProvider: OtpProvider = createTwilioVerifyProvider({
  accountSid: env.TWILIO_ACCOUNT_SID,
  authToken: env.TWILIO_AUTH_TOKEN,
  serviceSid: env.TWILIO_VERIFY_SERVICE_SID,
});
