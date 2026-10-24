import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  client: {
    NEXT_PUBLIC_SERVER_URL: z.url(),
    NEXT_PUBLIC_FRONTEND_URL: z.url(),
    // Razorpay Checkout opens Bid payments with the key NEXT_PUBLIC_RAZORPAY_MODE picks; the other
    // may be left unset. Must match the API's RAZORPAY_MODE and key id, or Checkout rejects the Order.
    NEXT_PUBLIC_RAZORPAY_MODE: z.enum(["test", "live"]).default("test"),
    NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID: z.string().startsWith("rzp_test_").optional(),
    NEXT_PUBLIC_RAZORPAY_LIVE_KEY_ID: z.string().startsWith("rzp_live_").optional(),
  },
  runtimeEnv: {
    NEXT_PUBLIC_SERVER_URL: process.env.NEXT_PUBLIC_SERVER_URL,
    NEXT_PUBLIC_FRONTEND_URL: process.env.NEXT_PUBLIC_FRONTEND_URL,
    NEXT_PUBLIC_RAZORPAY_MODE: process.env.NEXT_PUBLIC_RAZORPAY_MODE,
    NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID,
    NEXT_PUBLIC_RAZORPAY_LIVE_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_LIVE_KEY_ID,
  },
  emptyStringAsUndefined: true,
});
