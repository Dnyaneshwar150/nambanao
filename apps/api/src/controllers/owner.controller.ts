import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { listOwnerBusinesses, ownerHasBusinesses } from "../services/business.service.js";
import { validateOwnerCheck } from "../validators/owner.validator.js";

// POST /owners/check { phone } — public and rate-limited; says whether the number is an Owner
// Phone holding at least one Business, so the login dialog never texts a code to anyone else.
export async function postOwnerCheck(req: Request, res: Response) {
  const { phone } = validateOwnerCheck(req.body);
  const hasBusinesses = await ownerHasBusinesses(phone);
  sendSuccess(res, { message: "Owner checked", data: { hasBusinesses } });
}

// GET /me/businesses — behind requireSession; the logged-in Owner's Businesses, newest first.
export async function getMyBusinesses(req: Request, res: Response) {
  const businesses = await listOwnerBusinesses(req.ownerId!);
  sendSuccess(res, { message: "Businesses fetched", data: { businesses } });
}
