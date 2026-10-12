import type { CreateBusinessRequest, ErrorDetail } from "@repo/shared";
import { RANKING_MAX_PAGE_SIZE, RANKING_PAGE_SIZE } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";

export type ListBusinessesInput = {
  city?: string;
  category?: string;
  q?: string;
  page: number;
  pageSize: number;
};

const INDIAN_PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^\d{6}$/;

function normalizeWebsite(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const url = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(url);
    return /^https?:$/.test(parsed.protocol) ? url : null;
  } catch {
    return null;
  }
}

// Validates GET /businesses query params, coercing page/pageSize from strings.
export function validateListBusinesses(query: unknown): ListBusinessesInput {
  const { city, category, q, page, pageSize } = (query ?? {}) as Record<string, unknown>;
  const details: ErrorDetail[] = [];

  let parsedPage = 1;
  let parsedPageSize = RANKING_PAGE_SIZE;

  if (page !== undefined) {
    const n = Number(page);
    if (!Number.isInteger(n) || n < 1) {
      details.push({ field: "page", message: "page must be a positive integer" });
    } else {
      parsedPage = n;
    }
  }

  if (pageSize !== undefined) {
    const n = Number(pageSize);
    if (!Number.isInteger(n) || n < 1 || n > RANKING_MAX_PAGE_SIZE) {
      details.push({ field: "pageSize", message: `pageSize must be between 1 and ${RANKING_MAX_PAGE_SIZE}` });
    } else {
      parsedPageSize = n;
    }
  }

  let parsedQ: string | undefined;
  if (typeof q === "string" && q.trim()) {
    if (q.trim().length > 200) {
      details.push({ field: "q", message: "q must be at most 200 characters" });
    } else {
      parsedQ = q.trim();
    }
  }

  if (details.length > 0) {
    throw new ValidationError("Invalid query", ERROR_CODES.VALIDATION_ERROR, details);
  }

  return {
    city: typeof city === "string" && city.trim() ? city.trim() : undefined,
    category: typeof category === "string" && category.trim() ? category.trim() : undefined,
    q: parsedQ,
    page: parsedPage,
    pageSize: parsedPageSize,
  };
}

// Validates POST /businesses body.
export function validateCreateBusiness(body: unknown): CreateBusinessRequest {
  const {
    citySlug,
    categorySlug,
    name,
    addressLine,
    locality,
    pincode,
    phone,
    website,
    description,
    verificationToken,
  } = (body ?? {}) as Record<string, unknown>;
  const details: ErrorDetail[] = [];

  if (typeof citySlug !== "string" || !citySlug.trim()) {
    details.push({ field: "citySlug", message: "City is required" });
  }

  if (typeof categorySlug !== "string" || !categorySlug.trim()) {
    details.push({ field: "categorySlug", message: "Category is required" });
  }

  if (typeof name !== "string" || !name.trim()) {
    details.push({ field: "name", message: "Name is required" });
  } else if (name.trim().length > 120) {
    details.push({ field: "name", message: "Name must be at most 120 characters" });
  }

  if (typeof addressLine !== "string" || !addressLine.trim()) {
    details.push({ field: "addressLine", message: "Address is required" });
  } else if (addressLine.trim().length > 300) {
    details.push({ field: "addressLine", message: "Address must be at most 300 characters" });
  }

  if (typeof locality !== "string" || !locality.trim()) {
    details.push({ field: "locality", message: "Locality is required" });
  } else if (locality.trim().length > 120) {
    details.push({ field: "locality", message: "Locality must be at most 120 characters" });
  }

  if (typeof pincode !== "string" || !PINCODE_RE.test(pincode.trim())) {
    details.push({ field: "pincode", message: "Pincode must be exactly 6 digits" });
  }

  if (typeof phone !== "string" || !INDIAN_PHONE_RE.test(phone.trim())) {
    details.push({ field: "phone", message: "Enter a valid 10-digit Indian mobile number without +91" });
  }

  let normalizedWebsite: string | null = null;
  if (typeof website !== "string" || !website.trim()) {
    details.push({ field: "website", message: "Website is required" });
  } else {
    normalizedWebsite = normalizeWebsite(website);
    if (!normalizedWebsite) {
      details.push({ field: "website", message: "Enter a valid website, e.g. brewbean.in" });
    }
  }

  if (description !== undefined && description !== null && description !== "") {
    if (typeof description !== "string") {
      details.push({ field: "description", message: "Description must be a string" });
    } else if (description.length > 2000) {
      details.push({ field: "description", message: "Description must be at most 2000 characters" });
    }
  }

  if (typeof verificationToken !== "string" || !verificationToken.trim()) {
    details.push({ field: "verificationToken", message: "Verify your phone number first" });
  }

  if (details.length > 0) {
    throw new ValidationError("Validation failed", ERROR_CODES.VALIDATION_ERROR, details);
  }

  return {
    citySlug: (citySlug as string).trim(),
    categorySlug: (categorySlug as string).trim(),
    name: (name as string).trim(),
    addressLine: (addressLine as string).trim(),
    locality: (locality as string).trim(),
    pincode: (pincode as string).trim(),
    phone: (phone as string).trim(),
    website: normalizedWebsite as string,
    description: typeof description === "string" && description.trim() ? description.trim() : undefined,
    verificationToken: (verificationToken as string).trim(),
  };
}
