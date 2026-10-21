import type { CreateBusinessInput, ErrorDetail, UpdateBusinessInput } from "@repo/shared";
import {
  BUSINESS_FIXED_FIELDS,
  createBusinessSchema,
  RANKING_MAX_PAGE_SIZE,
  RANKING_PAGE_SIZE,
  updateBusinessSchema,
} from "@repo/shared";
import { NotFoundError } from "../errors/not-found.error.js";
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

// Validates PATCH /me/businesses/:id body with the shared schema the edit page uses. A fixed field
// in the body gets its own "can't be changed" error; any other unknown key fails too.
export function validateUpdateBusiness(body: unknown): UpdateBusinessInput {
  const parsed = updateBusinessSchema.safeParse(body ?? {});
  if (parsed.success) return parsed.data;
  const fixed: readonly string[] = BUSINESS_FIXED_FIELDS;
  const details: ErrorDetail[] = parsed.error.issues.flatMap((issue) =>
    issue.code === "unrecognized_keys"
      ? issue.keys.map((key) => ({
          field: key,
          message: fixed.includes(key) ? `${key} can't be changed` : `${key} is not an editable field`,
        }))
      : [{ field: issue.path[0] === undefined ? undefined : String(issue.path[0]), message: issue.message }],
  );
  throw new ValidationError("Validation failed", ERROR_CODES.VALIDATION_ERROR, details);
}

// Parses the :id of a /businesses/:id or /me/businesses/:id route. Anything that isn't a positive
// integer can't be a Business, so it's a 404 like any id that doesn't exist (or the Owner doesn't
// hold).
export function validateBusinessId(id: unknown): number {
  const n = Number(id);
  if (typeof id === "string" && /^\d+$/.test(id) && n > 0 && n <= 2_147_483_647) return n;
  throw new NotFoundError("Business not found", ERROR_CODES.NOT_FOUND);
}
