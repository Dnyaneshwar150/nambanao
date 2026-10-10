import { CATEGORIES, CITIES, type CategorySlug, type CitySlug } from "@repo/shared";

// Listing URLs put the City and Category in the path, never in the query string:
//   /                      everything
//   /{category}            one Category across all Cities   e.g. /restaurants-cafes
//   /{city}                one City                         e.g. /pune
//   /{city}/{category}     one Category in one City         e.g. /pune/restaurants-cafes
// City and Category slugs never overlap, so a single top-level segment can be either.

export type CityInfo = (typeof CITIES)[number];
export type CategoryInfo = (typeof CATEGORIES)[number];

export function findCity(slug: string): CityInfo | undefined {
  return CITIES.find((city) => city.slug === slug);
}

export function findCategory(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

type ListingSelection = { city: CitySlug | null; category: CategorySlug | null };

// Which City and Category a pathname is showing. Non-listing paths (e.g. /categories) give
// { city: null, category: null }.
export function parseListingPath(pathname: string): ListingSelection {
  const [first = "", second = ""] = pathname.split("/").filter(Boolean);
  const city = findCity(first);
  if (city) return { city: city.slug, category: findCategory(second)?.slug ?? null };
  return { city: null, category: findCategory(first)?.slug ?? null };
}

// The listing URL for a City and/or Category; "/" when both are null.
export function listingPath(city: CitySlug | null, category: CategorySlug | null): string {
  return "/" + [city, category].filter(Boolean).join("/");
}
