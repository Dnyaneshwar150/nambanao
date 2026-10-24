import type { ConfirmPhotoInput, DeletePhotosInput, RequestPhotoUploadInput } from "@repo/shared";
import { confirmPhotoSchema, deletePhotosSchema, requestPhotoUploadSchema } from "@repo/shared";
import { parseBody } from "./body.validator.js";

// Validates POST /me/businesses/:id/photos/upload-url body: an allowed type and 1 B to 5 MB.
export function validateRequestPhotoUpload(body: unknown): RequestPhotoUploadInput {
  return parseBody(requestPhotoUploadSchema, body);
}

// Validates POST /me/businesses/:id/photos body.
export function validateConfirmPhoto(body: unknown): ConfirmPhotoInput {
  return parseBody(confirmPhotoSchema, body);
}

// Validates DELETE /me/businesses/:id/photos body: a non-empty list of Photo ids.
export function validateDeletePhotos(body: unknown): DeletePhotosInput {
  return parseBody(deletePhotosSchema, body);
}
