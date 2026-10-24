# Bids are settled by both the Checkout callback and the Razorpay webhook

A Bid is paid through Razorpay. The API creates a Razorpay Order and a `Payment` row
(`CREATED`); the browser opens Razorpay Checkout for that Order. A Bid is then **settled** —
its Payment marked `PAID` and its amount added to the Business's TopBidder row, in one
transaction — by whichever of two paths arrives first:

1. **Checkout callback.** On success, Checkout hands the browser `{order_id, payment_id,
   signature}`. The browser passes them to a Next.js Server Action, which forwards them to the
   API; the API checks the signature (HMAC-SHA256 of `order_id|payment_id` with the key secret)
   and settles the Bid. The Server Action then expires the `RANKING_TAG` cache and the Owner
   sees their new Position immediately.
2. **Webhook.** Razorpay calls `POST /webhooks/razorpay` with `order.paid`. The API checks the
   `X-Razorpay-Signature` header (HMAC-SHA256 of the raw request body with the webhook secret)
   and settles the Bid.

Both call the same settle function, which is idempotent:
`UPDATE payments SET status = PAID … WHERE razorpay_order_id = ? AND status = CREATED`; if that
touches 0 rows the Bid was already settled and nothing else happens. So the second path to
arrive is always a no-op, and a Bid is never counted twice.

## Why both

- **Callback alone isn't enough.** The browser can close, lose its connection or crash between
  Razorpay taking the money and the callback reaching us. The money would be taken but the Bid
  Total never raised. The webhook comes from Razorpay's servers (with retries), so a paid Bid
  is always settled eventually.
- **Webhook alone isn't enough.** It arrives a few seconds later, so the Owner would land back
  on the Ranking and see their old Position. And the webhook hits the API, which can't expire
  the web app's cache: Ranking pages are fetched with `next: { revalidate: 60, tags:
  [RANKING_TAG] }`, and only code running inside Next.js (a Server Action or route handler,
  via `updateTag` or `revalidateTag`) can expire that tag.

## How Next.js caching fits

- Settled by the callback: the Server Action calls `updateTag(RANKING_TAG)` after the API
  confirms, so the next Ranking render fetches fresh data.
- Settled only by the webhook: nothing expires the tag, so the cached Ranking is served until
  its 60-second revalidate window passes, then refreshed. A Bid settled this way shows up within
  a minute.

## Consequences

- The API needs the raw body on the webhook route to check the signature, so that route is
  mounted with `express.raw()` before the JSON body parser.
- Test and live keys are separate env vars (`RAZORPAY_TEST_*`, `RAZORPAY_LIVE_*`), picked by
  `RAZORPAY_MODE`; each mode has its own webhook secret. They live only in the API: the web
  app has no Razorpay env vars and opens Checkout with the `keyId` that
  `POST /me/businesses/:id/bids` returns with the Order, so the key always matches the Order.
- `payment.failed` is ignored: an abandoned Order just stays `CREATED`.
- If the webhook should expire the cache too, add a secret-protected revalidate route handler
  in the web app for the API to call.
