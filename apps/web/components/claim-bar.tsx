"use client";

import type { CatalogueResponse, CategorySlug, CitySlug } from "@repo/shared";
import { ChevronDown, Minus, Plus, Store, Trophy } from "lucide-react";
import { useState } from "react";
import { ClaimBusinessDialog } from "@/components/claim-business-dialog";
import { categoriesIn } from "@/lib/catalogue";

// Placeholder bid until bidding exists: the price shown for #1 and how far -/+ move it.
const STARTING_BID = 17006;
const BID_STEP = 500;
const MIN_BID = 500;

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const PERIODS = ["All-time", "Today"] as const;

const STEPPER =
  "grid size-8 place-items-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/20 disabled:opacity-40 sm:size-9";

// "Claim #1 for ₹…" call to action shown above a Ranking. The bid, period toggle and
// stepper are placeholders until bidding is built; "Claim rank" opens the listing dialog
// pre-filled with the typed name, this City and the chosen Category. The Category dropdown
// offers only this City's available Categories from the catalogue.
export function ClaimBar({
  catalogue,
  city,
  category,
}: {
  catalogue: CatalogueResponse;
  city: CitySlug;
  category?: CategorySlug;
}) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("All-time");
  const [bid, setBid] = useState(STARTING_BID);
  const [name, setName] = useState("");
  const [categorySlug, setCategorySlug] = useState<string>(category ?? "");
  const [open, setOpen] = useState(false);
  // Bumped on every open so the dialog starts from the bar's current values each time.
  const [dialogKey, setDialogKey] = useState(0);

  const canClaim = name.trim() !== "" && categorySlug !== "";

  function openDialog() {
    setDialogKey((k) => k + 1);
    setOpen(true);
  }

  return (
    <section className="flex flex-col items-center gap-6 py-8 sm:gap-8 sm:py-10">
      <div role="radiogroup" aria-label="Ranking period" className="flex rounded-full border border-border bg-background p-1">
        {PERIODS.map((p) => {
          const active = p === period;
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPeriod(p)}
              className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                active ? "bg-primary text-primary-foreground" : "text-primary hover:bg-primary/10"
              }`}
            >
              {p === "All-time" ? <Trophy className="size-4" /> : <span className="size-2 rounded-full bg-current" />}
              {p}
            </button>
          );
        })}
      </div>

      <h2 className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-4xl font-semibold tracking-tight sm:text-5xl">
        Claim #1 for
        <span className="inline-flex items-center gap-2 sm:gap-3">
          <button type="button" aria-label="Lower bid" className={STEPPER} disabled={bid <= MIN_BID} onClick={() => setBid((b) => Math.max(MIN_BID, b - BID_STEP))}>
            <Minus className="size-4" />
          </button>
          <span className="text-primary tabular-nums">{inr.format(bid)}</span>
          <button type="button" aria-label="Raise bid" className={STEPPER} onClick={() => setBid((b) => b + BID_STEP)}>
            <Plus className="size-4" />
          </button>
        </span>
      </h2>

      <form
        className="flex w-full max-w-4xl flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (canClaim) openDialog();
        }}
      >
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-muted text-muted-foreground">
            <Store className="size-4" />
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Business name"
            placeholder="Your business name"
            className="h-14 w-full rounded-2xl border border-input bg-background pr-4 pl-13 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
        <div className="relative sm:w-80">
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            aria-label="Category"
            className={`h-14 w-full appearance-none rounded-2xl border border-input bg-background pr-10 pl-4 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ${
              categorySlug ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            <option value="" disabled>Choose a category</option>
            {categoriesIn(catalogue, city).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        <button
          type="submit"
          disabled={!canClaim}
          className="h-14 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Claim rank
        </button>
      </form>

      <ClaimBusinessDialog
        catalogue={catalogue}
        key={dialogKey}
        open={open}
        onOpenChange={setOpen}
        initial={{ name: name.trim(), citySlug: city, categorySlug }}
        bid={inr.format(bid)}
      />
    </section>
  );
}
