"use client";

import { Dialog } from "@base-ui/react/dialog";
import { MIN_BID_PAISE, type OwnedBusiness, type VerifyBidResponse } from "@repo/shared";
import { Plus, Trophy, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormField } from "@/components/form-field";
import { getMyBusinesses } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { formatInr, parseRupees } from "@/lib/bids";
import { GHOST_BUTTON, INPUT, PRIMARY_BUTTON } from "@/lib/form-styles";
import { listingPath } from "@/lib/listing-routes";
import { payBid } from "@/lib/razorpay";

// The logged-in Owner's Businesses: loading, loaded, or why they couldn't be.
type Owned = OwnedBusiness[] | "loading" | "unauthorized" | "error";

// The Claim rank modal, opened for a logged-in Owner once a City Category is known. It lists the
// Owner's Businesses in that City Category plus "List a new Business", which calls `onListNew`
// (the caller opens the listing dialog, then reopens this one with the new Business `selected`).
// With `target` (a Ranking's claim bar) the Bid aims at that Bid Total and charges only the
// difference, so Businesses already at or above it can't be picked. Without it (City and
// cross-City pages) the Owner types the amount to pay, `initialAmount` keeping one typed before
// listing. Paying opens Razorpay Checkout; once settled it shows the Position actually reached and
// refreshes the Ranking (or links to it from another page). Closing Checkout changes nothing.
export function ClaimRankDialog({
  open,
  onOpenChange,
  citySlug,
  categorySlug,
  label,
  target,
  initialAmount,
  selected,
  onListNew,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  citySlug: string;
  categorySlug: string;
  // The City Category in words, e.g. "Restaurants & Cafes in Pune".
  label: string;
  target?: number;
  initialAmount?: number;
  selected?: number;
  onListNew: (amount: number | undefined) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [owned, setOwned] = useState<Owned>("loading");
  const [choice, setChoice] = useState<number | "new" | undefined>(selected);
  const [amountText, setAmountText] = useState(initialAmount ? String(initialAmount / 100) : "");
  const [amountError, setAmountError] = useState<string>();
  const [error, setError] = useState<string>();
  const [paying, setPaying] = useState(false);
  const [reached, setReached] = useState<VerifyBidResponse>();

  const rankingPath = listingPath(citySlug, categorySlug);

  // On open, load the Owner's Businesses and pick the first one a Bid can go to, unless the
  // caller already picked one.
  useEffect(() => {
    if (!open) return;
    getMyBusinesses()
      .then((all) => {
        if (!all) return setOwned("unauthorized");
        const here = all.filter((b) => b.city.slug === citySlug && b.category.slug === categorySlug);
        setOwned(here);
        const first = here.find((b) => target === undefined || gapTo(target, b) !== undefined);
        setChoice((current) => current ?? first?.id ?? "new");
      })
      .catch(() => setOwned("error"));
  }, [open, citySlug, categorySlug, target]);

  // What a Bid on `business` charges, or undefined when it can't be made: in target mode, the
  // gap to `target`; otherwise the typed amount.
  function chargeFor(business: OwnedBusiness): number | undefined {
    return target === undefined ? parseRupees(amountText) : gapTo(target, business);
  }

  const businesses = Array.isArray(owned) ? owned : [];
  const picked = businesses.find((b) => b.id === choice);
  const charge = picked && chargeFor(picked);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    const amountOk = target !== undefined || parseRupees(amountText) !== undefined;
    setAmountError(amountOk ? undefined : `Enter a whole amount from ${formatInr(MIN_BID_PAISE)}`);
    if (!amountOk) return;
    if (choice === "new") return onListNew(target === undefined ? parseRupees(amountText) : undefined);
    if (!picked || charge === undefined) return;

    setPaying(true);
    const outcome = await payBid(picked, charge, session?.user.phoneNumber);
    setPaying(false);
    if (outcome.status === "failed") return setError(outcome.message);
    if (outcome.status === "closed") return;
    setReached(outcome.result);
    if (pathname === rankingPath) router.refresh();
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !paying && onOpenChange(next)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl transition-all duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-4">
            <div>
              <Dialog.Title className="text-xl font-semibold tracking-tight">
                {reached ? "Rank claimed" : "Claim your rank"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {label}
                {target !== undefined && !reached && (
                  <>
                    {" "}· Bid Total: <span className="font-semibold text-primary">{formatInr(target)}</span>
                  </>
                )}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              disabled={paying}
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          {reached ? (
            <>
              <div className="flex flex-col items-center gap-3 px-6 py-8 text-center" role="status">
                <span className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
                  <Trophy className="size-7" />
                </span>
                <p className="text-4xl font-semibold tracking-tight text-primary tabular-nums">#{reached.position}</p>
                <p className="text-sm text-muted-foreground">
                  {picked?.name ?? "Your Business"} now holds #{reached.position} in {label}.
                </p>
              </div>
              <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
                {pathname === rankingPath ? (
                  <Dialog.Close className={PRIMARY_BUTTON}>Done</Dialog.Close>
                ) : (
                  <button type="button" onClick={() => router.push(rankingPath)} className={PRIMARY_BUTTON}>
                    See the Ranking
                  </button>
                )}
              </div>
            </>
          ) : (
            <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
              <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
                {target === undefined && (
                  <FormField label="Bid amount (₹)" error={amountError}>
                    <input
                      className={INPUT}
                      value={amountText}
                      aria-invalid={amountError ? true : undefined}
                      onChange={(e) => setAmountText(e.target.value.replace(/\D/g, ""))}
                      inputMode="numeric"
                      placeholder="e.g. 500"
                      autoFocus
                    />
                  </FormField>
                )}

                <div role="radiogroup" aria-label="Business" className="flex flex-col gap-2">
                  {owned === "loading" && <p className="text-sm text-muted-foreground">Loading your Businesses…</p>}
                  {owned === "unauthorized" && <p className="text-sm text-destructive">Log in again to claim a rank.</p>}
                  {owned === "error" && <p className="text-sm text-destructive">Couldn&rsquo;t load your Businesses. Please try again.</p>}
                  {businesses.map((business) => {
                    const gap = chargeFor(business);
                    const blocked = target !== undefined && gap === undefined;
                    return (
                      <Choice
                        key={business.id}
                        checked={choice === business.id}
                        disabled={blocked || paying}
                        onSelect={() => setChoice(business.id)}
                        title={business.name}
                        detail={`${business.locality} · ${
                          business.position === null ? "No Position yet" : `#${business.position}, Bid Total ${formatInr(business.bidTotal)}`
                        }`}
                        aside={target === undefined ? undefined : blocked ? "Already there" : `Pay ${formatInr(gap!)}`}
                      />
                    );
                  })}
                  {owned !== "loading" && (
                    <Choice
                      checked={choice === "new"}
                      disabled={paying}
                      onSelect={() => setChoice("new")}
                      title={
                        <span className="inline-flex items-center gap-1.5">
                          <Plus className="size-4" /> List a new Business
                        </span>
                      }
                      detail={`Add it to ${label}, then pay`}
                      aside={target === undefined ? undefined : `Pay ${formatInr(target)}`}
                    />
                  )}
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
              </div>

              <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
                <Dialog.Close disabled={paying} className={GHOST_BUTTON}>Cancel</Dialog.Close>
                <button
                  type="submit"
                  disabled={paying || choice === undefined || (target !== undefined && choice !== "new" && charge === undefined)}
                  className={PRIMARY_BUTTON}
                >
                  {paying
                    ? "Please wait…"
                    : choice === "new"
                      ? "Continue"
                      : charge !== undefined
                        ? `Pay ${formatInr(charge)}`
                        : "Pay"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// What reaching a Bid Total of `target` charges `business`, or undefined when the gap is under the
// smallest Bid (it is already there).
function gapTo(target: number, business: OwnedBusiness): number | undefined {
  const gap = target - business.bidTotal;
  return gap >= MIN_BID_PAISE ? gap : undefined;
}

// One radio card in the Business list.
function Choice({
  checked,
  disabled,
  onSelect,
  title,
  detail,
  aside,
}: {
  checked: boolean;
  disabled: boolean;
  onSelect: () => void;
  title: React.ReactNode;
  detail: string;
  aside?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={disabled}
      onClick={onSelect}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "border-primary bg-primary/8" : "border-border hover:bg-muted"
      }`}
    >
      <span
        aria-hidden
        className={`size-4 shrink-0 rounded-full ${checked ? "border-[5px] border-primary" : "border-2 border-input"}`}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">{detail}</span>
      </span>
      {aside && <span className="shrink-0 text-sm font-semibold text-primary tabular-nums">{aside}</span>}
    </button>
  );
}
