import type { Request, Response } from "express";
import type { CategoriesResponse } from "@repo/shared";
import { getCategories } from "../services/category.service.js";

export async function listCategories(_req: Request, res: Response) {
  const body: CategoriesResponse = { categories: await getCategories() };
  res.json(body);
}
