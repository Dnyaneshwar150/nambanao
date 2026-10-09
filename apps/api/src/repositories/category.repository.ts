import type { Category } from "@repo/shared";
import { pool } from "../db/pool.js";

export async function listCategories(): Promise<Category[]> {
  const { rows } = await pool.query<Category>(
    `SELECT category_id AS "categoryId", category_name AS "categoryName"
     FROM categories
     ORDER BY category_id`,
  );
  return rows;
}
