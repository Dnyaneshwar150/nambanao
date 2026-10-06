import type { Request, Response } from "express";
import { updateProfileSchema } from "../validators/profile.validator.js";

export function getProfile(_req: Request, res: Response) {
  // TODO: call profile.service
  res.json({ profile: null });
}

export function updateProfile(req: Request, res: Response) {
  const parsed = updateProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }

  // TODO: call profile.service with parsed.data
  res.json({ profile: parsed.data });
}
