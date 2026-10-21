import type {
  BusinessRankingResponse,
  BusinessResponse,
  BusinessSearchResponse,
  ClaimFirstResponse,
  CreateBusinessInput,
  MyBusiness,
  OwnedBusiness,
  PublicBusiness,
  UpdateBusinessInput,
} from "@repo/shared";
import { toOwnerPhone } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { NotFoundError } from "../errors/not-found.error.js";
import { ValidationError } from "../errors/validation.error.js";
import {
  findBusinessesByOwner,
  findOwnerBusiness,
  findPosition,
  findPublicBusiness,
  findRankingPage,
  findRankingSlugs,
  findSearchPage,
  insertBusiness,
  ownerPhoneHasBusinesses,
  updateOwnerBusiness,
  type BusinessSummaryRow,
  type ListingFilter,
  type OwnerBusinessRow,
} from "../repositories/business.repository.js";
import { publicUrl } from "../lib/storage.js";
import {
  findActiveCityBySlug,
  findAvailableCityCategory,
} from "../repositories/city-category.repository.js";
import type { ListBusinessesInput } from "../validators/business.validator.js";
import { listGallery } from "./photo.service.js";

// Lists a Business owned by `ownerId`, once its City Category is open for listing.
export async function createBusiness(
  ownerId: string,
  input: CreateBusinessInput,
): Promise<BusinessResponse> {
  const { citySlug, categorySlug, ...fields } = input;

  const cityCategory = await findAvailableCityCategory(citySlug, categorySlug);
  if (!cityCategory) {
    const cityIsActive = (await findActiveCityBySlug(citySlug)) !== null;
    throw new ValidationError(
      `Category "${categorySlug}" is not available in City "${citySlug}"`,
      ERROR_CODES.CITY_CATEGORY_UNAVAILABLE,
      [
        cityIsActive
          ? {
              field: "categorySlug",
              message: "This Category is not open for listing in this City",
            }
          : { field: "citySlug", message: "This City is not open for listing" },
      ],
    );
  }

  const business = await insertBusiness({ ...cityCategory, ...fields, ownerId });

  return {
    id: business.id,
    citySlug,
    categorySlug,
    name: business.name,
    addressLine: business.addressLine,
    locality: business.locality,
    pincode: business.pincode,
    contactPhone: business.contactPhone,
    website: business.website,
    description: business.description,
    createdAt: business.createdAt.toISOString(),
  };
}

// One page of the Ranking for an optional City and Category, #1 first. Positions continue across
// pages, so page 2 of 20 starts at #21.
export async function listRanking(input: ListBusinessesInput): Promise<BusinessRankingResponse> {
  const filter = toListingFilter(input);
  const [rows, total] = await findRankingPage(filter);
  const businesses = rows.map((row, index) => ({ position: filter.skip + index + 1, ...toSummary(row) }));
  return { businesses, total, page: input.page, pageSize: input.pageSize };
}

// One page of Business Search for `q`, optionally within a City and Category. No Positions.
export async function searchBusinesses(
  q: string,
  input: ListBusinessesInput,
): Promise<BusinessSearchResponse> {
  const [rows, total] = await findSearchPage(q, toListingFilter(input));
  return { businesses: rows.map(toSummary), total, page: input.page, pageSize: input.pageSize };
}

// One Business for its Business Page, with its Position and Gallery. 404 when it doesn't exist or
// its City Category isn't available.
export async function getPublicBusiness(id: number): Promise<PublicBusiness> {
  const row = await findPublicBusiness(id);
  if (!row) throw businessNotFound();
  return toPublicBusiness(row);
}

// The repository's filter for one page of a listing.
function toListingFilter({ city, category, page, pageSize }: ListBusinessesInput): ListingFilter {
  return { citySlug: city, categorySlug: category, skip: (page - 1) * pageSize, take: pageSize };
}

// The Businesses the Owner holds, newest first, each with its Position, for My Businesses.
export async function listOwnerBusinesses(ownerId: string): Promise<OwnedBusiness[]> {
  const rows = await findBusinessesByOwner(ownerId);
  return Promise.all(
    rows.map(async ({ cityId, categoryId, claimedAt, ...row }) => ({
      ...toSummary(row),
      position: await findPosition({ id: row.id, cityId, categoryId, claimedAt }),
    })),
  );
}

// Claim #1: puts one of the Owner's Businesses at the top of its Ranking (everyone else there
// moves down one) and returns that Ranking's City and Category. The payment is pretend and not
// recorded. 404 like getOwnerBusiness.
export async function claimFirst(ownerId: string, id: number): Promise<ClaimFirstResponse> {
  const claimed = await updateOwnerBusiness(ownerId, id, { claimedAt: new Date() });
  if (!claimed) throw businessNotFound();
  return findRankingSlugs(id);
}

// One of the Owner's Businesses for the Owner view, with its Position and Gallery. 404 when another
// Owner holds it, so the response doesn't reveal that it exists.
export async function getOwnerBusiness(ownerId: string, id: number): Promise<MyBusiness> {
  const row = await findOwnerBusiness(ownerId, id);
  if (!row) throw businessNotFound();
  return toPublicBusiness(row);
}

// Replaces the editable fields of one of the Owner's Businesses; a missing website or description
// is cleared. 404 like getOwnerBusiness.
export async function editOwnerBusiness(
  ownerId: string,
  id: number,
  { contactPhone, website, description }: UpdateBusinessInput,
): Promise<MyBusiness> {
  const updated = await updateOwnerBusiness(ownerId, id, {
    contactPhone,
    website: website ?? null,
    description: description ?? null,
  });
  if (!updated) throw businessNotFound();
  return getOwnerBusiness(ownerId, id);
}

// Whether a 10-digit number belongs to an Owner holding at least one Business.
export function ownerHasBusinesses(phone: string): Promise<boolean> {
  return ownerPhoneHasBusinesses(toOwnerPhone(phone));
}

// Lifts a row's City and Category out of its City Category and turns its Logo key into a URL, the
// shape the web app reads.
function toSummary<Row extends BusinessSummaryRow>({ cityCategory, logoKey, ...business }: Row) {
  return {
    ...business,
    logoUrl: logoKey ? publicUrl(logoKey) : null,
    city: cityCategory.city,
    category: cityCategory.category,
  };
}

// A full row as the Business Page and the Owner view read it: with its Position and Gallery.
async function toPublicBusiness({ cityId, categoryId, claimedAt, ...row }: OwnerBusinessRow): Promise<PublicBusiness> {
  const [position, photos] = await Promise.all([
    findPosition({ id: row.id, cityId, categoryId, claimedAt }),
    listGallery(row.id),
  ]);
  return { ...toSummary(row), position, photos };
}

// The 404 for a Business that doesn't exist, that another Owner holds, or that isn't public; they
// all look the same.
function businessNotFound() {
  return new NotFoundError("Business not found", ERROR_CODES.NOT_FOUND);
}
