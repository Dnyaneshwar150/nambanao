import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    // The web app's origin (e.g. http://localhost:3000). CORS allows it with credentials and
    // Better Auth trusts it.
    WEB_ORIGIN: z.url(),
    // Signs Better Auth session cookies. Any random string of 32+ characters; rotating it logs
    // every Owner out.
    BETTER_AUTH_SECRET: z.string().min(32),
    // The API's own public URL (e.g. http://localhost:8080); Better Auth answers under
    // `${BETTER_AUTH_URL}/api/auth`.
    BETTER_AUTH_URL: z.url(),
    // Parent domain the session cookie is shared across (e.g. nambanao.com, so both
    // nambanao.com and api.nambanao.com get it). Leave unset locally.
    COOKIE_DOMAIN: z.string().min(1).optional(),
    // When true, OTPs are printed to the console instead of sent via Twilio. Set in development
    // to avoid Twilio costs and trial-account restrictions; set to false (or omit) in production.
    OTP_CONSOLE_MODE: z.coerce.boolean().default(false),
    // Twilio Verify sends and checks OTP codes. The service SID (VA…) is from Verify → Services.
    // Not required when OTP_CONSOLE_MODE=true.
    TWILIO_ACCOUNT_SID: z.string().startsWith("AC").optional(),
    TWILIO_AUTH_TOKEN: z.string().min(1).optional(),
    TWILIO_VERIFY_SERVICE_SID: z.string().startsWith("VA").optional(),
    // S3 holds Photos in a private bucket; the IAM user may only Put/Get/Delete under
    // businesses/*. See apps/api/.env.example for the AWS setup checklist.
    AWS_REGION: z.string().min(1),
    AWS_ACCESS_KEY_ID: z.string().min(1),
    AWS_SECRET_ACCESS_KEY: z.string().min(1),
    S3_BUCKET: z.string().min(1),
    // The CDN (CloudFront) origin Photos are served from, e.g. https://d1234.cloudfront.net. A
    // Photo's URL is this + "/" + its key.
    MEDIA_PUBLIC_URL: z.url(),
    // Razorpay takes Bid payments. RAZORPAY_MODE picks which key set below is used; the other may
    // be left unset. Key id/secret are from Dashboard → API Keys, the webhook secret is the one
    // set on the webhook (Dashboard → Webhooks, event order.paid → {API}/webhooks/razorpay). Bids
    // answer 503 while the picked set is incomplete.
    RAZORPAY_MODE: z.enum(["test", "live"]).default("test"),
    RAZORPAY_TEST_KEY_ID: z.string().startsWith("rzp_test_").optional(),
    RAZORPAY_TEST_KEY_SECRET: z.string().min(1).optional(),
    RAZORPAY_TEST_WEBHOOK_SECRET: z.string().min(1).optional(),
    RAZORPAY_LIVE_KEY_ID: z.string().startsWith("rzp_live_").optional(),
    RAZORPAY_LIVE_KEY_SECRET: z.string().min(1).optional(),
    RAZORPAY_LIVE_WEBHOOK_SECRET: z.string().min(1).optional(),
    // PostHog answers GET /stats/visitors. The personal API key (Settings → Personal API keys,
    // scoped to Query: read) and project id are from PostHog; the host is its app (not ingest)
    // URL. The endpoint answers 503 while either is unset.
    POSTHOG_API_HOST: z.url().default("https://us.posthog.com"),
    POSTHOG_PERSONAL_API_KEY: z.string().startsWith("phx_").optional(),
    POSTHOG_PROJECT_ID: z.string().min(1).optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
