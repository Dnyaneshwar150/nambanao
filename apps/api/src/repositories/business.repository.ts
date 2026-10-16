import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { availableWhere } from "./city-category.repository.js";

type InsertedBusiness = {
  id: number;
  name: string;
  addressLine: string;
  locality: string;
  pincode: string;
  contactPhone: string;
  website: string | null;
  description: string | null;
  createdAt: Date;
};

export type BusinessSummaryRow = {
  id: number;
  name: string;
  description: string | null;
  locality: string;
  contactPhone: string;
  cityCategory: {
    city: { slug: string; name: string };
    category: { slug: string; name: string };
  };
};

// The columns a Business card shows, wherever it's listed.
const summarySelect = {
  id: true,
  name: true,
  description: true,
  locality: true,
  contactPhone: true,
  cityCategory: {
    select: {
      city: { select: { slug: true, name: true } },
      category: { select: { slug: true, name: true } },
    },
  },
} satisfies Prisma.BusinessSelect;

// Inserts a Business. The caller must already have checked the City Category is available;
// the composite FK only guarantees the pair exists.
export function insertBusiness(
  data: Prisma.BusinessUncheckedCreateInput,
): Promise<InsertedBusiness> {
  return prisma.business.create({
    data,
    select: {
      id: true,
      name: true,
      addressLine: true,
      locality: true,
      pincode: true,
      contactPhone: true,
      website: true,
      description: true,
      createdAt: true,
    },
  });
}

export function findRankedBusinesses(
  citySlug: string | undefined,
  categorySlug: string | undefined,
  skip: number,
  take: number,
  q: string | undefined,
): Promise<[BusinessSummaryRow[], number]> {
  const where: Prisma.BusinessWhereInput = {
    cityCategory: availableWhere(
      citySlug ? { slug: citySlug } : {},
      categorySlug ? { slug: categorySlug } : {},
    ),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  return prisma.$transaction([
    prisma.business.findMany({
      where,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip,
      take,
      select: summarySelect,
    }),
    prisma.business.count({ where }),
  ]);
}

// Every Business the Owner holds, newest first, whether or not its City Category is still active.
export function findBusinessesByOwner(ownerId: string): Promise<BusinessSummaryRow[]> {
  return prisma.business.findMany({
    where: { ownerId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: summarySelect,
  });
}

// Whether the Owner with this Owner Phone (E.164) holds at least one Business. False for a
// number that isn't an Owner Phone at all.
export async function ownerPhoneHasBusinesses(phoneNumber: string): Promise<boolean> {
  const business = await prisma.business.findFirst({
    where: { owner: { phoneNumber } },
    select: { id: true },
  });
  return business !== null;
}
