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
    // Twilio Verify sends and checks OTP codes. The service SID (VA…) is from Verify → Services.
    TWILIO_ACCOUNT_SID: z.string().startsWith("AC"),
    TWILIO_AUTH_TOKEN: z.string().min(1),
    TWILIO_VERIFY_SERVICE_SID: z.string().startsWith("VA"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
