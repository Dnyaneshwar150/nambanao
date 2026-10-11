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
export function listingPath(city: CitySlug | null, category: CategorySlug | null): string {
  return "/" + [city, category].filter(Boolean).join("/");
}
