import type { ConfirmPhotoInput, DeletePhotosInput, ErrorDetail, RequestPhotoUploadInput } from "@repo/shared";
import { confirmPhotoSchema, deletePhotosSchema, requestPhotoUploadSchema } from "@repo/shared";
import type { z } from "zod";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";

// Validates POST /me/businesses/:id/photos/upload-url body: an allowed type and 1 B to 5 MB.
export function validateRequestPhotoUpload(body: unknown): RequestPhotoUploadInput {
  return parse(requestPhotoUploadSchema, body);
}

// Validates POST /me/businesses/:id/photos body.
export function validateConfirmPhoto(body: unknown): ConfirmPhotoInput {
  return parse(confirmPhotoSchema, body);
}

// Validates DELETE /me/businesses/:id/photos body: a non-empty list of Photo ids.
export function validateDeletePhotos(body: unknown): DeletePhotosInput {
  return parse(deletePhotosSchema, body);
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
