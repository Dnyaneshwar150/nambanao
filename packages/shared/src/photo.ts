import { z } from "zod";

// The most Photos one Business's Gallery holds, and the largest Photo in bytes (5 MB).
export const GALLERY_MAX_PHOTOS = 10;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

// The file types a Photo may be, each with the extension its storage key gets.
export const PHOTO_CONTENT_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type PhotoContentType = keyof typeof PHOTO_CONTENT_TYPES;

// The same rules apply to a Logo, so the messages name neither.
const TYPE_MESSAGE = "The picture must be a JPEG, PNG or WebP file";
const SIZE_MESSAGE = `The picture must be at most ${PHOTO_MAX_BYTES / 1024 / 1024} MB`;

export function isPhotoContentType(value: string): value is PhotoContentType {
  return Object.hasOwn(PHOTO_CONTENT_TYPES, value);
}

// Why a picked file can't become a Photo, or null when it can. The browser checks with it before
// asking for an upload URL; requestPhotoUploadSchema applies the same rules on the API.
export function photoFileProblem({ type, size }: { type: string; size: number }): string | null {
  if (!isPhotoContentType(type)) return TYPE_MESSAGE;
  if (size < 1 || size > PHOTO_MAX_BYTES) return SIZE_MESSAGE;
  return null;
}

// Body of POST /me/businesses/:id/photos/upload-url (and /logo/upload-url): the type and size of
// the file about to be uploaded.
export const requestPhotoUploadSchema = z.object({
  contentType: z.enum(Object.keys(PHOTO_CONTENT_TYPES) as [PhotoContentType, ...PhotoContentType[]], {
    error: TYPE_MESSAGE,
  }),
  size: z.number().int().min(1, SIZE_MESSAGE).max(PHOTO_MAX_BYTES, SIZE_MESSAGE),
});

export type RequestPhotoUploadInput = z.infer<typeof requestPhotoUploadSchema>;

// A presigned POST: send `fields` plus the file (last) as multipart/form-data to `url`. Storage
// only accepts it for exactly `key`, the declared content type and up to 5 MB.
export type PhotoUploadUrlResponse = { url: string; fields: Record<string, string>; key: string };

// Body of POST /me/businesses/:id/photos (and /logo): the key an upload URL was issued for, once
// uploaded.
export const confirmPhotoSchema = z.object({ key: z.string().min(1).max(300) });

export type ConfirmPhotoInput = z.infer<typeof confirmPhotoSchema>;

// Body of DELETE /me/businesses/:id/photos: the Photos to remove from the Gallery.
export const deletePhotosSchema = z.object({
  photoIds: z.array(z.number().int().positive()).min(1).max(GALLERY_MAX_PHOTOS),
});

export type DeletePhotosInput = z.infer<typeof deletePhotosSchema>;

// One Photo of a Gallery, at its public CDN URL.
export type Photo = { id: number; url: string };

export type PhotoResponse = { photo: Photo };

// POST /me/businesses/:id/logo: the Business's new Logo, at its public CDN URL.
export type LogoResponse = { logo: { url: string } };
