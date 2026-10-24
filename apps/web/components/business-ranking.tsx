import { MIN_BID_PAISE, type BusinessRankingResponse, type RankedBusiness } from "@repo/shared";
import { MapPin, Phone, Trophy } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { BusinessLogo } from "@/components/business-logo";
import { ClaimTooltip } from "@/components/claim-tooltip";
import { RankingPager } from "@/components/ranking-pager";
import { bidAbove, formatInr, positionFor } from "@/lib/bids";
import { businessPath } from "@/lib/listing-routes";

// Every row is positioned for its stretched name link (NameLink) and lifts on hover; `group`
// lets its ClaimTooltip show on that hover.
const ROW_LINK = "group relative transition-shadow has-[a[data-row-link]:hover]:shadow-md";

// `claimAt` is the Position the row's "Claim" tooltip offers, given only on a Ranking; a row
// without it is a plain list row, with no Position number or tooltip.
type RowProps = { business: RankedBusiness; showCity: boolean; claimAt?: number };

// The style of a list that isn't a Ranking, and of a Ranking's #21+: plain divided rows.
const PLAIN = {
  row: "border-b border-border last:border-b-0",
  position: "text-muted-foreground",
  tile: "bg-muted text-foreground",
};

// Positions shown as large tinted podium rows; everything below is a compact row.
const PODIUM = 3;

// Tier boundaries: each closes with a labelled divider ("Top 10") and compact rows above it get
// their own card treatment, so every paid Position in the top 20 stands out from the rest.
const TIER_ENDS = [10, 20] as const;

// Compact row styling by tier: #4–10 outlined cards, #11–20 shaded cards, #21+ plain divided rows.
function tierStyle(position: number): { row: string; position: string; tile: string } {
  if (position <= TIER_ENDS[0]) {
    return {
      row: "rounded-2xl border border-primary/25 bg-card",
      position: "text-primary",
      tile: "bg-primary/10 text-primary",
    };
  }
  if (position <= TIER_ENDS[1]) {
    return { row: "rounded-2xl bg-muted/70", position: "text-foreground", tile: "bg-card text-foreground" };
  }
  return PLAIN;
}

// One page of a listing: a "Showing 21–40 of 312" line, the rows in the order the API returned
// them (by Bid Total), then the pager. `path` is the listing URL the pager links from; `showCity`
// adds each row's City, for lists that span Cities (e.g. /restaurants-cafes). `claimable` is for
// a City Category's Ranking (/{city}/{category}), whose claim bar takes Bids: rows show their
// Position, the podium and "Top N" tiers, each card gets its "Claim #N" tooltip and the last page
// ends with the open row (all an empty Ranking shows). Without it (/{city} and cross-City
// Category pages) it's a plain list with no Positions.
export function BusinessRanking({
  ranking,
  path,
  showCity = false,
  claimable = false,
}: {
  ranking: BusinessRankingResponse;
  path: string;
  showCity?: boolean;
  claimable?: boolean;
}) {
  const { businesses, total, page, pageSize } = ranking;
  const totalPages = Math.ceil(total / pageSize);

  if (total === 0) {
    return claimable ? (
      <ol aria-label="Ranking">
        <OpenRow position={1} />
      </ol>
    ) : (
      <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
        No businesses listed here yet.
      </p>
    );
  }

  const first = (page - 1) * pageSize + 1;
  const last = first + businesses.length - 1;
  const totals = businesses.map((b) => b.bidTotal);

  // The Position ₹(card total + 1) reaches, as the claim bar tells it over this page's totals
  // after the pages before it, so a tie offers the higher Position. Never null: the card's own
  // total is always passed. A tie with a card on an earlier page isn't seen.
  const claimAt = (bidTotal: number) => first - 1 + positionFor(bidAbove(bidTotal), totals, totals.length)!;

  return (
    <section aria-label="Ranking">
      <p className="mb-3 flex items-baseline justify-between px-1 text-sm text-muted-foreground">
        <span>
          <span className="font-semibold text-foreground tabular-nums">{total}</span> {total === 1 ? "business" : "businesses"}
        </span>
        <span className="tabular-nums">
          Showing {first}–{last}
        </span>
      </p>

      <ol className="flex flex-col gap-2">
        {businesses.map((business) =>
          claimable ? (
            <Fragment key={business.id}>
              {business.position <= PODIUM ? (
                <PodiumRow business={business} showCity={showCity} claimAt={claimAt(business.bidTotal)} />
              ) : (
                <CompactRow business={business} showCity={showCity} claimAt={claimAt(business.bidTotal)} />
              )}
              {TIER_ENDS.some((end) => end === business.position) && business.position < total && (
                <TierDivider label={`Top ${business.position}`} />
              )}
            </Fragment>
          ) : (
            <CompactRow key={business.id} business={business} showCity={showCity} />
          ),
        )}
        {claimable && page === totalPages && <OpenRow position={total + 1} />}
      </ol>

      <RankingPager path={path} page={page} totalPages={totalPages} />
    </section>
  );
}

