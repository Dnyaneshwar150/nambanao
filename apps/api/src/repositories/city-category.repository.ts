import type { Prisma } from "../generated/prisma/client.js";
import type { AvailableCityCategory } from "@repo/shared";
import { prisma } from "../lib/prisma.js";

type CityWithCategories = {
  slug: string;
  name: string;
  cityCategories: { category: { slug: string; name: string; sortOrder: number } }[];
};

// The availability rule, in one place: a City Category is open for listing only when it, its
// City and its Category are all active. `city`/`category` narrow which pair is wanted.
export function availableWhere(
  city: Prisma.CityWhereInput = {},
  category: Prisma.CategoryWhereInput = {},
): Prisma.CityCategoryWhereInput {
  return {
    isActive: true,
    city: { ...city, isActive: true },
    category: { ...category, isActive: true },
  };
}

// Returns the City only if it is active, so inactive Cities read as not found.
export function findActiveCityBySlug(slug: string): Promise<{ id: number } | null> {
  return prisma.city.findFirst({ where: { slug, isActive: true }, select: { id: true } });
}

// Categories open for listing in a City, in display order.
export async function findAvailableCategories(cityId: number): Promise<AvailableCityCategory[]> {
  const rows = await prisma.cityCategory.findMany({
    where: availableWhere({ id: cityId }),
    select: { category: { select: { slug: true, name: true, sortOrder: true } } },
    orderBy: { category: { sortOrder: "asc" } },
  });
  return rows.map((row) => row.category);
}

// Active Cities in display order, each with its available Categories in display order.
export function findActiveCitiesWithCategories(): Promise<CityWithCategories[]> {
  return prisma.city.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: {
      slug: true,
      name: true,
      cityCategories: {
        where: availableWhere(),
        orderBy: { category: { sortOrder: "asc" } },
        select: { category: { select: { slug: true, name: true, sortOrder: true } } },
      },
    },
  });
}

// The City Category for this City/Category slug pair, or null when it isn't available.
export function findAvailableCityCategory(
  citySlug: string,
  categorySlug: string,
): Promise<{ cityId: number; categoryId: number } | null> {
  return prisma.cityCategory.findFirst({
    where: availableWhere({ slug: citySlug }, { slug: categorySlug }),
    select: { cityId: true, categoryId: true },
  });
}
