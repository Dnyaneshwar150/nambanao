import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { createBid, handleRazorpayWebhook, verifyBid } from "../services/bid.service.js";
import { validateCreateBid, validateVerifyBid } from "../validators/bid.validator.js";
import { validateBusinessId } from "../validators/business.validator.js";

// POST /me/businesses/:id/bids { amount } — behind requireSession; a Razorpay Order for a Bid of
// `amount` paise, as { orderId, amount, keyId }. 400 under ₹1, 404 when the Owner doesn't hold the
// Business, 503 while Razorpay isn't configured.
export async function postBid(req: Request, res: Response) {
  const id = validateBusinessId(req.params.id);
  const { amount } = validateCreateBid(req.body);
  const bid = await createBid(req.ownerId!, id, amount);
  sendSuccess(res, { statusCode: 201, message: "Bid order created", data: bid });
}

// POST /me/bids/verify { orderId, paymentId, signature } — behind requireSession; settles a paid
// Bid from the Checkout callback and returns { businessId, position, citySlug, categorySlug }.
// 400 on a bad signature, 404 when the Order isn't one of the Owner's Bids.
export async function postVerifyBid(req: Request, res: Response) {
  const result = await verifyBid(req.ownerId!, validateVerifyBid(req.body));
  sendSuccess(res, { message: "Bid settled", data: result });
}

// POST /webhooks/razorpay — called by Razorpay with the raw body; settles on order.paid and
// answers 200 to everything else. 400 on a bad signature.
export async function postRazorpayWebhook(req: Request, res: Response) {
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  await handleRazorpayWebhook(rawBody, req.get("X-Razorpay-Signature"));
  sendSuccess(res, { message: "Webhook received", data: null });
}
