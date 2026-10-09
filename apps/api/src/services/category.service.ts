import type { Category } from "@repo/shared";
import { listCategories } from "../repositories/category.repository.js";

export function getCategories(): Promise<Category[]> {
  return listCategories();
}
