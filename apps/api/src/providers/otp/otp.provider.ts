import { env } from "@repo/env/server";
import { createConsoleOtpProvider } from "./console.otp-provider.js";
import { createTwilioVerifyProvider } from "./twilio-verify.otp-provider.js";

// Result of checking a code: right, wrong (may retry), or no longer checkable (expired, used up
// or never sent), which needs a new code.
export type OtpCheckResult = "approved" | "wrong" | "expired";

// Anything that can deliver a one-time code to a phone and later check it. Better Auth's
// phone-number plugin (lib/auth.ts) depends only on this, so swapping providers (MSG91, an
// in-house generator over plain SMS, …) is one new file implementing it plus the line below.
// Phones are E.164 (+919876543210).
export type OtpProvider = {
  name: string;
  // Generates a fresh code and texts it to `to`. Throws an AppError when it can't be sent.
  start(to: string): Promise<void>;
  // Checks `code` against the newest code sent to `to`.
  check(to: string, code: string): Promise<OtpCheckResult>;
};

function buildOtpProvider(): OtpProvider {
  if (env.OTP_CONSOLE_MODE) {
    console.warn("[otp] Console mode is ON — codes will be printed to the console, not sent via SMS.");
    return createConsoleOtpProvider();
  }

  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID } = env;
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_VERIFY_SERVICE_SID) {
    throw new Error(
      "Twilio credentials are required when OTP_CONSOLE_MODE is not set. " +
        "Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_VERIFY_SERVICE_SID to your env, " +
        "or set OTP_CONSOLE_MODE=true for local development.",
    );
  }

  return createTwilioVerifyProvider({
    accountSid: TWILIO_ACCOUNT_SID,
    authToken: TWILIO_AUTH_TOKEN,
    serviceSid: TWILIO_VERIFY_SERVICE_SID,
  });
}

// The app's OTP provider, built once at startup.
export const otpProvider: OtpProvider = buildOtpProvider();
