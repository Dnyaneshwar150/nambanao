import type { OtpCheckResult, OtpProvider } from "./otp.provider.js";

// Dev-only OTP provider: generates a 6-digit code, prints it to the console, and checks it
// in memory. Use when OTP_CONSOLE_MODE=true to avoid Twilio costs and trial restrictions.
export function createConsoleOtpProvider(): OtpProvider {
  // Keyed by E.164 phone; holds the current pending code per number.
  const codes = new Map<string, string>();

  return {
    name: "console",

    async start(to) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      codes.set(to, code);
      console.log(`[otp:console] Code for ${to}: ${code}`);
    },

    async check(to, code): Promise<OtpCheckResult> {
      const stored = codes.get(to);
      if (!stored) return "expired";
      if (stored !== code) return "wrong";
      codes.delete(to);
      return "approved";
    },
  };
}
