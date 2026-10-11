export type HealthResponse = {
  status: "ok";
  timestamp: string;
};

// One field-level problem inside an error response (e.g. a failed validation rule).
export type ErrorDetail = {
  field?: string;
  message: string;
};

export type ApiErrorResponse = {
  success: false;
  message: string;
  error: { code: string; details: ErrorDetail[] };
};

export { CATEGORIES, isCategorySlug, type CategorySlug } from "./categories";
export { CITIES, isCitySlug, type CitySlug } from "./cities";
export type { CatalogueCategory, CatalogueCity, CatalogueResponse } from "./catalogue";
export {
  createBusinessSchema,
  type AvailableCityCategory,
  type BusinessResponse,
  type CreateBusinessInput,
} from "./business";
