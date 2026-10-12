import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { availableWhere } from "./city-category.repository.js";

// Inserts a Business. The caller must already have checked the City Category is available;
// the composite FK only guarantees the pair exists.
export function insertBusiness(data: Prisma.BusinessUncheckedCreateInput) {
  return prisma.business.create({
    data,
    select: {
      id: true,
      name: true,
      addressLine: true,
      locality: true,
      pincode: true,
      phone: true,
      website: true,
      description: true,
      createdAt: true,
    },
  });
}

// One page of the Businesses in available City Categories, optionally narrowed to one City and/or
// Category by slug, in Ranking order, plus how many match in total. Until Positions exist the
// order is first listed first (id breaks ties between rows created in the same instant).
export function findRankedBusinesses(
  citySlug: string | undefined,
  categorySlug: string | undefined,
  skip: number,
  take: number,
) {
  const where: Prisma.BusinessWhereInput = {
    cityCategory: availableWhere(citySlug ? { slug: citySlug } : {}, categorySlug ? { slug: categorySlug } : {}),
  };

  return prisma.$transaction([
    prisma.business.findMany({
      where,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip,
      take,
      select: {
        id: true,
        name: true,
        description: true,
        locality: true,
        phone: true,
        cityCategory: {
          select: {
            city: { select: { slug: true, name: true } },
            category: { select: { slug: true, name: true } },
          },
        },
      },
    }),
    prisma.business.count({ where }),
  ]);
}
