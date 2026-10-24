import type { CreateBidResponse, VerifyBidInput, VerifyBidResponse } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { NotFoundError } from "../errors/not-found.error.js";
import { ValidationError } from "../errors/validation.error.js";
import {
  createOrder,
  isCheckoutSignatureValid,
  isWebhookSignatureValid,
  razorpayKeyId,
} from "../lib/razorpay.js";
import { findBusinessStanding, findPosition, ownerHoldsBusiness } from "../repositories/business.repository.js";
import { findOwnerPayment, insertPayment, settlePayment } from "../repositories/payment.repository.js";

// Starts a Bid of `amount` paise on one of the Owner's Businesses: a Razorpay Order plus its
// CREATED Payment. 404 when the Owner doesn't hold the Business.
export async function createBid(ownerId: string, businessId: number, amount: number): Promise<CreateBidResponse> {
  if (!(await ownerHoldsBusiness(ownerId, businessId))) {
    throw new NotFoundError("Business not found", ERROR_CODES.NOT_FOUND);
  }
  const orderId = await createOrder(amount, `business-${businessId}-${Date.now()}`, {
    businessId: String(businessId),
  });
  await insertPayment(businessId, amount, orderId);
  return { orderId, amount, keyId: razorpayKeyId() };
}

// The Checkout callback path: checks Checkout's signature, settles the Bid and returns the
// Position its Business now holds. 400 on a bad signature, 404 when the Order isn't one of the
// Owner's Bids. Replaying it settles nothing twice.
export async function verifyBid(
  ownerId: string,
  { orderId, paymentId, signature }: VerifyBidInput,
): Promise<VerifyBidResponse> {
  if (!isCheckoutSignatureValid(orderId, paymentId, signature)) throw signatureInvalid();
  const payment = await findOwnerPayment(ownerId, orderId);
  if (!payment) throw new NotFoundError("Bid not found", ERROR_CODES.NOT_FOUND);

  await settleBid(orderId, paymentId);

  const standing = await findBusinessStanding(payment.businessId);
  const position = standing && (await findPosition(payment.businessId, standing.topBidder));
  // A settled Bid always leaves a TopBidder row, so a Position exists.
  if (!standing || position === null) throw new Error(`Bid ${orderId} settled but Business has no Position`);
  return {
    businessId: payment.businessId,
    position,
    citySlug: standing.cityCategory.city.slug,
    categorySlug: standing.cityCategory.category.slug,
  };
}

// What a Razorpay webhook body carries that settling needs; every other field is ignored.
type RazorpayWebhookEvent = {
  event?: string;
  payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
};

// The webhook path: checks X-Razorpay-Signature over the raw body, and settles the Bid on
// `order.paid`. Every other event is accepted and ignored. 400 on a bad signature.
export async function handleRazorpayWebhook(rawBody: Buffer, signature: string | undefined): Promise<void> {
  if (!signature || !isWebhookSignatureValid(rawBody, signature)) throw signatureInvalid();
  const { event, payload } = JSON.parse(rawBody.toString("utf8")) as RazorpayWebhookEvent;
  if (event !== "order.paid") return;
  const payment = payload?.payment?.entity;
  if (payment?.id && payment.order_id) await settleBid(payment.order_id, payment.id);
}

// The one settle function both paths call. Idempotent: the path that arrives second (or a
// replay, or an Order that isn't a Bid) changes nothing.
function settleBid(orderId: string, paymentId: string): Promise<boolean> {
  return settlePayment(orderId, paymentId);
}

function signatureInvalid() {
  return new ValidationError("Payment signature is invalid", ERROR_CODES.PAYMENT_SIGNATURE_INVALID);
}
