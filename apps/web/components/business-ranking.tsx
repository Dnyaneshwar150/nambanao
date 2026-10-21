import type { BusinessRankingResponse, RankedBusiness } from "@repo/shared";
import { MapPin, Phone, Trophy } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { RankingPager } from "@/components/ranking-pager";
import { businessPath } from "@/lib/listing-routes";

// Every row is positioned for its stretched name link (NameLink) and lifts on hover.
const ROW_LINK = "relative transition-shadow has-[a[data-row-link]:hover]:shadow-md";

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
  return {
    row: "border-b border-border last:border-b-0",
    position: "text-muted-foreground",
    tile: "bg-muted text-foreground",
  };
}

// One page of a Ranking: a "Showing 21–40 of 312" line, the rows in the order the API returned
// them, then the pager. `path` is the listing URL the pager links from; `showCity` adds each
// row's City, for Rankings that span Cities (e.g. /restaurants-cafes).
export function BusinessRanking({
  ranking,
  path,
  showCity = false,
}: {
  ranking: BusinessRankingResponse;
  path: string;
  showCity?: boolean;
}) {
  const { businesses, total, page, pageSize } = ranking;

  if (total === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
        No businesses listed here yet. Claim #1 and be the first.
      </p>
    );
  }

  const first = (page - 1) * pageSize + 1;
  const last = first + businesses.length - 1;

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
        {businesses.map((business) => (
          <Fragment key={business.id}>
            {business.position <= PODIUM ? (
              <PodiumRow business={business} showCity={showCity} />
            ) : (
              <CompactRow business={business} showCity={showCity} />
            )}
            {TIER_ENDS.some((end) => end === business.position) && business.position < total && (
              <TierDivider label={`Top ${business.position}`} />
            )}
          </Fragment>
        ))}
      </ol>

      <RankingPager path={path} page={page} totalPages={Math.ceil(total / pageSize)} />
    </section>
  );
}

// #1–#3: a tinted card with a large tile and a two-line description.
function PodiumRow({ business, showCity }: { business: RankedBusiness; showCity: boolean }) {
  return (
    <li
      className={`${ROW_LINK} flex items-center gap-3 rounded-2xl px-3 py-4 sm:gap-4 sm:px-5 sm:py-5 ${
        business.position === 1 ? "bg-primary/15" : "bg-primary/8"
      }`}
    >
      <PositionNumber position={business.position} className="text-primary sm:text-xl" />
      <Tile name={business.name} className="size-12 bg-card text-xl text-primary shadow-sm sm:size-16 sm:text-2xl" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold sm:text-lg">
          <NameLink business={business} />
        </h3>
        {business.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{business.description}</p>
        )}
        <Meta business={business} showCity={showCity} />
      </div>
    </li>
  );
}

// #4 and below: denser, one-line description (hidden on phones to keep rows short), styled by
// its tier.
function CompactRow({ business, showCity }: { business: RankedBusiness; showCity: boolean }) {
  const tier = tierStyle(business.position);
  return (
    <li className={`${ROW_LINK} flex items-center gap-3 px-3 py-3 sm:gap-4 sm:px-5 ${tier.row}`}>
      <PositionNumber position={business.position} className={tier.position} />
      <Tile name={business.name} className={`size-10 text-base sm:size-12 sm:text-lg ${tier.tile}`} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-medium">
          <NameLink business={business} />
        </h3>
        {business.description && (
          <p className="hidden truncate text-sm text-muted-foreground sm:block">{business.description}</p>
        )}
        <Meta business={business} showCity={showCity} />
      </div>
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

function PositionNumber({ position, className }: { position: number; className: string }) {
  return (
    <span className={`w-10 shrink-0 text-center text-base font-semibold tabular-nums sm:w-12 sm:text-lg ${className}`}>
      #{position}
    </span>
  );
}

// Stand-in logo until Businesses have images: the name's first letter on a rounded square.
function Tile({ name, className }: { name: string; className: string }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-xl font-semibold sm:rounded-2xl ${className}`}>
      {name.charAt(0).toUpperCase()}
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
