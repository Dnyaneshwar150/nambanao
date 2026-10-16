import type {
  BusinessRankingResponse,
  BusinessResponse,
  CreateBusinessInput,
} from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";
import {
  findRankedBusinesses,
  insertBusiness,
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

  const businesses = rows.map(({ cityCategory, ...business }, index) => ({
    rank: skip + index + 1,
    ...business,
    city: cityCategory.city,
    category: cityCategory.category,
  }));

  return { businesses, total, page, pageSize };
}
