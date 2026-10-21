import type { ClaimFirstResponse, UpdateBusinessInput } from "@repo/shared";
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
  logoKey: string | null;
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
  logoKey: true,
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

export type ListingFilter = { citySlug?: string; categorySlug?: string; skip: number; take: number };

// One page of the Ranking for an optional City and Category, with the Ranking's size: only
// Businesses holding a Position, newest claim first (id breaks a tie, as in findPosition).
export function findRankingPage(filter: ListingFilter): Promise<[BusinessSummaryRow[], number]> {
  return findPage(filter, { claimedAt: { not: null } }, [{ claimedAt: "desc" }, { id: "desc" }]);
}

// One page of Business Search for `q` (name or description), oldest listing first, with the
// number of matches. Includes Businesses holding no Position.
export function findSearchPage(
  q: string,
  filter: ListingFilter,
): Promise<[BusinessSummaryRow[], number]> {
  return findPage(
    filter,
    {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    },
    [{ createdAt: "asc" }, { id: "asc" }],
  );
}

// A page of Businesses in available City Categories matching `where`, and how many match.
function findPage(
  { citySlug, categorySlug, skip, take }: ListingFilter,
  where: Prisma.BusinessWhereInput,
  orderBy: Prisma.BusinessOrderByWithRelationInput[],
): Promise<[BusinessSummaryRow[], number]> {
  const fullWhere: Prisma.BusinessWhereInput = {
    ...where,
    cityCategory: availableWhere(
      citySlug ? { slug: citySlug } : {},
      categorySlug ? { slug: categorySlug } : {},
    ),
  };

  return prisma.$transaction([
    prisma.business.findMany({ where: fullWhere, orderBy, skip, take, select: summarySelect }),
    prisma.business.count({ where: fullWhere }),
  ]);
}

export type OwnedBusinessRow = BusinessSummaryRow & {
  cityId: number;
  categoryId: number;
  claimedAt: Date | null;
};

// Every Business the Owner holds, newest first, whether or not its City Category is still active,
// with what findPosition needs.
export function findBusinessesByOwner(ownerId: string): Promise<OwnedBusinessRow[]> {
  return prisma.business.findMany({
    where: { ownerId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { ...summarySelect, cityId: true, categoryId: true, claimedAt: true },
  });
}

// The Position a Business holds in its City Category's Ranking: 1 + how many claimed after it
// (findRankingPage's order). Null when it holds none.
export async function findPosition({
  id,
  cityId,
  categoryId,
  claimedAt,
}: Pick<OwnedBusinessRow, "id" | "cityId" | "categoryId" | "claimedAt">): Promise<number | null> {
  if (!claimedAt) return null;
  const above = await prisma.business.count({
    where: {
      cityId,
      categoryId,
      OR: [{ claimedAt: { gt: claimedAt } }, { claimedAt, id: { gt: id } }],
    },
  });
  return above + 1;
}

// The City and Category slugs of an existing Business's Ranking.
export async function findRankingSlugs(id: number): Promise<ClaimFirstResponse> {
  const { cityCategory } = await prisma.business.findUniqueOrThrow({
    where: { id },
    select: { cityCategory: summarySelect.cityCategory },
  });
  return { citySlug: cityCategory.city.slug, categorySlug: cityCategory.category.slug };
}

export type OwnerBusinessRow = OwnedBusinessRow & {
  addressLine: string;
  pincode: string;
  website: string | null;
};

// Every column the Business Page and the Owner view show, with what findPosition needs.
const ownerBusinessSelect = {
  ...summarySelect,
  addressLine: true,
  pincode: true,
  website: true,
  cityId: true,
  categoryId: true,
  claimedAt: true,
} satisfies Prisma.BusinessSelect;

// One Business by id for its Business Page, or null when it doesn't exist or its City Category
// isn't available (the same Businesses Rankings and Business Search can show).
export function findPublicBusiness(id: number): Promise<OwnerBusinessRow | null> {
  return prisma.business.findFirst({
    where: { id, cityCategory: availableWhere() },
    select: ownerBusinessSelect,
  });
}

// One Business by id, or null when it doesn't exist or another Owner holds it.
export function findOwnerBusiness(ownerId: string, id: number): Promise<OwnerBusinessRow | null> {
  return prisma.business.findFirst({ where: { id, ownerId }, select: ownerBusinessSelect });
}

// Whether the Owner holds the Business; false when it doesn't exist or another Owner holds it.
export async function ownerHoldsBusiness(ownerId: string, id: number): Promise<boolean> {
  return (await prisma.business.findFirst({ where: { id, ownerId }, select: { id: true } })) !== null;
}

// Updates a Business the Owner holds; false when it doesn't exist or another Owner holds it.
export async function updateOwnerBusiness(
  ownerId: string,
  id: number,
  data: Pick<Prisma.BusinessUpdateInput, keyof UpdateBusinessInput | "claimedAt">,
): Promise<boolean> {
  const { count } = await prisma.business.updateMany({ where: { id, ownerId }, data });
  return count > 0;
}

// Sets (or with null, clears) the Logo key of a Business the Owner holds and returns the key it
// replaces (null when it had no Logo), or "not-found" when it doesn't exist or another Owner
// holds it.
export async function replaceLogoKey(
  ownerId: string,
  id: number,
  logoKey: string | null,
): Promise<{ previous: string | null } | "not-found"> {
  const current = await prisma.business.findFirst({ where: { id, ownerId }, select: { logoKey: true } });
  if (!current) return "not-found";
  await prisma.business.update({ where: { id }, data: { logoKey } });
  return { previous: current.logoKey };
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
