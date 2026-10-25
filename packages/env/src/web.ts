import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    // PostHog project key (phc_…) the proxy captures Page Views with. Leave unset to capture
    // nothing (local dev, builds).
    POSTHOG_KEY: z.string().startsWith("phc_").optional(),
    // PostHog's ingest host: https://us.i.posthog.com for US Cloud.
    POSTHOG_HOST: z.url().default("https://us.i.posthog.com"),
    // Shows the Visitor Counts chip in the site header. Off until the numbers are worth showing.
    SHOW_VISITOR_COUNTS: z.stringbool().default(false),
  },
  client: {
    NEXT_PUBLIC_SERVER_URL: z.url(),
    NEXT_PUBLIC_FRONTEND_URL: z.url(),
  },
  runtimeEnv: {
    POSTHOG_KEY: process.env.POSTHOG_KEY,
    POSTHOG_HOST: process.env.POSTHOG_HOST,
    SHOW_VISITOR_COUNTS: process.env.SHOW_VISITOR_COUNTS,
    NEXT_PUBLIC_SERVER_URL: process.env.NEXT_PUBLIC_SERVER_URL,
    NEXT_PUBLIC_FRONTEND_URL: process.env.NEXT_PUBLIC_FRONTEND_URL,
  },
  emptyStringAsUndefined: true,
});
