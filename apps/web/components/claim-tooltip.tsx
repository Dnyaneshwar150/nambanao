"use client";

import { bidAbove, formatInr, requestClaimAmount } from "@/lib/bids";

// A Ranking card's desktop hover tooltip, "Claim #2 for ₹100": the next whole rupee above the
// card's Bid Total, and `position`, the Position that amount reaches (the card's own, or higher on
// a tie). Clicking it sets the claim bar to that amount and scrolls to it. Render it inside a
// `group` row; it shows on hover or keyboard focus, never on touch or phones, and sits above the
// row's stretched link so the rest of the card still opens the Business Page.
export function ClaimTooltip({ position, bidTotal }: { position: number; bidTotal: number }) {
  const amount = bidAbove(bidTotal);
  return (
    <button
      type="button"
      onClick={() => requestClaimAmount(amount)}
      className="absolute top-1/2 right-3 z-10 hidden -translate-y-1/2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground opacity-0 shadow-sm pointer-events-none transition duration-150 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:inline-flex motion-reduce:transition-none sm:right-5"
    >
      Claim #{position} for {formatInr(amount)}
    </button>
  );
}
