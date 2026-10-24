import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { env } from "@repo/env/server";
import { BadGatewayError } from "../errors/bad-gateway.error.js";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ServiceUnavailableError } from "../errors/service-unavailable.error.js";

// The only code that talks to Razorpay. RAZORPAY_MODE picks the test or live key set.
const keys =
  env.RAZORPAY_MODE === "live"
    ? {
        keyId: env.RAZORPAY_LIVE_KEY_ID,
        keySecret: env.RAZORPAY_LIVE_KEY_SECRET,
        webhookSecret: env.RAZORPAY_LIVE_WEBHOOK_SECRET,
      }
    : {
        keyId: env.RAZORPAY_TEST_KEY_ID,
        keySecret: env.RAZORPAY_TEST_KEY_SECRET,
        webhookSecret: env.RAZORPAY_TEST_WEBHOOK_SECRET,
      };

let client: Razorpay | undefined;

// The picked key set, or ServiceUnavailableError while any of it is unset.
function razorpayKeys() {
  const { keyId, keySecret, webhookSecret } = keys;
  if (!keyId || !keySecret || !webhookSecret) {
    throw new ServiceUnavailableError("Payments aren't set up yet", ERROR_CODES.PAYMENTS_UNAVAILABLE);
  }
  return { keyId, keySecret, webhookSecret };
}

// The key id Checkout opens Orders with.
export function razorpayKeyId(): string {
  return razorpayKeys().keyId;
}

// Creates a Razorpay Order for `amount` paise (INR) and returns its id. BadGatewayError when
// Razorpay refuses or can't be reached.
export async function createOrder(amount: number, receipt: string, notes: Record<string, string>): Promise<string> {
  const { keyId, keySecret } = razorpayKeys();
  client ??= new Razorpay({ key_id: keyId, key_secret: keySecret });
  try {
    const order = await client.orders.create({ amount, currency: "INR", receipt, notes });
    return order.id;
  } catch {
    throw new BadGatewayError("Couldn't start the payment. Please try again.", ERROR_CODES.PAYMENT_ORDER_FAILED);
  }
}

// Whether `signature` from Checkout is the HMAC-SHA256 of `orderId|paymentId` with the key secret.
export function isCheckoutSignatureValid(orderId: string, paymentId: string, signature: string): boolean {
  return hmacMatches(`${orderId}|${paymentId}`, signature, razorpayKeys().keySecret);
}

// Whether the X-Razorpay-Signature header is the HMAC-SHA256 of the raw body with the webhook secret.
export function isWebhookSignatureValid(rawBody: Buffer, signature: string): boolean {
  return hmacMatches(rawBody, signature, razorpayKeys().webhookSecret);
}

// Compares in constant time, so the check doesn't leak how much of a forged signature matched.
function hmacMatches(data: string | Buffer, signature: string, secret: string): boolean {
  const expected = Buffer.from(createHmac("sha256", secret).update(data).digest("hex"));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
