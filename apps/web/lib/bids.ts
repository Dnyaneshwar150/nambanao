import { MIN_BID_PAISE } from "@repo/shared";

// Bid amounts as the Claim rank flow shows and steps them. Amounts are paise, like the API's.

// How far the claim bar's -/+ move the amount (₹100).
export const BID_STEP_PAISE = 10000;

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

// "₹1,234" for 123400 paise. Amounts here are whole rupees.
export function formatInr(paise: number): string {
  return inr.format(paise / 100);
}

// Whole rupees typed by the Owner as paise, or undefined when it isn't a whole number from ₹1.
export function parseRupees(typed: string): number | undefined {
  const rupees = Number(typed);
  return Number.isInteger(rupees) && rupees * 100 >= MIN_BID_PAISE ? rupees * 100 : undefined;
}

// Where a Ranking's claim bar starts: the next whole rupee above #1's Bid Total, or ₹1 when the
// Ranking is empty. `totals` are the Ranking's top Bid Totals, highest first.
export function startingBid(totals: number[]): number {
  const top = totals[0];
  return top === undefined ? MIN_BID_PAISE : bidAbove(top);
}

// The next whole rupee above a Bid Total: the least Bid Total that passes it.
export function bidAbove(total: number): number {
  return (Math.floor(total / 100) + 1) * 100;
}

const CLAIM_AMOUNT_EVENT = "nambanao:claim-amount";

// Asks the Ranking page's claim bar to show `paise` and scroll into view, as a card's "Claim #N"
// tooltip does. The bar listens with onClaimAmount.
export function requestClaimAmount(paise: number) {
  window.dispatchEvent(new CustomEvent<number>(CLAIM_AMOUNT_EVENT, { detail: paise }));
}

// Calls `handler` with each amount passed to requestClaimAmount. Returns the unsubscribe, so it
// can be returned from a useEffect.
export function onClaimAmount(handler: (paise: number) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<number>).detail);
  window.addEventListener(CLAIM_AMOUNT_EVENT, listener);
  return () => window.removeEventListener(CLAIM_AMOUNT_EVENT, listener);
}

// The Position a Business would hold with a Bid Total of `amount`, from the Ranking's top
// `totals` (highest first) and its size. Matching a total puts it below, so only totals at or
// above `amount` are ahead. Null when every known total is ahead and the Ranking goes on past
// them, so the Position can't be told. A preview only: the API decides the real Position.
export function positionFor(amount: number, totals: number[], rankingSize: number): number | null {
  const ahead = totals.filter((total) => total >= amount).length;
  return ahead === totals.length && totals.length < rankingSize ? null : ahead + 1;
}
