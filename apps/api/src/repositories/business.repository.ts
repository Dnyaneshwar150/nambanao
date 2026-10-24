import type { UpdateBusinessInput } from "@repo/shared";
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

// Which City Categories a listing spans: the available ones, narrowed to a City and Category
// when given.
function listingCityCategory({ citySlug, categorySlug }: ListingFilter): Prisma.CityCategoryWhereInput {
  return availableWhere(citySlug ? { slug: citySlug } : {}, categorySlug ? { slug: categorySlug } : {});
}

export type RankingRow = { amount: number; business: BusinessSummaryRow };

// One page of the Ranking for an optional City and Category, with the Ranking's size: only
// Businesses with a paid Bid, highest Bid Total first, then whichever reached it first (business
// id breaks a full tie, as in findPosition). City-wide and cross-City lists use the same order.
export function findRankingPage(filter: ListingFilter): Promise<[RankingRow[], number]> {
  const where: Prisma.TopBidderWhereInput = { business: { cityCategory: listingCityCategory(filter) } };
  return prisma.$transaction([
    prisma.topBidder.findMany({
      where,
      orderBy: [{ amount: "desc" }, { lastPaidAt: "asc" }, { businessId: "asc" }],
      skip: filter.skip,
      take: filter.take,
      select: { amount: true, business: { select: summarySelect } },
    }),
    prisma.topBidder.count({ where }),
  ]);
}

// One page of Business Search for `q` (name or description), oldest listing first, with the
// number of matches. Includes Businesses holding no Position.
export function findSearchPage(
  q: string,
  filter: ListingFilter,
): Promise<[BusinessSummaryRow[], number]> {
  const where: Prisma.BusinessWhereInput = {
    OR: [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ],
    cityCategory: listingCityCategory(filter),
  };

  return prisma.$transaction([
    prisma.business.findMany({
      where,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip: filter.skip,
      take: filter.take,
      select: summarySelect,
    }),
    prisma.business.count({ where }),
  ]);
}

// A Business's TopBidder row as findPosition reads it; null when it has no paid Bid.
type MaybeStanding = { cityId: number; categoryId: number; amount: number; lastPaidAt: Date } | null;

const standingSelect = {
  topBidder: { select: { cityId: true, categoryId: true, amount: true, lastPaidAt: true } },
} satisfies Prisma.BusinessSelect;

export type OwnedBusinessRow = BusinessSummaryRow & { topBidder: MaybeStanding };

// Every Business the Owner holds, newest first, whether or not its City Category is still active,
// with what findPosition needs.
export function findBusinessesByOwner(ownerId: string): Promise<OwnedBusinessRow[]> {
  return prisma.business.findMany({
    where: { ownerId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { ...summarySelect, ...standingSelect },
  });
}

// The Position Business `id` holds in its City Category's Ranking, given its TopBidder row:
// 1 + how many are ahead of it in findRankingPage's order. Null when it has no paid Bid.
export async function findPosition(id: number, standing: MaybeStanding): Promise<number | null> {
  if (!standing) return null;
  const { cityId, categoryId, amount, lastPaidAt } = standing;
  const ahead = await prisma.topBidder.count({
    where: {
      cityId,
      categoryId,
      OR: [
        { amount: { gt: amount } },
        { amount, lastPaidAt: { lt: lastPaidAt } },
        { amount, lastPaidAt, businessId: { lt: id } },
      ],
    },
  });
  return ahead + 1;
}

export type BusinessStandingRow = {
  topBidder: MaybeStanding;
  cityCategory: { city: { slug: string }; category: { slug: string } };
};

// A Business's TopBidder row and its Ranking's slugs, or null when it doesn't exist.
export function findBusinessStanding(id: number): Promise<BusinessStandingRow | null> {
  return prisma.business.findUnique({
    where: { id },
    select: {
      ...standingSelect,
      cityCategory: { select: { city: { select: { slug: true } }, category: { select: { slug: true } } } },
    },
  });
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
  ...standingSelect,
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
  data: Pick<Prisma.BusinessUpdateInput, keyof UpdateBusinessInput>,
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
