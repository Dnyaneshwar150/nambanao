import {
  isCategorySlug,
  isCitySlug,
  type CatalogueCategory,
  type CatalogueResponse,
} from "@repo/shared";
import { findActiveCitiesWithCategories } from "../repositories/city-category.repository.js";

// What the site shows: the active Cities with their available Categories, and the visible
// Categories (available in at least one active City). Rows missing from the code lists are
// dropped, since the site has no icon or label for them.
export async function buildCatalogue(): Promise<CatalogueResponse> {
  const rows = await findActiveCitiesWithCategories();
  const visible = new Map<string, CatalogueCategory>();

  const cities = rows.flatMap(({ slug, name, cityCategories }) => {
    if (!isCitySlug(slug)) return [];
    const categories = cityCategories.flatMap(({ category }) => {
      if (!isCategorySlug(category.slug)) return [];
      visible.set(category.slug, { ...category, slug: category.slug });
      return [category.slug];
    });
    return [{ slug, name, categories }];
  });

  return {
    cities,
    categories: [...visible.values()].sort((a, b) => a.sortOrder - b.sortOrder),
  };
}
