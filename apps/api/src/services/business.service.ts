import type { BusinessResponse, CreateBusinessInput } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";
import { insertBusiness } from "../repositories/business.repository.js";
import {
  findActiveCityBySlug,
  findAvailableCityCategory,
} from "../repositories/city-category.repository.js";

// Lists a Business. Throws ValidationError when the City/Category pair isn't an available City
// Category (the same rule as the available-categories dropdown), blaming the City field when
// the City itself is unknown or inactive.
export async function createBusiness(input: CreateBusinessInput): Promise<BusinessResponse> {
  const { citySlug, categorySlug, ...fields } = input;

  const cityCategory = await findAvailableCityCategory(citySlug, categorySlug);
  if (!cityCategory) {
    const cityIsActive = (await findActiveCityBySlug(citySlug)) !== null;
    throw new ValidationError(
      `Category "${categorySlug}" is not available in City "${citySlug}"`,
      ERROR_CODES.CITY_CATEGORY_UNAVAILABLE,
      [
        cityIsActive
          ? { field: "categorySlug", message: "This Category is not open for listing in this City" }
          : { field: "citySlug", message: "This City is not open for listing" },
      ],
    );
  }

  const business = await insertBusiness({ ...cityCategory, ...fields });

  return {
    id: business.id,
    citySlug,
    categorySlug,
    name: business.name,
    addressLine: business.addressLine,
    locality: business.locality,
    pincode: business.pincode,
    phone: business.phone,
    description: business.description,
    createdAt: business.createdAt.toISOString(),
  };
}