// #1–#3: a tinted card with a large tile and a two-line description.
function PodiumRow({ business, showCity, claimAt }: RowProps) {
  return (
    <li
      className={`${ROW_LINK} flex items-center gap-3 rounded-2xl px-3 py-4 sm:gap-4 sm:px-5 sm:py-5 ${
        business.position === 1 ? "bg-primary/15" : "bg-primary/8"
      }`}
    >
      <PositionNumber position={business.position} className="text-primary sm:text-xl" />
      <BusinessLogo
        name={business.name}
        logoUrl={business.logoUrl}
        className="size-12 rounded-xl bg-card text-xl text-primary shadow-sm sm:size-16 sm:rounded-2xl sm:text-2xl"
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold sm:text-lg">
          <NameLink business={business} />
        </h3>
        {business.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{business.description}</p>
        )}
        <Meta business={business} showCity={showCity} />
      </div>
      {claimAt !== undefined && <ClaimTooltip position={claimAt} bidTotal={business.bidTotal} />}
    </li>
  );
}

// A Ranking's #4 and below, and every row of a plain list: denser, one-line description (hidden
// on phones to keep rows short), styled by its tier on a Ranking.
function CompactRow({ business, showCity, claimAt }: RowProps) {
  const ranked = claimAt !== undefined;
  const tier = ranked ? tierStyle(business.position) : PLAIN;
  return (
    <li className={`${ROW_LINK} flex items-center gap-3 px-3 py-3 sm:gap-4 sm:px-5 ${tier.row}`}>
      {ranked && <PositionNumber position={business.position} className={tier.position} />}
      <BusinessLogo
        name={business.name}
        logoUrl={business.logoUrl}
        className={`size-10 rounded-xl text-base sm:size-12 sm:rounded-2xl sm:text-lg ${tier.tile}`}
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-medium">
          <NameLink business={business} />
        </h3>
        {business.description && (
          <p className="hidden truncate text-sm text-muted-foreground sm:block">{business.description}</p>
        )}
        <Meta business={business} showCity={showCity} />
      </div>
      {claimAt !== undefined && <ClaimTooltip position={claimAt} bidTotal={business.bidTotal} />}
    </li>
  );
}

// The Business's name, its link stretched over the whole row so clicking anywhere opens the
// Business Page; the phone link sits above it.
function NameLink({ business }: { business: RankedBusiness }) {
  return (
    <Link
      href={businessPath(business.id)}
      data-row-link
      className="rounded after:absolute after:inset-0 after:rounded-2xl hover:text-primary focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
    >
      {business.name}
    </Link>
  );
}

// Horizontal rule with a centred "Top 10" pill, closing a tier.
function TierDivider({ label }: { label: string }) {
  return (
    <li role="separator" aria-label={`End of ${label}`} className="my-3 flex items-center gap-3">
      <span className="h-px flex-1 bg-primary/30" />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
        <Trophy className="size-3.5" />
        {label}
      </span>
      <span className="h-px flex-1 bg-primary/30" />
    </li>
  );
}

// The Position after the last holder, which any Bid from ₹1 takes: "#1 is open" on an empty
// Ranking.
function OpenRow({ position }: { position: number }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-dashed border-primary/40 px-3 py-4 sm:gap-4 sm:px-5">
      <PositionNumber position={position} className="text-primary" />
      <p className="text-muted-foreground">
        <span className="font-semibold text-foreground">#{position} is open</span> — any Bid from{" "}
        {formatInr(MIN_BID_PAISE)}
      </p>
    </li>
  );
}

function PositionNumber({ position, className }: { position: number; className: string }) {
  return (
    <span className={`w-10 shrink-0 text-center text-base font-semibold tabular-nums sm:w-12 sm:text-lg ${className}`}>
      #{position}
    </span>
  );
}

// Category · locality (and City) · tap-to-call phone.
function Meta({ business, showCity }: { business: RankedBusiness; showCity: boolean }) {
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
      <span className="font-medium text-foreground">{business.category.name}</span>
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1">
        <MapPin className="size-3" />
        {showCity ? `${business.locality}, ${business.city.name}` : business.locality}
      </span>
      <span aria-hidden>·</span>
      <a
        href={`tel:+91${business.contactPhone}`}
        className="relative inline-flex items-center gap-1 rounded hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <Phone className="size-3" />
        {business.contactPhone}
      </a>
    </p>
  );
}
