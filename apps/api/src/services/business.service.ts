import type {
  BusinessRankingResponse,
  BusinessResponse,
  BusinessSummary,
  CreateBusinessInput,
  MyBusiness,
  UpdateBusinessInput,
} from "@repo/shared";
import { toOwnerPhone } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { NotFoundError } from "../errors/not-found.error.js";
import { ValidationError } from "../errors/validation.error.js";
import {
  findBusinessesByOwner,
  findOwnerBusiness,
  findRankedBusinesses,
  insertBusiness,
  ownerPhoneHasBusinesses,
  updateOwnerBusiness,
  type BusinessSummaryRow,
} from "../repositories/business.repository.js";
import {
  findActiveCityBySlug,
  findAvailableCityCategory,
} from "../repositories/city-category.repository.js";
import type { ListBusinessesInput } from "../validators/business.validator.js";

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

// One page of the Ranking for an optional City and Category, top first. Ranks are global, so
// page 2 of 20 starts at #21.
export async function listRankedBusinesses({
  city,
  category,
  q,
  page,
  pageSize,
}: ListBusinessesInput): Promise<BusinessRankingResponse> {
  const skip = (page - 1) * pageSize;
  const [rows, total] = await findRankedBusinesses(
    city,
    category,
    skip,
    pageSize,
    q,
  );

  const businesses = rows.map((row, index) => ({
    rank: skip + index + 1,
    ...toSummary(row),
  }));

  return { businesses, total, page, pageSize };
}

// The Businesses the Owner holds, newest first, for My Businesses.
export async function listOwnerBusinesses(ownerId: string): Promise<BusinessSummary[]> {
  const rows = await findBusinessesByOwner(ownerId);
  return rows.map(toSummary);
}

// One of the Owner's Businesses for the edit page. 404 when another Owner holds it, so the
// response doesn't reveal that it exists.
export async function getOwnerBusiness(ownerId: string, id: number): Promise<MyBusiness> {
  const row = await findOwnerBusiness(ownerId, id);
  if (!row) throw businessNotFound();
  return toSummary(row);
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

// Lifts a row's City and Category out of its City Category, the shape the web app reads.
function toSummary<Row extends BusinessSummaryRow>({ cityCategory, ...business }: Row) {
  return { ...business, city: cityCategory.city, category: cityCategory.category };
}

// The 404 for a Business that doesn't exist or that another Owner holds; the two look the same.
function businessNotFound() {
  return new NotFoundError("Business not found", ERROR_CODES.NOT_FOUND);
}
