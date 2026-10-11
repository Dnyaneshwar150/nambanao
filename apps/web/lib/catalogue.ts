import type { CatalogueCategory, CatalogueCity, CatalogueResponse } from "@repo/shared";

// Lookups into the catalogue from GET /catalogue: what the site has switched on.

// The catalogue's City for a slug, or undefined when it isn't an active City.
export function findCity(catalogue: CatalogueResponse, slug: string): CatalogueCity | undefined {
  return catalogue.cities.find((city) => city.slug === slug);
}

// The catalogue's Category for a slug, or undefined when it isn't visible anywhere.
export function findCategory(catalogue: CatalogueResponse, slug: string): CatalogueCategory | undefined {
  return catalogue.categories.find((category) => category.slug === slug);
}

// A City's available Categories in display order; none when it isn't an active City.
export function categoriesIn(catalogue: CatalogueResponse, citySlug: string): CatalogueCategory[] {
  const available = findCity(catalogue, citySlug)?.categories ?? [];
  return catalogue.categories.filter((category) => available.includes(category.slug));
}
