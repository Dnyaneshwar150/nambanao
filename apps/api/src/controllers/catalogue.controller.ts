import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { buildCatalogue } from "../services/catalogue.service.js";

// GET /catalogue — the Cities and Categories the site shows.
export async function getCatalogue(_req: Request, res: Response) {
  const data = await buildCatalogue();
  sendSuccess(res, { message: "Catalogue fetched", data });
}
