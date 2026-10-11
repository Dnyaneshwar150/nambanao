import type { Request, Response } from "express";
import { buildCatalogue } from "../services/catalogue.service.js";

// GET /catalogue — the Cities and Categories the site shows.
export async function getCatalogue(_req: Request, res: Response) {
  res.json(await buildCatalogue());
}
