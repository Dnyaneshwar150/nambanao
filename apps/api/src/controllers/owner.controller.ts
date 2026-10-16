import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import {
  claimFirst,
  editOwnerBusiness,
  getOwnerBusiness,
  listOwnerBusinesses,
  ownerHasBusinesses,
} from "../services/business.service.js";
import { validateBusinessId, validateUpdateBusiness } from "../validators/business.validator.js";
import { validateOwnerCheck } from "../validators/owner.validator.js";

// POST /owners/check { phone } — public and rate-limited; says whether the number is an Owner
// Phone holding at least one Business, so the login dialog never texts a code to anyone else.
export async function postOwnerCheck(req: Request, res: Response) {
  const { phone } = validateOwnerCheck(req.body);
  const hasBusinesses = await ownerHasBusinesses(phone);
  sendSuccess(res, { message: "Owner checked", data: { hasBusinesses } });
}

// GET /me/businesses — behind requireSession; the logged-in Owner's Businesses, newest first,
// each with its Position (or null).
export async function getMyBusinesses(req: Request, res: Response) {
  const businesses = await listOwnerBusinesses(req.ownerId!);
  sendSuccess(res, { message: "Businesses fetched", data: { businesses } });
}

// GET /me/businesses/:id — behind requireSession; one of the Owner's Businesses for editing, 404
// when they don't hold it.
export async function getMyBusiness(req: Request, res: Response) {
  const business = await getOwnerBusiness(req.ownerId!, validateBusinessId(req.params.id));
  sendSuccess(res, { message: "Business fetched", data: { business } });
}

// PATCH /me/businesses/:id { contactPhone, website?, description? } — behind requireSession;
// replaces the editable fields, rejecting fixed ones. 404 when the Owner doesn't hold it.
export async function patchMyBusiness(req: Request, res: Response) {
  const id = validateBusinessId(req.params.id);
  const input = validateUpdateBusiness(req.body);
  const business = await editOwnerBusiness(req.ownerId!, id, input);
  sendSuccess(res, { message: "Business updated", data: { business } });
}

// POST /me/businesses/:id/claim — behind requireSession; Claim #1 with a pretend payment. Returns
// the Ranking's City and Category slugs; 404 when the Owner doesn't hold the Business.
export async function postClaimFirst(req: Request, res: Response) {
  const ranking = await claimFirst(req.ownerId!, validateBusinessId(req.params.id));
  sendSuccess(res, { message: "Claimed #1", data: ranking });
}
