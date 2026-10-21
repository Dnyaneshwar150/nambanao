import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { createBusiness, getPublicBusiness, listRanking, searchBusinesses } from "../services/business.service.js";
import {
  validateBusinessId,
  validateCreateBusiness,
  validateListBusinesses,
} from "../validators/business.validator.js";

// GET /businesses?city=&category=&page=&pageSize= — one page of the Ranking for an optional
// City and Category (Position holders only, each with its Position). With `q` it's a page of
// Business Search instead: every matching Business, with no Position.
export async function getBusinesses(req: Request, res: Response) {
  const input = validateListBusinesses(req.query);
  const { businesses, total, page, pageSize } = input.q
    ? await searchBusinesses(input.q, input)
    : await listRanking(input);
  sendSuccess(res, {
    message: "Businesses fetched",
    data: { businesses },
    pagination: { page, pageSize, total },
  });
}

// GET /businesses/:id — public; one Business with every public field and its Gallery, for its
// Business Page. 404 when it doesn't exist or its City Category isn't available.
export async function getBusiness(req: Request, res: Response) {
  const business = await getPublicBusiness(validateBusinessId(req.params.id));
  sendSuccess(res, { message: "Business fetched", data: { business } });
}

// POST /businesses — behind requireSession; lists the Business with the logged-in Owner as its
// owner.
export async function postBusiness(req: Request, res: Response) {
  const input = validateCreateBusiness(req.body);
  const business = await createBusiness(req.ownerId!, input);
  sendSuccess(res, { statusCode: 201, message: "Business listed", data: { business } });
}
