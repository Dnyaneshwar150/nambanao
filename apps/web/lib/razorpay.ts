import { env } from "@repo/env/web";
import type { VerifyBidResponse } from "@repo/shared";
import { settleBid } from "@/app/(site)/[slug]/actions";
import { postBid } from "@/lib/api-client";

// Browser-only wrapper around Razorpay Checkout (checkout.razorpay.com/v1/checkout.js), which takes
// Bid payments. Use `payBid` and nothing else here.

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

// The key NEXT_PUBLIC_RAZORPAY_MODE picks, or undefined while it isn't set.
const KEY_ID =
  env.NEXT_PUBLIC_RAZORPAY_MODE === "live" ? env.NEXT_PUBLIC_RAZORPAY_LIVE_KEY_ID : env.NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID;

// What Checkout hands its `handler` once a payment succeeds.
type CheckoutSuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

// The Checkout options this app uses; see Razorpay's Standard Checkout docs for the rest.
type CheckoutOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: "INR";
  name: string;
  description: string;
  prefill?: { contact?: string };
  handler: (response: CheckoutSuccess) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => { open(): void };
  }
}

let checkoutLoading: Promise<void> | undefined;

// Adds Checkout's script tag once and resolves when `window.Razorpay` exists. A failed load is
// forgotten, so the next Bid tries again.
function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  checkoutLoading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      checkoutLoading = undefined;
      reject(new Error("Razorpay Checkout failed to load"));
    };
    document.body.appendChild(script);
  });
  return checkoutLoading;
}

// How a Bid ended: settled (with the Position its Business now holds), Checkout closed without
// paying, or failed with a message to show.
export type BidOutcome =
  | { status: "paid"; result: VerifyBidResponse }
  | { status: "closed" }
  | { status: "failed"; message: string };

// Pays a Bid of `amount` paise on one of the logged-in Owner's Businesses: creates the Order,
// opens Checkout (prefilled with `contact`, the Owner Phone as +91…, when known), then settles it
// through the settleBid Server Action, which also expires the cached Rankings. A payment Checkout
// took but the callback couldn't settle is still settled by the webhook, so that failure says so.
export async function payBid(
  business: { id: number; name: string },
  amount: number,
  contact?: string | null,
): Promise<BidOutcome> {
  if (!KEY_ID) return { status: "failed", message: "Payments aren't set up yet" };
  try {
    await loadCheckout();
  } catch {
    return { status: "failed", message: "Couldn't load the payment window. Please try again." };
  }

  const order = await postBid(business.id, amount);
  if (!order.ok) return { status: "failed", message: order.message };

  const paid = await new Promise<CheckoutSuccess | null>((resolve) => {
    const checkout = new window.Razorpay!({
      key: KEY_ID,
      order_id: order.data.orderId,
      amount: order.data.amount,
      currency: "INR",
      name: "Nambanao",
      description: `Bid for ${business.name}`,
      prefill: contact ? { contact } : undefined,
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    });
    checkout.open();
  });
  if (!paid) return { status: "closed" };

  const settled = await settleBid({
    orderId: paid.razorpay_order_id,
    paymentId: paid.razorpay_payment_id,
    signature: paid.razorpay_signature,
  }).catch(() => null);
  if (settled?.ok) return { status: "paid", result: settled.data };
  return {
    status: "failed",
    message: "Your payment went through, but confirming it is taking a while. Your Position will update within a minute.",
  };
}
