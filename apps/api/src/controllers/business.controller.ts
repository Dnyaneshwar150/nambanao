import type { Request, Response } from "express";
import { createBusinessSchema } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { ValidationError } from "../errors/validation.error.js";
import { createBusiness } from "../services/business.service.js";

// POST /businesses — validates the body with the shared schema, then lists the Business.
export async function postBusiness(req: Request, res: Response) {
  const parsed = createBusinessSchema.safeParse(req.body);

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
