import { isCategorySlug, isCitySlug, type CategorySlug, type CitySlug } from "@repo/shared";

// Listing URLs put the City and Category in the path, never in the query string:
//   /                      everything
//   /{category}            one Category across all Cities   e.g. /restaurants-cafes
//   /{city}                one City                         e.g. /pune
//   /{city}/{category}     one Category in one City         e.g. /pune/restaurants-cafes
// City and Category slugs never overlap, so a single top-level segment can be either.

type ListingSelection = { city: CitySlug | null; category: CategorySlug | null };

// Which City and Category a pathname is showing, by the code lists (whether they're switched on
// is the page's job). Non-listing paths (e.g. /categories) give { city: null, category: null }.
export function parseListingPath(pathname: string): ListingSelection {
  const [first = "", second = ""] = pathname.split("/").filter(Boolean);
  if (isCitySlug(first)) return { city: first, category: isCategorySlug(second) ? second : null };
  return { city: null, category: isCategorySlug(first) ? first : null };
}

// The listing URL for a City and/or Category; "/" when both are null.
export function listingPath(city: string | null, category: string | null): string {
  return "/" + [city, category].filter(Boolean).join("/");
}

// A Business's Business Page, opened from its card in a Ranking or Business Search. The static
// "business" segment wins over the [slug] route, and is never a City or Category slug.
export function businessPath(id: number): string {
  return `/business/${id}`;
}

// Ranking pages are a `?page=N` query on the listing URL; page 1 is the bare URL so it has one
// canonical address.

// The Ranking page a `?page=` value asks for: 1 when absent, undefined when it isn't a whole
// number from 1 up (the page treats that as a 404).
export function rankingPage(raw: string | string[] | undefined): number | undefined {
  if (raw === undefined) return 1;
  const page = Number(raw);
  return Number.isInteger(page) && page >= 1 ? page : undefined;
}

// The URL of Ranking page `page` under a listing path.
export function rankingPageHref(path: string, page: number): string {
  return page === 1 ? path : `${path}?page=${page}`;
}
