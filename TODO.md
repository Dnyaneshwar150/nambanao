# TODO: Bids (spec #17, branch `feat/bids`)

## Setup
- [ ] `apps/web/.env.example`: delete the `NEXT_PUBLIC_RAZORPAY_MODE`, `NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID`
      and `NEXT_PUBLIC_RAZORPAY_LIVE_KEY_ID` lines and the Razorpay comment above them. The web app
      has no Razorpay env vars now: Checkout uses the `keyId` the API returns with each Order.
- [ ] `apps/api/.env.example`: check that the Razorpay block at the end sits well with the rest.
- [ ] Database: `pnpm --filter api db:migrate`, then `pnpm --filter api db:seed`.
- [ ] `apps/api/.env`: set `RAZORPAY_MODE=test` plus `RAZORPAY_TEST_KEY_ID`, `RAZORPAY_TEST_KEY_SECRET`
      and `RAZORPAY_TEST_WEBHOOK_SECRET`. Without them, bidding returns a 503 error.
- [ ] Razorpay dashboard: add a webhook for `order.paid` pointing at `{API}/webhooks/razorpay`
      (use ngrok locally). It's the backstop if the browser closes mid-payment.

## Manual testing
- [ ] Go through the checklists on #18, #19, #20 and #21.
- [ ] With #1 at ₹101 and #2 at ₹99, paying ₹100 lands at #2 and the ₹99 Business drops to #3.
- [ ] A Business already at ₹40 aiming for ₹102 is charged ₹62.
- [ ] Replaying verify or the webhook for the same Order doesn't count the Bid twice.

## Ship
- [ ] Merge `feat/bids` into `main`.

## Later
- [ ] Tests.
- [ ] The bar's heading only knows page 1 of a Ranking, so below #20 it says "Claim a rank for".
- [ ] Tooltip ties are only caught within one page.
- [ ] Mobile and tap support for the card tooltip.
- [ ] Make the All-time / Today toggle work.
