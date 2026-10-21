import { randomUUID } from "node:crypto";
import type { ConfirmPhotoInput, LogoResponse, PhotoUploadUrlResponse, RequestPhotoUploadInput } from "@repo/shared";
import { PHOTO_CONTENT_TYPES, PHOTO_MAX_BYTES } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { NotFoundError } from "../errors/not-found.error.js";
import { ValidationError } from "../errors/validation.error.js";
import { createUploadPost, deleteObjects, publicUrl } from "../lib/storage.js";
import { replaceLogoKey } from "../repositories/business.repository.js";
import { assertOwnerHolds, assertValidUpload } from "./photo.service.js";

// Issues a presigned POST for a new Logo of a Business the Owner holds, under a fresh key in its
// logo folder (a new key per upload, so a replaced Logo never shares a URL with the old one). Same
// file rules as a Photo. 404 like getOwnerBusiness.
export async function requestLogoUploadUrl(
  ownerId: string,
  businessId: number,
  { contentType }: RequestPhotoUploadInput,
): Promise<PhotoUploadUrlResponse> {
  await assertOwnerHolds(ownerId, businessId);
  const key = `${logoPrefix(businessId)}${randomUUID()}.${PHOTO_CONTENT_TYPES[contentType]}`;
  const { url, fields } = await createUploadPost(key, contentType, PHOTO_MAX_BYTES);
  return { url, fields, key };
}

// Makes the file uploaded at `key` the Business's Logo once it's checked like a Photo, then deletes
// the Logo it replaces from storage. Confirming the current Logo's key again changes nothing.
// 400 for a key outside this Business's logo folder or a missing or refused file; 404 like
// getOwnerBusiness.
export async function confirmLogo(
  ownerId: string,
  businessId: number,
  { key }: ConfirmPhotoInput,
): Promise<LogoResponse["logo"]> {
  await assertOwnerHolds(ownerId, businessId);
  if (!key.startsWith(logoPrefix(businessId)) || key.includes("..")) {
    throw new ValidationError("This upload doesn't belong to this Business", ERROR_CODES.LOGO_UPLOAD_INVALID);
  }
  await assertValidUpload(key, ERROR_CODES.LOGO_UPLOAD_INVALID);

  const replaced = await replaceLogoKey(ownerId, businessId, key);
  if (replaced === "not-found") throw businessNotFound();
  if (replaced.previous !== key) await deleteOldLogo(replaced.previous);
  return { url: publicUrl(key) };
}

// Clears the Business's Logo (it shows its first letter again) and deletes the file. Removing when
// there's no Logo succeeds too. 404 like getOwnerBusiness.
export async function removeLogo(ownerId: string, businessId: number): Promise<void> {
  const replaced = await replaceLogoKey(ownerId, businessId, null);
  if (replaced === "not-found") throw businessNotFound();
  await deleteOldLogo(replaced.previous);
}

// The row is already updated, so a storage failure only leaves an orphan file; it's logged, not
// reported to the Owner.
async function deleteOldLogo(key: string | null) {
  if (!key) return;
  try {
    await deleteObjects([key]);
  } catch (error) {
    console.error("Couldn't delete the old Logo file from storage", key, error);
  }
}

// The folder every Logo key of a Business sits in, apart from its Gallery's.
function logoPrefix(businessId: number) {
  return `businesses/${businessId}/logo/`;
}

function businessNotFound() {
  return new NotFoundError("Business not found", ERROR_CODES.NOT_FOUND);
}
