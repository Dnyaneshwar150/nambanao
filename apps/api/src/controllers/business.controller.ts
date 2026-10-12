import type { Request, Response } from "express";
import { createBusinessRequestSchema } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";
import { createBusiness, listRankedBusinesses } from "../services/business.service.js";
import { listBusinessesSchema } from "../validators/business.validator.js";

// GET /businesses?city=&category=&page=&pageSize= — one page of the Ranking for an optional
// City and Category.
export async function getBusinesses(req: Request, res: Response) {
  const parsed = listBusinessesSchema.safeParse(req.query);

  if (!parsed.success) {
    throw new ValidationError(
      "Invalid query",
      ERROR_CODES.VALIDATION_ERROR,
      parsed.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    );
  }

  res.json(await listRankedBusinesses(parsed.data));
}

// POST /businesses — validates the body with the shared schema, then lists the Business once
// its phone verification token checks out.
export async function postBusiness(req: Request, res: Response) {
  const parsed = createBusinessRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ValidationError(
      "Invalid Business",
      ERROR_CODES.VALIDATION_ERROR,
      parsed.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    );
  }

  const business = await createBusiness(parsed.data);
  res.status(201).json({ business });
}
