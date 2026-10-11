import type { CategorySlug } from "./categories";
import type { CitySlug } from "./cities";

// A Category on the site: shown somewhere only when it is open in at least one active City.
export type CatalogueCategory = { slug: CategorySlug; name: string; sortOrder: number };

// An active City with the slugs of its available Categories, in Category display order.
export type CatalogueCity = { slug: CitySlug; name: string; categories: CategorySlug[] };

// GET /catalogue: everything the site shows. Only Cities and Categories that are both in the
// code lists and switched on in the database appear, each list in display order.
export type CatalogueResponse = { cities: CatalogueCity[]; categories: CatalogueCategory[] };
