import type { CreateBusinessInput, ErrorDetail } from "@repo/shared";
import { createBusinessSchema, RANKING_MAX_PAGE_SIZE, RANKING_PAGE_SIZE } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";

export type ListBusinessesInput = {
  city?: string;
  category?: string;
  q?: string;
  page: number;
  pageSize: number;
};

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

// Validates POST /businesses body with the shared schema the web form uses, so both sides agree
// on what a valid Business is.
export function validateCreateBusiness(body: unknown): CreateBusinessInput {
  const parsed = createBusinessSchema.safeParse(body ?? {});
  if (parsed.success) return parsed.data;
  const details: ErrorDetail[] = parsed.error.issues.map((issue) => ({
    field: issue.path[0] === undefined ? undefined : String(issue.path[0]),
    message: issue.message,
  }));
  throw new ValidationError("Validation failed", ERROR_CODES.VALIDATION_ERROR, details);
}
