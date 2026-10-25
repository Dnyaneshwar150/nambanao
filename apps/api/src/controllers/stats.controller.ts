import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { countVisitors } from "../services/stats.service.js";

// GET /stats/visitors — the Visitor Counts for the site header.
export async function getVisitorCounts(_req: Request, res: Response) {
  const data = await countVisitors();
  sendSuccess(res, { message: "Visitor counts fetched", data });
}
