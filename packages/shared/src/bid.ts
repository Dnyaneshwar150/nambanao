import { z } from "zod";
import { MIN_BID_PAISE } from "./business";

// Body of POST /me/businesses/:id/bids: what the Owner pays now, in whole paise, from ₹1. It is
// added to the Business's Bid Total once paid; there is no largest.
export const createBidSchema = z.object({
  amount: z
    .number({ error: "Amount is required" })
    .int("Amount must be whole paise")
    .min(MIN_BID_PAISE, `The smallest Bid is ₹${MIN_BID_PAISE / 100}`),
});

export type CreateBidInput = z.infer<typeof createBidSchema>;

// POST /me/businesses/:id/bids: the Razorpay Order to open Checkout for. `amount` is in paise and
// `keyId` is the Razorpay key Checkout must use (the API's mode picks test or live).
export type CreateBidResponse = { orderId: string; amount: number; keyId: string };

// Body of POST /me/bids/verify: what Razorpay Checkout hands the browser on success.
export const verifyBidSchema = z.object({
  orderId: z.string().trim().min(1, "orderId is required"),
  paymentId: z.string().trim().min(1, "paymentId is required"),
  signature: z.string().trim().min(1, "signature is required"),
});

export type VerifyBidInput = z.infer<typeof verifyBidSchema>;

// POST /me/bids/verify: the Bid is settled; the Position its Business now holds and the slugs of
// the Ranking it holds it in (/{citySlug}/{categorySlug}).
export type VerifyBidResponse = {
  businessId: number;
  position: number;
  citySlug: string;
  categorySlug: string;
};
