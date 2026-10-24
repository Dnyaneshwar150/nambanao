import type { CreateBidInput, VerifyBidInput } from "@repo/shared";
import { createBidSchema, verifyBidSchema } from "@repo/shared";
import { parseBody } from "./body.validator.js";

// Validates POST /me/businesses/:id/bids body: whole paise, at least MIN_BID_PAISE.
export function validateCreateBid(body: unknown): CreateBidInput {
  return parseBody(createBidSchema, body);
}

// Validates POST /me/bids/verify body: the three ids Checkout hands back.
export function validateVerifyBid(body: unknown): VerifyBidInput {
  return parseBody(verifyBidSchema, body);
}
