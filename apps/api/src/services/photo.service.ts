import { randomUUID } from "node:crypto";
import type {
  ConfirmPhotoInput,
  DeletePhotosInput,
  Photo,
  PhotoContentType,
  PhotoUploadUrlResponse,
  RequestPhotoUploadInput,
} from "@repo/shared";
import { GALLERY_MAX_PHOTOS, PHOTO_CONTENT_TYPES, PHOTO_MAX_BYTES, photoFileProblem } from "@repo/shared";
import { ConflictError } from "../errors/conflict.error.js";
import { ERROR_CODES } from "../errors/error.codes.js";
import { NotFoundError } from "../errors/not-found.error.js";
import { ValidationError } from "../errors/validation.error.js";
import { createUploadPost, deleteObjects, inspectObject, publicUrl } from "../lib/storage.js";
import { ownerHoldsBusiness } from "../repositories/business.repository.js";
import { countPhotos, deletePhotos, findPhotoByKey, findPhotos, insertPhoto } from "../repositories/photo.repository.js";

// A Business's Gallery, oldest first, as the web app reads it.
export async function listGallery(businessId: number): Promise<Photo[]> {
  return (await findPhotos(businessId)).map(toPhoto);
}

// Issues a presigned POST for one new Photo of a Business the Owner holds, under a fresh key in
// its Gallery's folder. 409 when the Gallery is already full; 404 like getOwnerBusiness.
export async function requestUploadUrl(
  ownerId: string,
  businessId: number,
  { contentType }: RequestPhotoUploadInput,
): Promise<PhotoUploadUrlResponse> {
  await assertOwnerHolds(ownerId, businessId);
  if ((await countPhotos(businessId)) >= GALLERY_MAX_PHOTOS) throw galleryFull();

  const key = `${galleryPrefix(businessId)}${randomUUID()}.${PHOTO_CONTENT_TYPES[contentType]}`;
  const { url, fields } = await createUploadPost(key, contentType, PHOTO_MAX_BYTES);
  return { url, fields, key };
}

// Adds the file uploaded at `key` to the Gallery, once the stored object is checked to be an
// allowed type and size and to really start like that type. Confirming the same key again returns the Photo it already made.
// 400 for a key outside this Gallery or a missing or refused file; 409 when the Gallery is full.
export async function confirmPhoto(
  ownerId: string,
  businessId: number,
  { key }: ConfirmPhotoInput,
): Promise<Photo> {
  await assertOwnerHolds(ownerId, businessId);
  if (!key.startsWith(galleryPrefix(businessId)) || key.includes("..")) {
    throw new ValidationError("This upload doesn't belong to this Business", ERROR_CODES.PHOTO_UPLOAD_INVALID);
  }

  const existing = await findPhotoByKey(key);
  if (existing) return toPhoto(existing);

  await assertValidUpload(key, ERROR_CODES.PHOTO_UPLOAD_INVALID);

  const photo = await insertPhoto(businessId, key, GALLERY_MAX_PHOTOS);
  if (photo === "full") throw galleryFull();
  if (photo === "duplicate") return toPhoto((await findPhotoByKey(key))!);
  return toPhoto(photo);
}

// Removes the Owner's chosen Photos from the Gallery, then their files from storage. Ids of
// Photos in other Galleries are ignored. Rows go first, so a storage failure only leaves an orphan
// file; it's logged, not reported to the Owner. 404 like getOwnerBusiness.
export async function removePhotos(
  ownerId: string,
  businessId: number,
  { photoIds }: DeletePhotosInput,
): Promise<void> {
  await assertOwnerHolds(ownerId, businessId);
  const keys = await deletePhotos(businessId, photoIds);
  try {
    await deleteObjects(keys);
  } catch (error) {
    console.error("Couldn't delete Photo files from storage", keys, error);
  }
}

// Checks the file uploaded at `key` exists, is an allowed type and size, and really starts like
// that type; otherwise throws a 400 with `code`. Shared by Photos and the Logo.
export async function assertValidUpload(key: string, code: string): Promise<void> {
  const stored = await inspectObject(key, SIGNATURE_BYTES);
  if (stored === "missing") throw new ValidationError("The picture wasn't uploaded. Please try again.", code);
  const problem = photoFileProblem({ type: stored.contentType, size: stored.size });
  if (problem) throw new ValidationError(problem, code);
  if (!hasSignature(stored.contentType as PhotoContentType, stored.firstBytes)) {
    throw new ValidationError("This file isn't really a JPEG, PNG or WebP image", code);
  }
}

// How each allowed format's files begin: [offset, bytes] pairs that must all match.
const SIGNATURES: Record<PhotoContentType, [number, number[]][]> = {
  "image/jpeg": [[0, [0xff, 0xd8, 0xff]]],
  "image/png": [[0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]]],
  // "RIFF" then "WEBP" after the 4-byte size.
  "image/webp": [
    [0, [0x52, 0x49, 0x46, 0x46]],
    [8, [0x57, 0x45, 0x42, 0x50]],
  ],
};
const SIGNATURE_BYTES = 12;

// Whether a file's first bytes match its declared format, so a renamed PDF isn't a Photo.
function hasSignature(contentType: PhotoContentType, firstBytes: Uint8Array) {
  return SIGNATURES[contentType].every(([offset, bytes]) =>
    bytes.every((byte, i) => firstBytes[offset + i] === byte),
  );
}

// The folder every Photo key of a Business's Gallery sits in.
function galleryPrefix(businessId: number) {
  return `businesses/${businessId}/photos/`;
}

function toPhoto({ id, key }: { id: number; key: string }): Photo {
  return { id, url: publicUrl(key) };
}

// 404 when the Business doesn't exist or another Owner holds it, matching the edit page.
export async function assertOwnerHolds(ownerId: string, businessId: number) {
  if (!(await ownerHoldsBusiness(ownerId, businessId))) {
    throw new NotFoundError("Business not found", ERROR_CODES.NOT_FOUND);
  }
}

function galleryFull() {
  return new ConflictError(`A Gallery holds at most ${GALLERY_MAX_PHOTOS} Photos`, ERROR_CODES.GALLERY_FULL);
}