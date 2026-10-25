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
  BUSINESS_EDITABLE_FIELDS,
  BUSINESS_FIXED_FIELDS,
  businessBasicsSchema,
  createBusinessSchema,
  MIN_BID_PAISE,
  RANKING_MAX_PAGE_SIZE,
  RANKING_PAGE_SIZE,
  updateBusinessSchema,
  type AvailableCityCategory,
  type BusinessRankingResponse,
  type BusinessResponse,
  type BusinessSearchResponse,
  type BusinessSummary,
  type CreateBusinessInput,
  type MyBusiness,
  type MyBusinessesResponse,
  type MyBusinessResponse,
  type OwnedBusiness,
  type PublicBusiness,
  type PublicBusinessResponse,
  type RankedBusiness,
  type UpdateBusinessInput,
} from "./business";
export {
  createBidSchema,
  verifyBidSchema,
  type CreateBidInput,
  type CreateBidResponse,
  type VerifyBidInput,
  type VerifyBidResponse,
} from "./bid";
export {
  confirmPhotoSchema,
  deletePhotosSchema,
  GALLERY_MAX_PHOTOS,
  isPhotoContentType,
  PHOTO_CONTENT_TYPES,
  PHOTO_MAX_BYTES,
  photoFileProblem,
  requestPhotoUploadSchema,
  type ConfirmPhotoInput,
  type DeletePhotosInput,
  type LogoResponse,
  type Photo,
  type PhotoContentType,
  type PhotoResponse,
  type PhotoUploadUrlResponse,
  type RequestPhotoUploadInput,
} from "./photo";
export {
  indianPhoneSchema,
  ownerCheckSchema,
  OTP_LENGTH,
  OWNER_PHONE_RE,
  toOwnerPhone,
  type OwnerCheckInput,
  type OwnerCheckResponse,
} from "./phone";
export type { VisitorCountsResponse } from "./stats";
