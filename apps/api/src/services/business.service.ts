import type {
  BusinessRankingResponse,
  BusinessResponse,
  CreateBusinessRequest,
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
import { consumePhoneVerification } from "./otp.service.js";

export async function createBusiness(
  input: CreateBusinessRequest,
): Promise<BusinessResponse> {
  const { citySlug, categorySlug, verificationToken, ...fields } = input;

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

  await consumePhoneVerification(
    verificationToken,
    fields.phone,
    "business_listing",
  );
  const business = await insertBusiness({
    ...cityCategory,
    ...fields,
    phoneVerifiedAt: new Date(),
  });

  return {
    id: business.id,
    citySlug,
    categorySlug,
    name: business.name,
    addressLine: business.addressLine,
    locality: business.locality,
    pincode: business.pincode,
    phone: business.phone,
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
