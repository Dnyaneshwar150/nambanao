import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    CORS_ORIGIN: z.url(),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    // Key for HMAC-hashing phone verification tokens at rest. Any long random string; rotating
    // it invalidates tokens in flight, nothing else.
    OTP_SECRET: z.string().min(32),
    // When true, OTPs are printed to the console instead of sent via Twilio. Set in development
    // to avoid Twilio costs and trial-account restrictions; set to false (or omit) in production.
    OTP_CONSOLE_MODE: z.coerce.boolean().default(false),
    // Twilio Verify sends and checks OTP codes. The service SID (VA…) is from Verify → Services.
    // Not required when OTP_CONSOLE_MODE=true.
    TWILIO_ACCOUNT_SID: z.string().startsWith("AC").optional(),
    TWILIO_AUTH_TOKEN: z.string().min(1).optional(),
    TWILIO_VERIFY_SERVICE_SID: z.string().startsWith("VA").optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
