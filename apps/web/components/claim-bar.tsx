"use client";

import { MIN_BID_PAISE, type CatalogueResponse, type CategorySlug, type CitySlug } from "@repo/shared";
import { ChevronDown, Minus, Plus, Store, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ClaimBusinessDialog } from "@/components/claim-business-dialog";
import { ClaimRankDialog } from "@/components/claim-rank-dialog";
import { OwnerLoginDialog } from "@/components/owner-login-dialog";
import { authClient } from "@/lib/auth-client";
import { categoriesIn, findCategory, findCity } from "@/lib/catalogue";
import { BID_STEP_PAISE, formatInr, onClaimAmount, parseRupees, positionFor, startingBid } from "@/lib/bids";

const PERIODS = ["All-time", "Today"] as const;

const STEPPER =
  "grid size-8 place-items-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/20 disabled:opacity-40 sm:size-9";

const FIELD =
  "h-14 w-full rounded-2xl border border-input bg-background text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

// Which dialog of the Claim rank flow is open.
type Step = "none" | "login" | "list" | "rank";

// The "Claim rank" call to action above a listing. On a Ranking (`ranking` given, with City and
// Category) it reads "Claim #N for ₹…": the amount is a Bid Total, starting just above #1's
// (₹1 when the Ranking is empty), moved ±₹100 or typed, and the heading tracks the Position it
// reaches among `ranking.totals` (the Ranking's top Bid Totals, highest first). On a City or a
// cross-City Category page it reads "Claim a rank" with a dropdown for the missing Category or
// City, and the dialog asks the amount. The period toggle is a placeholder.
// A Ranking card's "Claim #N" tooltip sets the amount and scrolls here (requestClaimAmount).
// "Claim rank" logs the Owner in if needed (OwnerLoginDialog), then ClaimRankDialog offers their
// Businesses in that City Category or listing a new one (ClaimBusinessDialog, pre-filled with the
// typed name), and pays through Razorpay Checkout.
export function ClaimBar({
  catalogue,
  city,
  category,
  ranking,
}: {
  catalogue: CatalogueResponse;
  city?: CitySlug;
  category?: CategorySlug;
  ranking?: { totals: number[]; size: number };
}) {
  const { data: session } = authClient.useSession();
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("All-time");
  const [bid, setBid] = useState(() => startingBid(ranking?.totals ?? []));
  // The amount input's text, kept apart from `bid` so a half-typed or empty value can be edited.
  const [bidText, setBidText] = useState(String(bid / 100));
  const [name, setName] = useState("");
  const [citySlug, setCitySlug] = useState<string>(city ?? "");
  const [categorySlug, setCategorySlug] = useState<string>(category ?? "");
  const [step, setStep] = useState<Step>("none");
  // Bumped on every open so each dialog starts from the bar's current values.
  const [dialogKey, setDialogKey] = useState(0);
  // Carried between the flow's dialogs: the Owner Phone a new Owner typed at login, the amount
  // typed in ClaimRankDialog before listing, and the Business just listed.
  const [listPhone, setListPhone] = useState("");
  const [pendingAmount, setPendingAmount] = useState<number>();
  const [listedId, setListedId] = useState<number>();
  const sectionRef = useRef<HTMLElement>(null);

  const position = ranking ? positionFor(bid, ranking.totals, ranking.size) : null;
  const cityName = findCity(catalogue, citySlug)?.name;
  const categoryName = findCategory(catalogue, categorySlug)?.name;
  const canClaim = cityName !== undefined && categoryName !== undefined;

  function open(next: Step) {
    setDialogKey((k) => k + 1);
    setStep(next);
  }

  function setAmount(paise: number) {
    setBid(paise);
    setBidText(String(paise / 100));
  }

  useEffect(
    () =>
      onClaimAmount((paise) => {
        setAmount(paise);
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        sectionRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }),
    [],
  );

  function onClaim() {
    setListedId(undefined);
    setPendingAmount(undefined);
    open(session ? "rank" : "login");
  }

  const closeUnless = (current: Step) => (next: boolean) => {
    if (!next) setStep((s) => (s === current ? "none" : s));
  };

  return (
    <section ref={sectionRef} className="flex flex-col items-center gap-6 py-8 sm:gap-8 sm:py-10">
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

      {ranking ? (
        <h2 className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-4xl font-semibold tracking-tight sm:text-5xl">
          {position === null ? "Claim a rank for" : `Claim #${position} for`}
          <span className="inline-flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Lower bid"
              className={STEPPER}
              disabled={bid <= MIN_BID_PAISE}
              onClick={() => setAmount(Math.max(MIN_BID_PAISE, bid - BID_STEP_PAISE))}
            >
              <Minus className="size-4" />
            </button>
            <span className="inline-flex items-baseline text-primary">
              ₹
              <input
                value={bidText}
                onChange={(e) => {
                  const text = e.target.value.replace(/\D/g, "");
                  setBidText(text);
                  const paise = parseRupees(text);
                  if (paise !== undefined) setBid(paise);
                }}
                onBlur={() => setBidText(String(bid / 100))}
                aria-label="Bid Total in rupees"
                inputMode="numeric"
                style={{ width: `${Math.max(bidText.length, 1) + 0.5}ch` }}
                className="rounded-md bg-transparent tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </span>
            <button type="button" aria-label="Raise bid" className={STEPPER} onClick={() => setAmount(bid + BID_STEP_PAISE)}>
              <Plus className="size-4" />
            </button>
          </span>
        </h2>
      ) : (
        <h2 className="text-center text-4xl font-semibold tracking-tight sm:text-5xl">Claim a rank</h2>
      )}

      <form
        className="flex w-full max-w-4xl flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (canClaim) onClaim();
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
            className={`${FIELD} pr-4 pl-13`}
          />
        </div>
        {!city && (
          <PlaceSelect label="City" placeholder="Choose a city" value={citySlug} onChange={setCitySlug}>
            {catalogue.cities
              .filter((c) => c.categories.some((slug) => slug === categorySlug))
              .map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </PlaceSelect>
        )}
        {!category && (
          <PlaceSelect label="Category" placeholder="Choose a category" value={categorySlug} onChange={setCategorySlug}>
            {categoriesIn(catalogue, citySlug).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </PlaceSelect>
        )}
        <button
          type="submit"
          disabled={!canClaim}
          className="h-14 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Claim rank
        </button>
      </form>

      <OwnerLoginDialog
        key={`login-${dialogKey}`}
        open={step === "login"}
        onOpenChange={closeUnless("login")}
        onLoggedIn={() => open("rank")}
        onListBusiness={(phone) => {
          setListPhone(phone);
          open("list");
        }}
      />
      <ClaimBusinessDialog
        key={`list-${dialogKey}`}
        catalogue={catalogue}
        open={step === "list"}
        onOpenChange={closeUnless("list")}
        initial={{ name: name.trim(), citySlug, categorySlug, ownerPhone: listPhone }}
        onListed={(business) => {
          setListedId(business.id);
          open("rank");
        }}
      />
      {canClaim && (
        <ClaimRankDialog
          key={`rank-${dialogKey}`}
          open={step === "rank"}
          onOpenChange={closeUnless("rank")}
          citySlug={citySlug}
          categorySlug={categorySlug}
          label={`${categoryName} in ${cityName}`}
          target={ranking ? bid : undefined}
          initialAmount={pendingAmount}
          selected={listedId}
          onListNew={(amount) => {
            setPendingAmount(amount);
            open("list");
          }}
        />
      )}
    </section>
  );
}

// The bar's City or Category dropdown, for whichever the page doesn't fix.
function PlaceSelect({
  label,
  placeholder,
  value,
  onChange,
  children,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative sm:w-80">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className={`${FIELD} appearance-none pr-10 pl-4 text-sm ${value ? "text-foreground" : "text-muted-foreground"}`}
      >
        <option value="" disabled>{placeholder}</option>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}
