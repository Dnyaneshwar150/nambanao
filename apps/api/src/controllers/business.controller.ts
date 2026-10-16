import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { createBusiness, listRanking, searchBusinesses } from "../services/business.service.js";
import { validateCreateBusiness, validateListBusinesses } from "../validators/business.validator.js";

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

// POST /businesses — behind requireSession; lists the Business with the logged-in Owner as its
// owner.
export async function postBusiness(req: Request, res: Response) {
  const input = validateCreateBusiness(req.body);
  const business = await createBusiness(req.ownerId!, input);
  sendSuccess(res, { statusCode: 201, message: "Business listed", data: { business } });
}
