import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { confirmPhoto, removePhotos, requestUploadUrl } from "../services/photo.service.js";
import { validateBusinessId } from "../validators/business.validator.js";
import {
  validateConfirmPhoto,
  validateDeletePhotos,
  validateRequestPhotoUpload,
} from "../validators/photo.validator.js";

// POST /me/businesses/:id/photos/upload-url { contentType, size } — behind requireSession; a
// presigned POST for one new Photo. 409 when the Gallery is full, 404 when the Owner doesn't hold
// the Business.
export async function postPhotoUploadUrl(req: Request, res: Response) {
  const id = validateBusinessId(req.params.id);
  const input = validateRequestPhotoUpload(req.body);
  const upload = await requestUploadUrl(req.ownerId!, id, input);
  sendSuccess(res, { message: "Upload URL issued", data: upload });
}

// POST /me/businesses/:id/photos { key } — behind requireSession; adds the uploaded file to the
// Gallery once it's checked. 400 when it's missing or refused, 409 when the Gallery is full.
export async function postPhoto(req: Request, res: Response) {
  const id = validateBusinessId(req.params.id);
  const input = validateConfirmPhoto(req.body);
  const photo = await confirmPhoto(req.ownerId!, id, input);
  sendSuccess(res, { statusCode: 201, message: "Photo added", data: { photo } });
}

// DELETE /me/businesses/:id/photos { photoIds } — behind requireSession; removes those Photos
// from the Gallery. 204 on success.
export async function deletePhotos(req: Request, res: Response) {
  const id = validateBusinessId(req.params.id);
  const input = validateDeletePhotos(req.body);
  await removePhotos(req.ownerId!, id, input);
  res.status(204).end();
}
