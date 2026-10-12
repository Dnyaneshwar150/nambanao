import type { Request, Response } from "express";
import { sendSuccess } from "../lib/response.js";
import { listAvailableCategories } from "../services/city-category.service.js";

// GET /cities/:citySlug/categories — Categories open for listing in that City.
export async function getAvailableCategories(req: Request<{ citySlug: string }>, res: Response) {
  const categories = await listAvailableCategories(req.params.citySlug);
  sendSuccess(res, { message: "Categories fetched", data: { categories } });
}
