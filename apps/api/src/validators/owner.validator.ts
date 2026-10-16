import type { ErrorDetail, OwnerCheckInput } from "@repo/shared";
import { ownerCheckSchema } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";

// Validates POST /owners/check body with the shared schema the login dialog uses.
export function validateOwnerCheck(body: unknown): OwnerCheckInput {
  const parsed = ownerCheckSchema.safeParse(body ?? {});
  if (parsed.success) return parsed.data;
  const details: ErrorDetail[] = parsed.error.issues.map((issue) => ({
    field: issue.path[0] === undefined ? undefined : String(issue.path[0]),
    message: issue.message,
  }));
  throw new ValidationError("Validation failed", ERROR_CODES.VALIDATION_ERROR, details);
}
