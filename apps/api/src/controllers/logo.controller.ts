import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { confirmLogo, removeLogo, requestLogoUploadUrl } from "../services/logo.service.js";
import { validateBusinessId } from "../validators/business.validator.js";
import { validateConfirmPhoto, validateRequestPhotoUpload } from "../validators/photo.validator.js";

// POST /me/businesses/:id/logo/upload-url { contentType, size } — behind requireSession; a
// presigned POST for a new Logo, with the same file rules as a Photo. 404 when the Owner doesn't
// hold the Business.
export async function postLogoUploadUrl(req: Request, res: Response) {
  const id = validateBusinessId(req.params.id);
  const input = validateRequestPhotoUpload(req.body);
  const upload = await requestLogoUploadUrl(req.ownerId!, id, input);
  sendSuccess(res, { message: "Upload URL issued", data: upload });
}

// POST /me/businesses/:id/logo { key } — behind requireSession; makes the uploaded file the Logo
// once it's checked, replacing any previous one. 400 when it's missing or refused.
export async function postLogo(req: Request, res: Response) {
  const id = validateBusinessId(req.params.id);
  const input = validateConfirmPhoto(req.body);
  const logo = await confirmLogo(req.ownerId!, id, input);
  sendSuccess(res, { message: "Logo set", data: { logo } });
}

// DELETE /me/businesses/:id/logo — behind requireSession; removes the Logo. 204 on success.
export async function deleteLogo(req: Request, res: Response) {
  await removeLogo(req.ownerId!, validateBusinessId(req.params.id));
  res.status(204).end();
}
