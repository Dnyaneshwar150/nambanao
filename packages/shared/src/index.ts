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

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
};

export type ApiSuccessResponse<T> = {
  success: true;
  message: string;
  data: T;
  pagination?: Pagination;
};

export { CATEGORIES, isCategorySlug, type CategorySlug } from "./categories";
export { CITIES, isCitySlug, type CitySlug } from "./cities";
export type { CatalogueCategory, CatalogueCity, CatalogueResponse } from "./catalogue";
export {
  createBusinessRequestSchema,
  createBusinessSchema,
  RANKING_MAX_PAGE_SIZE,
  RANKING_PAGE_SIZE,
  type AvailableCityCategory,
  type BusinessRankingResponse,
  type BusinessResponse,
  type CreateBusinessInput,
  type CreateBusinessRequest,
  type RankedBusiness,
} from "./business";
export {
  indianPhoneSchema,
  OTP_LENGTH,
  OTP_PURPOSES,
  sendOtpSchema,
  verifyOtpSchema,
  type OtpPurpose,
  type SendOtpInput,
  type SendOtpResponse,
  type VerifyOtpInput,
  type VerifyOtpResponse,
} from "./otp";
