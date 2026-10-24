# Positions are bought with a permanent, cumulative Bid Total

A Business's Position in its Ranking is decided only by its Bid Total: the sum of every Bid it
has paid, of any amount from ₹1. Positions are ordered by Bid Total, highest first; on equal
totals, whichever Business reached its total first stays ahead. Totals never expire and never
go down. This replaces Claim #1, where the most recent payer always went to #1 and everyone else
moved down one, which made #1 worth nothing the moment anyone else paid.

We chose a running total over an auction (fixed rounds, outbid refunds) or a time window
(monthly resets, decaying weight) because it is the simplest model an Owner can reason about —
"beat ₹101 to take #1" — and the simplest to build: settling a Bid is one increment, with no
schedule, refunds or recalculation. Bid Totals are public on each Ranking so any Owner can see
what a Position costs.

The Bid Total lives in its own `TopBidder` table (one row per Business that has paid, with its
City and Category copied for the Ranking indexes) rather than as columns on `Business`: a
Business is a listing, a TopBidder is its standing in the paid Ranking. Every attempt is kept in
`Payment`, so the total can always be rebuilt from the money record. Position is never stored;
it's `ROW_NUMBER()` over `amount DESC, lastPaidAt ASC`.

## Consequences

- An early big spender holds its Position indefinitely without paying again. If that stalls
  the market, a time window can be added later, since every Payment has a `paidAt`.
- Bids are non-refundable; a refund made in the Razorpay dashboard needs a manual fix to the
  TopBidder row.
- Amounts are `Int` paise, capping a Bid Total at about ₹2.1 crore.
- Two Owners can race for the same Position; neither is reserved while Checkout is open, and
  whoever settles second lands one place lower.
