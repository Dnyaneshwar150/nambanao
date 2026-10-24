import type { CreateBidInput, ErrorDetail, VerifyBidInput } from "@repo/shared";
import { createBidSchema, verifyBidSchema } from "@repo/shared";
import type { z } from "zod";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";

// Validates POST /me/businesses/:id/bids body: whole paise, at least MIN_BID_PAISE.
export function validateCreateBid(body: unknown): CreateBidInput {
  return parse(createBidSchema, body);
}

// Validates POST /me/bids/verify body: the three ids Checkout hands back.
export function validateVerifyBid(body: unknown): VerifyBidInput {
  return parse(verifyBidSchema, body);
}

// Parses `body` with a shared schema, throwing ValidationError with one detail per issue.
function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body ?? {});
  if (parsed.success) return parsed.data;
  const details: ErrorDetail[] = parsed.error.issues.map((issue) => ({
    field: issue.path[0] === undefined ? undefined : String(issue.path[0]),
    message: issue.message,
  }));
  throw new ValidationError("Validation failed", ERROR_CODES.VALIDATION_ERROR, details);
}
